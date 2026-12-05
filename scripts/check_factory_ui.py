"""Run the bilingual Factory browser smoke test against a local QIMAH server."""

from argparse import ArgumentParser
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

URL = "http://127.0.0.1:8502"
MOBILE = {"width": 390, "height": 844}


def check(factory, locale, phone, output):
    page = factory.new_page(viewport=MOBILE if phone else {"width": 1365, "height": 900},
                            is_mobile=phone, has_touch=phone,
                            reduced_motion="reduce" if phone else "no-preference")
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(f"{URL}/#factory")
    if locale == "en":
        page.locator("#lang").click()
    expect(page.locator("html")).to_have_attribute("dir", "rtl" if locale == "ar" else "ltr")
    button = page.locator("#factory-build")
    expect(button).to_be_in_viewport(ratio=1)
    assert button.bounding_box()["height"] >= 44
    if output:
        page.screenshot(path=output / f"{locale}-{'phone' if phone else 'desktop'}-start.png")
    # Hold the real request until the loading state has been observed.
    held = []
    handler = lambda route: held.append(route)
    page.route("**/api/factory", handler)
    with page.expect_request("**/api/factory"):
        button.click()
    expect(page.locator("[aria-current=step]")).to_have_attribute("data-flow-step", "2")
    expect(button).to_be_disabled()
    assert len(held) == 1
    held[0].continue_()
    page.unroute("**/api/factory", handler)
    expect(page.locator("[aria-current=step]")).to_have_attribute("data-flow-step", "3")
    expect(page.locator("#factory-output")).to_be_focused()
    expect(page.locator(".factory-board")).to_have_attribute("data-decision", "limited_trial")
    expect(page.locator(".factory-trend-caption")).to_contain_text("44.07")
    if phone:
        assert page.locator(".factory-board").evaluate("(el) => getComputedStyle(el).animationName") == "none"
    page.locator(".factory-table summary").click()
    expect(page.locator(".factory-table table")).to_contain_text("2024")
    page.locator(".factory-table summary").click()
    if output:
        page.locator(".factory-board").screenshot(path=output / f"{locale}-{'phone' if phone else 'desktop'}-decision.png")
    with page.expect_download() as download:
        page.locator("#factory-download").click()
    assert "44.07" in download.value.path().read_text(encoding="utf-8")
    page.locator("#factory-open-pilot").click()
    expect(page.locator("#factory-pilot summary")).to_be_focused()
    for name, value in {"manual": "12", "prototype": "5", "claims": "10", "traceable": "8"}.items():
        page.locator(f"#pilot-form [name={name}]").fill(value)
    page.locator("#pilot-form button").click()
    expect(page.locator("#pilot-result")).to_contain_text("80%")
    page.locator(".factory-scope-choices summary").click()
    picker = page.locator("[name=scope]")
    picker.select_option("metadata_demo")
    expect(page.locator(".factory-board")).to_have_count(0)
    button.click()
    expect(page.locator(".factory-board")).to_have_attribute("data-decision", "needs_evidence")
    expect(page.locator("#factory-chart, #factory-download, #factory-pilot")).to_have_count(0)
    page.get_by_text("Agent and verification trace" if locale == "en" else "سجل الوكلاء والفحص",
                     exact=True).click()
    expect(page.locator(".factory-trace")).to_contain_text("Definition mismatch" if locale == "en" else "اختلاف التعريف")
    picker.select_option("traffic_demo")
    button.click()
    expect(page.locator("#factory-year")).to_be_visible()
    expect(page.locator("#factory-download, #factory-pilot")).to_have_count(0)
    page.locator("#factory-use-data").click()
    expect(page.locator("[name=source_id]")).to_be_focused()
    button.click()
    expect(page.locator(".factory-board")).to_have_attribute("data-decision", "blocked")
    page.locator("#factory-fix").click()
    expect(page.locator("[name=source_id]")).to_be_focused()
    page.locator("[name=source_id]").fill("ICT-2025")
    page.locator("[name=rights]").select_option("authorized_internal")
    page.locator("[name=permission]").check()
    page.locator("[name=regional_csv]").fill("region,year,internet_access_pct\nriyadh,2025,95\nmakkah,2025,90")
    page.locator("[name=metadata_csv]").fill(
        "region,year,definition,publisher,source_ref\n"
        "riyadh,2025,people_using,Example source,REF-A\n"
        "makkah,2025,people_using,Example source,REF-B"
    )
    button.click()
    expect(page.locator("#factory-year")).to_have_value("2025")
    expect(page.locator("#factory-download, #factory-open-pilot")).to_have_count(0)
    expect(page.locator(".benchmark-list")).to_contain_text("95%")
    assert page.evaluate("document.documentElement.scrollWidth === innerWidth"), "Horizontal overflow"
    assert not errors, errors
    print(f"{locale.upper()} {'390px touch/reduced motion' if phone else '1365px desktop'}: passed")
    page.close()


def check_navigation(browser, locale, phone, output):
    page = browser.new_page(viewport=MOBILE if phone else {"width": 1365, "height": 900},
                            is_mobile=phone, has_touch=phone)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(f"{URL}/#factory")
    if locale == "en":
        page.locator("#lang").click()
    expect(page.locator("#nav a")).to_have_count(7)
    for tab in ("overview", "sources", "lab", "economics", "report", "settings", "factory"):
        link = page.locator(f'#nav a[href="#{tab}"]')
        if not link.is_visible():
            more = page.locator("#nav .more-nav summary")
            expect(more).to_be_in_viewport(ratio=1)
            more.press("Enter")
            expect(link).to_be_visible()
        expect(link).to_be_in_viewport(ratio=1)
        if phone:
            assert link.bounding_box()["height"] >= 44
        link.click()
        expect(page.locator(f'#nav a[href="#{tab}"]')).to_have_attribute("aria-current", "page")
        expect(page.locator("main h1")).to_be_visible()
        assert page.evaluate("document.documentElement.scrollWidth === innerWidth"), (locale, phone, tab)
    assert not errors, errors
    if output:
        page.screenshot(path=output / f"{locale}-{'phone' if phone else 'desktop'}-all-tabs.png")
    print(f"{locale.upper()} {'phone' if phone else 'desktop'}: all seven destinations reachable")
    page.close()


if __name__ == "__main__":
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--url", default=URL)
    parser.add_argument("--chromium", help="Local Chromium executable; default uses Playwright Chromium")
    parser.add_argument("--screenshots", type=Path, help="Optional directory for synthetic/public previews")
    args = parser.parse_args()
    URL = args.url.rstrip("/")
    if args.screenshots:
        args.screenshots.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=args.chromium)
        for locale in ("ar", "en"):
            for phone in (True, False):
                check(browser, locale, phone, args.screenshots)
                check_navigation(browser, locale, phone, args.screenshots)
        for width in (320, 768, 1024):
            for locale in ("ar", "en"):
                page = browser.new_page(viewport={"width": width, "height": 844})
                page.goto(f"{URL}/#factory")
                if locale == "en":
                    page.locator("#lang").click()
                assert page.evaluate("document.documentElement.scrollWidth === innerWidth"), (width, locale, "start")
                page.locator("#factory-build").click()
                expect(page.locator(".factory-board")).to_be_visible()
                assert page.evaluate("document.documentElement.scrollWidth === innerWidth"), (width, locale, "decision")
                page.close()
            print(f"{width}px: no page-level overflow in either language")
        browser.close()
