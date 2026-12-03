import base64
import importlib.util
from pathlib import Path

import pytest
from starlette.testclient import TestClient


@pytest.fixture
def server():
    path = Path(__file__).resolve().parents[1] / "qimah-v2" / "server.py"
    spec = importlib.util.spec_from_file_location("qimah_v2_server", path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def client(server):
    return TestClient(server.app, base_url="http://127.0.0.1:8502")


def test_v2_published_workflow_and_both_html_reports(server):
    c = client(server)
    assert c.get("/").status_code == 200 and c.get("/assets/logo.svg").status_code == 200
    res = c.post("/api/analyze", json={"source": "public"}).json()
    result = res["result"]
    assert len(result["trace"]) == 6
    assert result["connectivity_trends"][-1]["year"] == 2024
    assert "dataframe" not in result["datasets"][0]
    assert 'dir="rtl"' in res["variants"]["ar"]["html"]
    assert 'dir="ltr"' in res["variants"]["en"]["html"]
    assert "data.worldbank.org" in res["variants"]["ar"]["html"]


def test_v2_upload_stays_unverified_and_not_raw(server):
    c = client(server)
    raw = base64.b64encode(b"region,year\nRiyadh,2024\n").decode()
    res = c.post("/api/analyze", json={"source": "upload", "filename": "sample.csv", "file": raw})
    assert res.status_code == 200
    result = res.json()["result"]
    assert result["profiles"][0]["rows"] == 1
    assert not result["datasets"][0]["public_snapshot"]
    assert not result["connectivity_trends"]


def test_v2_references_require_consent_and_use_requested_reader(server, monkeypatch):
    c = client(server)
    calls = []
    def local(url):
        calls.append(url)
        return "Local output"
    monkeypatch.setattr(server, "read_local_reference", local)
    request = {"engine":"local","url":"https://example.com/"}
    assert c.post("/api/reference", json=request).status_code == 422 and not calls
    res = c.post("/api/reference", json={**request, "consent":True})
    assert res.json()["text"]=="Local output" and calls==[request["url"]]


def test_v2_model_action_requires_explicit_consent(server):
    c = client(server)
    assert c.post("/api/review", json={"consent":False}).status_code == 422


def test_v2_economics_endpoint(server):
    c = client(server)
    res = c.post("/api/economics", json={"customers":100,"price":500,"adoption":40,"monthly_cost":10000})
    assert res.json()["base"]["monthly_net_benefit"] == 10000
    assert c.post("/api/economics", json={"adoption":150}).status_code == 422


def test_v2_hosted_reference_requires_consent_and_keeps_key_server_side(server, monkeypatch):
    c = client(server)
    calls = []
    monkeypatch.setattr(server, "settings", lambda: {"FIRECRAWL_API_KEY": "fixture-token"})
    def hosted(url, key):
        calls.append((url, key))
        return "Public reference"
    monkeypatch.setattr(server, "read_public_reference", hosted)
    request = {"engine": "firecrawl", "url": "https://example.com/"}
    assert c.get("/api/settings").json()["firecrawl"] is True
    assert "fixture-token" not in c.get("/api/settings").text
    assert c.post("/api/reference", json=request).status_code == 422 and not calls
    response = c.post("/api/reference", json={**request, "consent": True})
    assert response.json()["text"] == "Public reference"
    assert "fixture-token" not in response.text
    assert calls == [(request["url"], "fixture-token")]
