# Quarterly monitoring and reviewed updates (Issue 9)

Detection is automated; publication remains a reviewed Git change. No backend, database, live browser acquisition, new dependency or chart redesign is introduced.

```mermaid
flowchart TD
  A[Monthly schedule / manual dispatch] --> B[Official dataset identity and advertised CSVs]
  B --> C[Validate schema, periods, coverage, numbers and SHA256]
  C --> D{Compare approved manifest}
  D -->|unchanged| E[No alert; resolve prior open alert]
  D -->|updated / unavailable / incompatible| F[Create or update one issue per source]
  F --> G[Owner downloads candidate on review branch]
  G --> H[Isolated staging and existing converters]
  H --> I[Inspect validation report and JSON diff]
  I --> J[Explicit apply to review branch; tests and Draft PR]
  J --> K[Human review and merge]
  K --> L[Deploy committed approved JSON; release validation gate]
```


## Reviewed refresh on 2026-12-02

Official catalogue and original CSV acquisition occurred on 2026-12-01; reviewed import and verification completed on 2026-12-02 (Taipei client dates). Publication is separate from this local source review.

| Dataset | Coverage and observations | Added | Resource update |
|---|---|---:|---|
| [Monthly housing price](https://data.taipei/dataset/detail?id=ce4ea2c6-6334-44f8-945a-5705492b187d) | 2012-08–2026-08; 676 observations, 169 months, four categories | 24 | 2026-11-27 14:09:02 |
| [Quarterly housing price](https://data.taipei/dataset/detail?id=954911b5-896d-4ae1-9ebe-87c4ba8a191e) | 2012-Q3–2026-Q2; 896 observations, 16 categories | 16 | 2026-11-12 09:30:46 |
| [Residential rent](https://data.taipei/dataset/detail?id=029c6d0d-c880-4de7-b2fb-9e56669a6f20) | 2018-Q3–2026-Q2; 96 observations, three categories | 3 | 2026-11-12 09:44:33 |
| [Office rent](https://data.taipei/dataset/detail?id=8a3d1df7-9169-4dd0-ae0a-949d970e9bb3) | 2014-Q2–2026-Q2; 98 observations, two categories | 2 | 2026-11-12 09:48:23 |

The monthly source is Big5/CP950, quarterly prices Big5/CP950, residential rent UTF-8 with BOM, and office rent UTF-8 with BOM. The office CSV contains 100 parsed source rows: 98 observations plus the exact final blank-cell footer pair “單位:指數” and “資料來源：臺北市政府地政局”. The validator recognizes only that pair in that trailing position with all other cells empty; unknown or populated footer-like records fail validation. The original file and footer bytes remain retained. Regression coverage exercises accepted and rejected forms.

All historical source observations were retained with zero revisions. Quarterly imports used isolated staging, reviewed semantic differences, then sequential explicit apply through the existing approval manifest. Monthly review verified exact schema, 676 unique month/category identities, complete four-category coverage and contiguous months, no converter warnings, positive finite indices, all 652 previous raw observations unchanged, and no missing history before staged conversion. Derived metrics keep the existing formulas and units. Staged and applied overview comparisons confirmed that only the four index fields changed. The monthly summary script now preserves unrelated overview datasets, including brokerage penalties and future dataset fields; a regression test runs the actual summary script against an isolated fixture.

| Original CSV resource | SHA256 |
|---|---|
| [Monthly housing price](https://data.taipei/api/frontstage/tpeod/dataset/resource.download?rid=02c7bb70-2113-4daf-81d3-5c14b9ae26df) | 2705e9baf1bd110d1c122a2b7073d61b927c2382b095186fe5f47435e67b58a8 |
| [Quarterly housing price](https://data.taipei/api/frontstage/tpeod/dataset/resource.download?rid=3210976b-f578-483c-8853-3ceec3796877) | a5cdbed6f05612a66b457d697b948cc47b5b4a3011253c74871c7e59c772fc36 |
| [Residential rent](https://data.taipei/api/frontstage/tpeod/dataset/resource.download?rid=d7ace928-288e-4a47-9411-1ebf86d3dafb) | 58f065930ca5099b19c03aebde82212a84d125d166eb4661313a916dc7ee8270 |
| [Office rent](https://data.taipei/api/frontstage/tpeod/dataset/resource.download?rid=09a26c4b-9b6b-49e1-9a5d-9d39b1d5e3d1) | 1d9ee55155c03ebda553483ff5f3ad79dd5e9d43d5d11e136908783ddec06cba |

Retained monthly input: data/raw/residential-price-monthly-index/11508住宅價格指數.csv, with 11508-catalogue.html and 11508-provenance.json. Quarterly inputs use data/raw/<dataset>/2026-Q2-<complete-SHA256>.csv and matching .csv.json provenance sidecars; data/quarterly-approved.json pins their exact bytes and periods, retaining all prior approvals. Generated browser records, summaries, quarterly latest snapshot, monthly/office category series and embedded Market Overview indices remain under public/data/. Quarterly market analysis remains unchanged at 2025-Q2. Monthly and quarterly horizons intentionally differ; no more recent coverage is inferred from acquisition dates.

Source data and generated semantic checks passed, as did the 43-test targeted data/quarterly suite before the additional monthly-preservation regression; production build and both focused regressions were then run. Final combined verification is recorded in progress.md. No deployment or hosted acceptance is claimed here.

## Sources and current coverage

### Reviewed refresh on 2026-11-11

The review branch advances the three indices from 2025-Q4 to 2026-Q1 using the cumulative CSVs advertised by the Taipei City Land Administration Department (地政局). The source pages and CSV rows both end in 2026-Q1. The portal lists the resource update times below. It does not give a separate original publication time. The monitor checked the resources at 09:14 Taipei time on November 11, and the targeted downloads and branch approval followed that day. Production approval and publication are pending review.

| Dataset and issue | Verified coverage | Cumulative rows (new) | Categories | Encoding | Portal resource update |
|---|---|---:|---:|---|---|
| [Residential price](https://data.taipei/dataset/detail?id=954911b5-896d-4ae1-9ebe-87c4ba8a191e) · [#17](https://github.com/LEO0331/taipei-real-estate-dashboard/issues/17) | 2012-Q3 through 2026-Q1 | 880 (+16) | 16 | Big5/CP950 | 2026-08-04 11:38:45 |
| [Residential rent](https://data.taipei/dataset/detail?id=029c6d0d-c880-4de7-b2fb-9e56669a6f20) · [#18](https://github.com/LEO0331/taipei-real-estate-dashboard/issues/18) | 2018-Q3 through 2026-Q1 | 93 (+3) | 3 | UTF-8 with BOM | 2026-08-04 13:32:27 |
| [Commercial office rent](https://data.taipei/dataset/detail?id=8a3d1df7-9169-4dd0-ae0a-949d970e9bb3) · [#19](https://github.com/LEO0331/taipei-real-estate-dashboard/issues/19) | 2014-Q2 through 2026-Q1 | 96 (+2) | 2 | Big5/CP950 | 2026-08-04 13:40:42 |

| Advertised CSV | Raw SHA256 |
|---|---|
| [Residential price](https://data.taipei/api/frontstage/tpeod/dataset/resource.download?rid=3210976b-f578-483c-8853-3ceec3796877) | `5156f45baef441aef45c2e357da6e7aaf3514c26ade6241282ac1fb28084d298` |
| [Residential rent](https://data.taipei/api/frontstage/tpeod/dataset/resource.download?rid=d7ace928-288e-4a47-9411-1ebf86d3dafb) | `86683b5d8c14949d7d9f90e820bac6b914c4b3388197a4d9adbffe9f7774f1ea` |
| [Commercial office rent](https://data.taipei/api/frontstage/tpeod/dataset/resource.download?rid=09a26c4b-9b6b-49e1-9a5d-9d39b1d5e3d1) | `8980fbf477c3e09898e920d9bfa2abd14684fa9a2b98a4e376b17c833cc52695` |

Fresh downloads match the issue resource hashes. The existing validator accepted the required columns, numeric values, unique quarter/category keys, and contiguous coverage with every expected category. All previously approved observations were present with zero revisions. The price CSV uses the supported legacy category header typo. The portal's coverage-start dates differ from the first CSV quarter, so the table uses the CSV periods. No quarter after 2026-Q1 was advertised in these datasets at review time.

Each source passed `npm run data:stage:quarterly` in isolation before sequential `--apply` in price, residential-rent, office-rent order. The manifest pins three new original CSVs under `data/raw/<dataset>/` and retains the prior snapshots. Under `public/data/`, the three records and summary pairs, the price latest snapshot, office category series, shared Market Overview and conversion report were regenerated. Historical measurement and derived values matched. The price converter regenerated 864 historical `sourceRecordHash` values from the normalized row representation, and the two office Q4 rows lost their latest-period flags. Unrelated Market Overview and conversion report entries matched the base. The new citywide indices are 127.16, 109.48 and 120.09 respectively.

`npm ci`, `npm test` (89/89), `npm run build`, `npm run data:audit:urban-renewal-evidence` and `npm run release:verify` passed. The existing release gate verified 748 JSON files with four pre-existing duplicate warnings. The default staged Git whitespace check flags original CSV line endings and a blank final line in the residential-rent CSV. With CRLF accepted, that blank line is the sole finding. The original bytes are required by the manifest SHA256.

Playwright with Chrome passed 20 checks across the three index views, Market Overview, and Data Status & Coverage, in English and Traditional Chinese at 390 px and 1440 px. The checks used the built files, confirmed the latest values, coverage, chart rendering and quarter-filter counts, and found no page errors or horizontal overflow. The browser served the build through intercepted requests after the sandbox denied loopback and disabled service workers for these display checks.

### October 2026 implementation baseline

The source identities below were checked on 2026-10-29 against official Taipei pages and advertised downloads. The residential-rent dataset is **029c6d0d**, not **53e5ee8d** (the latter is quarterly market analysis). The README link is corrected in both languages.

| Source | Approved coverage / records | Live finding on 2026-10-29 |
|---|---|---|
| [Residential Price Quarterly Index](https://data.taipei/dataset/detail?id=954911b5-896d-4ae1-9ebe-87c4ba8a191e) | 2012-Q3–2025-Q4; 864 rows; 16 categories including 12 districts | 2026-Q1, 880 rows; updated |
| [Residential Rent Index](https://data.taipei/dataset/detail?id=029c6d0d-c880-4de7-b2fb-9e56669a6f20) | 2018-Q3–2025-Q4; 90 rows; 3 categories | 2026-Q1, 93 rows; updated |
| [Commercial Office Rent Index](https://data.taipei/dataset/detail?id=8a3d1df7-9169-4dd0-ae0a-949d970e9bb3) | 2014-Q2–2025-Q4; 94 rows; 2 categories | 2026-Q1, 96 rows; updated |
| [Quarterly Market Analysis](https://data.taipei/dataset/detail?id=53e5ee8d-9a90-42bc-9874-3a8747ae6afa) | 2025-Q2; 13 source rows including citywide; 12 generated district records | 2025-Q2, unchanged |

Raw approved snapshots remain under `data/raw/<dataset>/`. `data/quarterly-approved.json` pins their exact SHA256, official source identity, expected columns, categories and periods. Generated outputs remain under `public/data/`. No live findings were applied in this PR. See [actual monitor evidence](evidence/quarterly-monitor.json) and [isolated candidate conversion evidence](evidence/quarterly-staging.json) for hashes and validation details.

## Monitoring

`.github/workflows/quarterly-data-monitor.yml` runs on the fifth day of each month at 02:23 UTC (10:23 Taipei), and supports `workflow_dispatch`. It has `contents: read` and `issues: write` only. Concurrency serializes runs. There is no data commit, deployment, merge or production write step.

```bash
npm run data:monitor:quarterly
```

This local command writes only `.cache/quarterly-monitor/report.json`. The Action adds `--notify` with its GitHub token. Identity/agency, availability, advertised resource URL, CSV schema, unique quarter/category identities, complete district/category coverage, contiguous periods, record counts, strict numeric cells and SHA256 are checked. Only HTTPS resources on `data.taipei` are accepted, including every redirect. UTF-8-SIG and Big5 are supported. The historical `宅價格季指數類別` typo is the sole explicit price-column alias; normalized punctuation aliases match the existing converter.

Index downloads are cumulative: detect changed bytes and identify both new periods and revised overlapping records. Market downloads are one file per quarter: discover the period from the official resource title, inspect retained periods and newer downloads, and compare approved raw hashes. Older market files outside retained coverage are excluded, not newly imported or treated as missing history.

Unchanged findings create no issue. Each source uses a hidden stable marker, searches all issue pages including closed issues, and stores a finding fingerprint in the issue body. Identical findings cause no API mutation, comment or reopening. A changed finding updates/reopens the existing issue. An unchanged approved source closes a prior open alert. Do not remove the marker or edit the fingerprint. Findings are also retained as an Actions artifact. GitHub issue-subscription preferences control delivery to the owner.

Example alert (abbreviated; the real body includes full hashes):

```text
[Quarterly data] 臺北市住宅價格季指數: updated
Source: https://data.taipei/dataset/detail?id=954911b5-896d-4ae1-9ebe-87c4ba8a191e
Latest quarter: 2026-Q1; previous approved quarter: 2025-Q4
SHA256: <deterministic aggregate of period:download-hash entries>
Previous approved SHA256: <full approved raw hash>
Validation: schema, periods, counts, coverage, numeric values and SHA256 validated.
Resource SHA256: 2026-Q1=5156f45baef441aef45c2e357da6e7aaf3514c26ade6241282ac1fb28084d298 (880 source rows)
New periods: 2026-Q1; revised records: 0
Detection only. Production data was not changed.
```

If official HTML/download layout, resource identity or schema changes, monitoring reports incompatible/unavailable rather than guessing a download or using cached files. Fix and re-audit the specific source before importing. Transient source failures retain the snapshot. GitHub API failures fail the Action for operator attention; the next run safely retries. The first real scheduled notification cannot occur until this workflow is reviewed and merged to the default branch; local testing did not send live issues.

## Repeatable update procedure

Use Node 22 and a fresh review branch. Keep unrelated edits out of this branch.

```bash
git switch -c codex/quarterly-reviewed-update
npm ci
npm run data:monitor:quarterly
npm run data:fetch:residential-price-quarterly
# Other targeted downloads:
# npm run data:fetch:rent-index
# npm run data:fetch:commercial-rent
# npm run data:fetch:quarterly-market
```

The old fetch commands now download into ignored `.cache/quarterly-downloads/<dataset>/<SHA256>.csv` and a `.csv.json` sidecar. They never overwrite approved raw data or silently reuse existing files. Network failure exits unsuccessfully. The aggregate fetch command no longer acquires market analysis, which has its own explicit command; aggregate offline conversion reads only approved manifest entries for these four sources.

Read the sidecar for the exact official resource URL and hash, then use the source-validated quarter from the monitor. A concrete price candidate found during implementation can be staged as follows (availability may change; always re-download and verify):

```bash
npm run data:stage:quarterly -- --dataset residential-price-quarterly-index --file .cache/quarterly-downloads/residential-price-quarterly-index/5156f45baef441aef45c2e357da6e7aaf3514c26ade6241282ac1fb28084d298.csv --period 2026-Q1 --sha256 5156f45baef441aef45c2e357da6e7aaf3514c26ade6241282ac1fb28084d298 --source-url "https://data.taipei/api/frontstage/tpeod/dataset/resource.download?rid=3210976b-f578-483c-8853-3ceec3796877"
```

Staging validates before conversion, copies retained inputs into a unique ignored `.cache/quarterly-stage-*` directory, and runs the existing targeted converter and summary scripts there. Inspect its `validation.json` and generated `public/data/` diff against the approved files. Staging does not alter approved inputs/outputs. The three real live index candidates passed staging with 0 overlapping revisions and `applied: false`.

For market analysis, CSV cells have no year/quarter. **Also pass `--provenance <download.csv.json>`** from the official download command. Its source URL, raw hash and official resource title must match `--source-url`, `--sha256` and `--period`. Never rename/relabel an older file as a new quarter. Metadata is review evidence, not a cryptographic authority signature: inspect the official page and the sidecar together. If direct acquisition is unavailable, an owner may supply an audited manual CSV plus matching official resource metadata; document the access limitation and preserve the snapshot unless identity/period/hash can be verified.

After reviewing the staged diff, repeat the **same command with `--apply`** to regenerate and copy validated files into the review branch. Existing raw snapshots are retained; new raw filenames include the validated period and complete hash. Approved entries merge by quarter/category, with the later explicitly approved entry winning an overlap; all derived metrics are recalculated using existing functions. Duplicate identities within a source, unknown categories, missing categories/quarters, invalid values or hash mismatches stop the import. An overlapping changed record requires `--allow-revision` after reviewing the official revision; the old raw file remains in history. A revised older retained market quarter may also use that flag. Never change the baseline hash to bypass a validation failure.

```bash
git diff --stat
git diff -- data/quarterly-approved.json public/data
npm test
npm run build
npm run data:audit:urban-renewal-evidence
npm run release:verify
# Review raw input, sidecar, manifest, JSON, and evidence; commit on this branch and open a Draft PR.
```

Price imports regenerate records, summary, latest snapshot and embedded Market Overview metrics. Rent imports regenerate records, summaries and overview fields. Office imports also regenerate category series/premiums. Unrelated overview fields are preserved. Market imports retain historical quarters, regenerate latest-only totals and district comparison, and supply latest-only rows to the existing chart/text presentation. Data Freshness reads dynamic summaries for all four sources. Units, formulas, filters and bilingual chart designs remain intact. No React edit is needed for each quarter.

Validation/conversion failures occur entirely in staging and cannot replace approved files. Apply rolls back every touched path if a write fails, continuing restoration even if one path remains locked; inspect `git diff` after any filesystem error. Use a dedicated branch and keep a backup/clean Git state: a process/OS crash during multi-file application is not an atomic Git transaction. Publication occurs only after human review/merge; do not deploy from the staging directory.

## Deployment and verification limits

Routine deployment now uses committed JSON. It runs no `data:fetch` and no broad `data:convert`. Offline source audits and the existing release validation gate precede artifact upload; failure leaves the previously published Pages artifact intact.

**Existing deployment blocker found on 2026-10-29:** the app references `public/data/rental-housing-service-businesses/records.json`, but that path (and its raw input directory) is absent from the committed snapshot. `npm run release:verify` correctly fails with `Missing application data: rental-housing-service-businesses/records.json`. The similarly named `active-rental-housing-service-providers` dataset is a separate source and must not be silently substituted. This PR does not fetch or fabricate unrelated rental-business data or weaken the gate. A separately reviewed approved snapshot is required before a deployment can pass. This is a deployment prerequisite, not a monitor or converter failure.

**Restoration candidate verified 2026-11-02:** the separately reviewed original official resource now provides a retained415-row snapshot, pinned raw bytes/provenance and matching generated records/summary/metadata. Release validation passes748JSON files with the existing four disclosed duplicate warnings. See [source restoration evidence](rental-business-source-restoration.md). This supersedes the missing-snapshot prerequisite for this candidate; merge/deployment/hosted acceptance remain separate.

Actual verification: baseline 72 tests/build passed; final suite includes synthetic new-quarter conversion for all four sources, latest rankings/series/overview fields, market history/latest selection, schema/coverage/value/date failures, duplicate detection, revisions requiring review, hash mismatches, unchanged/closed-issue deduplication and partial-write rollback. See `progress.md` for final counts and browser results. There is no lint script configured; TypeScript static checking runs as part of `npm run build`. Live source checks are dated evidence and do not imply future availability or fresher production coverage.
