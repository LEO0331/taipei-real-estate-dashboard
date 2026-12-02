# Construction-permit source and methodology

Reviewed 2026-12-02. This is one new dataset (feat-031), following the separately reviewed index refresh (feat-030).

## Official source and retained edition

- Dataset: [臺北市115年度建造執照摘要](https://data.taipei/dataset/detail?id=d8834353-ff8e-4a6c-9730-a4d3541f2669), publisher 都發局建管處.
- Advertised [XML resource](https://data.taipei/api/frontstage/tpeod/dataset/resource.download?rid=43624c8e-c768-4b3c-93c4-595f5af7a9cb): 2,302,150 bytes, SHA256 `5e6c0282c03ddd6e0b2cdf526fdd074759a50b02a92802dffde437264af30068`.
- Resource update: **2026-11-18 10:26:18** Taipei time. Catalogue metadata update: **2026-11-18 10:26:55**. Retrieval: **2026-12-02T00:23:00.848Z** (08:23 Taipei).
- Observed issue-date coverage: **2026-01-06–2026-10-27**, not the retrieval date. This is a partial current-year edition, not a complete 2026 annual census.
- Original bytes, catalogue and provenance: `data/raw/construction-permits/source.xml`, `catalogue.html`, `provenance.json`. Original XML and HTML use Git `-text` attributes to preserve hashes across checkouts.
- Deterministic browser outputs: `public/data/construction-permits/{records,summary,metadata}.json`. Full XML is not served to browsers. Selected original fields, including repeated addresses, land sections and floor descriptions, are retained alongside normalized values. Actor names and free-form remarks stay in the retained XML and are not included in browser records, search or export.

Exact-ID searches found no use of this dataset in the 11 local sibling Taipei projects and `publicsafetydashboard`. Existing 1999 construction stop/resume and public-works audit datasets remain separate and were not added here. This local check does not establish absence from unpublished projects elsewhere.

## Evidence and calculations

The edition has **128 unique permit numbers**, all in ROC year 115, with explicit addresses covering all 12 districts. There are **119 新建**, **7 增建** and **2 修建** records. January–October counts are **12, 10, 12, 7, 19, 16, 22, 18, 5, 7**. All selected numeric fields are supplied; all recorded quality counters are zero for this edition.

- Each unique permit number counts once. Month is derived only from the validated ROC issue date.
- District is recognized only when the source addresses explicitly identify exactly one Taipei district. Missing or conflicting districts remain unknown; no district is borrowed from land sections or remarks. No coordinates or geometry are inferred.
- **5,872 reported households** is the sum of the source 戶數 field across mixed uses, not a residential-unit supply estimate.
- **93,086.71 m²** is the sum of 建築面積, rounded to two decimals for the summary. This is building footprint, not total floor area. Original numeric strings remain available.
- Counts must be nonnegative integers; areas must be finite nonnegative decimals. Missing numeric strings normalize to `null`; source zero remains zero. Aggregates sum known observations and report missing counts. The interface shows how many permits supply each displayed aggregate.
- Engineering amounts remain source-reported administrative amounts in NTD; they are not sale prices, appraisals or construction-cost forecasts.
- Issuance does not establish that work started, finished or remains active. The records are not joined to use permits, real-price transactions or ownership records.

District, month, construction type and keyword filters govern the displayed metrics, charts, chart-data tables, paginated records and CSV export together. CSV uses shared formula protection and bilingual headings. Raw source text is labeled as such in English mode. Native controls, chart-data tables and expandable details support keyboard use.

## Offline audit, reproduction and reviewed acquisition

```bash
npm run data:audit:construction-permits
npm run data:convert:construction-permits
npm test
npm run build
npm run release:verify
npm run test:browser:construction-permits
```

The default fetch/audit command verifies the retained edition offline. Both aggregate refresh commands register this dataset. Conversion verifies exact raw/catalogue hashes, provenance, dataset/resource identity, schema, numeric values, calendar dates, unique IDs, record count and coverage before preparing any public output. Invalid input preserves the last-good JSON and conversion report. Writes attempt rollback on an I/O failure; a process/OS crash is not a multi-file atomic transaction, so inspect Git state after an interrupted conversion.

Intentional online acquisition is separate:

```bash
npm run data:fetch:construction-permits -- --download
```

This retrieves the registered official page and XML into `.cache/construction-permits-download/`, retaining bytes, hashes and retrieval evidence. It never replaces approved raw or browser files. Changed XML is staged and exits with a re-audit requirement. A changed resource identity fails before downloading an unreviewed replacement. To approve a new edition, inspect its catalogue and all records, review new/missing/revised identities and coverage, update the retained XML/catalogue/provenance and audited constants together on a review branch, update count/coverage regression expectations, then run the commands above. Preserve prior editions in Git history. A future year has a different dataset identity and requires explicit review.

## Delivery and verification

Construction Permits is a lazy module under Land & development, also reachable from the bilingual searchable catalogue and Explorer. The catalogue now has 48 targets. Data Status reads actual coverage and source update from metadata. PWA cache v46 includes the three small JSON artifacts; its activation removes owned legacy caches and preserves sibling application caches. Release validation explicitly requires all three lazy-module files and consistent nonzero counts, rather than relying on App.tsx loader discovery.

Verification results are recorded in `feature_list.json` and `progress.md`. Local verification does not establish that the GitHub Pages site has deployed this branch or passed hosted acceptance. Existing quarterly market analysis remains at its separately approved 2025-Q2 edition.
