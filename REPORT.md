# REPORT

Bug hunt for `frontend/src/components/ComparisonTool.tsx`.

## What was found

`ComparisonRow` (frontend/src/components/ComparisonTool.tsx) marked cells as "Best" (`★ Best`) and "Worst"
whenever a cell equalled the row max/min, but only the Worst marker required a strict `min < max`.
So a row whose values are all equal (e.g. `Releases/Month` = 1 for two wallets) rendered `★ Best` on
every cell, while no cell could be Worst. Reproduced by rendering `ComparisonTool` (software, two
wallets with equal `Releases/Month`): the `Releases/Month` row showed `★ Best` on both cells.

## Fix

`frontend/src/components/ComparisonTool.tsx`: `hasBest`/`hasWorst` now require a strict extreme
(`max > min` for Best, `min < max` for Worst), mirroring the pre-existing Worst condition. Distinct
values keep the previous behaviour (max gets Best, min gets Worst; ties on the max share Best).

## Commits

- `9d48a36` fix(compare): only flag best/worst when row values differ

## Commands that prove it

- `node node_modules/.bin/vitest run tests/comparison-csv.test.ts tests/compare-differences.test.ts` -> 2 files, 16 tests passed (frontend deps installed first via `npm ci` in `frontend/`).
- `cd frontend && ./node_modules/.bin/tsgo --noEmit` -> exit 0.
- Temporary render check (not committed): two software wallets with equal `Releases/Month` -> no Best/Worst markers on that row; `[1, 2, 2]` -> Best on the 2s, Worst on the 1; `[80, 60]` -> Best on 80, Worst on 60.

## Not run

- Full vitest suite (boxrun: `uv run --frozen python -m pytest tests -q -n 8 -p no:cacheprovider`).
- `bun run lint` / `bun run build` (bun unavailable on this host).

## Left

- No new test added (at most one test allowed; the covering tests are `tests/comparison-csv.test.ts`
  and `tests/compare-differences.test.ts`, both pass).
