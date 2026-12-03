<p align="center"><img src="assets/QIMAH-Logo.png" width="86" alt="QIMAH palm logo"></p>

# QIMAH AI

**Turn available data into a product you can test.** QIMAH is a local data product factory. Its first prototype benchmarks digital readiness for teams planning public services.

## Project overview

Access to data is not the same as knowing what to build with it. QIMAH takes a proposed product through five stages: **discovery → market evidence → governance → prototype → verification**. The first use case asks whether a digital-readiness benchmark helps a team choose where to pilot a digital service. The national prototype uses published ITU indicators distributed by the World Bank. Regional comparisons require comparable aggregate data that the user is authorized to use.

- **Government teams** can use the benchmark to screen a potential pilot and see which evidence is missing before making a decision.
- **Private-sector teams** could use data they are authorized to access to test a service or solution for a defined customer.
- **SDAIA relevance:** the published [Data Monetization track](https://dgp.sdaia.gov.sa/wps/portal/pdp/services/dataregulatorysandbox/) focuses on assessing economic value, prioritizing use cases, and testing data-driven products and revenue models. QIMAH could give teams a common process and evidence trail for those tests. It does not assume SDAIA holds all relevant datasets or that any dataset is available to companies, and it does not claim SDAIA demand, endorsement, eligibility, funding, or acceptance.

A possible business model is licensing the analytics software and support, not reselling raw data. The calculator uses user-supplied assumptions; it is not a revenue forecast or evidence of willingness to pay.

## Architecture

```mermaid
flowchart LR
  UI["Bilingual local workspace"] --> API["Starlette local API"]
  DATA["Bundled ITU/WDI or authorized aggregate CSV"] --> API
  EVIDENCE["Anonymized evidence references and business assumptions"] --> API
  API --> GRAPH["Five-stage LangGraph factory"]
  GRAPH --> PRODUCT["Benchmark prototype and technical checks"]
  PRODUCT --> TRIAL["Pilot measurement worksheet"]
  PRODUCT --> HTML["Offline HTML: public benchmark only"]
  API --> CONTEXT["Separate source explorer and evidence brief"]
```

## Agents and their roles

| Agent | Responsibility |
|---|---|
| Discovery | Defines the digital-readiness use case, data scope, and intended users. |
| Market Research | Separates published context from user-reported evidence. Does not contact buyers or independently verify demand. |
| Governance | Requires source attribution and a local-use rights declaration before building a regional comparison. |
| Product Builder | Generates a national benchmark or a same-year regional comparison and calculates an illustrative business scenario. |
| Verification | Checks coverage, value ranges, duplicates, and attribution. Keeps market validation and release approval separate. |

QIMAH uses a **Plan-and-Execute** pattern: LangGraph runs specialized stages with a conditional governance check before construction. This separation prevents a technically correct prototype from being mistaken for a commercially or legally validated one. The core runs without an LLM; optional Groq or Ollama review is separate.

[Workflow diagram and demo guide](docs/WORKFLOW.md) · [Data sources and licences](docs/DATA_SOURCES.md) · [Academy submission checklist](docs/SUBMISSION.md)

## Technology Stack

| Layer | Technology | What it does |
|---|---|---|
| Frontend | Native HTML, CSS, and JavaScript | English/Arabic interface, benchmark charts, and pilot worksheet. |
| API and local runtime | Python 3.13, Starlette, and Uvicorn | Serve the website and local JSON API. |
| Agent orchestration | LangGraph | Runs the five specialist stages and enforces the governance decision. |
| Data and validation | Pandas, Pydantic, and openpyxl | Profile tabular data, validate requests, and read spreadsheets. |
| Testing and delivery | pytest, Git pre-push hook, and GitHub Actions | Test the committed snapshot before push and run the suite on GitHub. |
| Optional model review | Groq or local Ollama | Review only the bundled public indicators when explicitly requested. |
| Optional reference readers | Firecrawl or local Crawl4AI | Read one public page after explicit choice, outside the factory workflow. |

The core workflow does not require an API key, hosted model, or optional reader. The bundled ITU indicators distributed by the World Bank are a data source, not a software dependency.

## Safeguards and monitoring

- **Safeguards:** Regional comparisons accept only the defined aggregate schema, reject duplicates and invalid percentages, stop without a rights declaration, and cannot be exported. A declaration is not independent verification of rights. Factory inputs are not sent to AI providers. The public HTML export excludes user evidence identifiers.
- **Monitoring:** The local trace shows each stage's outcome and elapsed time. The pilot worksheet compares time for the same task and the share of quantitative claims traceable to a source. It does not retain the measurements after the page closes.
- **Testing:** Covers successful builds, invalid inputs, source failures, attempted instruction injection treated as data, missing permissions, and export boundaries.

## Project structure

```text
qimah-v2/           Starlette server and bilingual web interface
qimah/factory.py    Factory agents, prototype generation, verification
qimah/              Analysis, feasibility, and source tools
data/public/        Published snapshots and source manifest
docs/               Workflow, sources, brand, and Academy checklist
tests/              Factory and existing application tests
.github/            GitHub Actions on pushes and pull requests
.githooks/          Local pre-push tests and secret checks
```

## Installation and setup

On Windows, install Python 3.13, then open PowerShell in the repository:

```powershell
py -3.13 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r qimah-v2/requirements-v2.txt
```

No API keys are needed for the main workflow. For optional integrations, copy `.env.example` to a local `.env` and never commit it. Crawl4AI requires a separate `.venv-web` environment with `requirements-web.txt` installed. Keep the server bound to localhost.

## Run the project

```powershell
.\Run-Qimah-V2.cmd
```

Open `http://127.0.0.1:8502/#factory`. Choose **National benchmark → Build and test prototype**. Download the national HTML prototype or use the [demo guide](docs/WORKFLOW.md) to try a regional comparison.

### Development and checks

```powershell
.\.venv\Scripts\python.exe -m pip install -r requirements-test.txt
git config --local core.hooksPath .githooks
.\.venv\Scripts\python.exe -m pytest -q
```

Use a feature branch, smoke-test the affected browser flow, run the local tests, then push and open a pull request. [GitHub Actions](https://github.com/Az1z1/qimah-ai/actions) reruns the tests on pushes and pull requests. Review the result before merging.

## Future improvements

1. Verify the definitions, coverage, and reuse rights for a regional dataset before including it.
2. Run a side-by-side pilot with consenting data and service teams.
3. Collect evidence of buyer demand or willingness to pay before making commercial claims or expanding the product.

[SDAIA Academy on GitHub](https://github.com/SDAIAAcademy) · Independent educational project; not an official SDAIA product.
