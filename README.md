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

### Proposed national architecture

This is a **target design**, not a description of live integrations. The diagram above describes the working prototype. The agency names below identify possible participants or reference sources; none is a confirmed data provider or partner.

![Proposed QIMAH architecture: potential agencies feed governed intake, agent analysis, and a decision dashboard.](assets/qimah-national-architecture.svg)

<details>
<summary>Text diagram</summary>

```mermaid
flowchart TB
  subgraph Sources["Potential government and public-data inputs"]
    direction LR
    A["Service delivery<br/>Digital Government Authority (DGA)<br/>Ministry of Health"]
    B["Mobility and commerce<br/>General Department of Traffic (Moroor)<br/>Ministry of Transport and Logistic Services<br/>Ministry of Commerce"]
    C["Population and connectivity<br/>General Authority for Statistics (GASTAT)<br/>Communications, Space and Technology Commission (CST)"]
  end
  A --> R["Published or explicitly authorized aggregates<br/>Source, allowed purpose, geography and period"]
  B --> R
  C --> R
  R --> F["QIMAH multi-agent factory<br/>Discover, assess evidence, check rights, build and verify"]
  F --> E["Evidence and gaps<br/>Opportunity, feasibility and constraints"]
  F --> P["Prototype and pilot results<br/>Technical checks and measured outcomes"]
  E --> D["Proposed decision dashboard<br/>SDAIA or the responsible government data office"]
  P --> D
  D --> G["Government teams: prioritize, defer or run a pilot"]
  D -. "If permitted for the intended use" .-> H["Private sector: approved outputs only"]
  classDef primary fill:#dcdafe,stroke:#4338ca,color:#172256
  class F,D primary
```

</details>

| Potential participant | Example contribution to evaluate |
|---|---|
| Digital Government Authority (DGA) | Reference measures for digital-service experience and maturity, such as its [Digital Experience Maturity Index](https://dga.gov.sa/sites/default/files/2025-09/Digital%20Experience%20Maturity%20Index%20for%20Government%20Services%20%282025%29-V1.0.pdf). |
| General Department of Traffic (Moroor) | A candidate pilot owner or contributor of authorized service-level aggregates, such as volumes by service channel. No driver, plate, or individual violation records. [Traffic department](https://legacy.moi.gov.sa/wps/portal/Home/sectors/publicsecurity/traffic) |
| Ministry of Transport and Logistic Services | Authorized service-area or network coverage aggregates for mobility planning. |
| Ministry of Health | Authorized service-access aggregates, with no patient-level records. |
| Ministry of Commerce | Authorized aggregate business-service activity for prioritizing services. |
| General Authority for Statistics (GASTAT) | Published or permitted population denominators and geographic definitions to check comparability. [GASTAT](https://www.stats.gov.sa/en) |
| Communications, Space and Technology Commission (CST) | Published internet-use context; reuse rights must be verified for any extract. [Saudi Internet dashboard](https://www.cst.gov.sa/en/knowledge-center/reports/saudi-internet-25-dashboard) |

**Example pilot:** An authorized team could evaluate a digital traffic service using regional service-channel totals from Moroor, digital-service criteria from DGA, and comparable regional population and connectivity context. QIMAH would flag mismatched periods, definitions, or missing permissions instead of producing an unsupported recommendation. SDAIA is a potential review audience, not an assumed owner of all the inputs. Any future exchange would use approved channels and the applicable [data-sharing policy](https://dgp.sdaia.gov.sa/wps/portal/pdp/knowledgecenter/details/DataSharingPolicy1). The current working prototype still uses public ITU/World Bank data or user-supplied authorized aggregates, with no agency systems connected.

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
