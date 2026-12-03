"""Local, single-page Crawl4AI text extraction without browser or third-party API requests."""
from __future__ import annotations

import http.client
import json
import os
from pathlib import Path
import re
import ssl
import subprocess
from urllib.parse import urlsplit
from urllib.robotparser import RobotFileParser

from qimah.security import _PinnedHTTPSConnection, validate_public_url
from qimah.web_sources import MAX_PREVIEW_CHARS, WebSourceError

ROOT = Path(__file__).resolve().parents[1]
USER_AGENT = "QIMAH-Public-Reference/1.0"
MAX_HTML = 1024 * 1024


def worker_python() -> Path:
    return ROOT / ".venv-web" / ("Scripts/python.exe" if os.name == "nt" else "bin/python")


def local_reader_available() -> bool:
    return worker_python().is_file() and any((ROOT / ".venv-web").glob(
        "Lib/site-packages/crawl4ai/__init__.py" if os.name == "nt" else "lib/python*/site-packages/crawl4ai/__init__.py"
    ))


def _fetch_text(host: str, address: str, path: str, *, max_bytes: int, robots: bool = False) -> str:
    conn = _PinnedHTTPSConnection(host, address, 10)
    try:
        conn.request("GET", path, headers={
            "User-Agent": USER_AGENT, "Accept": "text/plain" if robots else "text/html, application/xhtml+xml",
            "Accept-Encoding": "identity", "Connection": "close",
        })
        response = conn.getresponse()
        if robots and response.status in (404, 410):
            return ""
        if response.status != 200:
            raise WebSourceError(f"Source returned HTTP {response.status}; redirects are not followed.")
        if not robots and response.headers.get_content_type() not in ("text/html", "application/xhtml+xml"):
            raise WebSourceError("Crawl4AI local mode requires an HTML page.")
        declared = response.getheader("Content-Length", "")
        if (declared.isdecimal() and int(declared) > max_bytes) or response.getheader("Content-Encoding", "identity").lower() != "identity":
            raise WebSourceError("The page is too large or uses an unsupported response encoding.")
        payload = response.read(max_bytes + 1)
        if len(payload) > max_bytes:
            raise WebSourceError("The page exceeds the local size limit.")
        enc = response.headers.get_content_charset()
        if not enc and not robots:
            meta = re.search(rb"charset\\s*=\\s*[\"\\x27]?([A-Za-z0-9_-]+)", payload[:4096], re.I)
            if meta:
                enc = meta.group(1).decode("ascii")
        try:
            return payload.decode(enc or "utf-8", errors="replace")
        except LookupError:
            return payload.decode("utf-8", errors="replace")
    except (OSError, ssl.SSLError, http.client.HTTPException) as exc:
        raise WebSourceError("Could not read the public source over HTTPS.") from exc
    finally:
        conn.close()


def _convert_html(html: str, url: str) -> str:
    worker = worker_python()
    clean_env = {k: v for k, v in os.environ.items() if k.upper() in {
        "SYSTEMROOT", "WINDIR", "TEMP", "TMP", "HOME", "USERPROFILE", "LOCALAPPDATA", "PATH",
    }}
    clean_env.update({
        "PYTHON_DOTENV_DISABLED": "1", "LITELLM_LOCAL_MODEL_COST_MAP": "True",
        "DO_NOT_TRACK": "1", "HF_HUB_OFFLINE": "1",
    })
    try:
        result = subprocess.run(
            [str(worker), "-I", str(Path(__file__).with_name("_local_markdown.py"))],
            input=json.dumps({"html": html, "url": url}), capture_output=True, encoding="utf-8",
            errors="replace", cwd=worker.parent.parent, env=clean_env, timeout=25, check=False,
            creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0),
        )
        if result.returncode != 0:
            raise ValueError
        markdown = json.loads(result.stdout.strip().splitlines()[-1])["text"]
        if not isinstance(markdown, str) or not markdown.strip():
            raise ValueError
        return markdown[:MAX_PREVIEW_CHARS]
    except (ValueError, IndexError, KeyError, OSError, subprocess.TimeoutExpired) as exc:
        raise WebSourceError("Crawl4AI could not convert the page to readable text.") from exc


def read_local_reference(url: str) -> str:
    """Read only the requested public HTTPS page; no site traversal, redirects, or scripts."""
    if not local_reader_available():
        raise WebSourceError("The local Crawl4AI environment is not installed.")
    url = url.strip()
    try:
        parts = urlsplit(url)
        if len(url) > 2000 or parts.query or parts.fragment or any(ch.isspace() or ch == chr(92) or ord(ch) < 32 for ch in url):
            raise ValueError
        host, _, address = validate_public_url(url)
        path = parts.path or "/"
        if path.startswith("//"):
            raise ValueError
    except ValueError:
        raise WebSourceError("Use a public HTTPS page URL with no login, query parameters, or fragment.") from None
    robots = RobotFileParser()
    robots.parse(_fetch_text(host, address, "/robots.txt", max_bytes=128 * 1024, robots=True).splitlines())
    if not robots.can_fetch(USER_AGENT, url):
        raise WebSourceError("The source disallows automated reading in robots.txt.")
    html = _fetch_text(host, address, path, max_bytes=MAX_HTML)
    return _convert_html(html, url)
