"""Accept the built English/Chinese site at a local preview; never visit external links."""
from __future__ import annotations

import argparse
import re
from pathlib import Path
from urllib.parse import urljoin, urlparse

from playwright.sync_api import Page, expect, sync_playwright

from artwork_browser import check_artwork_features
from hover_artwork_browser import check_hover_features


def check_artwork(page: Page) -> None:
    artwork = page.locator('.approved-art img')
    expect(artwork).to_have_count(2)
    for image in artwork.all():
        expect(image).to_be_visible()
        assert image.locator('xpath=ancestor::details').count() == 0
        image.scroll_into_view_if_needed()
        expect(image).to_have_js_property('complete', True)
        assert image.evaluate('image => image.naturalWidth > 0')
        assert image.evaluate('image => Math.abs(image.width / image.height - image.naturalWidth / image.naturalHeight) < 0.02')
    code = 'zh' if page.locator('html').get_attribute('lang') == 'zh-CN' else 'en'
    expect(page.locator('.concept-art img')).to_have_attribute('src', re.compile(r'/images/dapu-concept\.' + code + r'\.svg$'))
    for frame in page.locator('[data-artwork-motion]').all():
        expect(frame).to_have_attribute('data-motion-state', re.compile(r'^(static|done)$'))
        assert frame.evaluate('e=>e.getAnimations({subtree:true}).length') == 0
    width = page.evaluate('innerWidth')
    copy = page.locator('.architecture-copy').bounding_box()
    replay = page.locator('.learning-art').bounding_box()
    assert copy and replay
    if width == 1440:
        assert replay['x'] > copy['x'] + copy['width'] and replay['width'] <= 760
    if width <= 640:
        assert replay['y'] >= copy['y'] + copy['height']



def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--url', default='http://127.0.0.1:4321/dapu-web/')
    args = parser.parse_args()
    origin = urlparse(args.url)
    if (origin.scheme != 'http' or origin.hostname not in {'127.0.0.1', 'localhost'}
            or origin.username or origin.password or origin.query or origin.fragment
            or origin.path not in {'/dapu/', '/dapu-web/'} or not origin.port):
        parser.error('Use a local HTTP preview on an explicit port and a supported base path')

    output = Path(__file__).resolve().parent.parent / 'test-results'
    output.mkdir(exist_ok=True)
    errors: list[str] = []
    targets: set[str] = set()
    checks = 0
    locales = [('en', '', 'en'), ('zh', 'zh/', 'zh-CN')]
    routes = ['', 'learn/', 'docs/', 'community/', 'cases/avatarforever/']

    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(channel='chrome', headless=True)
        try:
            context = browser.new_context(reduced_motion='reduce')
            page = context.new_page()
            page.on('pageerror', lambda error: errors.append(str(error)))
            page.on('console', lambda message: errors.append(message.text) if message.type == 'error' else None)
            page.on('response', lambda response: errors.append(f'HTTP {response.status}: {response.url}') if response.status >= 400 else None)
            page.on('requestfailed', lambda request: errors.append(f'Failed request: {request.url} ({request.failure}) on {page.url}'))

            for width in [1440, 1024, 768, 390, 320]:
                page.set_viewport_size({'width': width, 'height': 960})
                for code, prefix, html_lang in locales:
                    for route in routes:
                        address = urljoin(args.url, prefix + route)
                        response = page.goto(address, wait_until='networkidle')
                        assert response and response.status == 200, address
                        expect(page.locator('html')).to_have_attribute('lang', html_lang)
                        expect(page.locator('h1')).to_have_count(1)
                        expect(page.locator('nav a[aria-current="page"]')).to_have_count(1)
                        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), (code, width, route, 'horizontal overflow')
                        canonical = page.locator('link[rel="canonical"]').get_attribute('href')
                        assert canonical == 'https://dwhou.github.io' + origin.path + prefix + route, canonical
                        for other_code, other_prefix, other_lang in locales:
                            alternate = page.locator(f'link[rel="alternate"][hreflang="{other_lang}"]').get_attribute('href')
                            assert alternate == 'https://dwhou.github.io' + origin.path + other_prefix + route, alternate
                        expect(page.locator('link[hreflang="x-default"]')).to_have_attribute('href', 'https://dwhou.github.io' + origin.path + route)
                        if code == 'en':
                            assert not re.search('[\u4e00-\u9fff]', page.locator('main').inner_text()), ('Chinese leaked into English UI', route)
                        for link in page.locator('a[href]').evaluate_all('links => links.map(link => link.getAttribute("href"))'):
                            assert link and not link.startswith('javascript:'), link
                            destination = urljoin(page.url, link)
                            parsed_link = urlparse(destination)
                            if parsed_link.scheme == 'http':
                                assert parsed_link.netloc == origin.netloc, link
                            if parsed_link.netloc == origin.netloc and parsed_link.path.startswith(origin.path):
                                targets.add(destination)
                        if route in {'', 'learn/'}:
                            tabs = page.get_by_role('tab')
                            expect(tabs).to_have_count(4)
                            for index in range(4):
                                tabs.nth(index).click()
                                expect(tabs.nth(index)).to_have_attribute('aria-selected', 'true')
                                expect(page.locator('[role="tabpanel"]:visible')).to_have_count(1)
                                expect(page.locator(f'#step-panel-{index}')).to_be_visible()
                                expect(page.locator('[data-preview-count]')).to_have_text(f'0{index + 1} / 04')
                            tabs.nth(3).press('Home')
                            expect(tabs.nth(0)).to_be_focused()
                            tabs.nth(0).press('ArrowDown')
                            expect(tabs.nth(1)).to_be_focused()
                            tabs.nth(1).press('End')
                            expect(tabs.nth(3)).to_be_focused()
                        if route == '':
                            check_artwork(page)
                        if width in {1440, 390}:
                            page.evaluate('document.activeElement?.blur(); window.scrollTo(0, 0)')
                            name = route.strip('/').replace('/', '-') or 'home'
                            page.screenshot(path=str(output / f'{code}-{name}-{width}.png'), full_page=True)
                            if route == '':
                                page.screenshot(path=str(output / f'{code}-home-viewport-{width}.png'))
                        checks += 1

            for target in sorted(targets):
                response = page.goto(target, wait_until='networkidle')
                if response is not None:
                    assert response.status == 200, target
                parsed = urlparse(target)
                assert parsed.netloc == origin.netloc and parsed.path.startswith(origin.path)
                if parsed.fragment:
                    assert page.locator(f'[id="{parsed.fragment}"]').count() == 1, target
                if page.locator('.approved-art').count():
                    # Finish lazy image checks before navigating to the next target.
                    check_artwork(page)

            # Switching preserves the actual page and its section in both directions.
            for code, prefix, html_lang in locales:
                page.goto(urljoin(args.url, prefix + 'docs/#verification'), wait_until='networkidle')
                page.locator('.language-menu summary').click()
                other_lang = 'zh-CN' if code == 'en' else 'en'
                page.locator(f'a[data-language-switch][hreflang="{other_lang}"]').click()
                page.wait_for_load_state('networkidle')
                expect(page.locator('html')).to_have_attribute('lang', other_lang)
                assert page.url.endswith('docs/#verification'), page.url
                assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')

            # Clipboard checks do not touch the user's system clipboard.
            for code, prefix, html_lang in locales:
                for success in [True, False]:
                    copied = browser.new_context()
                    script = "Object.defineProperty(navigator, 'clipboard', {value: {writeText: async value => {window.copiedText = value}}})" if success else "Object.defineProperty(navigator, 'clipboard', {value: undefined})"
                    copied.add_init_script(script)
                    copy_page = copied.new_page()
                    copy_page.goto(urljoin(args.url, prefix + 'docs/'), wait_until='networkidle')
                    command = copy_page.locator('[data-command]').first
                    command.get_by_role('button').click()
                    attribute = 'data-copy-success' if success else 'data-copy-failed'
                    expect(command.get_by_role('status')).to_have_text(command.get_by_role('button').get_attribute(attribute))
                    if success:
                        assert copy_page.evaluate('window.copiedText') == command.locator('code').inner_text()
                    copied.close()

            no_js = browser.new_context(java_script_enabled=False)
            no_js_page = no_js.new_page()
            no_js_page.goto(args.url, wait_until='networkidle')
            check_artwork(no_js_page)
            expect(no_js_page.locator('#step-panel-0')).to_be_visible()
            expect(no_js_page.locator('.no-script-note')).to_be_visible()
            no_js_page.locator('.language-menu summary').click()
            no_js_page.locator('a[data-language-switch][hreflang="zh-CN"]').click()
            expect(no_js_page.locator('html')).to_have_attribute('lang', 'zh-CN')
            no_js_page.locator('nav a').nth(2).click()
            expect(no_js_page.locator('#quickstart')).to_be_visible()
            assert '/zh/docs/' in no_js_page.url
            no_js.close()
            context.close()
            check_artwork_features(browser, args.url, output)
            check_hover_features(browser, args.url, output)
        finally:
            browser.close()
    assert not errors, '\n'.join(errors)
    print(f'PASS: {checks} locale/viewport/page checks; {len(targets)} internal links and anchors; language/page/fragment switching; localized copy feedback; keyboard preview; both original artworks visible and uncropped; no-JS navigation; no console/resource/CSP errors.')
    print(f'Screenshots: {output}')


if __name__ == '__main__':
    main()
