
from qimah.decision_brief import build_brief, export_html, safe_source_url


def real_result():
    return {
        "status": "ok",
        "objective": "Compare access and inclusion",
        "datasets": [{
            "name": "ITU WDI",
            "publisher": "World Bank WDI",
            "source_url": "https://data.worldbank.org/indicator/IT.NET.USER.ZS",
            "retrieved_at": "2026-12-03",
            "provider_updated_at": "2026-11-11",
            "license": "CC BY 4.0",
            "public_snapshot": True,
        }],
        "connectivity_trends": [
            {"year": 2023, "internet_users_pct": 98, "fixed_broadband_per_100": 43.5, "mobile_subscriptions_per_100": 153.5},
            {"year": 2024, "internet_users_pct": 100, "fixed_broadband_per_100": 44.07, "mobile_subscriptions_per_100": 159.54},
        ],
    }


def test_offline_exports_bilingual_accessible_figures_dates_and_sources():
    english = build_brief(real_result())
    assert english["year"] == 2024
    assert english["metrics"][0]["value"] == "100.00%"
    assert "completion" in english["action"]
    for ar in (False, True):
        content = export_html(build_brief(real_result(), ar=ar))
        assert ('lang="ar" dir="rtl"' if ar else 'lang="en" dir="ltr"') in content
        assert "2026-12-03" in content and "2026-11-11" in content
        assert "CC BY 4.0" in content and "data.worldbank.org" in content
        assert "159.54" in content and "<svg" in content
        assert "<script" not in content and 'src=' not in content


def test_blocked_and_unverified_inputs_do_not_become_verified_sources_or_html():
    raw = {"status": "blocked", "objective": "<script>prompt</script>", "datasets": [{
        "name": "<img src=x>", "source_url": "javascript:alert(1)", "synthetic": True,
    }]}
    brief = build_brief(raw)
    assert brief["is_synthetic"] and not brief["metrics"]
    assert brief["headline"].startswith("Hold use")
    assert not brief["sources"][0]["verified"] and not brief["sources"][0]["url"]
    content = export_html(brief)
    assert "<script" not in content and "<img" not in content
    assert "&lt;img src=x&gt;" in content
    assert not safe_source_url("https://user@official.example/")
    assert not safe_source_url("https://www.example.com/a\\b")
    assert safe_source_url("https://data.worldbank.org/indicator")
