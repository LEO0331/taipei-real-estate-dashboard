# AGENTS.md

Project harness for reliable agent-assisted development in the Taipei Real Estate Dashboard (Vite, React, TypeScript).

## Project Facts

- Customer-facing data is served from versioned static JSON under `public/data/`; do not add live Taipei Open Data calls to browser code.
- Dataset fetchers and converters belong in `scripts/`; preserve raw source strings and document derived metrics.
- The dashboard is bilingual (Traditional Chinese and English). New customer-visible behavior must support both languages, accessible keyboard use, and responsive layouts.
- Do not geocode, fabricate geometry, infer ownership, or present administrative records as valuation, investment, or legal advice.

## Startup Workflow

Before writing code:

1. **Confirm working directory** with `pwd`
2. **Read this file** completely
3. **Read project docs if present** (`docs/ARCHITECTURE.md`, `docs/PRODUCT.md`, README, or equivalent)
4. **Run `bash ./init.sh`** to verify environment is healthy (or run its documented commands in PowerShell)
5. **Read `feature_list.json`** to see current feature state
6. **Review recent commits** with `git log --oneline -5`

If baseline verification is failing, repair that first before adding new scope.

## Working Rules

- **One feature at a time**: Pick exactly one active or unfinished feature from `feature_list.json`
- **Verification required**: Don't claim done without running verification commands
- **Update artifacts**: Before ending session, update `progress.md` and `feature_list.json`
- **Dataset-addition protocol**: Treat every new dataset as one tracked feature. Before completion, update `feature_list.json` and `progress.md` with its source URL, raw/generated paths, coverage or freshness limits, derived-metric policy, record-count evidence, verification results, and unresolved risks. Keep README language variants, aggregate refresh commands, PWA cache, navigation, and data-status metadata aligned when they apply.
- **Stay in scope**: Don't modify files unrelated to the current feature
- **Leave clean state**: Next session must be able to run `./init.sh` immediately

## Required Artifacts

- `feature_list.json` — Feature state tracker (source of truth)
- `progress.md` — Session continuity log
- `init.sh` — Standard startup and verification path
- `session-handoff.md` — Optional, for larger sessions

## Definition of Done

A feature is done only when ALL of the following are true:

- [ ] Target behavior is implemented
- [ ] Required verification actually ran (tests / lint / type-check)
- [ ] Evidence recorded in `feature_list.json` or `progress.md`
- [ ] Repository remains restartable from standard startup path

## End of Session

Before ending a session:

1. Update `progress.md` with current state
2. Update `feature_list.json` with new feature status
3. Record any unresolved risks or blockers
4. Commit with descriptive message once work is in safe state
5. Leave repo clean enough for next session to run `./init.sh` immediately

## Verification Commands

```bash
# After npm ci on Node 22.18+ (22.x)
npm run check:static
# Local tests and production build
bash ./init.sh
```

After `npm ci`, use `npm test` and `npm run build` in a native shell (PowerShell can use `npm.cmd`). The PR check `Dashboard verification` also runs both offline audits, release validation and both Chromium preview suites. See README for the commands.

Format edited source files with `npm run format -- <file>`. Existing Prettier exceptions match the entire file content, Knip exceptions identify specific findings, and ESLint suppressions use counts per rule and file. Fix new findings. Do not regenerate baselines to bypass failures. Remove resolved exceptions as applicable and review the diff.

```bash
npm run lint -- --prune-suppressions
npm run format:check -- --prune
npm run check:unused -- --prune
npm run check:static
```

## Escalation

If you encounter:
- **Architecture decisions**: Consult project architecture docs if present, otherwise ask user
- **Unclear requirements**: Check product/requirements docs if present, otherwise ask user
- **Repeated test failures**: Update progress, flag for human review
- **Scope ambiguity**: Re-read `feature_list.json` for definition of done
