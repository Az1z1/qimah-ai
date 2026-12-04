"""Optional public, budgeted AI review with fixed evidence and two cache entries."""
from datetime import datetime, timezone
import json
import os
from threading import Lock
from time import monotonic

import httpx

MODEL = "openai/gpt-4.1-mini"
ENDPOINT = "https://ai-gateway.vercel.sh/v1/chat/completions"
SECTIONS = ("observations", "candidate_services", "evidence_gaps")
TTL = 3600
_lock = Lock()
_cache = {}
_retry_at = {}


class ReviewUnavailable(Exception):
    pass


def available():
    # Deliberately no OIDC fallback: production must use a separately budgeted key.
    return bool(os.environ.get("QIMAH_PUBLIC_REVIEW_BUDGET_KEY"))


def gateway_review(key, lang, evidence):
    output_schema = {
        "type": "object",
        "additionalProperties": False,
        "properties": {part: {"type": "array", "items": {"type": "string"}} for part in SECTIONS},
        "required": list(SECTIONS),
    }
    language = {"ar": "Arabic", "en": "English"}[lang]
    response = httpx.post(
        ENDPOINT,
        headers={"Authorization": f"Bearer {key}"},
        json={
            "model": MODEL,
            "messages": [
                {"role": "system", "content": (
                    f"Respond in {language}. You are reviewing a national Saudi connectivity snapshot. "
                    "Use only the supplied published aggregates. Provide at most three concise items per section. "
                    "State which hypotheses need a pilot. No regional ranking, revenue projection, "
                    "inferred demand, regulatory approval or sources beyond the supplied data."
                )},
                {"role": "user", "content": json.dumps(evidence, ensure_ascii=False)},
            ],
            "response_format": {
                "type": "json_schema",
                "json_schema": {"name": "public_connectivity_review", "strict": True, "schema": output_schema},
            },
            "max_tokens": 550,
        },
        timeout=httpx.Timeout(12.0, connect=4.0),
        follow_redirects=False,
    )
    response.raise_for_status()
    value = json.loads(response.json()["choices"][0]["message"]["content"])
    if not isinstance(value, dict) or set(value) != set(SECTIONS):
        raise ValueError("Invalid review shape")
    for section in SECTIONS:
        items = value[section]
        if (not isinstance(items, list) or not 1 <= len(items) <= 3
                or any(not isinstance(i, str) or not i.strip() or len(i) > 500 for i in items)):
            raise ValueError("Invalid review items")
    return value


def review(lang, evidence):
    key = os.environ.get("QIMAH_PUBLIC_REVIEW_BUDGET_KEY")
    if not key:
        raise ReviewUnavailable
    # Backstop for one instance; overall use is limited by the Gateway key budget.
    if not _lock.acquire(blocking=False):
        raise ReviewUnavailable
    try:
        now = monotonic()
        entry = _cache.get(lang)
        if entry and now < entry[0]:
            return {**entry[1], "cached": True}
        if now < _retry_at.get(lang, 0):
            raise ReviewUnavailable
        _retry_at[lang] = now + 60
        try:
            review_data = gateway_review(key, lang, evidence)
        except (httpx.HTTPError, TypeError, ValueError, KeyError, IndexError) as exc:
            raise ReviewUnavailable from exc
        result = {
            "model": MODEL,
            "generated_at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
            "review": review_data,
            "cached": False,
        }
        _cache[lang] = (monotonic() + TTL, result)
        return result
    finally:
        _lock.release()
