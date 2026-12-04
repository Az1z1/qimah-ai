"""Public QIMAH ASGI entrypoint; local integrations are deliberately not mounted."""
from functools import lru_cache
import importlib.util
import json
from pathlib import Path
from urllib.parse import urlsplit

from starlette.applications import Starlette
from starlette.concurrency import run_in_threadpool
from starlette.middleware.trustedhost import TrustedHostMiddleware
from starlette.responses import HTMLResponse, JSONResponse
from starlette.routing import Mount, Route
from starlette.staticfiles import StaticFiles
from qimah import public_review

ROOT = Path(__file__).resolve().parent
WEB = ROOT / "qimah-v2" / "web"
SPEC = importlib.util.spec_from_file_location("qimah_local_server", ROOT / "qimah-v2" / "server.py")
engine = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(engine)

ALLOWED_SCOPES = frozenset({"national", "traffic_demo", "metadata_demo"})
ANALYSIS_SOURCES = frozenset({"public", "demo"})
ECON_KEYS = frozenset({"customers", "price", "adoption", "development_cost", "monthly_cost", "monthly_savings", "months"})
LANGUAGES = frozenset({"ar", "en"})


@lru_cache(maxsize=1)
def public_html():
    return (WEB / "index.html").read_text(encoding="utf-8").replace(
        'data-type="software"', 'data-type="software" data-qimah-mode="public"', 1
    )


async def index(request):
    body = public_html()
    if public_review.available():
        body = body.replace('data-qimah-mode="public"', 'data-qimah-mode="public" data-qimah-review="enabled"', 1)
    return HTMLResponse(body, headers={"Cache-Control": "no-cache"})


async def settings(request):
    return JSONResponse({"mode": "public", "modelReady": public_review.available(), "firecrawl": False, "crawl4ai": False})


async def health(request):
    return JSONResponse({"status": "ok", "mode": "public"})


@lru_cache(maxsize=3)
def run_public_factory(scope):
    return engine.factory_data({"scope": scope})


@lru_cache(maxsize=2)
def run_public_analysis(source):
    return engine.analyze_data({"source": source})


def public_factory(body):
    scope = body.get("scope", "national")
    if body.keys() - {"scope"} or not isinstance(scope, str) or scope not in ALLOWED_SCOPES:
        raise ValueError("Only the national benchmark or built-in examples are allowed online.")
    return run_public_factory(scope)


def public_analysis(body):
    source, lang = body.get("source"), body.get("lang", "ar")
    if (body.keys() - {"source", "lang"} or not isinstance(source, str) or not isinstance(lang, str)
            or source not in ANALYSIS_SOURCES or lang not in LANGUAGES):
        raise ValueError("Only bundled public or synthetic data is allowed online.")
    return run_public_analysis(source)


def public_economics(body):
    if body.keys() - ECON_KEYS or any(type(v) not in (int, float) for v in body.values()):
        raise ValueError("Only numeric scenario assumptions are accepted online.")
    return engine.economic_data(body)



def public_model_review(body):
    lang = body.get("lang")
    if body.keys() != {"lang"} or not isinstance(lang, str) or lang not in LANGUAGES:
        raise ValueError("Only the language can be selected.")
    if not public_review.available():
        raise public_review.ReviewUnavailable
    trend = run_public_analysis("public")["result"]["connectivity_trends"]
    evidence = {
        "source": "ITU via World Bank WDI",
        "scope": "Saudi Arabia national aggregates only",
        "recent_observations": trend[-5:],
    }
    return public_review.review(lang, evidence)


def endpoint(handler):
    async def run(request):
        try:
            origin = request.headers.get("origin")
            host = request.headers.get("host", "")
            if origin:
                parsed = urlsplit(origin)
                if parsed.netloc != host or parsed.scheme not in {"http", "https"}:
                    return JSONResponse({"error": "Only same-origin requests are accepted."}, status_code=403)
            if request.headers.get("content-type", "").split(";")[0].lower() != "application/json":
                raise ValueError("Expected a JSON request.")
            buffer = bytearray()
            async for chunk in request.stream():
                if len(buffer) + len(chunk) > 4096:
                    return JSONResponse({"error": "Request is too large."}, status_code=413)
                buffer.extend(chunk)
            data = json.loads(buffer)
            if not isinstance(data, dict):
                raise ValueError("Expected a JSON object.")
            return JSONResponse(await run_in_threadpool(handler, data))
        except public_review.ReviewUnavailable:
            return JSONResponse({"error": "AI review temporarily unavailable."}, status_code=503)
        except (TypeError, ValueError, OverflowError, RecursionError):
            return JSONResponse({"error": "This input is unavailable in public mode."}, status_code=422)
    return run


app = Starlette(routes=[
    Route("/", index),
    Route("/healthz", health),
    Route("/assets/logo.svg", engine.logo),
    Route("/favicon.png", engine.favicon),
    Mount("/static", StaticFiles(directory=WEB)),
    Route("/api/settings", settings),
    Route("/api/sources", engine.metadata),
    Route("/api/analyze", endpoint(public_analysis), methods=["POST"]),
    Route("/api/factory", endpoint(public_factory), methods=["POST"]),
    Route("/api/public-review", endpoint(public_model_review), methods=["POST"]),
    Route("/api/economics", endpoint(public_economics), methods=["POST"]),
])
app.add_middleware(TrustedHostMiddleware, allowed_hosts=["*.vercel.app", "localhost", "127.0.0.1", "testserver"])


class PublicHeaders:
    def __init__(self, service):
        self.service = service

    async def __call__(self, scope, receive, send):
        async def send_headers(message):
            if message["type"] == "http.response.start":
                message.setdefault("headers", []).extend([
                    (b"x-content-type-options", b"nosniff"),
                    (b"referrer-policy", b"strict-origin-when-cross-origin"),
                    (b"content-security-policy", b"default-src 'self'; img-src 'self' data:; style-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'"),
                ])
            await send(message)
        await self.service(scope, receive, send_headers)


app.add_middleware(PublicHeaders)
