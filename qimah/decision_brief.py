
"""Decision brief view model and offline HTML export; no network requests."""
from __future__ import annotations

from html import escape
from math import isfinite
from urllib.parse import urlsplit


def safe_source_url(value: object) -> str:
    """Only display clickable web provenance, not relative, credentialed or script URLs."""
    try:
        value = str(value or "").strip()
        if any(ord(ch) <= 32 for ch in value) or "\\" in value:
            return ""
        parsed = urlsplit(value)
        return value if parsed.scheme == "https" and parsed.hostname and not parsed.username and not parsed.password else ""
    except ValueError:
        return ""


def build_brief(result: dict, *, ar: bool = False) -> dict:
    def l(first: str, second: str) -> str:
        return first if ar else second

    data = result.get("datasets") or []
    trend = sorted(result.get("connectivity_trends") or [], key=lambda row: row["year"])
    profiles = result.get("profiles") or []
    status = result.get("status")
    is_public = bool(trend and data and all(row.get("public_snapshot") for row in data))
    is_synthetic = any(row.get("synthetic") for row in data)
    source_kind = l("بيانات وطنية منشورة", "Published national data") if is_public else (
        l("يتضمن بيانات اصطناعية", "Includes synthetic data") if is_synthetic else
        l("مصادر تتطلب التحقق", "Sources require verification"))
    coverage = f"{trend[0]['year']}–{trend[-1]['year']}" if is_public else ""
    last = trend[-1] if is_public else {}
    previous = trend[-2] if is_public and len(trend) > 1 else {}
    metrics = []
    if is_public:
        for key, label, unit in (
            ("internet_users_pct", l("مستخدمو الإنترنت", "People using the internet"), "%"),
            ("fixed_broadband_per_100", l("اشتراكات النطاق الثابت لكل 100 شخص", "Fixed broadband subscriptions per 100 people"), ""),
            ("mobile_subscriptions_per_100", l("اشتراكات الجوال لكل 100 شخص", "Mobile subscriptions per 100 people"), ""),
        ):
            metrics.append({"label": label, "value": f"{last[key]:.2f}{unit}",
                            "previous": f"{previous[key]:.2f}{unit}" if previous else "",
                            "values": [float(row[key]) for row in trend]})
    year = last.get("year")
    if status == "blocked":
        headline = l("أوقف الاستخدام إلى حين مراجعة الحوكمة", "Hold use pending governance review")
        action = l("صعّد القيود إلى مالك البيانات واطلب مراجعة الغرض والرخصة قبل استخدام النتائج.",
                   "Ask the data owner to review the restrictions, intended use and license before using these results.")
    elif is_public:
        headline = l("اختبر قناة رقمية أولاً، ولا تعتمد الإطلاق على الاتصال الوطني وحده",
                     "Test a digital channel first; national connectivity alone is not a launch decision")
        action = l("اختبر نسخة هاتف ونسخة منخفضة الاستهلاك مع مستخدمين من مناطق مختلفة. قارن نسبة إكمال المهمة وزمنها قبل اختيار قناة الإطلاق.",
                   "Pilot a mobile and low-bandwidth version with users in different regions. Compare task completion and time before choosing a launch channel.")
    else:
        headline = l("تحقّق من جودة المصادر قبل تنفيذ أي فرصة",
                     "Verify the sources before acting on an opportunity")
        action = l("اطلب من مالك كل مصدر تأكيد الرخصة والفترة ومستوى التغطية، ثم اختبر فرضية واحدة مع المستخدمين.",
                   "Confirm each source’s license, period and coverage with its owner, then test one hypothesis with users.")
    limitations = [
        l("المؤشرات الوطنية لا تكشف جودة الاتصال أو احتياجات المستخدمين بحسب المنطقة.",
          "National averages do not show connection quality or user needs by region."),
        l("الاشتراكات ليست عدداً للأشخاص، ولا تثبت الأرقام وجود طلب أو استعداد للدفع.",
          "Subscriptions do not count unique people. The figures do not establish demand or willingness to pay."),
    ] if is_public else [
        l("قد تكون الأرقام مرفوعة من المستخدم أو اصطناعية؛ لا تُقدّم على أنها إحصاءات رسمية.",
          "Figures may be uploaded or synthetic; do not present them as official statistics."),
        l("درجات الفرص أولية ولا تؤكد أهلية التنفيذ أو الطلب.",
          "Opportunity scores are preliminary and do not establish eligibility or demand."),
    ]
    sources = []
    for item in data:
        if "source_url" not in item and not item.get("name"):
            continue
        sources.append(dict(
            name=str(item.get("name") or l("مجموعة بيانات", "Dataset")),
            publisher=str(item.get("publisher") or l("ناشر غير مؤكد", "Publisher unconfirmed")),
            url=safe_source_url(item.get("source_url")),
            retrieved=str(item.get("retrieved_at") or ""),
            updated=str(item.get("provider_updated_at") or ""),
            license=str(item.get("license") or l("رخصة غير مؤكدة", "Unconfirmed license")),
            verified=bool(item.get("public_snapshot")),
        ))
    counts = {"datasets": len(data) or len(profiles), "opportunities": len(result.get("opportunities") or [])}
    return dict(ar=ar, title=l("موجز القرار", "Decision brief"), headline=headline, action=action,
                source_kind=source_kind, source_label=l("المصادر وتواريخها", "Sources and dates"),
                facts_label=l("الأرقام المنشورة", "Reported statistics"), limitations_label=l("حدود الاستنتاج", "Limitations"),
                recommendation_label=l("الخطوة التالية", "Next action"), metrics=metrics, year=year, coverage=coverage,
                trend=trend if is_public else [], limitations=limitations, sources=sources, counts=counts,
                objective=str(result.get("objective") or ""),
                note=l("قيمة | تحليل أولي، لا يمثل اعتماداً أو قراراً بالتنفيذ.",
                       "QIMAH | Preliminary analysis, not approval or a decision to implement."),
                status=status, is_synthetic=is_synthetic)


def _sparkchart(values: list[float], desc: str) -> str:
    if not values or not all(isfinite(v) for v in values):
        return ""
    low, high = min(values), max(values)
    points = " ".join(f"{4 + 212*i/max(1,len(values)-1):.1f},{47 - 39*(v-low)/(high-low) if high > low else 26:.1f}"
                      for i, v in enumerate(values))
    return (f'<svg viewBox="0 0 220 52" role="img" aria-label="{escape(desc, quote=True)}" xmlns="http://www.w3.org/2000/svg">'
            f'<polyline points="{points}" fill="none" stroke="#4F46E5" stroke-width="2.6" stroke-linecap="round"/></svg>')


def export_html(brief: dict) -> str:
    """Self-contained, print-friendly and script-free. Dynamic strings are escaped."""
    ar = brief["ar"]
    l = lambda a, e: a if ar else e
    metrics = "".join(
        f'<article><h3>{escape(item["label"])}</h3><strong><bdi dir="ltr">{escape(item["value"])}</bdi></strong>'
        f'{_sparkchart(item["values"], item["label"] + " " + brief["coverage"])}'
        f'<div><bdi dir="ltr">{escape(brief["coverage"])}</bdi></div></article>'
        for item in brief["metrics"]
    )
    provenance = []
    for src in brief["sources"]:
        name = escape(src["name"])
        link = f'<a href="{escape(src["url"], quote=True)}" rel="noreferrer noopener">{name}</a>' if src["url"] else name
        details = [escape(src["publisher"]), escape(src["license"])]
        for key, label in (("retrieved", l("تاريخ الجلب", "Retrieved")), ("updated", l("آخر تحديث للمصدر", "Provider updated"))):
            if src[key]:
                details.append(f'{label}: <bdi dir="ltr">{escape(src[key])}</bdi>')
        if not src["verified"]:
            details.append(l("غير متحقق من المصدر", "Source not independently verified"))
        provenance.append(f'<li><div>{link}</div><small>{" · ".join(details)}</small></li>')
    caveats = "".join(f"<li>{escape(line)}</li>" for line in brief["limitations"])
    trend = brief["trend"]
    table = ""
    if trend:
        labels = "".join(f'<th scope="col">{escape(item["label"])}</th>' for item in brief["metrics"])
        data_rows = "".join(
            f'<tr><th scope="row">{int(row["year"])}</th><td>{row["internet_users_pct"]:.2f}%</td>'
            f'<td>{row["fixed_broadband_per_100"]:.2f}</td><td>{row["mobile_subscriptions_per_100"]:.2f}</td></tr>'
            for row in trend)
        table = f'<details><summary>{l("جدول السنوات", "Annual values")}</summary><div class="table"><table><thead><tr><th scope="col">{l("السنة", "Year")}</th>{labels}</tr></thead><tbody>{data_rows}</tbody></table></div></details>'
    style = """
    *{box-sizing:border-box}body{margin:0;background:#f4f6ff;color:#101a32;font:16px/1.65 system-ui,Segoe UI,Arial,sans-serif}
    main{max-width:1100px;margin:0 auto;padding:clamp(18px,5vw,45px)}
    header{padding:clamp(22px,5vw,45px);border-radius:22px;background:linear-gradient(125deg,#17244a,#3336a6,#285ec6);color:#fff}
    header strong{font-size:13px;letter-spacing:.05em}h1{margin:.5rem 0;line-height:1.3;font-size:clamp(1.5rem,4vw,2.65rem)}
    h2{margin:0 0 .75rem}section{margin-top:1rem;padding:1rem 1.25rem;border:1px solid #dbe3fa;border-radius:18px;background:white}
    small{color:#485575}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:.7rem}
    article{padding:1rem;border:1px solid #dbe3fa;border-radius:14px}article h3{font-size:.9rem;margin:0}
    article strong{display:block;font-size:1.6rem}svg{display:block;width:100%;height:52px}a{color:#283bb0}
    li+li{margin-top:.45rem}.table{overflow:auto}table{border-collapse:collapse;width:100%;font-size:.86rem}
    td,th{text-align:start;border-bottom:1px solid #dbe3fa;padding:.45rem;color:#152445}summary{cursor:pointer;margin-top:.7rem}
    footer{margin-top:1rem;color:#485575;font-size:.86rem}@media print{body{background:#fff}main{padding:0}header{background:white;color:#101a32;border:1px solid #dbe3fa}section{break-inside:avoid}}
    """
    language, direction = ("ar", "rtl") if ar else ("en", "ltr")
    stats = (f'<section><h2>{escape(brief["facts_label"])}</h2><div class="grid">{metrics}</div>{table}</section>'
             if metrics else "")
    obj = f'<p>{escape(brief["objective"])}</p>' if brief["objective"] else ""
    return (
        f'<!doctype html><html lang="{language}" dir="{direction}"><head><meta charset="utf-8">'
        f'<meta name="viewport" content="width=device-width, initial-scale=1"><title>QIMAH | {escape(brief["title"])}</title>'
        f'<style>{style}</style></head><body><main><header><strong>QIMAH / {escape(brief["title"])}</strong>'
        f'<h1>{escape(brief["headline"])}</h1><div>{escape(brief["source_kind"])}'
        f' <bdi dir="ltr">{escape(brief["coverage"])}</bdi></div>{obj}</header>{stats}'
        f'<section><h2>{escape(brief["source_label"])}</h2><ul>{"".join(provenance)}</ul></section>'
        f'<section><h2>{escape(brief["limitations_label"])}</h2><ul>{caveats}</ul></section>'
        f'<section><h2>{escape(brief["recommendation_label"])}</h2><p>{escape(brief["action"])}</p></section>'
        f'<footer>{escape(brief["note"])}</footer></main></body></html>'
    )
