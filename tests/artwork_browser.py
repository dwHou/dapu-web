"""Production artwork resource and motion checks, called by browser_check.py."""
from __future__ import annotations

import re
import xml.etree.ElementTree as ET
from pathlib import Path
from urllib.parse import urljoin

from playwright.sync_api import Browser, Locator, Page, expect


def load_images(page: Page) -> None:
    # Preload without scrolling: observing an image must still be the playback trigger.
    page.locator('.approved-art img').evaluate_all("images => images.forEach(image => image.loading = 'eager')")
    for image in page.locator('.approved-art img').all():
        expect(image).to_have_js_property('complete', True)
        assert image.evaluate('image => image.naturalWidth > 0')


def freeze(frame: Locator, milliseconds: int) -> None:
    frame.evaluate('''(frame, time) => {
        const animations = frame.getAnimations({subtree: true});
        if (!animations.length) throw new Error('Expected active artwork animations');
        for (const animation of animations) {
            animation.pause();
            animation.currentTime = time;
        }
    }''', milliseconds)


def check_alignment(frame: Locator, kind: str) -> None:
    image = frame.locator('img').bounding_box()
    overlay = frame.locator('.art-overlay').bounding_box()
    assert image and overlay
    assert all(abs(image[key] - overlay[key]) < 1 for key in ['x', 'y', 'width', 'height'])
    expect(frame.locator('.art-overlay')).to_have_attribute('aria-hidden', 'true')
    expect(frame.locator('.art-overlay')).to_have_attribute('focusable', 'false')
    assert frame.locator('.art-overlay').evaluate("e => getComputedStyle(e).pointerEvents") == 'none'
    assert frame.locator('.art-overlay [tabindex], .art-overlay a').count() == 0
    step = frame.get_attribute('data-motion-step')
    scene = frame.locator(f'[data-artwork-step="{step}"]')
    expect(scene).to_be_visible()
    target = scene.locator('.step-target').bounding_box()
    assert target
    endpoint = scene.locator('.step-trace').evaluate('''path => {
        const p = path.getPointAtLength(path.getTotalLength());
        const point = new DOMPoint(p.x, p.y).matrixTransform(path.getScreenCTM());
        return {x:point.x, y:point.y};
    }''')
    assert target['x'] <= endpoint['x'] <= target['x'] + target['width']
    assert target['y'] <= endpoint['y'] <= target['y'] + target['height']



def check_artwork_features(browser: Browser, base: str, output: Path) -> None:
    errors: list[str] = []

    def watch(page: Page) -> None:
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.on('console', lambda message: errors.append(message.text) if message.type == 'error' else None)
        page.on('response', lambda response: errors.append(f'HTTP {response.status}: {response.url}') if response.status >= 400 else None)
        page.on('requestfailed', lambda request: errors.append(f'{request.failure}: {request.url}'))

    # Fetch the actual generated files, then render in an isolated document for text bounds.
    context = browser.new_context(viewport={'width': 1440, 'height': 900}, reduced_motion='reduce')
    try:
        page = context.new_page()
        watch(page)
        for code in ['en', 'zh']:
            response = context.request.get(urljoin(base, f'images/dapu-concept.{code}.svg'))
            assert response.status == 200
            assert response.headers['content-type'].split(';')[0] == 'image/svg+xml'
            svg = response.text()
            assert '{{' not in svg
            assert len(svg) <= 100000 and not re.search(r'<!DOCTYPE|<!ENTITY', svg, re.I)
            document = ET.fromstring(svg)
            allowed = {'svg', 'defs', 'filter', 'feDropShadow', 'radialGradient', 'linearGradient',
                       'stop', 'rect', 'text', 'tspan', 'path', 'circle', 'g', 'line', 'polygon'}
            for element in document.iter():
                assert element.tag.removeprefix('{http://www.w3.org/2000/svg}') in allowed
                assert all(not name.lower().startswith('on') and name not in {'href', 'src', 'style'}
                           and not re.search(r'url\((?!#)', value, re.I)
                           for name, value in element.attrib.items())
            page.set_content(svg)
            expect(page.locator('svg')).to_have_attribute('viewBox', '0 0 1280 640')
            assert page.locator('parsererror, script, foreignObject, image, use').count() == 0
            assert page.locator('*').evaluate_all("nodes => nodes.every(e => [...e.attributes].every(a => !a.name.toLowerCase().startsWith('on')))")
            labels = page.locator('text').all_text_contents()
            if code == 'en':
                assert not re.search('[\u4e00-\u9fff]', ' '.join(labels))
                assert 'Step 6 / 42' in labels
            else:
                assert '# 运行主循环' in labels
            assert page.locator('text').evaluate_all('''nodes => nodes.every(e => {
                const b = e.getBBox();
                return b.x >= 0 && b.y >= 0 && b.x+b.width <= 1280 && b.y+b.height <= 640;
            })''')
            page.locator('svg').screenshot(path=str(output / f'{code}-concept-generated.png'))
    finally:
        context.close()

    # Fresh documents preserve the once-per-load rule while testing real CSS keyframes.
    for width in [1440, 390]:
        for code, prefix in [('en', ''), ('zh', 'zh/')]:
            context = browser.new_context(viewport={'width': width, 'height': 1000}, reduced_motion='no-preference')
            try:
                page = context.new_page()
                watch(page)
                for kind in ['concept', 'replay']:
                    page.goto(urljoin(base, prefix), wait_until='networkidle')
                    load_images(page)
                    frame = page.locator(f'[data-artwork-motion="{kind}"]')
                    expect(frame).to_have_attribute('data-motion-state', 'ready')
                    frame.scroll_into_view_if_needed()
                    expect(frame).to_have_attribute('data-motion-state', 'playing')
                    timing = frame.evaluate('e => e.getAnimations({subtree:true}).map(a=>a.effect.getTiming())')
                    assert timing and all(0 < item['duration'] <= 5000 and item['iterations'] == 1 for item in timing)
                    freeze(frame, 1400)
                    check_alignment(frame, kind)
                    frame.screenshot(path=str(output / f'{code}-{kind}-motion-{width}.png'), animations='allow')
                    if kind == 'concept' and width == 1440 and code == 'en':
                        freeze(frame, 600)
                        frame.screenshot(path=str(output / 'concept-marker-keyframe.png'), animations='allow')
                        freeze(frame, 2500)
                        frame.screenshot(path=str(output / 'concept-code-keyframe.png'), animations='allow')
                        frame.evaluate('e => e.getAnimations({subtree:true}).forEach(a=>a.play())')
                        expect(frame).to_have_attribute('data-motion-state', 'done', timeout=5000)
                    elif kind == 'concept' and width == 1440 and code == 'zh':
                        page.evaluate('window.scrollTo(0, 0)')
                        expect(frame).to_have_attribute('data-motion-state', 'done')
                    elif kind == 'replay' and width == 1440 and code == 'zh':
                        # Exercise the document visibility event with a controlled hidden state.
                        page.evaluate("Object.defineProperty(document, 'hidden', {configurable:true, value:true}); document.dispatchEvent(new Event('visibilitychange'))")
                        expect(frame).to_have_attribute('data-motion-state', 'done')
                        page.evaluate("delete document.hidden; document.dispatchEvent(new Event('visibilitychange'))")
                    elif kind == 'concept' and width == 390 and code == 'en':
                        page.emulate_media(reduced_motion='reduce')
                        expect(frame).to_have_attribute('data-motion-state', 'done')
                        expect(frame.locator('.art-overlay')).to_be_hidden()
                        page.emulate_media(reduced_motion='no-preference')
                    else:
                        frame.evaluate('e => e.getAnimations({subtree:true}).forEach(a=>a.finish())')
                        expect(frame).to_have_attribute('data-motion-state', 'done')
                    page.evaluate('window.scrollTo(0, 0)')
                    frame.scroll_into_view_if_needed()
                    expect(frame).to_have_attribute('data-motion-state', 'done')
                    assert frame.evaluate('e => e.getAnimations({subtree:true}).length') == 0
            finally:
                context.close()

    for script in [
        'window.IntersectionObserver = undefined',
        "window.IntersectionObserver = class {constructor() {throw new Error('Controlled enhancement failure')}}",
    ]:
        context = browser.new_context(reduced_motion='no-preference')
        try:
            context.add_init_script(script)
            page = context.new_page()
            watch(page)
            page.goto(base, wait_until='networkidle')
            load_images(page)
            for frame in page.locator('[data-artwork-motion]').all():
                frame.scroll_into_view_if_needed()
                expect(frame.locator('img')).to_be_visible()
                assert frame.get_attribute('data-motion-state') in {'static', 'done'}
                assert frame.evaluate('e=>e.getAnimations({subtree:true}).length') == 0
        finally:
            context.close()
    assert not errors, '\n'.join(errors)
    print('PASS: localized SVG MIME/text bounds; 8 motion/layout profiles; keyframe alignment; natural completion; no replay; offscreen/background events; live reduced motion; missing/failed observer fallback.')
