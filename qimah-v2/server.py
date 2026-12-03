"""Local bilingual data-product factory and source explorer."""
from __future__ import annotations
import base64
import binascii
from datetime import date
from functools import lru_cache
import json
from pathlib import Path
import os
from urllib.parse import urlsplit

from dotenv import dotenv_values
from pydantic import BaseModel, Field
from starlette.applications import Starlette
from starlette.concurrency import run_in_threadpool
from starlette.middleware.trustedhost import TrustedHostMiddleware
from starlette.requests import Request
from starlette.responses import FileResponse, HTMLResponse, JSONResponse
from starlette.routing import Route, Mount
from starlette.staticfiles import StaticFiles
from qimah.data_tools import load_dataset
from qimah.decision_brief import build_brief, export_html, safe_source_url
from qimah.economics import simulate
from qimah.factory import export_product, run_factory
from qimah.local_web import local_reader_available, read_local_reference
from qimah.providers import ProviderError, ProviderSettings, generate_structured
from qimah.security import MAX_BYTES, fetch_public_url, mask_personal_data
from qimah.web_sources import WebSourceError, read_public_reference
from qimah.workflow import run_analysis

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
LIMIT = (4 * MAX_BYTES // 3) + 12800
BASES = {"groq":"https://api.groq.com/openai/v1", "ollama":"http://127.0.0.1:11434"}
LABELS = {"public": "Understand Saudi digital connectivity", "demo": "Illustrative regional service coverage", "upload":"Review uploaded data quality","url":"Review imported dataset"}

def settings():
    return {**dotenv_values(ROOT / ".env"), **os.environ}

def fail(message, status=400):
    return JSONResponse({"error": message}, status_code=status)

async def payload(req):
    origin = req.headers.get("origin")
    if origin and origin != f"http://{req.headers.get('host')}":
        raise ValueError("Only the local QIMAH site can submit this request.")
    if req.headers.get("content-type", "").split(";")[0] != "application/json":
        raise ValueError("Expected a JSON request.")
    result = bytearray()
    async for chunk in req.stream():
        result.extend(chunk)
        if len(result) > LIMIT:
            raise ValueError("The upload is larger than 5 MB.")
    val = json.loads(result)
    if not isinstance(val, dict):
        raise ValueError("Expected a JSON object.")
    return val

@lru_cache(maxsize=2)
def bundled(kind):
    folder = ROOT / "data"
    if kind == "public":
        folder = folder / "public"
        meta = json.loads((folder / "manifest.json").read_text(encoding="utf-8"))
    elif kind == "demo":
        meta = [{"filename":filename, "name":filename.removesuffix(".csv"), "publisher":"QIMAH synthetic example",
                 "license":"Synthetic demonstration only"} for filename in ("population.csv","commerce.csv","services.csv")]
    else:
        raise ValueError("Choose a supported source.")
    return [{**item, "dataframe":load_dataset((folder / item["filename"]).read_bytes(),item["filename"]),
             "public_snapshot":kind=="public", "synthetic":kind=="demo"} for item in meta]

def analyze_data(body):
    kind = body.get("source")
    if kind in ("public","demo"):
        datasets = bundled(kind)
    elif kind in ("upload","url"):
        if kind == "upload":
            name = Path(str(body.get("filename","")).replace(chr(92),"/")).name[:180]
            raw = base64.b64decode(str(body.get("file","")), validate=True)
            uri = ""
        else:
            uri = safe_source_url(body.get("url"))
            if not uri or len(uri)>1500:
                raise ValueError("Enter a public HTTPS dataset link.")
            name = Path(urlsplit(uri).path).name[:180]
            raw = fetch_public_url(uri)
        frame, masked = mask_personal_data(load_dataset(raw,name))
        datasets = [{"name":name,"source_url":uri,"publisher":"","license":"Unknown","dataframe":frame,
                     "synthetic":False,"public_snapshot":False,"has_personal_data":bool(masked),"retrieved_at":date.today().isoformat()}]
    else:
        raise ValueError("Choose a supported source.")
    obj = str(body.get("objective") or LABELS[kind])[:500]
    result = run_analysis(datasets, obj)
    result = {k:v for k,v in result.items() if k not in ("datasets","started")}
    result["datasets"] = [{k:d.get(k) for k in ("name","publisher","source_url","license","retrieved_at","provider_updated_at","synthetic","public_snapshot","has_personal_data")} for d in datasets]
    brief = {lang: build_brief(result, ar=lang=="ar") for lang in ("ar","en")}
    variants = {lang: {"brief":item, "html":export_html(item)} for lang,item in brief.items()}
    return {"result":result, "variants":variants, "source":kind}

class Review(BaseModel):
    observations: list[str] = Field(max_length=5)
    candidate_services: list[str] = Field(max_length=3)
    evidence_gaps: list[str] = Field(max_length=5)

def review_data(body):
    if body.get("consent") is not True:
        raise ValueError("Confirm sharing the bundled public indicators first.")
    env = settings()
    provider = env.get("LLM_PROVIDER", "")
    model = env.get("LLM_MODEL","")
    if provider not in BASES or not model:
        raise ValueError("No supported model configured.")
    key = env.get("GROQ_API_KEY") or "" if provider=="groq" else ""
    if provider=="groq" and not key:
        raise ValueError("Groq is not configured.")
    result = run_analysis(bundled("public"), "Review national connectivity evidence")
    summary = {"country":"Saudi Arabia","source":"ITU via World Bank WDI","rows":result["connectivity_trends"]}
    desc = ("Write in English." if body.get("lang")=="en" else "Write in Arabic.") + \
           " Use only these published aggregates. Offer hypotheses, not validated demand. Identify missing evidence. " + json.dumps(summary)
    config = ProviderSettings(provider=provider,model=model,base_url=BASES[provider],api_key=key,
                              max_tokens=2200 if provider=="groq" else 600,token_budget=14000,timeout=55 if provider=="groq" else 110)
    response = generate_structured(config,desc,Review,consent=True)
    return {"provider":provider,"model":model,"review":response.output.model_dump(),"tokens":response.total_tokens}

def reference_data(body):
    if body.get("consent") is not True:
        raise ValueError("Confirm the selected reader can access the public page.")
    url = str(body.get("url",""))[:2001]
    engine = body.get("engine")
    if engine == "local":
        text = read_local_reference(url)
    elif engine == "firecrawl":
        text = read_public_reference(url,settings().get("FIRECRAWL_API_KEY") or "")
    else:
        raise ValueError("Choose a page reader.")
    return {"engine":engine,"url":url,"text":text}

def factory_data(body):
    raw = dict(body)
    raw.pop("lang", None)
    scope = raw.get("scope", "national")
    national = run_analysis(bundled("public"))["connectivity_trends"] if scope == "national" else None
    result = run_factory(raw, national)
    return {"factory": result, "download": {k: export_product(result, ar=k == "ar") for k in ("ar", "en")}}


def economic_data(body):
    defaults = {"customers":100,"price":500,"adoption":20,"development_cost":100000,
                "monthly_cost":10000,"monthly_savings":0,"months":12}
    values = {key:float(body.get(key, val)) for key,val in defaults.items()}
    if any(not 0<=v<=1e9 for v in values.values()) or not 1<=values["months"]<=120 or values["adoption"]>100:
        raise ValueError("Enter valid nonnegative values, adoption up to 100%, and 1–120 months.")
    for key in ("customers","months"):
        values[key] = int(values[key])
    values["adoption"] /= 100
    base = simulate(**values)
    scenarios = {label:simulate(**{**values,"adoption":min(1,values["adoption"]*scale)})["profit"]
                 for label,scale in [("conservative",0.75),("base",1),("optimistic",1.25)]}
    return {"base":base,"scenarios":scenarios}

def endpoint(action):
    async def wrapped(req: Request):
        try:
            body = await payload(req)
            return JSONResponse(await run_in_threadpool(action,body))
        except (WebSourceError, ProviderError) as exc:
            return fail(str(exc), 422)
        except (TypeError, ValueError, binascii.Error, KeyError, OSError) as exc:
            if isinstance(exc, ValueError) and str(exc).startswith(("Choose a","Enter a","The upload","Expected","Only the local","Confirm","No supported","Groq is")):
                return fail(str(exc),422)
            return fail("Could not process this input. Check the source, file type or values.",422)
    return wrapped

async def index(req):
    return FileResponse(HERE / "web/index.html", headers={"Cache-Control":"no-cache", "X-Content-Type-Options":"nosniff"})

async def logo(req):
    return FileResponse(ROOT / "assets/logo.svg", media_type="image/svg+xml", headers={"Cache-Control":"no-cache", "X-Content-Type-Options":"nosniff"})

async def favicon(req):
    return FileResponse(ROOT / "assets/QIMAH-Logo.png", media_type="image/png", headers={"Cache-Control":"no-cache", "X-Content-Type-Options":"nosniff"})

async def system(req):
    env = settings()
    return JSONResponse({"provider":env.get("LLM_PROVIDER",""),"model":env.get("LLM_MODEL",""),
                         "modelReady": env.get("LLM_PROVIDER")=="ollama" or (
                             env.get("LLM_PROVIDER")=="groq" and bool(env.get("GROQ_API_KEY"))),
                         "firecrawl":bool(env.get("FIRECRAWL_API_KEY")),
                         "crawl4ai":local_reader_available()})

async def metadata(req):
    return JSONResponse([{k:d.get(k) for k in ("name","publisher","source_url","license","retrieved_at","provider_updated_at","years","records")} for d in bundled("public")])

app = Starlette(routes=[
    Route("/",index), Route("/assets/logo.svg",logo), Route("/favicon.png",favicon),
    Mount("/static",StaticFiles(directory=HERE/"web")),
    Route("/api/settings",system), Route("/api/sources",metadata),
    Route("/api/analyze",endpoint(analyze_data),methods=["POST"]),
    Route("/api/review",endpoint(review_data),methods=["POST"]),
    Route("/api/economics",endpoint(economic_data),methods=["POST"]),
    Route("/api/factory",endpoint(factory_data),methods=["POST"]),
    Route("/api/reference",endpoint(reference_data),methods=["POST"]),
])
app.add_middleware(TrustedHostMiddleware,allowed_hosts=["127.0.0.1","localhost"])
