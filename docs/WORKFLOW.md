# Factory workflow

```mermaid
flowchart TD
  A["Public or authorized aggregate data"] --> B["Discovery: digital-readiness use case"]
  B --> C["Market Research: context vs. reported evidence"]
  C --> D["Governance: attribution and local-use rights"]
  D --> E{"Bundled public data or local-use rights declared?"}
  E -- No --> HOLD["Stop: no prototype built"]
  E -- Yes --> F["Build benchmark and business scenario"]
  F --> G{"Technical verification passes?"}
  G -- No --> FIX["Review format, coverage, and source"]
  G -- Yes --> H["Testable prototype; demand not validated"]
  H --> I["Pilot worksheet: task time and source traceability"]
  H --> J["Offline HTML for the bundled public benchmark only"]
```

## One-minute demo

1. Open **Factory** and select the **National benchmark**.
2. Click **Try the national prototype**. The 2024 national indicator is **44.07 fixed broadband subscriptions per 100 people**, from ITU via World Bank WDI. It is a national aggregate, not a household count or a regional measurement.
3. Start with the decision summary: what the model established, what remains unproven, and what to test next. Then show the agent trace and market status. With no direct evidence, demand remains unvalidated. A reported budget or pilot signal flags the case for human review; it does not prove demand.
4. Download the national HTML prototype to show it offline. The illustrative economics section is collapsed by default and does not report actual revenue.
5. After a real side-by-side pilot, record manual and prototype times for the same task and the proportion of quantitative claims traced to a source. The worksheet defines the measurement; it is not evidence that a field trial took place.

## Regional comparison

Use aggregate values with the same indicator definition and comparable periods. This CSV is **synthetic test data**, not regional evidence:

```csv
region,year,internet_access_pct
riyadh,2025,95
makkah,2025,90
```

Supported identifiers: `riyadh`, `makkah`, `madinah`, `qassim`, `eastern`, `asir`, `tabuk`, `hail`, `northern_borders`, `jazan`, `najran`, `al_bahah`, and `al_jawf`.

Enter an anonymous source ID, select the applicable reuse category, and confirm local-use rights. Without that declaration, governance stops the build. With it, compare regions within the same year. Regional results stay in the local application; export is disabled. Never submit personal records or confidential source identifiers.

## What is and is not verified

The factory builds and technically checks the digital-readiness prototype. It is not a general-purpose product generator, a buyer validation system, or an approval mechanism. Commercial validation requires participation from real teams and independent evidence of demand. The application does not contact buyers, share data, or submit anything to SDAIA.
