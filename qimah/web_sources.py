"""Optional single-page public reference retrieval via Firecrawl."""
from __future__ import annotations

import json
from urllib.parse import urlsplit

import httpx

from qimah.security import validate_public_url

ENDPOINT = "https://api.firecrawl.dev/v2/scrape"
PROBE_URL = "https://www.iana.org/help/example-domains"
MAX_REPLY_BYTES = 512 * 1024
MAX_PREVIEW_CHARS = 12_000


class WebSourceError(Exception):
    """Safe error text for the UI; never includes upstream response bodies."""


def read_public_reference(url: str, api_key: str) -> str:
    """Read one explicitly requested public page. Return text, not executable markup."""
    if not api_key:
        raise WebSourceError("Firecrawl key is not configured.")
    url = url.strip()
    try:
        parts = urlsplit(url)
        if len(url) > 2000 or parts.query or parts.fragment or any(ch.isspace() or ch == chr(92) or ord(ch) < 32 for ch in url):
            raise ValueError
        validate_public_url(url)
    except ValueError:
        raise WebSourceError("Use a public HTTPS page URL with no login, query parameters, or fragment.") from None
    try:
        with httpx.Client(timeout=30, trust_env=False, follow_redirects=False) as client:
            with client.stream(
                "POST", ENDPOINT, headers={"Authorization": "Bearer " + api_key},
                json={"url": url, "formats": ["markdown"], "onlyMainContent": True, "timeout": 20000},
            ) as response:
                status = response.status_code
                if status in (401, 403):
                    raise WebSourceError("Firecrawl rejected the key or access to this page.")
                if status == 402:
                    raise WebSourceError("Firecrawl reports insufficient credits.")
                if status == 429:
                    raise WebSourceError("Firecrawl rate limit reached. Try again later.")
                if status != 200:
                    raise WebSourceError(f"Firecrawl could not read the page (HTTP {status}).")
                raw = bytearray()
                for chunk in response.iter_bytes():
                    if len(raw) + len(chunk) > MAX_REPLY_BYTES:
                        raise WebSourceError("Firecrawl returned more text than this preview can accept.")
                    raw.extend(chunk)
        payload = json.loads(raw)
        data = payload["data"]
        md = data["markdown"]
        page_status = (data.get("metadata") or {}).get("statusCode", 200)
        if payload.get("success") is not True or not isinstance(md, str) or not md.strip() or page_status != 200:
            raise ValueError
        return md.strip()[:MAX_PREVIEW_CHARS]
    except httpx.HTTPError:
        raise WebSourceError("Could not reach Firecrawl. Check your connection and try again.") from None
    except (KeyError, TypeError, AttributeError, ValueError):
        raise WebSourceError("Firecrawl did not return readable page text.") from None
