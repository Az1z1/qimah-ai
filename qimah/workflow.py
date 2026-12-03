from __future__ import annotations

from datetime import datetime, timezone
from itertools import combinations
from math import isfinite
from time import perf_counter
from typing import Any, TypedDict

import pandas as pd
from langgraph.graph import END, START, StateGraph

from .governance import screen
from .scoring import score_opportunity


class AnalysisState(TypedDict, total=False):
    datasets: list[dict]
    objective: str
    max_retries: int
    retries: int
    trace: list[dict]
    profiles: list[dict]
    relationships: list[dict]
    regional_comparison: list[dict]
    connectivity_trends: list[dict]
    opportunities: list[dict]
    findings: list[dict]
    status: str
    started: float


def _event(state: AnalysisState, agent: str, detail: str) -> list[dict]:
    return [*state.get('trace', []), {'agent': agent, 'status': 'completed', 'detail': detail,
        'timestamp': datetime.now(timezone.utc).isoformat(),
        'elapsed_seconds': round(perf_counter() - state['started'], 3)}]


def _frame(dataset: dict) -> pd.DataFrame:
    frame = dataset.get('dataframe')
    if frame is None:
        frame = dataset.get('df')
    return frame if isinstance(frame, pd.DataFrame) else pd.DataFrame()


def coordinator(state: AnalysisState) -> dict:
    return {'trace': _event(state, 'Coordinator', 'Plan: profile, discover, evaluate, screen and verify.'), 'retries': 0}


def profile(state: AnalysisState) -> dict:
    profiles = []
    for item in state['datasets']:
        df = _frame(item)
        cells = df.size
        profiles.append({'name': item.get('name', 'Dataset'), 'rows': len(df),
            'columns': [str(c) for c in df.columns], 'missing_cells': int(df.isna().sum().sum()),
            'missing_percent': round(float(df.isna().sum().sum() / cells * 100), 1) if cells else 0,
            'duplicate_rows': int(df.duplicated().sum()) if not df.empty else 0,
            'source_url': item.get('source_url', ''), 'license': item.get('license', '')})
    relationships = []
    for a, b in combinations(state['datasets'], 2):
        left, right = _frame(a), _frame(b)
        common = set(left.columns) & set(right.columns)
        for key in sorted(common, key=str):
            if str(key).lower() not in {'region', 'region_name', 'year', 'المنطقة', 'السنة'}:
                continue
            lv = set(left[key].dropna().astype(str).str.strip())
            rv = set(right[key].dropna().astype(str).str.strip())
            overlap = len(lv & rv)
            relationships.append({'left': a.get('name'), 'right': b.get('name'), 'key': str(key),
                                  'matching_values': overlap, 'status': 'candidate; validate grain and time coverage'})
    usable = [p for p in profiles if p['rows'] > 0 and p['columns']]
    status = 'ready' if usable else 'insufficient_data'
    return {'profiles': profiles, 'relationships': relationships, 'status': status,
            'trace': _event(state, 'Data Discovery and Quality', f'Profiled {len(profiles)} datasets; {len(relationships)} candidate relationships.')}


def _regional_comparison(datasets: list[dict]) -> list[dict]:
    """Compare explicitly compatible tables without guessing their aggregation or grain."""
    keys = ["region", "year"]
    selected: dict[str, pd.DataFrame] = {}
    sources: dict[str, bool] = {}
    frames = [(dataset, _frame(dataset)) for dataset in datasets]
    for metric in ("population", "service_centers"):
        candidates = [(dataset, frame) for dataset, frame in frames if set([*keys, metric]).issubset(frame.columns)]
        if len(candidates) != 1:
            return []
        dataset, data = candidates[0]
        sources[metric] = bool(dataset.get("synthetic"))
        frame = data[[*keys, metric]].copy()
        frame["region"] = frame["region"].astype("string").str.strip()
        frame["year"] = pd.to_numeric(frame["year"], errors="coerce")
        frame[metric] = pd.to_numeric(frame[metric], errors="coerce")
        frame = frame.dropna()
        frame = frame[
            (frame["region"] != "") & frame["year"].map(isfinite)
            & (frame["year"] % 1 == 0) & frame[metric].map(isfinite)
            & (frame[metric] % 1 == 0) & (frame[metric] >= (1 if metric == "population" else 0))
        ].copy()
        frame["region_key"] = frame["region"].str.casefold()
        if frame.duplicated(["region_key", "year"]).any():
            return []
        selected[metric] = frame
    if sources["population"] != sources["service_centers"]:
        return []
    joined = selected["population"].merge(
        selected["service_centers"].drop(columns="region"),
        on=["region_key", "year"], validate="one_to_one",
    )
    rows = [
        {"region": str(row.region), "year": int(row.year), "population": int(row.population),
         "service_centers": int(row.service_centers),
         "centers_per_100k": round(100_000 * row.service_centers / row.population, 3)}
        for row in joined.itertuples(index=False)
    ]
    return sorted(rows, key=lambda row: (row["year"], row["centers_per_100k"], row["region"]))


def _connectivity_trends(datasets: list[dict]) -> list[dict]:
    metrics = ("internet_users_pct", "fixed_broadband_per_100", "mobile_subscriptions_per_100")
    combined = None
    for metric in metrics:
        candidates = [
            frame for dataset in datasets if dataset.get("public_snapshot")
            for frame in [_frame(dataset)] if {"year", metric}.issubset(frame.columns)
        ]
        if len(candidates) != 1:
            return []
        frame = candidates[0][["year", metric]].dropna()
        if frame["year"].duplicated().any():
            return []
        combined = frame if combined is None else combined.merge(frame, on="year", validate="one_to_one")
    return [
        {"year": int(record["year"]), **{metric: round(float(record[metric]), 4) for metric in metrics}}
        for record in combined.sort_values("year").to_dict("records")
    ]


def discover(state: AnalysisState) -> dict:
    usable = [p for p in state['profiles'] if p['rows'] > 0 and p['columns']]
    names = [p['name'] for p in usable]
    evidence = [{'dataset': p['name'], 'source_url': p['source_url'], 'rows': p['rows'], 'columns': p['columns']} for p in usable]
    op = {'name': 'Dataset readiness and decision-support review',
          'problem': 'Decision makers need to assess the available evidence before investing in services.',
          'beneficiaries': 'Data offices and service planners',
          'customers': 'Public-sector planners; demand remains unvalidated',
          'datasets': names, 'evidence': evidence, 'relationships': [r for r in state.get('relationships', []) if state.get('retries', 0) == 0 or r['matching_values'] > 0],
          'product': 'A decision-support view of available records, coverage, and quality gaps',
          'economic_value': 'Not established; use the scenario simulator for assumptions.',
          'public_value': 'Potentially improves evidence availability for planning.',
          'commercialization_model': 'Value-added analytics service; demand and permissions require validation.',
          'estimated_costs': 'Not established', 'assumptions': ['A decision need exists; validate through user research.'],
          'governance_concerns': ['Verify license, intended use and privacy with data owners.'],
          'data_gaps': ['Market demand, geographic granularity, update frequency, and permissions require validation.'],
          'complexity': 'To be assessed', 'confidence': 'Low',
          'next_steps': ['Confirm source licenses and time alignment.', 'Interview intended users and validate demand.'],
          'why': 'Selected datasets provide measurable records and schema, but do not establish unmet demand.',
          'national_value': 'Supports evaluation of data readiness for evidence-based services.',
          'mode': 'Deterministic demonstration; no AI-generated claims'}
    comparison = _regional_comparison(state["datasets"])
    if comparison:
        op["name"] = "Regional service coverage review"
        op["product"] = "A same-year comparison of service centers per 100,000 residents by region."
        op["why"] = "The tables share region and year. The observed rates do not establish demand, capacity, or disparities."
    connectivity = _connectivity_trends(state["datasets"])
    opportunities = [op]
    if connectivity:
        opportunities.append({
            **op,
            "name": "Digital service channel readiness assessment",
            "problem": "Service planners need measured connectivity and user-level evidence before selecting digital channels.",
            "product": "A connectivity trend view and a test plan for mobile and low-bandwidth service journeys.",
            "customers": "Digital-service teams; demand and willingness to pay remain unvalidated.",
            "why": "ITU national indicators provide a connectivity baseline, not regional inclusion, accessibility, or demand data.",
            "data_gaps": ["Regional coverage, device access, user outcomes, and task-specific adoption."],
            "next_steps": ["Measure completion rates by channel and region before committing to a service design."],
            "mode": "Deterministic analytical assessment using attributed real data; not an LLM result",
        })
    return {"opportunities": opportunities, "regional_comparison": comparison, "connectivity_trends": connectivity,
            "trace": _event(state, "Opportunity Discovery", f"Proposed {len(opportunities)} exploratory use cases; {len(comparison)} comparable region-years and {len(connectivity)} national observations.")}


def economic(state: AnalysisState) -> dict:
    opportunities = [{**o, 'economic_assessment': 'No demand or financial figures verified. Enter assumptions in the simulator.'} for o in state['opportunities']]
    return {'opportunities': opportunities, 'trace': _event(state, 'Economic Analysis', 'Flagged market and cost assumptions for validation.')}


def governance(state: AnalysisState) -> dict:
    findings = screen(state['datasets'])
    return {'findings': findings, 'trace': _event(state, 'Governance', f'Screened {len(findings)} datasets; human review remains necessary.')}


def verify(state: AnalysisState) -> dict:
    blocked = any(f['status'] == 'Restricted or blocked' for f in state['findings'])
    unsupported_join = any(r['matching_values'] == 0 for o in state['opportunities'] for r in o.get('relationships', []))
    if unsupported_join and state.get('retries', 0) < state.get('max_retries', 0):
        return {'status': 'reanalyze', 'retries': state.get('retries', 0) + 1,
                'trace': _event(state, 'Verification', 'A candidate relationship has zero matching keys; requesting targeted reanalysis.')}
    opportunities = []
    for o in state['opportunities']:
        # A provided URL is not proof of source authenticity or permission.
        evidence_score = 0
        readiness = sum(max(0, 100 - p['missing_percent']) for p in state['profiles']) / max(1, len(state['profiles']))
        gate = 'Restricted or blocked' if blocked else 'Additional evidence required'
        scoring = score_opportunity({'economic_potential': 0, 'market_demand': 0,
            'data_readiness': readiness, 'public_value': 20, 'feasibility': 20,
            'evidence_confidence': evidence_score}, governance_status=gate)
        opportunities.append({**o, 'score': scoring['score'], 'scoring': scoring,
            'governance_status': gate, 'eligible': False,
            'verification': 'Insufficient relationship evidence; review required.' if unsupported_join else 'Exploratory only; URLs, rights, market demand and benefits require independent verification before recommendation.'})
    return {'opportunities': opportunities, 'status': 'blocked' if blocked else 'insufficient_evidence' if unsupported_join else 'completed',
            'trace': _event(state, 'Verification', 'Checked provenance and applied the governance gate; unsupported demand scores zero.')}


def run_analysis(datasets: list[dict], objective: str = '', max_retries: int = 2) -> dict[str, Any]:
    """Run a bounded, deterministic six-step graph; uploaded content is never executed."""
    if not isinstance(datasets, list) or len(datasets) > 20:
        raise ValueError('Select at most 20 datasets')
    graph = StateGraph(AnalysisState)
    for name, fn in [('coordinator', coordinator), ('profile', profile), ('discover', discover),
                     ('economic', economic), ('governance', governance), ('verify', verify)]:
        graph.add_node(name, fn)
    graph.add_edge(START, 'coordinator')
    graph.add_edge('coordinator', 'profile')
    graph.add_conditional_edges('profile', lambda s: 'discover' if s['status'] == 'ready' else END)
    graph.add_edge('discover', 'economic')
    graph.add_edge('economic', 'governance')
    graph.add_edge('governance', 'verify')
    graph.add_conditional_edges('verify', lambda s: 'discover' if s['status'] == 'reanalyze' else END)
    return graph.compile().invoke({'datasets': datasets, 'objective': str(objective)[:500],
        'max_retries': max(0, min(int(max_retries), 2)), 'retries': 0, 'trace': [],
        'opportunities': [], 'findings': [], 'started': perf_counter()})
