import pandas as pd
import pytest

from qimah.economics import simulate
from qimah.governance import screen
from qimah.scoring import DEFAULT_WEIGHTS, score_opportunity
from qimah.workflow import run_analysis


def dataset(name="Population", classification="public"):
    return {"name": name, "dataframe": pd.DataFrame({"region": ["Riyadh", "Makkah"], "value": [5, 3]}), "source_url": "https://example.org/data.csv", "license": "terms to verify", "classification": classification}


def test_simulator_profit_roi_and_payback():
    result = simulate(100, 100, 0.5, 10000, 1000, 0, 12)
    assert result["monthly_revenue"] == 5000
    assert result["annual_revenue"] == 60000
    assert result["profit"] == 38000
    assert result["roi"] == pytest.approx(38000 / 22000 * 100)
    assert result["payback_month"] == 2.5


def test_negative_monthly_margin_never_breaks_even():
    assert simulate(0, 100, 0, 10000, 1000, 0, 12)["break_even_month"] is None


@pytest.mark.parametrize("adoption", [-0.1, 1.1])
def test_invalid_adoption_is_rejected(adoption):
    with pytest.raises(ValueError):
        simulate(10, 100, adoption, 1000, 100, 0, 12)


def test_unknown_evidence_scores_zero():
    scores = {key: 100 for key in DEFAULT_WEIGHTS}
    scores["market_demand"] = None
    result = score_opportunity(scores)
    assert result["score"] == 80
    assert result["criteria"]["market_demand"] == 0


def test_restricted_gate_overrides_high_score():
    scores = {key: 100 for key in DEFAULT_WEIGHTS}
    result = score_opportunity(scores, governance_status="Restricted or blocked")
    assert result["score"] == 100
    assert not result["eligible"]
    assert screen([dataset(classification="restricted")])[0]["status"] == "Restricted or blocked"


def test_workflow_stops_safely_without_data():
    result = run_analysis([])
    assert result["status"] == "insufficient_data"
    assert not result["opportunities"]
    assert len(result["trace"]) == 2


def test_workflow_traces_agents_and_evidence():
    result = run_analysis([dataset(), dataset("Commerce")])
    assert result["status"] == "completed"
    assert len(result["trace"]) == 6
    assert result["opportunities"][0]["evidence"][0]["source_url"] == "https://example.org/data.csv"
    assert result["opportunities"][0]["scoring"]["criteria"]["market_demand"] == 0
    assert result["relationships"][0]["matching_values"] == 2


def test_workflow_restricted_data_blocks_recommendation():
    result = run_analysis([dataset(classification="restricted")])
    assert result["status"] == "blocked"
    assert not result["opportunities"][0]["eligible"]


def test_workflow_rejects_too_many_inputs():
    with pytest.raises(ValueError):
        run_analysis([dataset()] * 21)


def test_unsupported_relationship_retries_and_discards_unmatched_join():
    left = dataset("A")
    right = dataset("B")
    right["dataframe"] = pd.DataFrame({"region": ["Asir"], "value": [1]})
    result = run_analysis([left, right], max_retries=2)
    assert result["retries"] == 1
    assert result["opportunities"][0]["relationships"] == []
    assert not result["opportunities"][0]["eligible"]


def test_unsupported_relationship_is_flagged_if_retry_disabled():
    left = dataset("A")
    right = dataset("B")
    right["dataframe"] = pd.DataFrame({"region": ["Asir"], "value": [1]})
    result = run_analysis([left, right], max_retries=0)
    assert result["status"] == "insufficient_evidence"
    assert not result["opportunities"][0]["eligible"]


def test_regional_comparison_matches_same_year_and_rejects_ambiguous_grain():
    population = dataset("Population")
    population["dataframe"] = pd.DataFrame({
        "region": ["Riyadh", "Riyadh", "Asir"], "year": [2023, 2024, 2024],
        "population": [70_000, 100_000, 0],
    })
    services = dataset("Services")
    services["dataframe"] = pd.DataFrame({
        "region": [" riyadh ", "ASIR", "Makkah"], "year": [2024, 2024, 2024],
        "service_centers": [4, 2, 9],
    })
    rows = run_analysis([population, services])["regional_comparison"]
    assert rows == [{"region": "Riyadh", "year": 2024, "population": 100000,
         "service_centers": 4, "centers_per_100k": 4.0}]
    services["synthetic"] = True
    assert not run_analysis([population, services])["regional_comparison"]
    services["synthetic"] = False
    services["dataframe"] = pd.concat([services["dataframe"], services["dataframe"]])
    assert not run_analysis([population, services])["regional_comparison"]
