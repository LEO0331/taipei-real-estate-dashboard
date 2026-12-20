# Session Progress Log

## Current State

**Last Updated:** 2026-12-20 Asia/Taipei
**Active Feature:** feat-037 — Property and mutation testing (in review).
**Branch:** `codex/pr6-property-mutation-tests` from `ba5e83f`.

Six seeded fast-check properties exercise filters, stable sorting, CSV quoting and formula handling, quarterly aggregation and ROC dates. Missing quarter labels previously displaced valid periods. Only YYYY-Q1 through YYYY-Q4 labels now participate. The published summary matches a fresh aggregation. Quarterly test directories are removed on teardown to prevent disk exhaustion.

Local Node 24 passed 112 tests and the production build. Release validation checked 751 JSON files with four existing warnings. Stryker killed 66 of 67 mutations on CSV and quarterly logic (98.51%). The remaining comparison mutant assigns the same label again on equality. The PR check requires 95% and retains its JSON report for seven days. No source datasets or published JSON changed.

## Previous work (PR #28, merged)
**Feature:** feat-036 — Dashboard feature modules and isolated loading.
**Branch:** `codex/pr5-dashboard-modules` from `46e6e95`.

Extracted 26 views, navigation, shared presentation and request handling under src/features. The overview now loads only its summary. Reopening a view can refetch its data. Public land preserves its first-visit and retry behavior. Existing worker precaching and published data are unchanged. Row and summary checks validate the outer JSON shape only.

Local Node 24 passed 104 tests, TypeScript, the production build and static checks over 225 modules. Checked 42 loader inputs against the committed JSON. See PR Actions for Node 22 and Chromium checks, including retry and failure isolation in both languages.

## Previous work (PR #27, merged)
**Feature:** feat-035 — Typed dashboard dataset registry.
**Branch:** `codex/pr4-dataset-registry` from `0a24940`.

The registry in src/utils/datasetRegistry.ts owns navigation, static release requirements and offline policy. Run npm run registry:sync after changing the install list. The service worker remains standalone. Existing lazy components can still construct URLs locally, so review their inputs when adding a view. Dynamic permit chunks continue to use the manifest.

Compared against the previous catalogue and service worker. All 48 bilingual entries, order, keywords, five groups and 102 install paths match. The release gate checks 106 static inputs, including four outside the install list. Node 22 passed static checks, 104 tests and the production build. Worker regeneration was idempotent. Release validation saw 751 JSON files and four existing warnings. No published data changes.

## Previous work (PR #26, merged)
**Feature:** feat-034 — Static analysis in pull requests.
**Branch:** `codex/pr3-static-analysis` from `94694d8`.

Dashboard verification runs npm run check:static after npm ci. ESLint includes Hooks checks. Dependency-cruiser checks imports and cycles. Knip and Prettier retain 37 existing findings and 160 unformatted files respectively. See AGENTS.md to prune resolved exceptions. Review baseline changes alongside code changes.

Node 22 passed the static checks, 102 tests and production build. A temporary invalid source file failed each of the four checks independently and was removed. No dataset changes.

## Previous work (PR #25, merged)
**Feature:** feat-033 — Building use permit reliability.
**Branch:** `codex/pr2-use-permit-reliability` from `a72ece9`.

Use Permits now scopes requests to the current selection with abort and stale-result guards. The bilingual browser suite exercises summary, year and detail retries and delayed completions. Conversion checks well-formed XML with saxes, validates staged compact/detail rows and index, and restores the previous directory on report replacement failure. Reduced years or total counts require source review. Run one converter at a time. After a hard interruption, inspect .cache/use-permits-*/previous and the conversion report before retrying. This is not a crash-atomic multi-file transaction.

Node 22 verification passed 102 tests and the production build. Both retained XML files reproduced 8,855 records across 26 years with only manifest.generatedAt changed in a temporary output tree. Release validation saw 751 JSON files and four existing warnings. Local CLI audits used node --import tsx. See Actions for Chromium results. No published data or hosted deployment changed.

## Previous work (PR #23, merged)
**Feature:** feat-032 — Pull request verification and portable startup.
**Branch:** `codex/pr1-verification-gate` from `e93f1f5`.

The read-only Dashboard verification job checks both retained sources, release data, tests, build and both Chromium preview suites. The Pages workflow retains its publication checks with one test pass. Local Node 22 verification passed 100 tests and the production build through init.sh. Tested the npm.cmd fallback with a stub, failure propagation and missing npm. Both audits and release validation (751 files, four existing warnings) passed via node --import tsx because local IPC was restricted. Chromium download blocked locally. See PR Actions for preview results. Main branch enforcement requires the Dashboard verification check in GitHub settings.

## Previous release (2026-12-02)

**Active Feature:** feat-031 — Reviewed 2026 construction-permit activity (complete); feat-030 index refresh complete.
**Branch:** `codex/december-data-refresh-construction-permits`, based on `a2c111c`; index checkpoint `9ed389b`.

Monthly housing prices now cover August 2026; quarterly housing prices/residential rents/office rents cover 2026-Q2. Construction Permits adds 128 audited records issued 2026-01-06–2026-10-27. Final verification: 100 tests, TypeScript/Vite build, source audits, release validation of 751 JSON files with four existing warnings, 47 existing browser checks and 79 focused checks passed. Implementation is local and committed for review; no merge, deployment or hosted acceptance claimed.

The following checklist preserves earlier session history; current maintenance results are appended below.

## Status

### What's Done

- [x] Added a reproducible minimal project harness.
- [x] Completed the `cadastral_cleanup_land_auction_results` static-data dashboard module.

### What's In Progress

- [x] Completed evidence-based review of decision and technical notes.
- [x] Implemented freshness, privacy-default, and small-sample safeguards.
- [x] Replaced the oversized flat tab treatment with categorized, searchable dashboard navigation.
- [x] Split project landing documentation into English and Traditional Chinese README files.
- [x] Added the `urban_renewal_regulations` static bilingual reference module with preserved source rows, conservative ROC-date conversion, filters, charts, source details, data-quality disclosure, and filtered CSV export.
- [x] Added the `municipal_property_portfolio` static bilingual module with additive-row safeguards, property composition, annual trends, source details, data quality, and filtered CSV export.
- [x] Added the `civil_engineering_price_index` static bilingual construction-cost module with official category mappings, long-term trends, latest YoY ranking, source details, and filtered CSV export.
- [x] Completed a customer-facing whole-dashboard review; updated decision notes for data recency, public-asset interpretation, legal-reference limits, filter scope, directory-status caveats, partial failures, and release checks.
- [x] Added a static bilingual low-income household living-assistance module from the official quarterly Social Affairs source. It preserves each source column and explicitly distinguishes person-times (categories 0/1) from household occurrences (category 2).
- [x] Added a static bilingual MRT joint-development public-property auction module from the official 45-row source. It preserves source fields, calculates reserve price per ping and bid-deposit ratio only from valid inputs, and clearly distinguishes historical reserve prices from transaction prices.
- [x] Added a static bilingual MRT land-development module from the official Taipei Open Data CSV. It expands source-listed sites only at top-level delimiters, preserves raw status/source rows, supports filters and sorting, and presents status, line, and current-stage pipeline analytics without inferring locations.
- [x] Completed a whole-project code review and fixed the verified dashboard-refresh and MRT-module correctness issues.
- [x] Documented the dataset-addition handoff protocol in both README languages and the project harness: every new dataset must be a tracked feature with source, provenance, generated-record, risk, and verification evidence recorded in `feature_list.json` and `progress.md`.
- [x] Scoped real-price transaction filters to the Data Table, added a local district-focus filter to District Comparison, and labelled index/rent controls as table-only filters so overview and chart pages do not suggest unsupported filtering.
- [x] Replaced user-visible internal data-quality keys with human-readable Traditional Chinese labels in Chinese mode, including the methodology sections that previously displayed English keys.
- [x] Removed unnecessary horizontal scrolling from the MRT auction size-distribution and deposit/parking summary tables with card-specific compact spacing.
- [x] Localized every visible control and table header in the Announced Land Expropriation Registry for Chinese mode.
- [x] Localized internal category types and quarter notation in the quarterly residential price-index display.

### What's Next

1. Consider adding automated service-worker and UI interaction tests for the decision safeguards and dashboard navigator.
2. Consider hash-based deep links if users need to share a specific dashboard view.
3. Keep `README.md` and `README-zh-TW.md` aligned whenever project-facing documentation changes.
4. For every new dataset, follow the dataset-addition protocol in `AGENTS.md` and the README before marking the feature complete.

## Blockers / Risks

- [ ] The official auction CSV may change without notice; re-run fetch and conversion before publishing a refresh.
- [ ] Urban-renewal regulation records update irregularly; rerun their fetcher and converter before publishing a refresh.
- [ ] Municipal-property source records update annually; re-run their fetcher and converter before publishing a refresh.
- [ ] Civil-engineering price index updates monthly; re-run its fetcher and converter before publishing a refresh.
- [ ] Low-income household living-assistance data updates quarterly; re-run its fetcher and converter before publishing a refresh.
- [ ] MRT joint-development auction data updates irregularly and is historical; re-run its fetcher and converter before publishing a refresh, and do not treat records as current listings.
- [ ] MRT land-development data updates irregularly; re-run its fetcher and converter before publishing a refresh. The source has no coordinates or addresses, so do not add site markers without a separate authoritative high-confidence location source.

## Decisions Made

- **Local static data only**: browser modules load generated JSON from `public/data/`.
  - Context: preserves reproducibility and avoids runtime dependency on Taipei Open Data.
  - Alternatives considered: live Open Data calls; rejected by project requirements.
- **Total reserve is explicit-only**: derived premium metrics use `標售總底價金額` only when the source row provides it.
  - Context: grouped continuation rows omit that field in the official CSV.
- **Decision notes are evidence-led**: consulting guidance records data-period mismatch, cache behavior, privacy posture, and sample-size limits without making investment or legal claims.
  - Context: the dashboard is a research aid, not a decision engine.
- **Freshness over permanent cache-first data**: local JSON uses network-first delivery with cache fallback, while the new Data Status view surfaces coverage and recorded update fields.
  - Context: decision-support data must not appear current merely because an old cache is available.

## Files Modified This Session

- `AGENTS.md` - project operating rules and verification path.
- `feature_list.json` - current feature state and evidence.
- `progress.md` - restartable handoff state.
- `init.sh` and `session-handoff.md` - standard bootstrap and handoff templates.
- `docs/dashboard-decision-insights-and-technical-notes.md` - customer-facing decision guardrails and prioritized technical risks.
- `public/sw.js` and `src/DataFreshness.tsx` - static-data freshness controls and visible data-status view.
- `src/CadastralCleanupLandAuctionResults.tsx` - opt-in name fields and small-sample analytical gates.
- `src/App.tsx` and `src/styles.css` - five-category dataset navigation, desktop catalogue, and mobile browse dialog.
- `README.md` and `README-zh-TW.md` - concise, parallel English and Traditional Chinese project documentation with reciprocal language links.
- `src/UrbanRenewalRegulations.tsx`, `scripts/fetchUrbanRenewalRegulations.ts`, `scripts/convertUrbanRenewalRegulations.ts`, and `public/data/urban-renewal-regulations/` - urban-renewal regulation reference module and static data pipeline.
- `src/MunicipalPropertyPortfolio.tsx`, `scripts/fetchMunicipalPropertyPortfolio.ts`, `scripts/convertMunicipalPropertyPortfolio.ts`, and `public/data/municipal-property-portfolio/` - municipal property portfolio module and static data pipeline.
- `src/CivilEngineeringPriceIndex.tsx`, `scripts/fetchCivilEngineeringPriceIndex.ts`, `scripts/convertCivilEngineeringPriceIndex.ts`, and `public/data/civil-engineering-price-index/` - civil engineering price-index module and static data pipeline.
- `src/LowIncomeHouseholdLivingAssistance.tsx`, `scripts/fetchLowIncomeHouseholdLivingAssistance.ts`, `scripts/convertLowIncomeHouseholdLivingAssistance.ts`, and `public/data/low-income-household-living-assistance/` - quarterly low-income household living-assistance module and static data pipeline.
- `src/MrtJointDevelopmentAuctionProperties.tsx`, `scripts/fetchMrtJointDevelopmentAuctionProperties.ts`, `scripts/convertMrtJointDevelopmentAuctionProperties.ts`, and `public/data/mrt-joint-development-auction-properties/` - MRT joint-development public-property auction module and static data pipeline.
- `src/MrtLandDevelopment.tsx`, `scripts/fetchMrtLandDevelopment.ts`, `scripts/convertMrtLandDevelopment.ts`, and `public/data/mrt-land-development/` - MRT land-development module and static data pipeline.
- `package.json`, `src/DataFreshness.tsx`, and `src/MrtLandDevelopment.tsx` - full refresh coverage and filter-consistent freshness/insight behavior from the code-review pass.
- `README.md`, `README-zh-TW.md`, and `AGENTS.md` - dataset-addition and continuity requirements.
- `docs/dashboard-decision-insights-and-technical-notes.md` - evidence-backed customer decision guidance and operational release risks.
- `src/App.tsx`, `src/i18n.ts`, and `src/dashboard.test.ts` - scoped transaction and district filters, clarified bilingual table-filter labels, and building-type filter coverage.
- `feature_list.json` and `progress.md` - feat-015 status and verification evidence.
- `src/quality.ts`, selected data-quality views, `src/dashboard.test.ts`, `feature_list.json`, and `progress.md` - feat-016 Chinese quality-label rendering and coverage.
- `src/MrtJointDevelopmentAuctionProperties.tsx`, `src/styles.css`, `feature_list.json`, and `progress.md` - feat-017 compact summary-table layout and verification evidence.
- `src/AnnouncedLandExpropriationRegistry.tsx`, `feature_list.json`, and `progress.md` - feat-018 registry localization and verification evidence.
- `src/App.tsx`, `feature_list.json`, and `progress.md` - feat-019 quarterly category and period localization.

## Evidence of Completion

- [x] Tests pass: `npm.cmd test` — 32 passed on 2026-08-11.
- [x] Type check and production build clean: `npm.cmd run build` — passed on 2026-08-11.
- [x] Data sanity check: 35 source rows; unsuccessful bids did not become zero-valued awards.
- [x] Whole-project review: 0 critical, 1 high, and 3 medium findings documented; test and build passed.
- [x] Safeguard implementation: production build passed on 2026-08-11; final tests pending this session.
- [x] Responsive navigation: `npm.cmd test` passed (32/32) and `npm.cmd run build` passed on 2026-08-11.
- [x] Bilingual README: `npm.cmd test` passed (32/32) and `npm.cmd run build` passed on 2026-08-11.
- [x] Urban renewal regulations: `npm.cmd test` passed (33/33) and `npm.cmd run build` passed on 2026-08-13.
- [x] Municipal property portfolio: `npm.cmd test` passed (34/34) and `npm.cmd run build` passed on 2026-08-13.
- [x] Civil engineering price index: `npm.cmd test` passed (35/35) and `npm.cmd run build` passed on 2026-08-13.
- [x] Low-income household living assistance: `npm.cmd test` passed (36/36) and `npm.cmd run build` passed on 2026-08-14.
- [x] MRT joint-development public-property auctions: source sanity check confirmed 45 valid price-and-area rows with no duplicates or missing addresses/location codes; `npm.cmd test` passed (37/37) and `npm.cmd run build` passed on 2026-08-18.
- [x] MRT land development: official source expanded to 87 site records matching the source-noted stage totals (65 completed, 6 construction, 7 design, 9 investment/preparation); `npm.cmd test` passed (38/38) and `npm.cmd run build` passed on 2026-08-26.
- [x] Whole-project review fixes: aggregate refresh commands include all dedicated modules; filter-dependent insights use the same result set as charts and tables; MRT freshness metadata no longer freezes unavailable upstream timestamps. `npm.cmd test` passed (38/38) and `npm.cmd run build` passed on 2026-08-26.
- [x] Scoped market filters: manual local verification confirmed that Market Overview has no filter controls and the Data Table count changes from 998 to 69 after selecting 中正區. `npm.cmd test` passed (38/38) and `npm.cmd run build` passed on 2026-08-31.
- [x] Chinese data-quality labels: manual local verification of the Civil Engineering Price Index showed human-readable Chinese quality labels and no internal English keys. `npm.cmd test` passed (39/39) and `npm.cmd run build` passed on 2026-08-31.
- [x] MRT auction summary tables: local browser verification confirmed both compact tables have matching client and scroll widths, with no horizontal overflow. `npm.cmd test` passed (39/39) and `npm.cmd run build` passed on 2026-08-31.
- [x] Announced land registry localization: local browser verification confirmed all filter, header, details, and pagination UI is Chinese in Chinese mode. `npm.cmd test` passed (39/39) and `npm.cmd run build` passed on 2026-08-31.
- [x] Quarterly price localization: internal category types now render as Chinese labels and quarters use Chinese notation. `npm.cmd test` passed (39/39) and `npm.cmd run build` passed on 2026-08-31.

## Notes for Next Session

Run `bash ./init.sh` (or its two PowerShell-safe commands) before the next change. In the current desktop sandbox, Bash returned `E_ACCESSDENIED`; use the documented npm test/build commands if that persists. Data freshness delivery, privacy defaults, and small-sample chart gates are implemented; consider automated interaction coverage next. Do not overwrite local source files or generated data without preserving source-field and methodology constraints.

## 2026-10-19 — feat-020: Urban renewal evidence review (complete)

Branch: `codex/urban-renewal-evidence-review`. Scope is one Policy Issue 6 research POC; no Portfolio changes, backend, new dependency, building-risk model, case-level fuzzy join or automatic merge.

### Repository/source baseline

- `npm.cmd ci` completed. Baseline `npm.cmd test`: 39/39; `npm.cmd run build`: passed.
- Existing permits verified: 8,855 records, 2001–2026, 12 represented districts, 25 without district, latest issue 2026-05-29. These are issuance flows, not current stock.
- Source feasibility gate completed in `docs/urban-renewal-source-audit.md` before ranking. A is citywide only; district-age ranking rejected.
- Official A: https://data.taipei/dataset/detail?id=7889e8a0-a71e-44e0-95c7-2213a7db1474 — 50 annual stock rows1976–2025; 18 comparable age years2007–2025 excluding2012. Latest2025:222,459 total;20,235 under30;202,224 age30+. Earlier zeros mask unavailable age fields;2012 categories disagree with total.
- Official B: https://data.taipei/dataset/detail?id=4bf19a69-86e7-40cb-93e2-a45dc7037f34 — 75 valid unique designation documents,11 districts,2023-02-01–2024-06-05; no duplicate IDs, missing districts or invalid dates. No Xinyi row and no current-stage field. Document identity is not a universal case identity.
- Official C: https://data.taipei/dataset/detail?id=cda6b568-0035-420b-bd05-6ca9bfd4bda0 —24 annual rows2002–2025, Region台北市/CountyCode63000; city context only, separate case and m² units.
- Official E: https://data.taipei/dataset/detail?id=dbe02285-8d6e-4b3d-97d7-700047cbe4da —117 meeting rows2024-01-08–2026-07-13, contextual proceedings only.
- D existing permits and G historical regulation/FAQ evidence retained with hashes. F https://gis.uro.taipei/r_progress.aspx is human lookup only; no supported bulk API or current-status linkage was verified. A/C/D/E/F/G are excluded from district priority inputs because their units, geography or process semantics do not corroborate B follow-up status.

### Implementation and actual scenario

- Raw audited source bytes/catalogues/provenance: `data/raw/urban-renewal-decision/`; generated `public/data/urban-renewal-decision/{snapshot,source-health}.json`. Snapshot `ure-c81e4ef44e6c9868`, methodology `urban-renewal-evidence-review-v1`, configuration/schema1.0.0, fixed analysis2026-10-19.
- Source publication unknown is null; resource version update, catalogue metadata date, action date, retrieval and processing remain distinct. B resource update2024-06-13 is858 days before analysis.
- One aggregate question per supported district:11 TierA questions; each has traceability+freshness, one verified source type and one explicit unresolved status question. No case-volume rank multiplier.
- Capacity5:中正、大同、中山、松山、大安. Capacity10 adds萬華、士林、北投、內湖、南港. 文山 remains11th. Unlimited selects11. All3 strategies agree because there is one equally qualified question per district; quality-toggle results also agree for this verified source. Fixed identifiers break ties, without a substantive district-demand claim.
- Pure engine supports tiers, source-quality/selection, district/category, threshold, capacity and round-robin/reconciliation. Comparisons label changed evidence scopes. JSON and formula-safe CSV preserve complete briefing metadata even with zero selections.
- Lazy bilingual UI preserves existing modules, offers city stock/administrative context, source health, definitions, exclusions, scenario/sensitivity and exports. Navigation, Data Status, aggregate commands and PWA cache v41 aligned. New chunk38.30kB (14.02kB gzip), snapshot~28kB. Reuses static delivery and existing design; no new abstraction/dependency infrastructure.

### Final verification

- `npm.cmd test`:63 passed,0 failed (39 baseline+11 engine+12 source+1 service-worker delivery).
- `npm.cmd run build`: TypeScript and Vite production build passed with GitHub Pages base path.
- `git diff --check`:passed. No separate lint/static-analysis script is configured; TypeScript is the available static check.
- Dedicated fetch command verified existing audited files without network refresh; dedicated audit/convert passed. Source tests reproduce byte-identical snapshots and preserve last-known-good output on changed bytes/schema. Invalid-first duplicate order regression fixed and passed.
- `bash ./init.sh`: host Bash/E_ACCESSDENIED; documented PowerShell-equivalent test/build commands passed.
- Browser: Chinese default/English, desktop390px mobile, no whole-page horizontal overflow (client/scroll375px); capacity5/10/custom3, invalid0 disables export, balanced strategy, missing-Xinyi empty result, city-only age mode, isolated missing snapshot and Retry recovery; JSON/CSV downloads succeeded and final downloaded JSON has snapshot `ure-c81e4ef44e6c9868` and5 questions.
- Existing market overview(998 records), permit explorer(8,855), district comparison, Data Status(new entry loaded), regulation directory(37) remain accessible. PWA network-first changed snapshot and offline last-good fallback executed in VM delivery regression.
- Screenshots: `docs/evidence/urban-renewal-desktop-zh.png`, `urban-renewal-mobile-en.png`, `urban-renewal-mobile-zh.png`. Browser review detail in `docs/urban-renewal-browser-review.md`.

### Remaining evidence limits

No district-age stock, official cross-stage identity/current status, complete district/period census or historical audited source versions. Request these plus a2012 stock correction and clearer case denominators from the authority. Changed upstream bytes/dates fail closed pending explicit re-audit; full refresh may intentionally require review if retained permit/regulation hashes change. npm ci reports5 pre-existing dependency vulnerabilities(1 moderate,4 high); live npm audit was unavailable due sandbox DNS. Dependencies were not changed. Automatic approval rejected0.0.0.0 test-server binding; loopback-only verification succeeded. No blocked feature work remains.

Final packaging check: retained D/G inputs were frozen inside the feature raw directory and Git attributes preserve exact raw source bytes across checkout. This corrected CRLF/LF hash drift without changing the analytical snapshot ID or results. Offline conversion and63 tests passed again; staged raw bytes are checked against originals before committing.


## 2026-10-29 — Optional Civic Explorer (feat-021)

- Based on dashboard main e3f37ff; Portfolio v3.0.1 merged in [PR #43](https://github.com/LEO0331/portfolio/pull/43), merge 632b81a. Adapted HexIsland geometry with MIT notice; host adapter uses the dashboard catalog and numeric tab state, not Portfolio case studies or its controlled generic API.
- Five existing categories and 46 targets, bilingual search, hub and list views, keyboard focus, reduced motion, responsive styles, and link to existing Data Status & Coverage. Positions are decorative. Dashboard remains mounted to retain filter state. Refresh resets to default, as existing state is not URL-backed; browser history does not track sections. Coverage is available in the existing status view for its supported datasets; it is not duplicated per item.
- Baseline: 63 tests passed; build initial index JS 451.24 kB / 106.70 kB gzip. Bash launcher unavailable (E_ACCESSDENIED); equivalent npm.cmd commands used. Browser baseline showed 998 overview records.
- Verification: 65 tests including catalog target and search tests; production build and git diff --check. Browser: Chinese and English, category selection and English search in Chinese, list mode at 390px, dataset navigation to use permits, entry and return focus, refresh to default and no console errors observed. No official snapshots, ETL, analytics or exports changed. Service worker cache version bumped; existing delivery regression exercises network-first data and offline fallback.
- npm audit found one existing high-severity Vite advisory group; dependencies unchanged. Browser back does not navigate in-memory sections; source/freshness coverage is limited to existing Data Status entries. No WebGL or new dependency.
- Final production build: initial index JS 453.27 kB / 107.45 kB gzip; explorer lazy chunk 4.93 kB / 2.26 kB gzip plus CSS 4.01 kB / 1.34 kB gzip. Production preview loaded the explorer under the Pages base path with no observed console errors. Browser service-worker registration and offline navigation were not independently exercised; the existing automated service-worker delivery test passed.

### Civic Explorer entry layout follow-up

Moved Explore Data into the navigation toolbar beside search on wide screens and Browse datasets on mobile. Added an ink-colored button, decorative compass icon, 44px target and intermediate-width wrapping. Existing focus return uses the same button ref. Browser checked 1510px desktop and 390px mobile; relocated entry opens explorer. npm.cmd test: 65 passed; npm.cmd run build and git diff --check passed.

## 2026-10-29 — Final audit maintenance (feat-022)

Authorized the final severity-table repairs. Focus/touch/release/provenance fixes and dedicated API/maintenance guides; candidate tests and single Draft PR delivery pending. Retain exact code/data identity and actual hosted access limits.

### 2026-10-29 — Executed maintenance verification

Dashboard gate: 72 unit / 44 browser, build/source audit, dependency audit zero and release validation of747 actual staged JSON files passed. All business source/data/Urban Renewal snapshots remain unchanged; four duplicate warnings retained. New browser tool is development-only.

On 2026-10-29 the Playwright fallback successfully rendered both published mains: 43/43 live checks passed across English/Traditional Chinese and 390/1440px. Portfolio covered six domains, thirteen-item HTML navigation, selected evidence, Back/Forward/reload, search and core routes; Dashboard covered five groups, 46 items, HTML fallback, bilingual search and dataset navigation. No page errors were observed. This supersedes the earlier browser-access limitation for these published versions only; the maintenance candidate remains unmerged and its expected-SHA hosted job must run after deployment.

Commit-bound release acceptance: 45/45 checks passed for implementation `8d71ca6`; a preview with the correct code SHA but tampered real-price-summary bytes failed exactly the data-hash identity check. Original preview bytes restored. Candidate hosting still requires manual merge and the actual post-deploy job.

## Maintenance delivery — 2026-10-29

[Dashboard Draft PR #10](https://github.com/LEO0331/taipei-real-estate-dashboard/pull/10) is open and unmerged. [Portfolio companion branch](https://github.com/LEO0331/portfolio/tree/codex/civic-explorer-maintenance-handoff) is pushed; no second PR was created. Implementation commit: `8d71ca6`. All listed maintenance actions have fixes, verified dispositions or explicit deployment acceptance gates. No tracked business snapshots or Urban Renewal analysis changed. Review and merge manually; then inspect expected-SHA hosted acceptance and real existing-user cache replacement.

## 2026-10-29 — Deployment search touch-target fix (feat-023)

- Inspected job 123305080641 in Actions run 40830872570. Release 154f902 deployed, but hosted acceptance failed six touch-target checks: the search input measured 42.375px high in en/zh at 320/390/1440px. Other 37 checks passed, with no page or console errors.
- Added `min-height: 44px` to `.explore-controls input`. Padding/font-based sizing alone varied with browser font metrics; the explicit minimum guarantees the existing acceptance threshold. No acceptance checks, datasets, dependencies or release workflow were changed.
- Baseline on the failed release: 72 unit tests and production build passed; local Windows Chromium passed all 44 checks, demonstrating the environment difference. The sandbox initially blocked a temporary-file rename in a release test; rerunning outside the sandbox passed all 72.
- After the fix: `npm.cmd test` 72/72, `npm.cmd run build`, `npm.cmd run test:browser` 44/44, and `git diff --check` passed. Browser checks cover en/zh at 320/390/1440px, target sizes, overflow, keyboard focus, reduced motion and local cache/offline behavior. Local report: `.cache/civic-explorer/verification.json` (ignored).
- Remaining acceptance: merge the fix and inspect the new deployment's expected-SHA hosted smoke job. This local verification does not certify the published fix.

## 2026-10-29 — Issue 9: quarterly monitoring and reviewed refresh

- Solo implementation with bounded native read-only chart audit/safety review. Branch `codex/quarterly-data-monitor`, isolated checkout `.cache/quarterly-worktree`, base `28b4540`.
- One tracked feature `feat-024`: monthly fifth-day 02:23 UTC schedule plus dispatch; official identity/resource discovery, strict schema/category/district/quarter/value/count validation and SHA256; fingerprinted one-issue-per-source alerts with closed-issue lookup and no mutation for identical findings. Actions can read contents/write issues only. No production data writes or live notifications during development.
- Raw approvals now live in `data/quarterly-approved.json`; original source strings retained, explicit existing column aliases only. Removed local Downloads dependency and stale/filename selection. Downloads only stage ignored candidates; imports stage existing converters/summaries before explicit apply. Hash/period/provenance checks, retained raw history, duplicate rejection, reviewed revision overrides, continuous coverage and write rollback are tested.
- Existing summary/series/ranking formulas and units preserved. Market charts/text and totals use latest quarter while JSON retains history; district comparison regenerates. All four freshness entries are dynamic. Rent/office summary builders preserve unrelated overview fields (including broker penalties).
- Official sources: price https://data.taipei/dataset/detail?id=954911b5-896d-4ae1-9ebe-87c4ba8a191e ; rent https://data.taipei/dataset/detail?id=029c6d0d-c880-4de7-b2fb-9e56669a6f20 ; office https://data.taipei/dataset/detail?id=8a3d1df7-9169-4dd0-ae0a-949d970e9bb3 ; market https://data.taipei/dataset/detail?id=53e5ee8d-9a90-42bc-9874-3a8747ae6afa . Corrected README rent source-ID mix-up in both languages.
- Retained approved coverage: price2012Q3–2025Q4/864 records; rent2018Q3–2025Q4/90; office2014Q2–2025Q4/94; market2025Q2/13raw rows including citywide and12district outputs. Official live check detected2026Q1 candidates880/93/96; full raw hashes and candidate output hashes in docs/evidence/quarterly-{monitor,staging}.json. All three real candidates converted in isolation with0revisions, applied=false. No `data/raw` or `public/data` changes in this PR.
- Required verification: npm test84/84; npm run build (TypeScript and Vite) passed; existing local browser regression44/44 at320/390/1440px in en/zh, no page/console errors; git diff --check passed. Offline Urban Renewal source audit passed. Initial sandbox-only atomic-rename test failure disappeared outside restricted Windows sandbox; baseline72/72 established before edits. No lint task configured; build includes static type checking.
- Deployment now uses committed JSON and retains release validation before upload, without live acquisition or broad conversion. Actual npm run release:verify correctly fails on pre-existing missing `rental-housing-service-businesses/records.json` (also no corresponding committed raw directory). Separate active-rental-housing-service-providers records are not substituted. No unrelated dataset was fetched/fabricated, and the gate was not weakened. Previous published artifact remains protected; a separately reviewed approved snapshot is needed before deployment.
- Operating guide docs/quarterly-data-updates.md includes workflow diagram, sample alert, repeatable download/stage/review/apply commands, metadata verification/manual-source limits and crash/rollback limits. Metadata is owner-reviewed evidence, not a signed authenticity proof. Official HTML layout/schema drift fails closed. Scheduled issue delivery must be observed after manual review/merge; no PR-triggered CI workflow exists. Delivery is one Draft PR to main referencing Issue9 without closing it; do not merge/publish.

- Delivery: Draft PR #12 https://github.com/LEO0331/taipei-real-estate-dashboard/pull/12 targets main, attached to the chat, unmerged. GitHub reports no PR-triggered workflow runs. Six implementation/review commits plus final handoff; retained original CSV bytes across Windows/Linux checkouts via scoped .gitattributes.


## 2026-11-02 — Seven-repository audit: directory states (feat-025)

- 2026-11-02: reproduced missing rental snapshot displaying zero businesses and public-works empty search displaying Infinity – -Infinity. Added bilingual loading/unavailable directory state and finite year-range fallback. npm test84/84, TypeScript/Vite production build, existing browser44/44, targeted directory browser12/12 (en/zh390/1440), npm audit0 and offline Urban Renewal source audit passed. No source/generated data changed. P1 release gate remains blocked by missing approved rental-housing-service-businesses records/summary; no substitute dataset or weakened validation.
- Branch `codex/audit-directory-unavailable`, from fetched main `99a7217c0c28061b2140a28d711ef8f56cccfad6`. Original clean checkout and existing feature branch preserved.
- Required tests initially hit the existing restricted Windows temp-rename EPERM; all84 passed outside that sandbox. Browser preview also required normal loopback process access. No runtime dependency or analytical/data boundary changed.
- Targeted regression command after build: `node scripts/verifyDirectoryStates.mjs`; covers malformed/missing-data response, no false zero metrics, empty public-works search, genuine empty JSON, and both languages/mobile+desktop. Screenshots/report are ignored under `.cache/directory-states` by default.
- P1 remaining: `npm run release:verify` fails `Missing application data: rental-housing-service-businesses/records.json`. Both that file and its summary are referenced by service-worker precache and absent in all fetched Git refs; corresponding approved raw directory is absent. Existing active-rental-housing-service-providers is a distinct dataset and was not substituted. An owner-reviewed official snapshot and matching converter output are required before release; the gate remains intact.
- Next: review the Draft PR, then separately resolve the approved data snapshot; no merge/deployment performed.

## 2026-11-02 — Reviewed rental-source restoration (feat-026)

- Refreshed origin and verified prior Draft PR13 merged at main `f3bfbbcd84eeecc79d3216841b8ae488dedda04e`; PR10/12 are also already merged. Their older dated delivery statements above are historical, not current review state. Original checkout/feature branch preserved; new isolated branch `codex/restore-reviewed-rental-snapshot` from that main.
- User authorized source-backed restoration. Independently verified original official dataset `6c1f5836-30fe-43fe-82b0-3f54f0c6c78e`, 地政局 publisher and advertised resource `75e116b7-b024-4437-8100-1fa1fcbdbd31`. Acquired authentic Big5 CSV23221bytes, SHA256 `de2173322c613dd70ce9a3e7d3d08915189d699846adc0bda33b7dcf97d64fe9`; retained exact bytes/catalogue/provenance in `data/raw/rental-housing-service-businesses/` and generated three JSON files in matching `public/data/` path. No substitution of separate active-provider source.
-415 rows/415 unique registrations;0 missing names/IDs, all source-listed臺北市/379700000A/執業中. Source coverage2025-06-17/resource update2025-12-30 17:04:22/catalogue update17:04:37 are distinct from retrieval2026-11-02T05:54:10.8219747Z. CSV original publication unknown; source timestamps lack explicit displayed timezone. Historical status is not present-day legal/safety/service-quality verification.
- Existing field normalization and IDs preserved. Converter now requires reviewed source identity/hash and nonempty compatible schema/identifiers before writes, preserving last-good output on missing/changed/invalid source. Metadata in Data Status/PWA and bilingual README/source notes reflect actual coverage. Conversion report adds only restored source, keeps four existing warnings. No unrelated data, source rows or Urban Renewal analytical snapshot changed.
- Baseline84tests/build passed. After restoration:86tests (all415 raw rows/generated reproduction plus missing/empty/hash/schema/identifier failure preservation), TypeScript/Vite build, full release validation748JSON/four disclosed warnings, Urban Renewal source audit, npm audit0 and diff check passed. Chromium existing44checks, directory-state12checks and authentic415record/search/pagination/source-date16checks passed (both languages/mobile+desktop); no page/console errors observed. External actual logs/screenshots under `D:/Practice/audit-results/publish-followup/taipei-real-estate-dashboard/`.
- Prior P1 missing-data blocker resolved in candidate; prior feat-025 missing-data message remains for future real failures. Current handoff replaced stale pending PR10/12 instructions. Independent read-only reviewer validated authoritative bytes/catalogue and both new tests with no actionable P0-P2 findings. One new Draft PR only; no merge/deployment performed.

## 2026-11-03 — Closure cache isolation, formula layout and full notices (feat-027)

- Prior PR13/14 verified merged; main/hosted release `ec99c92885f4f9b5ac88c10151f74f8676789ffc`, deployment41398120884 build/deploy/hosted checks successful. Read-only closure hashed all748served JSON files successfully;184bilingual destination visits identified original Land Value Tax390px overflow (en418/zh422). Source retained MIT block but published bundle omitted it; no deployed full notice artifact. These observations are pre-correction production evidence, not a claim this new branch is deployed.
- New isolated branch `codex/closure-cache-layout-notices` from that main; original checkout preserved. Actual activate handler now limits deletion to the owned `taipei-dashboard-*` family, retains current cache and sibling payloads, and claims after cleanup. Cache version44; tested legacy1/42/43 plus Portfolio/Safety/unrelated keys. No generic cross-application deletion remains.
- Scoped `.land-tax-formulas pre` internal horizontal scrolling preserves full raw formula lines and all seven charts. EN/ZH390/1440 page overflow fixed without data/formula changes.
- Deterministic production prebuild generates and ships footer-linked/offline `THIRD_PARTY_NOTICES.txt` with45locked production-graph packages/58complete license texts, project MIT and copied geometry MIT attribution. Original publisher texts preserved; project/copied source line endings normalized for cross-platform output and UTF8 BOM supports direct plain-text browser rendering. The installed victory-vendor37.3.6 wrapper omits root MIT text: retained exact publisher v37.3.6/LICENSE.txt SHA25634dee5fd5e5cc756efb5ad4d64652bce719bdf5e900ca5d7538253e737930bc4, labeled separately, alongside13packaged vendored licenses. Missing text/version drift fails generation; no legal-compliance conclusion or new dependency.
- Baseline86tests/build passed. Final89tests (actual cache lifecycle/sibling data and complete notice preservation/failure guards), production build, release748JSON/four existing duplicate warnings, Urban Renewal source audit and npm audit0 passed. Existing44browser checks now also assert sibling bytes survive activation and full notices load offline; focused8checks verify source formula equality/seven charts/no whole-page overflow and keyboard-opened full notices at390/1440 in both languages. Diff check passed; no source/raw/generated data, dependency lock, analytical methodology or dataset boundaries changed.
- Initial browser notice comparison exposed plain-text newline/charset behavior; fixed deterministic source-attribution extraction and UTF8 rendering, then reran full tests/build/browser successfully. A temporary approval-review usage-limit failure did not execute an attempted rerun; after user resume normal execution succeeded. No approval check bypassed.
- Delivery is commit/push only on this branch; no new PR, merge or deploy. Consolidated reports are maintained by the parent orchestrator.

## 2026-11-04 — Hosted smoke runner compatibility (feat-028)

- Investigated [failed job126304903792](https://github.com/LEO0331/taipei-real-estate-dashboard/actions/runs/41746980907/job/126304903792) on main `c99253cddd24b35cb550d378cf5b8bba3f7b3fe0`. Build and Pages deployment succeeded; hosted acceptance never ran because `ubuntu-latest` resolved to Ubuntu26.04 and locked Playwright1.59.1 rejected Chromium installation on `ubuntu26.04-x64`.
- Created `codex/fix-hosted-smoke-runner` from current main. Pinned only the browser-dependent `hosted-smoke` job to `ubuntu-24.04`, with an inline compatibility explanation. Installed Playwright registry and native dependency tables explicitly support `ubuntu24.04-x64`. Existing install, exact-SHA/data identity, keyboard/responsive checks and artifact retention remain intact. No runtime/data/dependency changes.
- Baseline and final `npm.cmd test`:89/89; `npm.cmd run build`:TypeScript/Vite and full notice generation passed. Tracker JSON parsing and `git diff --check` passed. Bash startup returned E_ACCESSDENIED; documented PowerShell equivalents used. Sandbox baseline test hit EPERM on a temporary manifest rename; elevated baseline/final runs passed without code changes.
- Delivery: commit and push fix branch for review. Ubuntu browser installation and hosted acceptance require a new workflow run containing this fix after merge; retrying the failed old SHA retains its incompatible runner. Local Windows verification does not certify an Ubuntu Actions run.

## 2026-11-11 — Reviewed 2026-Q1 quarterly refresh (feat-024)

- Started from main at `46970a1` on `codex/quarterly-reviewed-refresh-2026-q1`. Reviewed issues #17–#19 and re-downloaded each advertised Taipei City Land Administration Department CSV. The new bytes matched the issue hashes. See [quarterly review evidence](docs/quarterly-data-updates.md) for the three dataset and resource URLs, hashes, encodings, publisher timestamps and coverage.
- Applied the three candidates sequentially after isolated staging. Price added 16 rows (880 total), residential rent added 3 (93), and office rent added 2 (96). Coverage ends at 2026-Q1 for all three. Compared every overlapping identity and retained its source values. The approved manifest retains the original Q4 snapshots and quarterly market analysis.
- Existing converters regenerated the eight index JSON outputs, the three Market Overview sections and matching conversion report entries. Rechecked approved raw hashes and exact staged index JSON. Unrelated sections, warnings and production data matched the base. Historical index values and formulas matched. The generated price fingerprints changed with row normalization and two office Q4 latest flags cleared. React, workflows and release gate code were untouched.
- Baseline and final tests 89/89 and TypeScript/Vite builds passed. Used the documented PowerShell commands and reran the baseline outside the sandbox after a temporary-file rename returned EPERM. Offline Urban Renewal audit and release verification passed (748 JSON files, four existing duplicate warnings). With CRLF accepted, the only staged whitespace finding is the publisher's blank final line in the residential-rent CSV. Chrome checked all five affected views in both languages at 390 and 1440 px (20/20), using exact built files and request interception. Review and hosted publication remain pending.

## 2026-11-16 — Security fixes and on-demand municipal land inventory (feat-029)

- Fetched main at `234544b` and started `codex/security-and-startup-fixes`. Build and hosted smoke use read-only repository permissions and no persisted checkout credentials. The deploy job alone has Pages and OIDC write permissions.
- All browser CSV exports use shared quoting, delimiter escaping and formula-like text handling. Raw source data and typed numeric values are preserved. The quarterly monitor cancels responses that cross 10,000,000 decoded bytes during reading and retains the existing origin checks and timeout.
- Restored the bilingual municipal public-use land destination. The dashboard and service-worker installation defer its 7,734,406-byte JSON (14,979 records). The inventory handles failure and retry locally and is available offline once cached. There are 47 Explorer destinations. No published dataset or analytical formula changed.
- Baseline 89 tests and build passed using PowerShell after Bash was unavailable. Final 92 tests, TypeScript/Vite build, release validation (748 JSON files, four existing warnings), npm audit (0 advisories) and Chromium 47/47 passed. Browser coverage confirmed both languages, no inventory request on startup or Explorer entry, keyboard navigation, warm offline access and local retry. Formal Pages deployment and production elapsed-time gains remain unverified.

## 2026-12-02 — Reviewed housing and rent index refresh (feat-030)

- Official original CSV/catalogue acquisition2026-12-01; local reviewed import2026-12-02. Monthly prices now2012-08–2026-08:676rows,169months,4categories(+24). Quarterly prices2012-Q3–2026-Q2:896rows(+16); residential rent2018-Q3–2026-Q2:96rows(+3); office rent2014-Q2–2026-Q2:98observations(+2),100CSVrows including two audited footer rows. All historical observations unchanged, none missing.
- Official sources: monthly https://data.taipei/dataset/detail?id=ce4ea2c6-6334-44f8-945a-5705492b187d ; quarterly price https://data.taipei/dataset/detail?id=954911b5-896d-4ae1-9ebe-87c4ba8a191e ; rent https://data.taipei/dataset/detail?id=029c6d0d-c880-4de7-b2fb-9e56669a6f20 ; office https://data.taipei/dataset/detail?id=8a3d1df7-9169-4dd0-ae0a-949d970e9bb3 . Exact resource URLs, SHA256 values and resource timestamps are recorded in docs/quarterly-data-updates.md.
- Retained raw/provenance: data/raw/residential-price-monthly-index/11508住宅價格指數.csv with11508-catalogue.html/11508-provenance.json; other3indices data/raw/<index>/2026-Q2-<SHA256>.csv and .csv.json. Approved manifest pins quarterly bytes. Generated records/summary/category-series/latest files and embedded overview in public/data. Existing formulas/units preserved; no forecasts or live browser source calls.
- All three quarterly candidates passed isolated staging, semantic review and sequential explicit apply. Monthly source passed exact schema, uniqueness, contiguous complete category coverage, finite positive indices, warning-free conversion, no revisions/missing history and isolated conversion. Only4expected overview fields changed; brokerage penalties and other fields preserved.
- Narrow office validator supports only exact trailing blank-cell footer pair; original bytes retained. Regression tests reject single, misplaced, populated and unknown footer variants. Monthly summary regression executes actual converter and verifies unrelated/future fields survive refresh.
- Verification: targeted data/quarterly suite43/43 passed after refresh;2focused footer/monthly-preservation regressions passed; TypeScript/Vite production build passed. Parent owns final combined tests/browser/release gate. Quarterly market remains2025-Q2; source coverage dates differ by series, and acquisition time does not imply freshness. No merge/deploy/hosted acceptance claimed.

## 2026-12-02 — Construction-permit activity (feat-031) and combined verification

- Completed and committed the index refresh first (feat-030, 9ed389b), then tracked the new construction-permit dataset as feat-031. Source: https://data.taipei/dataset/detail?id=d8834353-ff8e-4a6c-9730-a4d3541f2669 ; resource 43624c8e-c768-4b3c-93c4-595f5af7a9cb. No matching dataset ID was found in the 11 local sibling Taipei projects or publicsafetydashboard. Construction stop/resume, works audits and hazard datasets remain excluded.
- Retained data/raw/construction-permits/{source.xml,catalogue.html,provenance.json}; XML 2,302,150 bytes, SHA256 5e6c0282c03ddd6e0b2cdf526fdd074759a50b02a92802dffde437264af30068. Resource updated 2026-11-18 10:26:18; metadata updated 2026-11-18 10:26:55; retrieved 2026-12-02T00:23:00.848Z. Actual issue dates are 2026-01-06–2026-10-27. Git -text attributes preserve the original XML/HTML hashes.
- Generated public/data/construction-permits/{records,summary,metadata}.json: 128 unique permit IDs, 12 districts, 119 新建 / 7 增建 / 2 修建; 5,872 reported households across mixed uses and 93,086.71 m² building footprint. All selected numeric observations are present; all quality counters are zero. Dates convert strictly from ROC dates. Districts come only from explicit, unambiguous addresses. Missing numbers remain null; real zeros remain zero. Known-only sums disclose observation counts. Selected source strings and repeated fields are preserved; actors and free-form remarks remain in the retained XML only. No geometry, ownership, residential-supply, start/completion, safety or valuation inference.
- Added offline audited fetch/conversion and separately staged --download acquisition. Hash, schema, date, numeric, ID, count and coverage failures occur before public writes; I/O failures attempt rollback. Aggregate commands include the source. Tests verify deterministic browser JSON reproduction and invalid-input preservation.
- Added the lazy bilingual Construction Permits view with district/month/type/keyword filters, matching metrics/charts/chart-data tables, 15-row pagination, native raw details and protected CSV export. Browser QA led to explicit filter names. Data Status, 48 catalogue targets, PWA v46, sibling-cache preservation, required release inputs/count consistency, both README languages and source/methodology documentation are aligned.
- Verification: npm.cmd test passed 100/100; TypeScript/Vite build passed; offline construction and Urban Renewal audits passed; release validation passed for 751 JSON files with four pre-existing duplicate warnings. Existing browser checks passed 47/47; the focused construction/index suite passed 79/79 in English and Traditional Chinese at 320/390/1440 px. Coverage includes all four refreshed indices, keyboard/raw details/CSV, combined and empty filters, clear/reset, pagination, 44px controls, error/retry, coverage dates, no page overflow/errors and warm-cache offline construction access. English desktop and Chinese 320px screenshots were visually reviewed. Reports/screenshots are in ignored .cache/construction-permits-browser/ and .cache/civic-explorer/. Read-only review found no actionable issues.
- Bash startup was unavailable (E_ACCESSDENIED), so documented PowerShell test/build equivalents were used. Sandbox browser previews could not bind; elevated local runs passed without weakening checks. No dependency versions changed; no lint script is configured. Remaining limits: partial current-year feed, annual source-ID rollover and source drift require audit, four existing source-quality warnings, quarterly market analysis remains at 2025-Q2. No push, merge, deployment or hosted acceptance is claimed.
