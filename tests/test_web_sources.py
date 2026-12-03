import json

import httpx
import pytest

from qimah import web_sources as ws


def configure(monkeypatch, handler):
    real_client = httpx.Client
    monkeypatch.setattr(ws, "validate_public_url", lambda url: None)
    monkeypatch.setattr(ws.httpx, "Client", lambda **kw: real_client(transport=httpx.MockTransport(handler), **kw))


def test_firecrawl_request_and_text_cap(monkeypatch):
    def respond(request):
        assert str(request.url) == ws.ENDPOINT
        assert request.headers["Authorization"] == "Bearer fixture-token"
        assert json.loads(request.content) == {
            "url": ws.PROBE_URL, "formats": ["markdown"], "onlyMainContent": True, "timeout": 20000,
        }
        return httpx.Response(200, json={"success": True, "data": {"markdown": "x" * 14000, "metadata": {"statusCode": 200}}})
    configure(monkeypatch, respond)
    assert len(ws.read_public_reference(ws.PROBE_URL, "fixture-token")) == ws.MAX_PREVIEW_CHARS


def test_firecrawl_refuses_non_public_or_parameterized_links(monkeypatch):
    def reject(url):
        raise ValueError("not public")
    monkeypatch.setattr(ws, "validate_public_url", reject)
    for url in ("https://localhost/", "https://example.com/?q=data", "https://example.com/#fragment"):
        with pytest.raises(ws.WebSourceError, match="public HTTPS"):
            ws.read_public_reference(url, "fixture-token")


def test_firecrawl_does_not_expose_api_error_body(monkeypatch):
    configure(monkeypatch, lambda req: httpx.Response(401, text="sensitive upstream detail"))
    with pytest.raises(ws.WebSourceError, match="rejected the key") as error:
        ws.read_public_reference(ws.PROBE_URL, "fixture-token")
    assert "sensitive" not in str(error.value)


def test_firecrawl_rejects_missing_content_even_on_http_200(monkeypatch):
    configure(monkeypatch, lambda req: httpx.Response(200, json={"success": True, "data": {"markdown": "not a successful page", "metadata": {"statusCode": 404}}}))
    with pytest.raises(ws.WebSourceError, match="readable page text"):
        ws.read_public_reference(ws.PROBE_URL, "fixture-token")
