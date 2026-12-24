# WalletRadar lane backlog ports (2026-12-23)

Wanted-work groups from BACKLOG_walletradar_1223.tsv. All paths are relative to repo root; each group is ready to become a port job ending in a PR. Verify on a fresh checkout of origin/main before opening.

## 1. PERP_DEXES link fixes (small data PR)
- Branches: `lane/wr-linkrot-1222-swarm`, `lane/wr-linkrot-1222-train`, `lane/rv-wr-linkrot-1222-retry-swarm`
- Files: `data/tables/PERP_DEXES.md`
- Adds: update two stale row links that still differ from main: edgeX `https://edgex.exchange/` -> `https://pro.edgex.exchange/en-US/home`; dYdX `https://dydx.exchange/` -> `https://www.dydx.xyz/`. All other link edits in these branches (CRYPTO_CARDS, CRYPTO_CARDS_DETAILS, LAUNCHPADS, LENDING) are already on origin/main. Total delta: 2 lines, clean.

## 2. Business-support wording (already in open PR #340)
- Branch: `lane/rv-wr-biz2-1223-swarm`
- Files: `data/tables/CRYPTO_CARDS_DETAILS.md`
- Adds: commit `7d777fdf` ("docs(cards): mark unverified business support for Binance, BitPay, Uphold") changing Business Support to "⚠️ Verify" for those three cards; this is the head of open PR #340. No new port PR needed; track/land PR #340. The alternative branch `lane/bugs-walletradar-492dd9-swarm` (delete 15 lines) is superseded by PR #340.

## 3. Stale dated-facts wording (small docs PR, needs rebase)
- Branches: `lane/wr-dated-facts-1222-swarm`, `lane/wr-dated-facts-1222-train` (same commit `a82ee97e`), `lane/rv-wr-dated-facts-1222-retry-swarm`
- Files: `data/tables/CRYPTO_CARDS.md`, `data/tables/CRYPTO_CARDS_DETAILS.md`, `data/tables/PERP_DEXES.md`
- Adds: replace future-tense/announced dates that have passed: Tuyo TGE "early 2026" (DETAILS:1109,1123), Wirex/Cardano Card end 2026-10-31 (CARDS:149, DETAILS:1838), Gnosis Pay 2026-12-20 23:59 UTC wording, Extended airdrop Nov 29 note (PERP_DEXES:82). Main already rephrased several dates, so rebase and apply only the still-stale lines (no branch lines match main now; 3 conflicts).

## 4. Markdown table-cell render fast path (perf PR, needs rebase)
- Branch: `lane/perf-walletradar-t12170-swarm` (perf commit also present in `lane/rbb-walletradar-4-35738-swarm`, `lane/rv-rbb-walletradar-4-35738-swarm`, `lane/rv-rbb-walletradar-4-35738-cont-swarm`, `lane/rv-rbb-walletradar-4-35738-cont-cont-swarm`, but those are otherwise stale rebase snapshots)
- Files: `frontend/src/components/EnhancedMarkdownRenderer.tsx`
- Adds: `renderTableCell()` fast path that returns plain-text cells without mounting ReactMarkdown, plus a `tableCellCache` Map and shared `tableCellMarkdownComponents`/`tableCellProductComponents`. Main still renders every table cell through ReactMarkdown (no `renderTableCell`/`tableCellCache`); port the idea on top of current `MarkdownSource`/`rehypeSanitize` code. Cherry-pick the perf commit rather than the whole rbb snapshot branches.

## Unsure (left for a human/port check, not a port job yet)
- `lane/wr-213-rebase-1222-swarm`, `lane/wr-213-rebase-1222-train`, `lane/res-wr-213-rebase-1222-swarm`: main validator was rewritten via #301/#328 (`91d89506`); branch adds `tests/perp-metrics-hardening.cjs` (+225) and `tests/perp-metrics-mutations.cjs` (+114) absent on main, but 185/225 added validator lines are absent and conflict with the rewrite. Decide if the mutation/hardening test suite is still worth porting.
