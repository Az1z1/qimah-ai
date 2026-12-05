# Transit × health: a shuttle screening example

QIMAH starts with two separate inventories and computes an initial opportunity, rather than ranking a supplied business idea. The public walkthrough uses a fictional local grid in metres, not Riyadh coordinates or agency records. It makes no provider requests and needs no account or API key.

1. Inspect the fictional stop and facility inventories.
2. Match each facility to exactly one closest stop using straight-line distance. A facility qualifies if its distance is **above** the selected screen (600, 900, 1,200 or 1,800 m) and **at most** 2,200 m. These are illustrative thresholds, not policy or actual walking distances. At 900 m, stop B leads with 3 facilities; at 1,200 m, stop C leads with 2. At 1,800 m, the fictional example has no candidate.
3. Rank stops by eligible facility count, then lower mean straight-line distance, then stop identifier. Show the matched rows. Re-running the calculation at a different threshold can change the recommendation or return no candidate.
4. The output is a candidate to investigate, not a route recommendation or proof of demand. Verify pedestrian network access, mode availability, opening hours and intended riders before a pilot. Compare end-to-end access time to a baseline and track trips and cost per trip. A commercial claim also needs a buyer and a permitted operating model.

Potential sources to validate independently include the [Royal Commission for Riyadh City open data portal](https://opendata.rcrc.gov.sa/) and the [Ministry of Health facility map](https://www.moh.gov.sa/eservices/interactive-maps/pages/default.aspx). A public map is not evidence that its coordinates can be extracted or redistributed. Verify coverage, currency, file availability and reuse terms before incorporating any real data. No agency or service is connected.
