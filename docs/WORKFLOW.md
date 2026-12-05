# QIMAH workflows

## Discovery workflow

[![Discovery workflow: inspect, link, compare, read the evidence, and plan a test.](../assets/qimah-discovery-workflow.svg)](../assets/qimah-discovery-workflow.svg)

1. **Inspect:** open the fictional transit and health inventories.
2. **Link:** each facility is matched to its closest stop on an illustrative grid.
3. **Compare:** change the distance threshold and recompute. Eligible facilities affect stop rankings. At 1,800 m the example returns no candidate; the inspected stops remain visible without a winner.
4. **Inspect evidence:** use the matched rows and distance rule to explain the outcome. Straight-line screen results are not walking directions or verified rider demand.
5. **Plan a test:** confirm source coverage and reuse rights, actual pedestrian access, and potential riders; compare access time and cost per trip against a baseline.

This runs in the browser without a model/API call. See the [matching rules and scenario boundaries](TRANSIT_HEALTH_USE_CASE.md).

## Benchmark factory workflow

The server-side factory is a separate path, not a service behind the fictional discovery scenario. See its place in the [runtime architecture](../README.md#architecture).

```mermaid
flowchart TD
  A["Public or authorized aggregate data"] --> B["Discovery: digital-readiness use case"]
  B --> C["Market Research: context vs. reported evidence"]
  C --> D["Governance: attribution and local-use rights"]
  D --> E{"Bundled public data or local-use rights declared?"}
  E -- No --> HOLD["Stop: no prototype built"]
  E -- Yes --> M{"Metadata: comparable definitions and attribution?"}
  M -- No --> HOLD
  M -- Yes --> F["Build benchmark and business scenario"]
  F --> G{"Technical verification passes?"}
  G -- "Incomplete regional years" --> REFLECT{"Review: a common year and no prior retry?"}
  REFLECT -- Yes --> R["Remove incomplete years; record reason"]
  R --> F
  REFLECT -- No --> FIX["Hold: request comparable data"]
  G -- "Other checks fail" --> FIX
  G -- Yes --> H["Testable prototype; demand not validated"]
  H --> I["Pilot worksheet: real-data runs only"]
  H --> J["Offline HTML for the bundled public benchmark only"]
```

## 90-second demo

| Time | What to do | What it proves |
|---|---|---|
| 0–30 s | Start from [QIMAH](https://qimah-ai.vercel.app/) and choose **Link the data**. Inspect the fictional ranking at 900 m, then switch to 1,200 m and recalculate. | The example moves from stop B (3 facilities) to C (2 facilities); the browser recalculates rather than swapping static copy. |
| 30–55 s | Inspect the matched rows and explain what the data cannot establish. | A screening result is not walking access, validated demand, or a government-authored recommendation. |
| 55–90 s | Open **National Observatory** from **More**, run **Try the national prototype**, and inspect the decision and source before exporting. | The independent workflow runs on published ITU/WDI data and can export the national benchmark, not a regional ranking. |

## Factory guardrail demo

| Time | What to do | What it proves |
|---|---|---|
| 0–30 s | Open **National Observatory** from **More** and select **Try the national prototype**. Start at the decision card. | In 2024, the published ITU/WDI national indicator was **44.07 fixed broadband subscriptions per 100 people**. This supports a limited usability trial, not a regional choice, evidence of demand, or approval to launch. |
| 30–65 s | Switch to **Traffic walkthrough · synthetic data**, run it, and show the correction note and trace. | The candidate rows start with Riyadh and Makkah in 2025 and Eastern in 2024. Review excludes the unmatched 2024 row, rebuilds once, and verifies the 2025 pair. The decision remains **Needs evidence**. |
| 65–90 s | Choose **Regional benchmark · authorized data** and run without the rights declaration. | The decision is **Blocked**. The trace ends at Governance; there is no chart or export. |

**Optional metadata demo (15 seconds):** Under **Change source or try examples**, select **Metric definition mismatch · synthetic example**. Both rows are from 2025, but one describes individuals using the internet and the other describes households with internet access. The trace ends at Metadata with no chart or download.

The traffic walkthrough poses one question: **where could we test a digital traffic service?** An actual answer would require a service owner, authorized regional service-channel totals, and a comparable connectivity measure. No agency provided the synthetic data. To evaluate actual usefulness later, compare task time and traceability with one real team doing the same task manually.

## Review and correction

Verification checks whether each regional year contains at least two distinct regions. After governance approval and strict CSV validation, missing comparison coverage can trigger a single deterministic review. If at least one comparable year exists, review removes only incomplete years, records what it dropped, and asks the builder to run once more. It never alters values or infers missing data. If no year is comparable, the decision card requests more evidence and withholds the chart. Neither malformed inputs nor governance rejections are retried.

## Regional comparison

Use aggregate values with the same indicator definition and comparable periods. This CSV is **synthetic test data**, not regional evidence:

```csv
region,year,internet_access_pct
riyadh,2025,95
makkah,2025,90
```

Supported identifiers: `riyadh`, `makkah`, `madinah`, `qassim`, `eastern`, `asir`, `tabuk`, `hail`, `northern_borders`, `jazan`, `najran`, `al_bahah`, and `al_jawf`.

Enter an anonymous source ID, select the applicable reuse category, and confirm local-use rights. Without that declaration, governance stops the build. After confirming rights, provide a matching source card for every region/year row. If none is missing and the definitions agree, compare regions within the same year. Regional results stay in the local application; export is disabled. Never submit personal records or confidential source identifiers.

## What is and is not verified

The factory builds and technically checks the digital-readiness prototype. It is not a general-purpose product generator, a buyer validation system, or an approval mechanism. Commercial validation requires participation from real teams and independent evidence of demand. The application does not contact buyers, share data, or submit anything to SDAIA.

## Source metadata CSV

For the synthetic two-row example, enter this in **Source metadata (CSV)**:

~~~csv
region,year,definition,publisher,source_ref
riyadh,2025,people_using,Teaching fixture,SIM-RYD
makkah,2025,people_using,Teaching fixture,SIM-MAK
~~~

Use **people_using** for the percentage of individuals who use the internet, or **households_connected** for the percentage of households with internet access. Choose one definition for a run. For real data use the actual publisher and a public reference or non-sensitive ID. Each region and year must match a measurement row. Missing, duplicate, unmatched, unsupported, or incompatible cards stop the build. The agent does not fetch sources, independently verify methods, or declare reuse rights. National mode reads the bundled ITU/WDI manifest.

## Interaction checks

- **Choose:** the national action is visible without scrolling on the tested phone viewport. **Use your data** switches to authorized aggregates and focuses the source ID; synthetic examples are grouped and labeled.
- **Analyze:** the active step and busy state reflect the real request, without a progress percentage. Changing inputs removes stale output. Review the actual agent trace after the server responds.
- **Decide:** the result receives keyboard focus. Use the accessible data table, open the limited pilot plan for eligible national results, or review inputs when the run stops. Regional and synthetic results cannot be exported.
- Check both Arabic RTL and English LTR at 390 px (touch, reduced motion) and 1365 px, plus overflow checks at 320, 768, and 1024 px. Verify all seven destinations are reachable on phones and desktop, including the secondary destinations under **More**; the phone navigation does not require sideways scrolling. GitHub Actions runs the Python tests and the browser smoke test.

For local browser verification, start the application, then run:

```sh
python -m pip install -r requirements-browser.txt
python -m playwright install chromium --only-shell
python scripts/check_factory_ui.py
python scripts/check_access_ui.py
```
