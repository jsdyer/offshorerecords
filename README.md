# Offshore Records Atlas

Explore five investigations in the International Consortium of Investigative Journalists’ Offshore Leaks Database. Open the atlas on Canada, switch the linked country, or follow a documented organization’s role to an offshore company. Every published place and investigation has its own source-linked summary.

<!-- coolcode:guide -->
Compare incorporation shares in the Panama and Paradise Papers, then open a jurisdiction to see its source records. For country links, try Canada in the Pandora Papers. Compare the number of directly tagged entities, officers and addresses. Follow a recorded company relationship to its ICIJ source, then check the jurisdiction of incorporation and the years covered. The OECD panel dates its separate review of how the jurisdiction exchanges tax information on request.
Chart Canadian investment in Barbados and the Netherlands. Follow the same destination into provincial goods exports. The annual investment positions and monthly trade flows measure different things.
<!-- /coolcode:guide -->

The source counts describe entries in historical records. An officer can be a person or a company. One record can refer to multiple countries. Its country tag can come from residence, a correspondence address, nationality or other source-specific fields. The incorporation jurisdiction is a separate field. Case findings, amounts of money or current ownership require additional evidence.

[Start with a question](https://coolcode.ca/offshorerecords/#questions). Open the Canadian country tags, compare the Panama Papers jurisdictions, check dated corporate roles or chart two Canadian investment destinations. The investment series comes from a separate national dataset.

## Data and reuse

ICIJ publishes structured data for the Offshore Leaks, Panama Papers, Bahamas Leaks, Paradise Papers and Pandora Papers investigations. The five investigations have different providers, coverage periods and fields. The original database is made available by the **International Consortium of Investigative Journalists** under [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/). ICIJ contents are available under [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). The extracted ICIJ data and cited ICIJ contents distributed here carry those respective licences. CoolCode aggregates public records and supplies the presentation. [Original archives and credits](https://offshoreleaks.icij.org/pages/database).

The [OECD Global Forum](https://www.oecd.org/en/networks/global-forum-tax-transparency/resources/exchange-of-information-on-request-ratings.html) independently reviews jurisdictions’ implementation of the exchange of information on request standard. A jurisdiction rating and its publication date describe that review. They cannot establish anything about the conduct of a business appearing in the archive.

## Build and refresh

The offline site build reads saved editions from `data/`. Run `python scripts/build.py`, then `python -m http.server 8000 --directory dist`. Open [the local atlas](http://localhost:8000/). The Python and JavaScript tests run with `python -m unittest discover -s tests -v` and `node --test tests/*.test.mjs`. Install `tests/browser-requirements.txt` and Chromium to run `python tests/browser_smoke.py`.

The GitHub Actions schedule checks the sources at 11:23 UTC on the third day of each month. A manual workflow dispatch also checks the sources. A push to main checks the live sources when the full push changes `collectors/`, `config/`, `scripts/refresh.py`, `scripts/needs_refresh.py` or `.github/workflows/pages.yml`. The workflow also checks the sources if the previous revision is unavailable after a history replacement. Pull requests and ordinary site updates use the saved editions. A commit that only saves the resulting data cannot trigger another download. A successful refresh validates the inputs, builds the result pages, tests the site, preserves the checked data and deploys to Pages. A failed collection leaves the last published edition available with its actual check dates. A new check does not extend a historical investigation’s coverage.

Searches run inside the browser. Links to original records open the publisher’s site. The CoolCode deployment includes the shared aggregate visitor counter.

## Reading the charts

The [incorporation guide](https://coolcode.ca/offshorerecords/records/incorporation-patterns/) lists the largest jurisdictions in each investigation. The interactive chart initially shows the union of the top three from each selected file, in first-file order with additional second-file leaders appended. The unassigned category is always visible. Percentages use all entity records in the corresponding file, including unassigned entries. The build checks that the counts reconcile. Different investigations draw on different records and overlap in time. No change in offshore activity, wrongdoing or link between an entity and an investment can be inferred.

The separate investment chart uses one signed scale in CAD millions. It keeps missing endpoints unknown and links to the original Statistics Canada series via destination profiles. The Export Neighbours links match only the destination. Each link identifies a province with merchandise data in the reviewed edition, preferring Nova Scotia, then BC, then Ontario. A change to trade coverage may affect the available destination options.

## Expand or customize

Edit `questions()` in `scripts/build.py` to select different examples. The builder reads the same archive counts, relationship dates and investment observations used by the linked reports and charts. Review the question wording and links when changing the source selections. Run the offline build, page checks and browser tests below.

Edit `web/partners.json` to extend or correct the crosswalk. Use the three-letter destination from `data/investment.json` as the key and the Canadian province and two-letter destination from Export Neighbours as values. Verify the matching geography in its edition and at least one destination observation in the province’s all-merchandise history before linking. The chart defaults are in `web/compare.mjs`. Other combinations can be shared directly from each chart. Rebuild, run the tests and push the edited files to main for the normal Pages publication. No new scheduled download is needed for these views.

The ICIJ importer reads every typed node table in the official CSV archive. `config/icij.json` defines the five investigations, linked-country display names, reviewed incorporation labels and explicit geographic matches. Edit this file when a publisher adds a source or a jurisdiction name changes. Unassigned tags and incorporation fields are retained in their own counts. A shared name or abbreviation alone is insufficient to attach an OECD assessment. Historical, territorial and ambiguous labels can have no OECD match.

The worked relationship examples are curated in `collectors/trails.py`. Set the ICIJ node IDs, organization names and the exact role you want to demonstrate. Verify every edge and keep missing dates unknown. The check reads the original node pages and, during a combined refresh, the corresponding relationship in the public ZIP. Individual home addresses and natural-person profiles are outside the atlas. The downloadable country counts contain no individual names or street addresses.

The OECD landing page sometimes returns HTTP 403. In that case the collector checks the latest version of the previously reviewed OECD Datawrapper chart directly. The saved source records the discovery method, chart URL, edition URL, update date and CSV digest. A different previous chart, missing date, older edition or loss of jurisdictions stops publication. If the OECD changes embeds, verify the new link on the publisher page and update the reviewed URL in `collectors/oecd.py` and its fixture.

Run `python scripts/refresh.py` with Python 3.11 or newer to download the current ICIJ ZIP, aggregate it, verify the example relationships and refresh the OECD table. The OECD collector attaches a dated publication URL where an unambiguous publisher record is available. `python scripts/build.py` and `python scripts/check_pages.py` rebuild and verify every canonical page and internal route before publishing. An ICIJ export date identifies when the file was generated. The investigation cutoff dates identify what time period the underlying historical records cover.

The linked-country view belongs to the node’s country tags. The incorporation view belongs to the entity’s registered jurisdiction. The two views keep their populations separate. A source label can represent a provider or a corporate registry; any ranking of counts here describes only the contents of this archive.

The destination comparison uses Statistics Canada table 36-10-0008-01. Open a destination to see its five most recent annual outward investment positions, in CAD millions. Suppressed values keep their published status. The normal source refresh also downloads the official CSV.
