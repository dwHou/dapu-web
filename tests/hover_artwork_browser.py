"""Mouse, touch and cancellation acceptance for the fixed artwork step sequences."""
from __future__ import annotations

from pathlib import Path
from urllib.parse import urljoin
import xml.etree.ElementTree as ET

from playwright.sync_api import Browser, Locator, Page, Route, expect

from artwork_browser import check_alignment, freeze, load_images


def finish_segment(frame: Locator) -> None:
    frame.locator('.art-overlay').evaluate('e => e.getAnimations().forEach(animation => animation.finish())')


def begin_guide(page: Page, address: str, kind: str) -> Locator:
    page.mouse.move(0, 0)
    page.goto(address, wait_until='networkidle')
    load_images(page)
    frame = page.locator(f'[data-artwork-motion="{kind}"]')
    frame.scroll_into_view_if_needed()
    expect(frame).to_have_attribute('data-motion-state', 'playing')
    expect(frame).to_have_attribute('data-motion-mode', 'intro')
    return frame


def assert_stopped(page: Page, frame: Locator) -> None:
    expect(frame).to_have_attribute('data-motion-state', 'done')
    expect(frame).to_have_attribute('data-artwork-selected', 'false')
    page.clock.fast_forward(12000)
    expect(frame).to_have_attribute('data-motion-state', 'done')
    assert frame.locator('.art-overlay').evaluate('e=>e.getAnimations({subtree:true}).length') == 0
    if frame.get_attribute('data-artwork-motion') == 'concept':
        assert '.step-' not in frame.locator('img').get_attribute('src')
        expect(frame).to_have_attribute('data-motion-step', '6')


def check_hover_features(browser: Browser, base: str, output: Path) -> None:
    errors: list[str] = []
    for code, prefix in [('en', ''), ('zh', 'zh/')]:
        context = browser.new_context(viewport={'width': 1440, 'height': 1000}, reduced_motion='no-preference')
        try:
            page = context.new_page()
            page.clock.install()
            page.on('pageerror', lambda e: errors.append(str(e)))
            page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
            page.on('response', lambda r: errors.append(f'HTTP {r.status}: {r.url}') if r.status >= 400 else None)
            for kind, count in [('concept', 6), ('replay', 4)]:
                frame = begin_guide(page, urljoin(base, prefix), kind)
                if code == 'en' and kind == 'concept':
                    # Hover must queue behind the currently paused intro, not reset it.
                    freeze(frame, 1200)
                    frame.hover()
                    expect(frame).to_have_attribute('data-artwork-selected', 'true')
                    expect(frame).to_have_attribute('data-motion-mode', 'intro')
                    assert frame.locator('.art-overlay').evaluate('e=>Math.abs(e.getAnimations()[0].currentTime-1200)<1')
                    finish_segment(frame)
                else:
                    finish_segment(frame)
                    expect(frame).to_have_attribute('data-motion-state', 'done')
                    frame.hover()
                expect(frame).to_have_attribute('data-motion-mode', 'hover')
                expect(frame).to_have_attribute('data-motion-step', '1')
                expect(frame.locator('.art-frame')).to_have_css('transform', 'matrix(1, 0, 0, 1, 0, -3)')
                expect(frame.locator('.art-frame')).to_have_css('border-top-color', 'rgb(191, 150, 85)' if kind == 'concept' else 'rgb(215, 181, 117)')
                endpoints = []
                for step in range(1, count + 1):
                    expect(frame).to_have_attribute('data-motion-state', 'playing')
                    expect(frame).to_have_attribute('data-motion-step', str(step))
                    freeze(frame.locator('.art-overlay'), 1200 if kind == 'concept' else 1600)
                    check_alignment(frame, kind)
                    scene = frame.locator(f'[data-artwork-step="{step}"]')
                    endpoints.append(scene.locator('.step-target').get_attribute('y'))
                    if kind == 'concept':
                        source = frame.locator('img').get_attribute('src')
                        suffix = f'dapu-concept.{code}.svg' if step == 6 else f'dapu-concept.{code}.step-{step}.svg'
                        assert source.endswith(suffix)
                        expect(frame.locator('img')).to_have_js_property('complete', True)
                        assert frame.locator('img').evaluate('e=>e.naturalWidth') == 1280
                        response = context.request.get(urljoin(base, source))
                        assert response.status == 200 and response.headers['content-type'].startswith('image/svg+xml')
                        svg = ET.fromstring(response.text())
                        text = ' '.join(svg.itertext())
                        assert (f'Step {step} / 42' if code == 'en' else f'第 {step} / 42 步') in text
                        marker = next(e for e in svg.iter() if e.tag.endswith('circle') and e.get('r') == '23')
                        node = scene.locator('.step-node')
                        assert marker.get('cx') == node.get_attribute('cx') and marker.get('cy') == node.get_attribute('cy')
                    if step in {1, count}:
                        frame.locator('.art-frame').screenshot(path=str(output / f'{code}-{kind}-hover-step-{step}.png'), animations='allow')
                    finish_segment(frame)
                assert len(set(endpoints)) == count
                expect(frame).to_have_attribute('data-motion-state', 'waiting')
                page.clock.fast_forward(750)
                expect(frame).to_have_attribute('data-motion-step', '1')
                expect(frame).to_have_attribute('data-motion-state', 'playing')
                # The stationary hit box includes the gap under the raised inner frame.
                box = frame.bounding_box()
                assert box
                page.mouse.move(box['x'] + 2, box['y'] + box['height'] - 1)
                expect(frame).to_have_attribute('data-artwork-selected', 'true')
                if code == 'en' and kind == 'concept':
                    page.emulate_media(reduced_motion='reduce')
                    expect(frame.locator('.art-overlay')).to_be_hidden()
                    expect(frame.locator('.art-frame')).to_have_css('transform', 'none')
                    assert_stopped(page, frame)
                    page.emulate_media(reduced_motion='no-preference')
                elif code == 'zh' and kind == 'concept':
                    page.evaluate('window.scrollTo(0,0)')
                    assert_stopped(page, frame)
                    frame.scroll_into_view_if_needed()
                    expect(frame).to_have_attribute('data-motion-state', 'done')
                elif code == 'en' and kind == 'replay':
                    page.evaluate("Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'))")
                    assert_stopped(page, frame)
                    page.evaluate("delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))")
                    expect(frame).to_have_attribute('data-motion-state', 'done')
                else:
                    page.mouse.move(0, 0)
                    assert_stopped(page, frame)
                page.mouse.move(0, 0)
                frame.hover()
                expect(frame).to_have_attribute('data-motion-mode', 'hover')
                expect(frame).to_have_attribute('data-motion-step', '1')
                page.mouse.move(0, 0)
                assert_stopped(page, frame)
        finally:
            context.close()

    # Hold one real asset request until after leave; a late decode must not start playback.
    context = browser.new_context(reduced_motion='no-preference')
    try:
        page = context.new_page()
        page.clock.install()
        page.on('pageerror', lambda e: errors.append(str(e)))
        pending = []

        def hold_first(route: Route) -> None:
            if not pending:
                pending.append(route)
            else:
                route.continue_()

        page.route('**/images/dapu-concept.*.step-*.svg', hold_first)
        frame = begin_guide(page, base, 'concept')
        finish_segment(frame)
        frame.hover()
        expect(frame).to_have_attribute('data-artwork-selected', 'true')
        page.mouse.move(0, 0)
        assert pending
        pending[0].continue_()
        page.wait_for_load_state('networkidle')
        assert_stopped(page, frame)
        frame.hover()
        expect(frame).to_have_attribute('data-motion-mode', 'hover')
        page.mouse.move(0, 0)
        assert_stopped(page, frame)
    finally:
        context.close()

    context = browser.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True, reduced_motion='no-preference')
    try:
        page = context.new_page()
        page.clock.install()
        frame = begin_guide(page, base, 'replay')
        finish_segment(frame)
        frame.tap()
        assert_stopped(page, frame)
    finally:
        context.close()

    # This failure is intentional; only uncaught script errors count as failures here.
    context = browser.new_context(reduced_motion='no-preference')
    try:
        page = context.new_page()
        page.clock.install()
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.route('**/images/dapu-concept.*.step-*.svg', lambda route: route.abort())
        frame = begin_guide(page, base, 'concept')
        finish_segment(frame)
        frame.hover()
        assert_stopped(page, frame)
        assert frame.locator('img').evaluate('e=>e.naturalWidth') == 1280
    finally:
        context.close()
    assert not errors, '\n'.join(errors)
    print('PASS: A selection and stable edges; bilingual 6/4-step hover cycles and wrap; synchronized SVG states; intro handoff; repeat hover; leave/offscreen/background/reduced-motion cancellation; late preload race; touch and failed-resource fallbacks.')
