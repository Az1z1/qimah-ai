"""Boundary protection for untrusted uploads and public URL imports."""
from __future__ import annotations

import http.client
import ipaddress
import re
import socket
import ssl
from urllib.parse import urlsplit

from pandas.api.types import is_object_dtype, is_string_dtype

MAX_BYTES = 5 * 1024 * 1024
MAX_ROWS = 100_000
MAX_COLUMNS = 200
_SENSITIVE = re.compile(r"(^|[_\W])(email|e_mail|phone|mobile|telephone|national_?id|identity|passport|address|iban|ssn|جوال|هاتف|بريد|هوية)([_\W]|$)", re.I)
_EMAIL = re.compile(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}")
_PHONE = re.compile(r"(?<!\d)(?:\+966|00966|0)5\d{8}(?!\d)")


def mask_personal_data(df):
    """Return a copy and names of affected columns; heuristic, not a privacy guarantee."""
    result = df.copy(deep=True)
    affected = []
    for column in result.columns:
        if _SENSITIVE.search(str(column)):
            result[column] = result[column].where(result[column].isna(), "[MASKED]")
            affected.append(str(column))
        elif is_object_dtype(result[column].dtype) or is_string_dtype(result[column].dtype):
            def mask(value):
                if not isinstance(value, str):
                    return value
                return _PHONE.sub("[MASKED]", _EMAIL.sub("[MASKED]", value))
            cleaned = result[column].map(mask)
            if not cleaned.equals(result[column]):
                result[column] = cleaned
                affected.append(str(column))
    return result, affected


def validate_public_url(url: str):
    """Resolve and require only globally routable targets; no credentials or custom ports."""
    try:
        parsed = urlsplit(url)
        if parsed.scheme != "https" or not parsed.hostname or parsed.username or parsed.password or parsed.port not in (None, 443):
            raise ValueError("Only HTTPS public URLs on port 443 without credentials are allowed")
        host = parsed.hostname.encode("idna").decode("ascii")
        addresses = {item[4][0] for item in socket.getaddrinfo(host, 443, type=socket.SOCK_STREAM)}
        if not addresses or any(not ipaddress.ip_address(ip).is_global for ip in addresses):
            raise ValueError("URL does not resolve exclusively to public addresses")
        return host, 443, sorted(addresses)[0]
    except (OSError, UnicodeError, ValueError) as exc:
        raise ValueError(f"Unsafe or unavailable URL: {exc}") from exc


class _PinnedHTTPSConnection(http.client.HTTPSConnection):
    def __init__(self, host, address, timeout):
        super().__init__(host, 443, timeout=timeout, context=ssl.create_default_context())
        self._address = address

    def connect(self):
        raw = socket.create_connection((self._address, 443), self.timeout)
        self.sock = self._context.wrap_socket(raw, server_hostname=self.host)


def fetch_public_url(url: str) -> bytes:
    """Fetch a bounded HTTPS response with DNS pinning and without redirects or proxies."""
    host, _, address = validate_public_url(url)
    parsed = urlsplit(url)
    target = parsed.path or "/"
    if parsed.query:
        target += "?" + parsed.query
    conn = _PinnedHTTPSConnection(host, address, 15)
    try:
        conn.request("GET", target, headers={"Accept": "text/csv, application/json, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "User-Agent": "QIMAH-AI/0.1"})
        response = conn.getresponse()
        if response.status != 200:
            raise ValueError(f"Source returned HTTP {response.status}; redirects are not followed")
        declared = response.getheader("Content-Length")
        if declared and int(declared) > MAX_BYTES:
            raise ValueError("File exceeds 5 MB limit")
        content = response.read(MAX_BYTES + 1)
        if len(content) > MAX_BYTES:
            raise ValueError("File exceeds 5 MB limit")
        return content
    except (OSError, http.client.HTTPException) as exc:
        raise ValueError(f"Could not retrieve public URL: {exc}") from exc
    finally:
        conn.close()
