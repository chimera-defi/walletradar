# Independent review: prediction table separator guard

- Branch: `lane/supply-walletradar-scripts-refresh-prediction-me-a13e53-20261230-swarm`
- Head reviewed: `73ca8634` (base `a522af20`; commits `21c439d3` and `73ca8634`)
- Verdict: **land**

## What changed

`patchTable` in `scripts/refresh_prediction_metrics.js:147-150` now extends the row after the header only when:

```js
sep !== undefined && isSeparatorLine(sep) && sep.includes('-') && splitRow(sep).length === oldHeader.length
```

## Verification

Ran the narrow tests whole:

```
bun x vitest run tests/refresh-prediction-metrics.test.ts tests/scripts-startup.test.ts
```

Result: 2 files passed, 29 tests passed.

Reproduced the base bugs and confirmed the head behavior with a Node driver loading `git show a522af20:scripts/refresh_prediction_metrics.js` (plus base `table-parse.js`) from `/tmp/opencode/base` and the head script from this checkout; no repo code was edited:

```
node -e '...driver...'   # cases: missing-divider, blank-divider, eof, colon-divider, empty-cell-divider, real-divider
```

Observed:

- **Missing divider (`| Venue | Status |` then a data row):** base appended `---------|...` to the data row (mangled first row); head leaves the data row untouched.
- **Blank divider slot:** base turned the blank line into a dangling dash row; head leaves it blank.
- **Header on the last line (EOF):** base threw `TypeError: Cannot read properties of undefined (reading 'trimEnd')`; head returns without throwing.
- **Colon-only divider `| : | : |`:** base appended dashes; head leaves it untouched.
- **Empty-cell divider `| | |`:** base appended dashes; head leaves it untouched.
- **Real divider `|---|---|`:** base and head both append the new dash cells identically.

All base bugs in the brief reproduce on `a522af20` and are gone at `73ca8634`; dashless dividers stay untouched.

## Guard judgement

The added `sep.includes('-')` line is the review fix the hole needs, not an unasked check. `isSeparatorLine` (`frontend/src/lib/table-parse.js:4`) matches colon-only and empty-cell rows too; without the dash requirement those non-dash separators would be extended with dashes. Requiring a dash matches the repo convention in `scripts/sync_table_scores.js:299-301` (`!isSeparatorLine(separatorLine) || !separatorLine.includes('-')`). The length check is also needed so a separator not matching the header width is not extended. No hooks or gates were added.

## Test coverage limits

- The existing test `preserves expanded and unrelated Markdown dividers regardless of dash widths` only exercises an already-patched table where `missing.length === 0`, so it never enters the guard branch for dashless dividers. The colon-only and empty-cell cases are verified only by the manual driver above, not by committed tests.
- No full test suite or build was run (per host policy); no network/DefiLlama path or the end-to-end CLI write path was exercised.
- The missing-divider and blank-divider cases still leave the table without a proper metric divider; `patchTable` deliberately leaves non-separator rows untouched rather than repairing them.
