# Data sources and governance references

| Scenario | Provenance and limits |
|---|---|
| Transit × health discovery | Fictional in-browser stop and facility coordinates on an illustrative grid. No agency or patient records. [Scenario and matching rules](TRANSIT_HEALTH_USE_CASE.md) |
| National benchmark | Published ITU connectivity data distributed through World Bank WDI. National context only, not local demand or a regional ranking. |
| Factory teaching examples | Synthetic traffic and metadata examples, not official Saudi statistics. No export. |
| Local regional benchmark | User-supplied, authorized aggregate inputs with compatible source metadata. No export or public regional upload. |

Before using real inputs, verify the original publisher, date, geographic and time coverage, license, and permitted uses. Do not treat fictional figures as measured indicators.

Candidate official sources (these links identify portals, not verified datasets or blanket reuse licenses):

- [Saudi Open Data Portal](https://open.data.gov.sa/)
- [General Authority for Statistics](https://www.stats.gov.sa/)
- [DataSaudi](https://datasaudi.sa/)
- [Ministry of Commerce](https://mc.gov.sa/)
- [Real Estate General Authority](https://rega.gov.sa/)
- [Riyadh Municipality](https://alriyadh.gov.sa/)

The candidate portals above are separate from the verified, attributed ITU / World Bank extracts included below. For each real dataset record its original URL, publisher, date retrieved, update date, geographic and time coverage, license and schema before relying on results.

## Governance references

- [SDAIA Data Monetization Policy](https://dgp.sdaia.gov.sa/wps/portal/pdp/knowledgecenter/details/DataMonetizationPolicy): section five, rule 7 limits monetization to data products and services rather than raw data. Confirm the applicable version and conditions for a particular use.
- [SDAIA Data Governance Platform](https://dgp.sdaia.gov.sa/): entry point for open data, data sharing and personal data protection materials.
- [Data Regulatory Sandbox](https://dgp.sdaia.gov.sa/wps/portal/pdp/services/dataregulatorysandbox/): eligibility and requirements are subject to SDAIA's published guidance.

This screening is preliminary; it is not a legal opinion, certification, permission, or regulatory approval. Human review is necessary where rights, personal data, restrictions or intended use are uncertain.


## Included real public data

QIMAH bundles Saudi Arabia annual observations for 2015–2024 from the ITU World Telecommunication/ICT Indicators Database, distributed through World Bank World Development Indicators under CC BY 4.0. The extract filters to Saudi Arabia, discards missing observations, renames columns, and exports CSV. Source values are retained; the UI rounds for display.

- Internet users (% of population): https://data.worldbank.org/indicator/IT.NET.USER.ZS?locations=SA
- Fixed broadband subscriptions per 100 people: https://data.worldbank.org/indicator/IT.NET.BBND.P2?locations=SA
- Mobile cellular subscriptions per 100 people: https://data.worldbank.org/indicator/IT.CEL.SETS.P2?locations=SA
- License: https://creativecommons.org/licenses/by/4.0/

See data/public/manifest.json for the original API queries and audit metadata. These figures are national aggregates, not regional demand measurements. Subscription counts may outnumber residents.

## Factory market context and regional import

- The [SDAIA data regulatory sandbox](https://dgp.sdaia.gov.sa/wps/portal/pdp/services/dataregulatorysandbox/) describes a Data Monetization track. This is a policy signal, not evidence of a customer, commercial demand, eligibility, or regulatory approval.
- The [CST Saudi Internet 2025 dashboard](https://www.cst.gov.sa/en/knowledge-center/reports/saudi-internet-25-dashboard) is a separate starting point for internet-use context. QIMAH links to it and does not bundle or infer reuse rights for any dashboard extract.
- Regional comparisons use user-supplied authorized aggregate percentages for comparable definitions and periods. They never infer regional figures from national data. The app records the user's rights declaration and checks [region/year source cards](WORKFLOW.md#source-metadata-csv) for a common indicator definition; it does not independently verify rights, source claims, or survey methodology.
