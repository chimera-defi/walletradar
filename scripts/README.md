# Data scripts

Tools that refresh and check the comparison tables. Run them from the repo root.

## Scripts

### `sync_table_scores.js` (Comparison Tables)

Markdown-table parsing is shared with the smoke test and `generate-og-images.js` via `frontend/src/lib/table-parse.js` (CommonJS, node builtins only).

Recomputes `Score` and recommendation cells from the visible markdown-table columns for:

- `data/tables/SOFTWARE_WALLETS.md`
- `data/tables/HARDWARE_WALLETS.md`
- `data/tables/CRYPTO_CARDS.md`
- `data/tables/RAMPS.md`

It also sorts rows by computed score so the published tables stay in rank order, and refreshes the generated snapshot blocks at the top of the matching `*_DETAILS.md` files, plus the derived company-aggregates block in `data/tables/HARDWARE_WALLETS_DETAILS.md`.

#### Usage

```bash
# Check for drift only
bun scripts/sync_table_scores.js

# Rewrite tables in place
bun scripts/sync_table_scores.js --write
```

#### Notes

- Current methodology version: `2026-04-visible-columns-v3`
- Recommendation bands are rank bands set per table on every run, not fixed score cutoffs. The rules are in [CONTRIBUTING.md](../CONTRIBUTING.md#how-the-rec-mark-is-set).
- `frontend/scripts/smoke-test-wallet-data.js` expects the tables to be in sync
- This script is now the source of truth for score/recommendation cells and the generated detail-doc snapshots
- `--as-of ISO` replays the cards table at a given time (default: now). Card closures come from `data/card-lifecycle.json` (validated on load; an invalid file fails the run). Name strike-through and the Status cell are set from the clock, so replay gives the same result whatever shape the stored Markdown has.

#### Gnosis Pay cutoff (2026-12-20 23:59 UTC): what happens, and what does not

Nothing goes live on its own. The page code already shows "Discontinued — withdrawals only" for any build made at or after the cutoff, but the published site only changes when a build runs after that time from a Markdown table that was written after it. Steps, using only what already exists (no new scheduler):

1. After 2026-12-20T23:59:00Z, run `refresh-wallet-data.yml` (manual `workflow_dispatch`, or wait for the Monday 2026-12-21 09:00 UTC run). Its `sync_table_scores.js --write` step strikes the Gnosis row, writes the Discontinued status and re-bands the table.
2. The workflow opens an "[Auto] Refresh Wallet Activity Data" PR. Review and merge it as usual.
3. The merge triggers the normal Amplify build; the site shows the notice after that build finishes.

Local check: `bun scripts/sync_table_scores.js --write --as-of 2026-12-20T23:59:00Z`, then `bunx vitest run tests/` and `SMOKE_AS_OF=2026-12-20T23:59:00Z bun run test` in `frontend/`.

### `tier_drift.js` (Tier drift)

Reads the scored tables at month boundaries from git history (default: last 2 months), diffs the `Rec` tier (or the emoji in `Score` for QR payments) and writes [docs/TIER_DRIFT.md](../docs/TIER_DRIFT.md) with every product that changed tier, including added or removed rows. `--dry-run` prints the report; `--months N`, `--as-of YYYY-MM-DD`, `--root DIR` and `--out FILE` override the defaults.

### `check_external_links.js` (External links)

Fetches every external URL in the root `*.md`, `articles/`, `docs/`, `docs/site/`, `data/tables/` and `data/*.json` and classes each as ok, moved (final base domain differs, often a rebrand), blocked (401/403/429/999/5xx, not proof of breakage) or broken (404/410/DNS/timeout). Report only unless `--strict`. The monthly workflow `.github/workflows/external-links.yml` uploads the TSV as an artifact.

```bash
mkdir -p artifacts
bun scripts/check_external_links.js --tsv artifacts/links.tsv
```

### `generate_merchant_feed.py` (Merchant Center)

Generates a Google Merchant Center feed from the hardware wallet comparison
table using verified pricing from `data/merchant_pricing.json`.
Free categories (software wallets, ramps, and most cards) are excluded to avoid
placeholder pricing. Items without verified pricing are skipped.

#### Usage

```bash
./scripts/generate_merchant_feed.py
```

#### Output

- `frontend/public/merchant-center.xml` (public feed URL)

**Note:** Keep `data/merchant_pricing.json` updated with official
provider pricing so the feed stays compliant. Files under `artifacts/`
are gitignored and intended for local inspection only.

### `validate_merchant_feed.py` (Merchant Center)

Validates that:
- pricing entries are USD or EUR (Bitkey is sold only in EUR) with sources and valid `last_checked` dates
- pricing entries map to hardware wallet anchors
- feed items are hardware wallets with USD or EUR pricing
- every feed `image_link` is on walletradar.org and has a file in `frontend/public/`

It runs in the weekly feed workflow and in Frontend CI on every PR. `scripts/test_validate_merchant_feed.py` tests the image check (Frontend CI runs it too).

#### Usage

```bash
./scripts/validate_merchant_feed.py
```

Pricing sources and exclusions: `docs/MERCHANT_FEED.md`.

### `verify-crypto-cards.js` (Cards)

Manual tool, not run in CI. Checks card pages with Playwright (headless Chromium), which gets past some bot walls that plain fetches hit. The script does `require('playwright')`, but Playwright is not a dependency in any `package.json` here. Install it yourself first (for example `bun add --no-save playwright`), then install the browser once with `bunx playwright install chromium`.

```bash
node scripts/verify-crypto-cards.js gnosis-pay   # one card
node scripts/verify-crypto-cards.js all
```

### `verify-ramps.py` (Ramps)

Verifies ramp provider URLs from `data/tables/RAMPS.md` using a direct fetch plus
`r.jina.ai` proxy as a fallback to detect bot challenges.

#### Usage

```bash
./scripts/verify-ramps.py
```

It also downloads the ESMA MiCA CASP register
(`https://www.esma.europa.eu/sites/default/files/2024-12/CASPS.csv`, 30s timeout,
UTF-8 BOM / latin-1 tolerant), matches each RAMPS row by website host
(case, `www.` and trailing slash normalised; a register host that is a parent
domain of the ramp host also matches) and records `mica_status`
(`authorised`, `authorisation_ended`, `no_host_match` (no register host matched; not proof of non-registration)) plus `mica_detail`
(entity, home state, authorisation date, services). This is report-only:
`data/tables/RAMPS.md` is never edited. If the download fails, a warning is printed, the
URL checks run as before, the MiCA fields stay `not_checked` and the exit code
is unchanged. Offline test: `tests/verify-ramps-mica.test.ts` (runs under vitest).

#### Output

- `artifacts/ramps-url-checks.json` (includes `mica_status` / `mica_detail`)
- `artifacts/ramps-url-checks.txt` (each line ends with `mica=<status>`)

### `refresh-github-data.sh` (Software Wallets)

Queries GitHub for **EVM software wallet** activity.

Queries the GitHub API to get the latest commit dates and activity status for all tracked wallet repositories. The tracked repos are discovered from the public `data/tables/SOFTWARE_WALLETS.md` table, so adding or removing rows there automatically changes the refresh set.
If no token is available, it falls back to GitHub Atom feeds for the last commit date and attempts a best-effort HTML scrape for stars/issues.

#### Usage

```bash
# Basic usage - outputs to stdout
./scripts/refresh-github-data.sh

# JSON output for programmatic use
./scripts/refresh-github-data.sh --json

# Markdown table for documentation
./scripts/refresh-github-data.sh --markdown
```

#### Output formats

- Text (default): one line per repo with last commit date, days ago and status.
- `--json`: `generated` date plus a `wallets` array (`wallet`, `repo`, `lastCommit`, `daysAgo`, `status`, plus the fields below).
- `--markdown`: a table (`Wallet | Repository | Last Commit | Days Ago | Stars | Issues | Status`, then the fields below).

#### Token, release and licence fields

- `GITHUB_TOKEN` (or `GH_TOKEN`) is sent as a Bearer header via curl config on stdin, so it never appears in argv or output. Unauthenticated fallbacks (Atom feed, HTML scrape) are unchanged.
- Extra fields are appended after the existing ones: JSON `license` (SPDX id, `NONE` if absent), `archived`, `pushedAt`, `lastRelease`, `lastReleaseDate`; Markdown adds `License | Archived | Pushed | Last Release` columns at the end; text adds a trailing bracket. They are `?` when the API is rate limited.
- `lastRelease` uses `/releases/latest`; on 404 (e.g. `trezor/trezor-firmware`) it falls back to `/tags` (one page of 100) and takes the highest version-looking tag with its commit date, but only when the repo has fewer than 100 tags and one tag prefix. Otherwise (e.g. `trezor/trezor-firmware`: 100+ tags, `core/` and `secmon/` prefixes) it reports `?` rather than a possibly wrong tag. Tag order from GitHub is not chronological, so treat even this fallback as best-effort.
- `REPO_FILTER="owner/a,owner/b"` limits a run to those repos (useful for dry runs).

#### GitHub API Rate Limits

- **Without token:** 60 requests/hour. Each repo costs up to 5 calls (repo, commits, releases/latest, plus /tags and one commit lookup on the fallback), so roughly 12–20 repos per hour; use a token for full runs
- **With token:** 5,000 requests/hour

Set `GITHUB_TOKEN` for higher limits:

```bash
export GITHUB_TOKEN="<your token>"
./scripts/refresh-github-data.sh
```

Without a token the script uses Atom feeds for commit dates and a best-effort HTML scrape for stars and issues.

#### Activity Status Definitions

| Status | Days Since Last Commit | Meaning |
|--------|------------------------|---------|
| ✅ Active | ≤30 days | Actively maintained |
| ⚠️ Slow | 31-120 days | Reduced activity |
| ❌ Inactive | >120 days | Likely abandoned |

## Automation

Two GitHub Actions run every Monday. Both open a PR; a human reviews and merges.

| Workflow | Time (UTC) | What it does |
|---|---|---|
| `.github/workflows/refresh-wallet-data.yml` | 09:00 | Runs both GitHub refresh scripts, applies the activity with `apply_activity.js`, re-scores with `sync_table_scores.js --write`, refreshes prediction-market and perp metrics (non-blocking on fetch errors), then checks the tables are in sync, the smoke test passes, `validate_perp_metrics.js` accepts the perp table and root `bun x vitest run tests/` passes. It opens a PR (branch `auto/refresh-wallet-data`) committing `data/activity.json`, `data/hardware-activity.json` and `data/tables/` (including `prediction_markets_metrics.json`). The Markdown reports go to the run's job summary and are not committed. The workflow itself runs these scripts with `node`. |
| `.github/workflows/generate-merchant-feed.yml` | 10:00 | Regenerates and validates `frontend/public/merchant-center.xml`, then opens a PR if it changed. |

Table values (prices, licences, audits, custody) are checked by hand against primary sources. See `docs/VERIFICATION.md`.

## Data Directory

The `data/` directory contains checked-in structured data used by generators,
including `merchant_pricing.json`. Write temporary refresh outputs to
`artifacts/`, which is ignored by git.

---

### `refresh-hardware-wallet-data.sh` (Hardware Wallets)

Queries GitHub for **hardware wallet firmware** activity. Includes stars, issues, and issue/star ratio when the API is available.
If no token is set, the script falls back to Atom feeds for last-commit dates and attempts a best-effort HTML scrape for stars/issues.

#### Usage

```bash
# Basic usage - outputs to stdout
./scripts/refresh-hardware-wallet-data.sh

# JSON output for programmatic use
./scripts/refresh-hardware-wallet-data.sh --json

# Markdown table for documentation
./scripts/refresh-hardware-wallet-data.sh --markdown
```

The tracked repos are discovered from `data/tables/HARDWARE_WALLETS.md`. The script only follows rows with a public GitHub firmware repo and dedupes shared repos such as the Trezor and BitBox product lines.

**Closed Source / not firmware-tracked:** Ledger, NGRAVE, Ellipal, SecuX, Tangem, BC Vault, GridPlus. SafePal and ERA publish partial firmware source and are not tracked either.

### `apply_activity.js` (Activity into the tables)

Copies `data/activity.json` and `data/hardware-activity.json` into the software and hardware tables and their `*_DETAILS.md` docs. It updates the status, last commit, stars, issues and ratio cells. Rows join by GitHub repo; the software GitHub Metrics table has no repo column, so it joins by bold wallet name. It leaves alone struck-through rows, rows with no public repo, prose, and any note after a status (e.g. `✅ Active (develop branch)`). Repos in `KEEP_STATUS` keep a hand-set status; each one records why. The weekly workflow runs it, then `sync_table_scores.js --write` once (it sorts rows before assigning bands, so one pass is stable; `tests/sync-table-scores.test.ts` checks this).

```bash
bun scripts/apply_activity.js            # report rows that would change
bun scripts/apply_activity.js --write && bun scripts/sync_table_scores.js --write
```

---

## Adding New Wallets

### For Software Wallets

Add or update the row in `data/tables/SOFTWARE_WALLETS.md`. If the GitHub column links to a public repo, the refresh script will pick it up automatically.

### For Hardware Wallets

Add or update the row in `data/tables/HARDWARE_WALLETS.md`. Public firmware repos with `✅ Full` open source are discovered automatically; SDK-only and non-firmware links are skipped.

## Requirements

- `bash` (4.0+)
- `curl`
- `jq`
- `date` (GNU or BSD)
- `bun` (or `node`) for the `.js` scripts
- `python3` for `generate_merchant_feed.py`, `validate_merchant_feed.py` and `verify-ramps.py`

### `validate_perp_metrics.js` (Perp DEX number checks)

Checks `data/tables/perp_metrics.json` (time, window, scope, namespace and second source per figure) and that `PERP_DEXES.md` shows N/A wherever a figure fails (0 tracked markets, volume/OI above 50x, conflicting source, stale over 24h, 5x jump). Covered by `tests/validate-perp-metrics.test.ts`.

```bash
bun scripts/validate_perp_metrics.js [--now ISO] [--json]
```

### `check_freshness.js` (Table freshness)

Reads each table's `**Last Updated:**` line and reports age in days. Warns past 30 days; `--strict` exits 1 past 90 days or when the line is missing. Runs monthly in `external-links.yml`.

```bash
bun scripts/check_freshness.js [--strict]
```
