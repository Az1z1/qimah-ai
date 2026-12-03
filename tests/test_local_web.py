import pytest

from qimah import local_web as local
from qimah.web_sources import WebSourceError


def test_local_reader_checks_robots_then_only_reads_requested_page(monkeypatch):
    paths = []
    def fetch(host, address, path, **kw):
        paths.append((host, address, path))
        return "User-agent: *\nDisallow: /elsewhere\n" if kw.get("robots") else "<main>Sample page</main>"
    monkeypatch.setattr(local, "local_reader_available", lambda: True)
    monkeypatch.setattr(local, "validate_public_url", lambda url: ("example.com", 443, "93.184.215.14"))
    monkeypatch.setattr(local, "_fetch_text", fetch)
    monkeypatch.setattr(local, "_convert_html", lambda html, url: html.removeprefix("<main>").removesuffix("</main>"))
    assert local.read_local_reference("https://example.com/a") == "Sample page"
    assert [p[2] for p in paths] == ["/robots.txt", "/a"]
    paths.clear()
    with pytest.raises(WebSourceError, match="robots"):
        local.read_local_reference("https://example.com/elsewhere")
    assert [p[2] for p in paths] == ["/robots.txt"]


def test_local_reader_does_not_fetch_parameterized_urls(monkeypatch):
    monkeypatch.setattr(local, "local_reader_available", lambda: True)
    def never(*args, **kwargs):
        pytest.fail("Unsafe URL must not reach network")
    monkeypatch.setattr(local, "_fetch_text", never)
    for url in ("https://example.com/a?query=1", "https://example.com/a#fragment"):
        with pytest.raises(WebSourceError, match="public HTTPS"):
            local.read_local_reference(url)
