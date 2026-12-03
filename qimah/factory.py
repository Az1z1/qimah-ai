"""Evidence-gated, local data-product factory. No automated market outreach."""
from __future__ import annotations

import csv
import json
import re
from datetime import date
from html import escape
from io import StringIO
from math import isfinite
from pathlib import Path
from time import perf_counter
from typing import Literal, TypedDict

from langgraph.graph import END, START, StateGraph
from pydantic import BaseModel, ConfigDict, Field, StrictBool, model_validator

from .economics import simulate

SANDBOX = "https://dgp.sdaia.gov.sa/wps/portal/pdp/services/dataregulatorysandbox/"
CST = "https://www.cst.gov.sa/en/knowledge-center/reports/saudi-internet-25-dashboard"
WDI = "https://data.worldbank.org/indicator/IT.NET.BBND.P2?locations=SA"
REGIONS = {
    "riyadh": "الرياض", "makkah": "مكة المكرمة", "madinah": "المدينة المنورة",
    "qassim": "القصيم", "eastern": "الشرقية", "asir": "عسير", "tabuk": "تبوك",
    "hail": "حائل", "northern_borders": "الحدود الشمالية", "jazan": "جازان",
    "najran": "نجران", "al_bahah": "الباحة", "al_jawf": "الجوف",
}
SIGNALS = (
    {"code": "policy", "ar": "أولوية تنظيمية معلنة", "en": "Published policy signal",
     "url": SANDBOX, "not": "Does not establish buyer demand or acceptance."},
    {"code": "sector", "ar": "مرجع لسياق استخدام الإنترنت", "en": "Internet usage context",
     "url": CST, "not": "Does not establish demand or permission to reuse a table."},
)
DEMO_SOURCE = "SYNTHETIC-TRAFFIC"
DEMO_CSV = "region,year,internet_access_pct\nriyadh,2025,95\nmakkah,2025,90\neastern,2024,87"
STAGES = ("discovery", "market", "governance", "metadata", "builder", "verification", "reflection")
METADATA_HEADER = ("region", "year", "definition", "publisher", "source_ref")
DEFINITIONS = {
    "people_using": ("percent", "people"),
    "households_connected": ("percent", "households"),
}
DEMO_METADATA = (
    "region,year,definition,publisher,source_ref\n"
    "riyadh,2025,people_using,QIMAH teaching example,SIM-RYD\n"
    "makkah,2025,people_using,QIMAH teaching example,SIM-MAK\n"
    "eastern,2024,people_using,QIMAH teaching example,SIM-EST"
)
MANIFEST = Path(__file__).resolve().parents[1] / "data" / "public" / "manifest.json"


class Signal(BaseModel):
    model_config = ConfigDict(extra="forbid")
    kind: Literal["interview", "usability", "budget", "pilot"]
    ref: str = Field(min_length=3, max_length=32, pattern=r"^[a-zA-Z][a-zA-Z0-9_-]+$")
    observed: date

    @model_validator(mode="after")
    def valid_date(self):
        if not date(2020, 1, 1) <= self.observed <= date.today():
            raise ValueError("Invalid signal date")
        return self


class Scenario(BaseModel):
    model_config = ConfigDict(extra="forbid", allow_inf_nan=False)
    customers: int = Field(3, ge=0, le=1_000_000)
    price: float = Field(1500, ge=0, le=1_000_000)
    adoption: float = Field(50, ge=0, le=100)
    development_cost: float = Field(10000, ge=0, le=100_000_000)
    monthly_cost: float = Field(2000, ge=0, le=100_000_000)
    months: int = Field(6, ge=1, le=120)


class FactoryInput(BaseModel):
    model_config = ConfigDict(extra="forbid")
    scope: Literal["national", "regional", "traffic_demo", "metadata_demo"] = "national"
    regional_csv: str = Field("", max_length=12_000)
    metadata_csv: str = Field("", max_length=24_000)
    permission_confirmed: StrictBool = False
    rights: Literal["unknown", "authorized_internal", "open_licensed"] = "unknown"
    source_id: str = Field("", max_length=32, pattern=r"^(?:[a-zA-Z][a-zA-Z0-9_-]{2,31})?$")
    signals: list[Signal] = Field(default_factory=list, max_length=30)
    scenario: Scenario = Field(default_factory=Scenario)

    @model_validator(mode="after")
    def reject_conflicts(self):
        if len({x.ref.casefold() for x in self.signals}) != len(self.signals):
            raise ValueError("Duplicate evidence reference")
        if self.scope != "regional" and (
            self.regional_csv or self.metadata_csv or self.permission_confirmed or self.source_id or self.rights != "unknown"
        ):
            raise ValueError("Unexpected user-supplied regional inputs in this mode")
        return self


class State(TypedDict, total=False):
    request: FactoryInput
    national: list[dict]
    started: float
    trace: list[dict]
    opportunity: dict
    market: dict
    governance: dict
    metadata: dict
    product: dict
    checks: dict
    candidates: list[dict]
    review: dict


def timed(state, stage, status):
    return [*state.get("trace", []), {
        "stage": stage, "status": status,
        "elapsed_ms": round((perf_counter() - state["started"]) * 1000, 2),
    }]


def discover(state):
    regional = state["request"].scope != "national"
    return {
        "opportunity": {
            "code": "digital-readiness",
            "scope": "regional" if regional else "national",
            "buyer": "Public-sector digital service planning teams",
            "ar": "مقارنة الجاهزية الرقمية بين المناطق" if regional else "مرصد جاهزية القنوات الرقمية",
            "en": "Regional digital readiness benchmark" if regional else "Digital channel readiness benchmark",
        },
        "trace": timed(state, "discovery", "ready"),
    }


def research(state):
    records = state["request"].signals
    counts = {k: sum(s.kind == k for s in records) for k in ("interview", "usability", "budget", "pilot")}
    # Self-entered records are never independent validation; policy and connectivity are context only.
    status = "review_required" if counts["budget"] or counts["pilot"] else "unvalidated"
    market = {"status": status, "context": SIGNALS, "counts": counts, "verified_demand": False,
              "reported": [s.model_dump(mode="json") for s in records]}
    return {"market": market, "trace": timed(state, "market", status)}


def govern(state):
    r = state["request"]
    demo = r.scope in {"traffic_demo", "metadata_demo"}
    allowed = demo or r.scope == "national" or bool(
        r.permission_confirmed and r.regional_csv and r.source_id and r.rights != "unknown"
    )
    info = {"allowed_to_build": allowed, "rights": "bundled_cc_by" if r.scope == "national" else "bundled_synthetic" if demo else r.rights,
            "source_id": "ITU-WDI" if r.scope == "national" else DEMO_SOURCE if demo else r.source_id,
            "synthetic": demo,
            "external_share_approved": False}
    return {"governance": info, "trace": timed(state, "governance", "ready" if allowed else "blocked")}


def regional_rows(text):
    rows = csv.reader(StringIO(text), strict=True)
    if next(rows, None) != ["region", "year", "internet_access_pct"]:
        raise ValueError("Invalid regional schema")
    output = []
    keys = set()
    for cells in rows:
        if len(cells) != 3:
            raise ValueError("Invalid regional schema")
        region, year, value = cells
        year_i, metric = int(year), float(value)
        key = (region, year_i)
        if (
            region not in REGIONS or not 2015 <= year_i <= date.today().year
            or not isfinite(metric) or not 0 <= metric <= 100 or key in keys
            or len(output) >= 160
        ):
            raise ValueError("Invalid region, period, percentage or duplicate")
        keys.add(key)
        output.append({"label": region, "ar": REGIONS[region], "en": region.replace("_", " ").title(),
                       "year": year_i, "value": round(metric, 2)})
    return sorted(output, key=lambda r: (r["year"], -r["value"], r["label"]))


def comparable_years(rows):
    counts = {}
    for row in rows:
        year = row["year"]
        counts[year] = counts.get(year, 0) + 1
    return {year for year, count in counts.items() if count >= 2}


def read_metadata(text):
    parsed = csv.reader(StringIO(text), strict=True)
    if tuple(next(parsed, ())) != METADATA_HEADER:
        raise ValueError("Invalid metadata header")
    data = {}
    for cells in parsed:
        if len(cells) != len(METADATA_HEADER):
            raise ValueError("Invalid metadata row")
        region, period, definition, publisher, source = (cell.strip() for cell in cells)
        key = (region, int(period))
        if (
            region not in REGIONS or not 2015 <= key[1] <= date.today().year
            or key in data or len(data) >= 160
            or len(publisher) > 100 or not all(ch.isprintable() for ch in publisher)
            or (source and not re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9._:/-]{1,119}", source))
        ):
            raise ValueError("Invalid metadata key or attribution")
        data[key] = (definition, publisher, source)
    return data


def inspect_metadata(state):
    """Check declared comparability, not the truth of the source declarations."""
    req = state["request"]
    candidates = []
    metadata = {"status": "compatible", "basis": "declared"}
    if req.scope == "national":
        try:
            manifest = json.loads(MANIFEST.read_text(encoding="utf-8"))
            card = next(x for x in manifest if x["filename"] == "fixed_broadband_per_100.csv")
            if (not all(isinstance(card[k], str) and card[k] for k in ("publisher", "source_url", "name"))
                    or card["source_url"] != WDI):
                raise ValueError("Incomplete national attribution")
            years = sorted({x["year"] for x in state["national"]})
            if not years or [years[0], years[-1]] != card["years"] or len(state["national"]) != card["records"]:
                raise ValueError("National snapshot differs from manifest")
            metadata = {"status": "compatible", "basis": "manifest", "metric": "fixed_broadband",
                        "unit": "per_100", "denominator": "people", "geography": "SA",
                        "years": years, "publisher": card["publisher"], "source_url": card["source_url"]}
        except (KeyError, OSError, ValueError, StopIteration, TypeError):
            metadata = {"status": "missing_metadata", "basis": "manifest"}
    else:
        demo = state["governance"]["synthetic"]
        values = DEMO_CSV if demo else req.regional_csv
        text = DEMO_METADATA if demo else req.metadata_csv
        if req.scope == "metadata_demo":
            values = "\n".join(DEMO_CSV.splitlines()[:3])
            text = "\n".join(DEMO_METADATA.splitlines()[:3]).replace(
                "makkah,2025,people_using", "makkah,2025,households_connected")
        try:
            candidates = regional_rows(values)
        except (csv.Error, ValueError) as exc:
            raise ValueError("Choose a valid aggregate CSV: region,year,internet_access_pct; include unique rows and percentages from 0 to 100.") from exc
        metadata["basis"] = "synthetic" if demo else "declared"
        keys = {(x["label"], x["year"]) for x in candidates}
        try:
            cards = read_metadata(text) if text.strip() else {}
        except (ValueError, csv.Error):
            metadata["status"] = "invalid_metadata"
        else:
            missing = {key for key in keys if key not in cards or not all(cards[key])}
            metrics = {cards[key][0] for key in keys if key in cards}
            if not keys or missing:
                metadata.update(status="missing_metadata", missing_rows=len(missing))
            elif cards.keys() - keys:
                metadata["status"] = "invalid_metadata"
            elif metrics - DEFINITIONS.keys():
                metadata["status"] = "unsupported_definition"
            elif len(metrics) != 1:
                metadata["status"] = "definition_conflict"
            else:
                metric = next(iter(metrics))
                unit, denominator = DEFINITIONS[metric]
                metadata.update(metric=metric, unit=unit, denominator=denominator,
                                declared_sources=len({(x[1], x[2]) for x in cards.values()}))
    return {"metadata": metadata, "candidates": candidates,
            "trace": timed(state, "metadata", metadata["status"])}


def build(state):
    req = state["request"]
    demo = state["governance"]["synthetic"]
    if req.scope != "national":
        rows = state["candidates"]
        unit = "pct"
    else:
        rows = [{"label": str(x["year"]), "ar": str(x["year"]), "en": str(x["year"]),
                 "year": x["year"], "value": round(x["fixed_broadband_per_100"], 2)}
                for x in state["national"]]
        unit = "per_100"
    a = req.scenario.model_dump()
    economics = simulate(**{**a, "adoption": a["adoption"] / 100}, monthly_savings=0)
    return {
        "product": {"rows": rows, "unit": unit, "scope": "regional" if demo else req.scope, "economics": economics,
                    "assumptions": a, "model": "Paid software and support, not raw-data resale"},
        "trace": timed(state, "builder", "prototype_built"),
    }


def verify(state):
    product = state["product"]
    rows = product["rows"]
    regional = product["scope"] == "regional"
    tests = {
        "minimum_coverage": len(rows) >= 2,
        "valid_measurements": bool(rows) and all(
            isfinite(r["value"]) and 0 <= r["value"] <= (100 if regional else 1000) for r in rows),
        "unique_rows": len({(r["label"], r["year"]) for r in rows}) == len(rows),
        "attributed": bool(state["governance"]["source_id"]),
    }
    if regional:
        tests["comparable_periods"] = bool(rows) and {r["year"] for r in rows} == comparable_years(rows)
    passed = all(tests.values())
    return {
        "checks": {"tests": tests, "status": "technically_checked" if passed else "failed",
                   "market_validated": False, "approved_for_release": False},
        "trace": timed(state, "verification", "passed" if passed else "failed"),
    }


def reflect(state):
    """Issue one correction plan, never change values or relax governance."""
    rows = state["product"]["rows"]
    years = comparable_years(rows)
    retained = [r for r in rows if r["year"] in years]
    excluded = sorted({r["year"] for r in rows} - years)
    tests = state["checks"]["tests"]
    safe = bool(retained and excluded) and all(v for k, v in tests.items() if k != "comparable_periods")
    return {
        "candidates": retained if safe else [],
        "review": {"attempts": int(safe), "excluded_years": excluded,
                   "excluded_rows": len(rows) - len(retained) if safe else 0,
                   "reason": "incomplete_years" if safe else "no_shared_year" if not years else "verification_failed"},
        "trace": timed(state, "reflection", "retry_planned" if safe else "needs_input"),
    }


def after_verification(state):
    tests = state["checks"]["tests"]
    if not tests.get("comparable_periods", True) and not state.get("review"):
        return "review"
    return "stop"


graph = StateGraph(State)
for name, callback in zip(STAGES, (discover, research, govern, inspect_metadata, build, verify, reflect), strict=True):
    graph.add_node(name, callback)
graph.add_edge(START, "discovery")
graph.add_edge("discovery", "market")
graph.add_edge("market", "governance")
graph.add_conditional_edges("governance", lambda s: "metadata" if s["governance"]["allowed_to_build"] else "stop",
                            {"metadata": "metadata", "stop": END})
graph.add_conditional_edges("metadata", lambda s: "builder" if s["metadata"]["status"] == "compatible" else "stop",
                            {"builder": "builder", "stop": END})
graph.add_edge("builder", "verification")
graph.add_conditional_edges("verification", after_verification, {"review": "reflection", "stop": END})
graph.add_conditional_edges("reflection", lambda s: "retry" if s["review"]["attempts"] else "stop",
                            {"retry": "builder", "stop": END})
pipeline = graph.compile()


def run_factory(body, national=None):
    req = FactoryInput.model_validate(body)
    state = pipeline.invoke({"request": req, "national": national or [], "started": perf_counter()})
    result = {k: state[k] for k in ("opportunity", "market", "governance", "metadata", "product", "checks", "trace", "review") if k in state}
    passed = result.get("checks", {}).get("status") == "technically_checked"
    if not passed:
        result.pop("product", None)
    result["decision"] = (
        "blocked" if not state["governance"]["allowed_to_build"]
        else "limited_trial" if passed and state["request"].scope == "national"
        else "needs_evidence"
    )
    return result


def export_product(result, ar=True):
    """No script, trackers, private signal IDs, or uploaded aggregates leave by default."""
    item = result.get("product")
    if not item or item["scope"] != "national" or result["checks"]["status"] != "technically_checked":
        return None
    title = result["opportunity"]["ar" if ar else "en"]
    choose = lambda a, b: a if ar else b
    rows = "".join(
        f'<tr><th scope="row">{r["year"]}</th><td>{r["value"]:.2f}</td>'
        f'<td><meter value="{r["value"]:.2f}" max="{max(1, max(x["value"] for x in item["rows"]))}"></meter></td></tr>'
        for r in item["rows"]
    )
    e = item["economics"]
    return f"""<!doctype html><html lang="{'ar' if ar else 'en'}" dir="{'rtl' if ar else 'ltr'}">
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{escape(title)}</title>
<style>body{{max-width:850px;margin:auto;padding:32px;font:17px/1.7 system-ui;color:#18224a;background:#f5f6fc}}
header,section{{background:white;padding:22px;margin:12px 0;border-radius:16px}}
table{{width:100%;text-align:start}}th,td{{padding:7px;border-bottom:1px solid #dfe2f4;text-align:start}}
meter{{width:100%}}a{{color:#4338ca}}small{{color:#515a7a}}</style>
<header><small>QIMAH / DATA PRODUCT PROTOTYPE</small><h1>{escape(title)}</h1>
<p>{choose('نموذج اختُبر تقنيًا. ليس اعتمادًا تنظيميًا ولا إثباتًا للطلب.', 'Technically checked prototype. Not regulatory approval or proof of demand.')}</p></header>
<section><h2>{choose('مراجعة القرار', 'Decision review')}</h2>
<p><strong>{choose('ما الذي أثبتناه؟', 'What did we establish?')}</strong> {choose('يوثّق النموذج مؤشرًا وطنيًا منشورًا لاشتراكات النطاق الثابت.', 'The prototype documents a published national fixed broadband indicator.')}</p>
<p><strong>{choose('ما الذي لم يثبت؟', 'What is unproven?')}</strong> {choose('لا يثبت المؤشر الطلب التجاري أو الجاهزية حسب المنطقة.', 'The indicator does not establish commercial demand or readiness by region.')}</p>
<p><strong>{choose('الخطوة التالية:', 'Next step:')}</strong> {choose('قارن مع فريق واحد زمن إنجاز المهمة ونسبة الأرقام المرتبطة بمصادرها.', 'With one team, compare task time and the share of figures traceable to a source.')}</p></section>
<section><h2>{choose('اشتراكات النطاق الثابت لكل 100 شخص', 'Fixed broadband subscriptions per 100 people')}</h2>
<table aria-label="ITU WDI"><thead><tr><th>{choose('السنة','Year')}</th><th>{choose('القيمة','Value')}</th><th>{choose('المقارنة','Comparison')}</th></tr></thead><tbody>{rows}</tbody></table>
<p><a href="{WDI}">ITU / World Bank WDI</a> · CC BY 4.0. {choose('إجماليات وطنية، وليست قياسات إقليمية.', 'National aggregates, not regional measurements.')}</p></section>
<section><details><summary>{choose('عرض سيناريو الجدوى الافتراضي', 'Show illustrative economics')}</summary>
<p>{choose('ترخيص البرنامج والدعم، لا بيع البيانات الخام.', 'Licence the software and support, not raw-data resale.')}</p>
<p>{choose('صافي الفترة المفترض (ر.س.)', 'Illustrative period net (SAR)')}: <bdi>{e['profit']:,.0f}</bdi></p>
<p>{choose('الرقم افتراضي، وليس إيرادًا فعليًا أو توقعًا ماليًا.', 'This is an illustrative scenario, not actual revenue or a financial forecast.')}</p></details></section>
</html>"""
