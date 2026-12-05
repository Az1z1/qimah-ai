<p align="center"><img src="assets/QIMAH-Logo.png" width="86" alt="QIMAH palm logo"></p>

# QIMAH AI

**Discover what two datasets can reveal together.** QIMAH is a bilingual web app for finding and testing data-driven opportunities. The landing page introduces the idea and lets you link the two fictional sources directly. The discovery workspace puts the distance control beside the computed ranking so you can see why it changed and identify the next test.

[Open QIMAH](https://qimah-ai.vercel.app/) · [Transit × health walkthrough](docs/TRANSIT_HEALTH_USE_CASE.md) · [Workflow and demo](docs/WORKFLOW.md) · [Data sources](docs/DATA_SOURCES.md)

## Problem Statement

A team can have access to several datasets and still not know **what useful product or service becomes possible when those datasets are connected**. To decide whether an opportunity is worth testing, the team needs to see which data produced the result, what assumptions change it, and what evidence or permissions are still missing.

QIMAH connects data that a team is authorized to use, surfaces candidate products or services, and shows the evidence and next test for each. Potential value can mean a better service, lower cost, or revenue if a buyer and willingness to pay are independently validated. A candidate is not a recommendation to launch.

## What works today

| Experience | What you can do | Evidence boundary |
|---|---|---|
| **Discover an opportunity** | Link transit stops and health facilities, change the screening threshold, and inspect the matched rows behind the ranking. | The browser reruns a real calculation on fictional locations. It does not use agency records, actual walking routes, or patient data. |
| **National benchmark** | Run the Python/LangGraph factory on bundled ITU/WDI connectivity indicators and download the HTML output for the bundled national benchmark. | Published national data provides context. It does not rank regions or establish demand. |
| **Factory guardrails** | Try the synthetic traffic correction and metadata mismatch examples. The local workspace also accepts authorized regional aggregates. | Local regional input is not enabled on the public deployment. Synthetic and regional results are not exportable. Governance checks declared rights, not independent permission. |

The public discovery workflow needs no account or model API key. No agency systems are connected, and public model review is not enabled.

### Intended users

- **Government and data offices:** find candidate service opportunities, see what evidence supports them, and decide what to validate before proposing a pilot.
- **Private-sector and innovation teams:** screen a product or service using data they are authorized to use; verify a buyer and an operating model independently.
- **SDAIA alignment:** the [Data Regulatory Sandbox](https://dgp.sdaia.gov.sa/wps/portal/pdp/services/dataregulatorysandbox/) is strategic context for testing data products and services. QIMAH is an independent project, not an integration, endorsement, or claim of eligibility or acceptance.

A possible business model is licensing analysis software and support, not reselling raw data. The economics worksheet illustrates user-provided assumptions, not forecast revenue or willingness to pay.

## Architecture

[![QIMAH runtime architecture. The browser ranks a fictional transit and health scenario; a separate Python and LangGraph service runs the national benchmark.](assets/qimah-discovery-architecture.svg)](assets/qimah-discovery-architecture.svg)

1. **Browser discovery:** the bilingual interface runs deterministic JavaScript against two bundled fictional inventories. It performs nearest-stop matching and ranking locally, then displays the candidate and matched rows. It does not call the factory or a model provider.
2. **National benchmark:** the interface calls the restricted Python service. The LangGraph factory checks governance and source metadata, builds a benchmark, verifies it, and returns a decision, trace, and eligible public HTML export. In the local runtime only, teams can provide authorized regional aggregates and source cards.
3. **Proposal only:** connections to agency systems and a live service pilot would require agreements, compatible definitions, and separately validated reuse rights. Neither is part of today's deployment.

## User workflow

[![QIMAH workflow. Inspect inputs, link records, change the threshold, inspect evidence, and decide what to test next.](assets/qimah-discovery-workflow.svg)](assets/qimah-discovery-workflow.svg)

Open the discovery scenario, link the two inventories, and change the threshold. Check the matched rows to see why the result changed before choosing a next test. If no stop qualifies, the result is **no candidate**, not an invented alternative. See the [90-second walkthrough and factory decision gates](docs/WORKFLOW.md).

### Proposed national data collaboration

[![Proposed national architecture: data owners feed authorized aggregation; QIMAH combines compatible sources and screens opportunities; the service owner receives evidence and a pilot plan. SDAIA is governance context, not a connected source.](assets/qimah-national-architecture.svg)](assets/qimah-national-architecture.svg)

This diagram is **proposed**, not the system that runs today. **None of the organizations is connected or confirmed as a partner.** SDAIA is shown as strategic and governance context, not as a data intake point.

1. **Data owners:** health, transport, traffic, and statistics organizations are illustrative participants.
2. **Governed intake:** collect only published or explicitly authorized aggregates and verify scope, reuse rights, documentation, and comparability before linking.
3. **QIMAH analysis:** link compatible sources, surface candidates, and examine the evidence and feasibility.
4. **Decision owner:** review the ranked opportunity, its justification and gaps, and a measurable pilot plan; decide whether to pilot, collect more evidence, or stop.

| Potential participant | Example contribution to evaluate |
|---|---|
| Digital Government Authority (DGA) | Reference measures for digital-service experience and maturity, such as its [Digital Experience Maturity Index](https://dga.gov.sa/sites/default/files/2025-09/Digital%20Experience%20Maturity%20Index%20for%20Government%20Services%20%282025%29-V1.0.pdf). |
| General Department of Traffic (Moroor) | A candidate pilot owner or contributor of authorized service-level aggregates, such as volumes by service channel. No driver, plate, or individual violation records. [Traffic department](https://legacy.moi.gov.sa/wps/portal/Home/sectors/publicsecurity/traffic) |
| Ministry of Transport and Logistic Services | Authorized service-area or network coverage aggregates for mobility planning. |
| Ministry of Health | Authorized service-access aggregates, with no patient-level records. |
| Ministry of Commerce | Authorized aggregate business-service activity for prioritizing services. |
| General Authority for Statistics (GASTAT) | Published or permitted population denominators and geographic definitions to check comparability. [GASTAT](https://www.stats.gov.sa/en) |
| Communications, Space and Technology Commission (CST) | Published internet-use context; reuse rights must be verified for any extract. [Saudi Internet dashboard](https://www.cst.gov.sa/en/knowledge-center/reports/saudi-internet-25-dashboard) |

**Example pilot:** A service owner could combine legally reusable transport coverage and health service accessibility aggregates to test whether a shuttle improves access. Validate the pedestrian network, facility hours and intended riders before any live trial. Compare time to access, completed trips and cost per trip against a baseline; confirm a paying customer separately for any revenue claim. For a real data exchange, review the [applicable data-sharing policy](https://dgp.sdaia.gov.sa/wps/portal/pdp/knowledgecenter/details/DataSharingPolicy1) and authorized purpose first.

## Agents and their roles

These stages belong to the benchmark factory, not the JavaScript discovery exercise.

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
| Frontend | Native HTML, CSS, and JavaScript | Arabic RTL and English LTR interface, client-side matching and ranking, benchmark charts, and pilot worksheet. |
| API and local runtime | Python 3.13, Starlette, and Uvicorn | Serve the website and local JSON API. |
| Agent orchestration | LangGraph | Routes six specialist stages and a bounded review-and-rebuild loop after the governance decision. |
| Data and validation | Pandas, Pydantic, and openpyxl | Profile tabular data, validate requests, and read spreadsheets. |
| Testing and delivery | pytest, Playwright, Git pre-push hook, and GitHub Actions | Test the committed snapshot before push and run the suite on GitHub. |
| Optional model review | Groq or local Ollama | Review only the bundled public indicators when explicitly requested. |
| Optional reference readers | Firecrawl or local Crawl4AI | Read one public page after explicit choice, outside the factory workflow. |

## Decision workspace

Discovery puts the candidate, matching rule, evidence and next test in one journey. The separate benchmark factory follows **Choose → Analyze → Decide**; its default is published national evidence. Authorized local aggregates are a separate entry, and fictional walkthroughs are clearly labeled. The result puts the outcome and next step ahead of the evidence chart, data table, and expandable agent trace. The national limited-pilot plan proposes a task to test and measures to collect; it is not approval to launch. The workspace uses responsive CSS, HTML/SVG charts, and reduced-motion-aware feedback without introducing a frontend framework or CDN dependency. See [interaction checks](docs/WORKFLOW.md#interaction-checks).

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

Open `http://127.0.0.1:8502/` and choose **Discover an opportunity**. For the separate benchmark, open **National Observatory** from **More** and choose **Try the national prototype**. Use **Use your data** for authorized aggregates or **Change source or try examples** for synthetic walkthroughs. Optional demand evidence and economics stay out of the way until you need them. Download the national HTML prototype or follow the [90-second demo](docs/WORKFLOW.md#90-second-demo) to see a real national benchmark, a synthetic correction, and a blocked run.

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

The root `public_web.py` is the restricted Vercel entrypoint. It serves the bilingual interface, including the client-side discovery scenario, and runs the Python workflow against bundled public indicators and supported synthetic factory examples. It does not enable uploads, remote URL fetching, configured model providers, third-party readers, or regional input. Vercel installs the pinned runtime dependencies declared in `pyproject.toml`. The local launcher continues to use the original server. Public requests do not require keys.

## License

**Proprietary software. All rights reserved.** See [LICENSE](LICENSE) for the terms covering the original QIMAH AI materials in the current version. The repository stays public for review; public visibility is not an open-source license. Prior releases and copies lawfully obtained under the MIT license retain their existing rights under that license.

Third-party components are governed by their own licenses. The bundled ITU / World Bank data remains CC BY 4.0 as documented in [Data sources and licences](docs/DATA_SOURCES.md).
