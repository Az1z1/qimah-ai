<p align="center"><img src="assets/QIMAH-Logo.png" width="86" alt="QIMAH palm logo"></p>

# QIMAH AI

**Find opportunities that do not appear in a single source.** QIMAH helps data teams connect evidence and decide which product or service is worth testing. The primary walkthrough screens a shuttle opportunity from two fictional inventories; the separate national benchmark uses published connectivity data.

## Try the first workflow

Open [QIMAH](https://qimah-ai.vercel.app/), choose **Discover an opportunity**, then link the fictional transit and health inventories. Inspect the ranked candidate and change the threshold to see how the result responds. The calculation is real; all locations are synthetic. See the [transit × health workflow and limits](docs/TRANSIT_HEALTH_USE_CASE.md).

## Project overview

The separate prototype-validation workflow takes a proposed data product through six stages: **discovery → market evidence → governance → metadata → prototype → verification**.

### Problem Statement

A government team may have access to several datasets and still face a practical question: **Which data product is worth piloting, and what evidence would justify that decision?** To answer it, the team needs to establish what the datasets can support, what their reuse terms allow, and what still needs to be tested with intended users. Without that groundwork, it is difficult to tell which ideas are ready for a pilot and which need more evidence.

QIMAH gives data offices and digital-service teams a repeatable way to make that call, starting with a prototype that helps them evaluate where to pilot a digital service.

### What works today

The national prototype compares fixed broadband subscriptions over time using published ITU data distributed by the World Bank. It does **not** rank regions from national totals. The optional regional view compares regions within a shared year only when the user supplies authorized aggregates and compatible source metadata. A separate synthetic traffic walkthrough demonstrates the review and correction loop without claiming a real pilot recommendation. QIMAH compares declared definitions; it does not independently verify permission, declarations, or measurement methodology.

### Intended users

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
  API --> GRAPH["LangGraph factory with bounded review"]
  GRAPH --> PRODUCT["Benchmark prototype and technical checks"]
  PRODUCT --> TRIAL["Pilot measurement worksheet"]
  PRODUCT --> HTML["Offline HTML: public benchmark only"]
  API --> CONTEXT["Separate source explorer and evidence brief"]
```

### Proposed national architecture

This is a **proposed design**. The diagram above shows the application that runs today. The diagram below shows a possible future setup in which agencies share approved data and a government data office reviews results. No agency is connected or confirmed as a partner.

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

**Example pilot:** An authorized team could evaluate a digital traffic service using regional service-channel totals from Moroor, digital-service criteria from DGA, and comparable regional population and connectivity context. In this proposed pilot, the team would first check that periods and definitions match and that each source permits the intended use. Those checks must happen before drawing a conclusion. SDAIA is a potential review audience, not an assumed owner of all the inputs. Any future exchange would use approved channels and the applicable [data-sharing policy](https://dgp.sdaia.gov.sa/wps/portal/pdp/knowledgecenter/details/DataSharingPolicy1). The current working prototype still uses public ITU/World Bank data or user-supplied authorized aggregates, with no agency systems connected.

## Agents and their roles

| Agent | Responsibility |
|---|---|
| Discovery | Defines the digital-readiness use case, data scope, and intended users. |
| Market Research | Separates published context from user-reported evidence. Does not contact buyers or independently verify demand. |
| Governance | Requires a source identifier and a user declaration of local-use rights before building a regional comparison. |
| Metadata | Reads the bundled national manifest or region/year source cards. It stops on missing or incompatible definitions before any benchmark is built. |
| Product Builder | Generates a national benchmark or a same-year regional comparison and calculates an illustrative business scenario. |
| Verification and review | Checks coverage, ranges, uniqueness, attribution and comparable years. It may send a correction plan back to the builder once. Keeps market validation and release approval separate. |

QIMAH implements **Reflection / Self-Critique** as a bounded, deterministic review in LangGraph. A draft with incomplete year groups may be rebuilt once using only comparable periods; the reviewer logs why it removed rows and verifies the new output. If no comparison is possible, it stops and requests more data. Governance rejection never enters the review loop. The core runs without an LLM; optional Groq or Ollama review is separate.

[Workflow diagram and demo guide](docs/WORKFLOW.md) · [Data sources and licences](docs/DATA_SOURCES.md) · [Academy submission checklist](docs/SUBMISSION.md)

## Technology Stack

| Layer | Technology | What it does |
|---|---|---|
| Frontend | Native HTML, CSS, and JavaScript | English/Arabic interface, benchmark charts, and pilot worksheet. |
| API and local runtime | Python 3.13, Starlette, and Uvicorn | Serve the website and local JSON API. |
| Agent orchestration | LangGraph | Routes six specialist stages and a bounded review-and-rebuild loop after the governance decision. |
| Data and validation | Pandas, Pydantic, and openpyxl | Profile tabular data, validate requests, and read spreadsheets. |
| Testing and delivery | pytest, Git pre-push hook, and GitHub Actions | Test the committed snapshot before push and run the suite on GitHub. |
| Optional model review | Groq or local Ollama | Review only the bundled public indicators when explicitly requested. |
| Optional reference readers | Firecrawl or local Crawl4AI | Read one public page after explicit choice, outside the factory workflow. |

## Decision workspace

The interface follows **Choose → Analyze → Decide**. Published national evidence is the default, authorized local aggregates are a separate entry, and synthetic walkthroughs are labeled as such. The result puts the outcome and next step ahead of the evidence chart, data table, and expandable agent trace. The national limited-pilot plan proposes a task to test and measures to collect; it is not approval to launch. The workspace uses responsive CSS, HTML/SVG charts, and reduced-motion-aware feedback without introducing a frontend framework or CDN dependency. See [interaction checks](docs/WORKFLOW.md#interaction-checks).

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

Open `http://127.0.0.1:8502/#factory` and choose **Try the national prototype**. Use **Use your data** for authorized aggregates or **Change source or try examples** for synthetic walkthroughs. Optional demand evidence and economics stay out of the way until you need them. Download the national HTML prototype or follow the [90-second demo](docs/WORKFLOW.md#90-second-demo) to see a real national benchmark, a synthetic correction, and a blocked run.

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

### Public web deployment

The root `public_web.py` is the restricted Vercel entrypoint. It serves the same bilingual interface and runs the existing Python workflow against bundled public indicators and synthetic examples. It does not enable uploads, remote URL fetching, configured model providers, third-party readers, or regional input. Vercel installs the pinned runtime dependencies declared in `pyproject.toml`. The local launcher continues to use the original server. Public requests do not require keys.

## License

**Proprietary software. All rights reserved.** See [LICENSE](LICENSE) for the terms covering the original QIMAH AI materials in the current version. The repository stays public for review; public visibility is not an open-source license. Prior releases and copies lawfully obtained under the MIT license retain their existing rights under that license.

Third-party components are governed by their own licenses. The bundled ITU / World Bank data remains CC BY 4.0 as documented in [Data sources and licences](docs/DATA_SOURCES.md).
