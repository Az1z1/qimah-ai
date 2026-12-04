from starlette.testclient import TestClient

from public_web import app


client = TestClient(app, base_url="https://qimah-demo.vercel.app")


def test_public_deployment_has_explicit_boundaries():
    page = client.get("/")
    assert page.status_code == 200
    assert 'data-qimah-mode="public"' in page.text
    assert "frame-ancestors 'none'" in page.headers["Content-Security-Policy"]
    assert client.get("/static/desk.js").is_success
    assert client.get("/assets/logo.svg").is_success
    assert client.get("/healthz").json() == {"mode": "public", "status": "ok"}
    for endpoint in ("/api/reference", "/api/review"):
        assert client.post(endpoint, json={}).status_code == 404
    assert client.post("/api/analyze", json={"source": "upload"}).status_code == 422
    assert client.post("/api/analyze", json={"source": "url"}).status_code == 422
    assert client.post("/api/factory", json={"scope": "regional"}).status_code == 422
    assert client.post("/api/factory", json={"scope": "national", "signals": []}).status_code == 422
    assert client.post("/api/factory", json={"scope": "national"}, headers={"origin": "https://example.org"}).status_code == 403
    assert client.post("/api/factory", json={"scope": "national", "data": "x" * 4096}).status_code == 413
    settings = client.get("/api/settings").json()
    assert settings == {"mode": "public", "modelReady": False, "firecrawl": False, "crawl4ai": False}


def test_public_workflow_runs_real_bundled_data_and_separate_examples():
    assert client.post("/api/analyze", json={"source": "public", "lang": "en"}).json()["source"] == "public"
    national = client.post("/api/factory", json={"scope": "national"}, headers={"origin": "https://qimah-demo.vercel.app"}).json()
    assert national["factory"]["decision"] == "limited_trial"
    assert "44.07" in national["download"]["en"]
    traffic = client.post("/api/factory", json={"scope": "traffic_demo"}).json()
    assert traffic["factory"]["governance"]["synthetic"]
    assert not traffic["download"]["en"]
    mismatch = client.post("/api/factory", json={"scope": "metadata_demo"}).json()
    assert mismatch["factory"]["metadata"]["status"] == "definition_conflict"
    assert not mismatch["factory"].get("product") and not mismatch["download"]["ar"]
    assert client.post("/api/economics", json={"customers": 2, "months": 3}).status_code == 200


def test_public_ai_review_is_opt_in_and_accepts_no_private_payload(monkeypatch):
    monkeypatch.delenv("QIMAH_PUBLIC_REVIEW_BUDGET_KEY", raising=False)
    assert 'data-qimah-review="enabled"' not in client.get("/").text
    assert client.post("/api/public-review", json={"lang": "en"}).status_code == 503
    assert client.post("/api/public-review", json={"lang": "en", "prompt": "private"}).status_code == 422
    assert client.post("/api/public-review", json={"lang": ["ar"]}).status_code == 422


def test_public_model_uses_fixed_national_evidence_only_and_caches(monkeypatch):
    from qimah import public_review

    calls = []
    reply = {k: ["Example review item"] for k in public_review.SECTIONS}
    monkeypatch.setenv("QIMAH_PUBLIC_REVIEW_BUDGET_KEY", "test-only")
    monkeypatch.setattr(public_review, "_cache", {})
    monkeypatch.setattr(public_review, "_retry_at", {})

    def fake_gateway(key, lang, evidence):
        calls.append((lang, evidence))
        assert key == "test-only"
        return reply

    monkeypatch.setattr(public_review, "gateway_review", fake_gateway)
    assert 'data-qimah-review="enabled"' in client.get("/").text
    assert client.get("/api/settings").json()["modelReady"]
    first = client.post("/api/public-review", json={"lang": "en"}).json()
    second = client.post("/api/public-review", json={"lang": "en"}).json()
    assert first["review"] == reply and not first["cached"] and second["cached"]
    lang, evidence = calls[0]
    assert lang == "en" and len(calls) == 1
    assert evidence["scope"] == "Saudi Arabia national aggregates only"
    assert len(evidence["recent_observations"]) == 5
    assert evidence["recent_observations"][-1]["fixed_broadband_per_100"] == 44.0706
    assert "test-only" not in str(first)
