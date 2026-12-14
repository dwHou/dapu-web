"""Browser acceptance against a local production build; no external sites are visited."""

from __future__ import annotations

import argparse
from pathlib import Path
from urllib.parse import urljoin, urlparse

from playwright.sync_api import expect, sync_playwright


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--url", default="http://127.0.0.1:4321/dapu-web/")
    args = parser.parse_args()
    url = urlparse(args.url)
    if (url.scheme != "http" or url.hostname not in {"127.0.0.1", "localhost"}
            or url.username or url.password or url.query or url.fragment
            or url.path not in {"/dapu/", "/dapu-web/"} or not url.port):
        parser.error("--url must be a local HTTP preview at /dapu-web/ or /dapu/ with an explicit port")

    output = Path(__file__).resolve().parent.parent / "test-results"
    output.mkdir(exist_ok=True)
    errors: list[str] = []
    checked_pages = 0
    checked_links: set[str] = set()

    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(channel="chrome", headless=True)
        try:
            context = browser.new_context(reduced_motion="reduce")
            page = context.new_page()
            page.on("pageerror", lambda error: errors.append(str(error)))
            page.on("console", lambda message: errors.append(message.text) if message.type == "error" else None)
            page.on("response", lambda response: errors.append(f"HTTP {response.status}: {response.url}") if response.status >= 400 else None)
            page.on("requestfailed", lambda request: errors.append(f"Failed request: {request.url}"))

            for width in [1440, 1024, 768, 390, 320]:
                page.set_viewport_size({"width": width, "height": 960})
                for route in ["", "learn/", "docs/", "community/", "cases/avatarforever/"]:
                    response = page.goto(urljoin(args.url, route), wait_until="networkidle")
                    assert response and response.status == 200, route
                    expect(page.locator("h1")).to_have_count(1)
                    expect(page.locator('nav[aria-label="主导航"] a[aria-current="page"]')).to_have_count(1)
                    assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth"), (width, route, "horizontal overflow")
                    assert page.locator('meta[http-equiv="Content-Security-Policy"]').count() == 1
                    for link in page.locator('a[href]').evaluate_all("links => links.map(link => link.getAttribute('href'))"):
                        assert link and not link.startswith(("javascript:", "http://")), link
                        if link.startswith(url.path) or link.startswith("#"):
                            checked_links.add(urljoin(page.url, link))
                    for img in page.locator("img").all():
                        img.scroll_into_view_if_needed()
                        expect(img).to_be_visible()
                        expect(img).to_have_js_property("complete", True)
                        assert img.evaluate("image => image.naturalWidth > 0"), img.get_attribute("src")
                    if route in {"", "learn/"}:
                        tabs = page.get_by_role("tab")
                        expect(tabs).to_have_count(4)
                        for index in range(4):
                            tabs.nth(index).click()
                            expect(tabs.nth(index)).to_have_attribute("aria-selected", "true")
                            expect(page.locator('[role="tabpanel"]:visible')).to_have_count(1)
                            expect(page.locator(f"#step-panel-{index}")).to_be_visible()
                            expect(page.locator('[data-preview-count]')).to_have_text(f"0{index + 1} / 04")
                        tabs.nth(3).press("Home")
                        expect(tabs.nth(0)).to_be_focused()
                        tabs.nth(0).press("ArrowDown")
                        expect(tabs.nth(1)).to_be_focused()
                        tabs.nth(1).press("End")
                        expect(tabs.nth(3)).to_be_focused()
                        tabs.nth(3).press("ArrowDown")
                        expect(tabs.nth(0)).to_be_focused()
                    if width in {1440, 390}:
                        page.evaluate("document.activeElement?.blur(); window.scrollTo(0, 0)")
                        name = route.strip('/').replace('/', '-') or 'home'
                        page.screenshot(path=str(output / f"{name}-{width}.png"), full_page=True)
                        if route == "" and width == 1440:
                            page.screenshot(path=str(output / "home-desktop.png"))
                    checked_pages += 1

            # Verify actual local page/anchor targets rather than only URL strings.
            for target in sorted(checked_links):
                parsed = urlparse(target)
                assert parsed.netloc == url.netloc and parsed.path.startswith(url.path)
                response = page.goto(target, wait_until="networkidle")
                if response is not None:
                    assert response.status == 200, target
                else:
                    assert page.url == target, target  # Same-document fragment navigation.
                if parsed.fragment:
                    assert page.locator(f'[id="{parsed.fragment}"]').count() == 1, target

            # Exercise clipboard success and failure without changing the user's clipboard.
            copied = browser.new_context()
            copied.add_init_script("Object.defineProperty(navigator, 'clipboard', {value: {writeText: async value => {window.copiedText = value}}})")
            copied_page = copied.new_page()
            copied_page.goto(urljoin(args.url, "docs/"), wait_until="networkidle")
            copied_command = copied_page.locator('[data-command]').first
            copied_command.get_by_role("button").click()
            expect(copied_command.get_by_role("status")).to_have_text("命令已复制")
            assert copied_page.evaluate("window.copiedText") == copied_command.locator("code").inner_text()
            copied.close()

            fallback = browser.new_context()
            fallback.add_init_script("Object.defineProperty(navigator, 'clipboard', {value: undefined})")
            fallback_page = fallback.new_page()
            fallback_page.goto(urljoin(args.url, "docs/"), wait_until="networkidle")
            first_command = fallback_page.locator('[data-command]').first
            first_command.get_by_role("button").click()
            expect(first_command.get_by_role("status")).to_have_text("请选中下方命令手动复制")
            fallback.close()

            # No JavaScript: initial lesson and ordinary navigation still work.
            offline = browser.new_context(java_script_enabled=False)
            offline_page = offline.new_page()
            offline_page.goto(args.url, wait_until="networkidle")
            expect(offline_page.locator("#step-panel-0")).to_be_visible()
            expect(offline_page.locator(".no-script-note")).to_be_visible()
            offline_page.get_by_role("navigation", name="主导航").get_by_role("link", name="文档", exact=True).click()
            expect(offline_page.locator("#quickstart")).to_be_visible()
            offline.close()
            context.close()
        finally:
            browser.close()

    assert not errors, "\n".join(errors)
    print(f"PASS: {checked_pages} viewport/page checks, {len(checked_links)} internal links/anchors, mouse/keyboard preview, clipboard fallback, no-JS navigation; no console/resource errors.")
    print(f"Screenshots: {output}")


if __name__ == "__main__":
    main()
