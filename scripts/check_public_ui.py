"""Smoke-test the public-only QIMAH surface, locally or at its HTTPS URL."""
from argparse import ArgumentParser

from playwright.sync_api import expect, sync_playwright


def check(browser, url, mobile, english):
    page = browser.new_page(viewport={"width": 390 if mobile else 1365, "height": 844 if mobile else 900},
                            is_mobile=mobile, has_touch=mobile, reduced_motion="reduce")
    page.set_default_timeout(20000)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    response = page.goto(url.split("#", 1)[0] + "#factory", wait_until="domcontentloaded", timeout=60000)
    assert response.ok
    expect(page.locator("html")).to_have_attribute("data-qimah-mode", "public")
    if english:
        page.locator("#lang").click()
    expect(page.locator("html")).to_have_attribute("dir", "ltr" if english else "rtl")
    expect(page.locator("#factory-use-data")).to_be_hidden()
    expect(page.locator("[name=scope] option[value=regional]")).to_have_count(0)
    expect(page.locator("#factory-build")).to_be_in_viewport(ratio=1)
    page.locator("#factory-build").click()
    expect(page.locator(".factory-trend-caption")).to_contain_text("44.07")
    with page.expect_download() as download:
        page.locator("#factory-download").click()
    assert "44.07" in download.value.path().read_text(encoding="utf-8")
    page.locator(".factory-scope-choices summary").click()
    page.locator("[name=scope]").select_option("metadata_demo")
    page.locator("#factory-build").click()
    expect(page.locator(".factory-board")).to_have_attribute("data-decision", "needs_evidence")
    expect(page.locator("#factory-chart, #factory-download")).to_have_count(0)
    page.locator("[name=scope]").select_option("traffic_demo")
    page.locator("#factory-build").click()
    expect(page.locator("#factory-year")).to_be_visible()
    expect(page.locator("#factory-download")).to_have_count(0)
    for tab in ("overview", "sources", "lab", "economics", "report", "settings"):
        link = page.locator(f'#nav a[href="#{tab}"]')
        if not link.is_visible():
            page.locator("#nav .more-nav summary").click()
        expect(link).to_be_visible()
        link.click()
        expect(page.locator("main h1")).to_be_visible()
        expect(page.locator("#upload-form, #url-form, #ref-form, #review-form")).to_have_count(0)
        assert page.evaluate("document.documentElement.scrollWidth === innerWidth"), tab
    assert not errors, errors
    page.close()
    print(f"{'EN' if english else 'AR'} / {'390 px' if mobile else '1365 px'}: passed")


if __name__ == "__main__":
    cli = ArgumentParser(description=__doc__)
    cli.add_argument("url")
    cli.add_argument("--chromium")
    args = cli.parse_args()
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=args.chromium)
        for mobile in (True, False):
            for english in (False, True):
                check(browser, args.url, mobile, english)
        browser.close()
