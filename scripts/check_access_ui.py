"""Test the discovery entry point on local or public QIMAH."""
from argparse import ArgumentParser
from playwright.sync_api import expect, sync_playwright


def check(browser, url, width, locale, ignore_https_errors=False):
    page = browser.new_page(
        viewport={"width": width, "height": 900}, reduced_motion="reduce",
        ignore_https_errors=ignore_https_errors
    )
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(url, wait_until="domcontentloaded")
    if locale == "en":
        page.locator("#lang").click()
    expect(page.locator("html")).to_have_attribute("dir", "rtl" if locale == "ar" else "ltr")
    expect(page.locator('#nav a[href="#overview"]')).to_have_attribute("aria-current", "page")
    expect(page.locator("#access-result")).to_have_count(0)
    page.locator("#access-start").click()
    expect(page.locator("#access-case")).to_be_focused()
    page.locator("#access-form button").click()
    result = page.locator("#access-result")
    expect(result).to_be_focused()
    expect(result.locator("h2")).to_contain_text("B")
    expect(result.locator("p strong")).to_have_text("٣" if locale == "ar" else "3")
    expect(result.locator("svg line")).to_have_count(3)
    page.locator("#access-form select").select_option("1200")
    page.locator("#access-form button").click()
    expect(result.locator("h2")).to_contain_text("C")
    expect(result.locator("p strong")).to_have_text("٢" if locale == "ar" else "2")
    expect(result.locator("svg line")).to_have_count(2)
    page.locator("#access-result details summary").click()
    expect(page.locator("#access-result details li")).to_have_count(7)
    assert page.evaluate("document.documentElement.scrollWidth === innerWidth"), (width, locale)
    assert not errors, errors
    page.close()
    print(f"{locale} {width}px: entry, keyboard focus, ranking, recalculation and layout OK")


if __name__ == "__main__":
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--url", default="http://127.0.0.1:8502/")
    parser.add_argument("--chromium", help="Local Chromium executable")
    parser.add_argument("--cloud-test-proxy-certificate", action="store_true",
                        help="Test hosts only: allow this browser's cloud inspection proxy certificate")
    args = parser.parse_args()
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=args.chromium)
        for width in (320, 390, 1365):
            for locale in ("ar", "en"):
                check(browser, args.url, width, locale, args.cloud_test_proxy_certificate)
        browser.close()
