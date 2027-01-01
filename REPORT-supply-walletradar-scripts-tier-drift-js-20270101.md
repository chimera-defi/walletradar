# REPORT: Bug fix in scripts/tier_drift.js

## Issue

The `buildSnapshots` function in `scripts/tier_drift.js` used a fragile date format comparison to determine whether to include the current month as a snapshot. The condition:

```javascript
candidates[candidates.length - 1].label !== latestLabel
```

compares `candidate.label` (format `YYYY-MM-01`, e.g., `'2026-12-01'`) with `latestLabel = isoDate(asOf)` (format `YYYY-MM-DD`, e.g., `'2026-12-20'`).

Because these formats almost never match, the current month was **accidentally** always added as a snapshot when `asOf` was not the 1st of the month, but would **not** be added when `asOf` was exactly the 1st of the month. This caused inconsistent behavior:

- `asOf = 2026-12-20` → 3 snapshots (Nov 1, Dec 1, Dec 20) → 2 drift pairs
- `asOf = 2026-12-01` → 2 snapshots (Nov 1, Dec 1) → 1 drift pair

## Fix

Modified `scripts/tier_drift.js`:

1. **`readAt` function** (line 95): Added `latest` parameter. When `latest=true`, uses `rev-parse HEAD` instead of `rev-list --before` to read the current table content from the repo head, making it reliable regardless of date matching.

2. **`buildSnapshots` function** (line 114): 
   - Added `latest: false` default for all candidates
   - Explicitly sets `latest: true` on the last candidate (either when adding the current month via the `if` branch, or via the new `else` branch when the candidate label already matches)
   - Passes `candidate.latest` to `readAt(root, file, candidate.before, candidate.latest)` when reading each snapshot

This ensures consistent behavior: the current month is always included as the latest snapshot, regardless of whether `asOf` falls on the 1st of the month or any other day.

## Verification

- All 4 tier-drift tests pass: `bun run test tests/tier-drift.test.ts`
- All 25 scoring tests pass: `bun run test tests/scoring.test.ts`
- End-to-end script verified with both `asOf = 2026-12-20` and `asOf = 2026-12-01`

## Commands run

```bash
# Run tier-drift tests
bun run test tests/tier-drift.test.ts

# Run scoring tests  
bun run test tests/scoring.test.ts

# Verify script output with --as-of 2026-12-20 --months 2
bun run node scripts/tier_drift.js --as-of 2026-12-20 --months 2 --dry-run

# Verify script output with --as-of 2026-12-01 --months 2 (1st of month)
bun run node scripts/tier_drift.js --as-of 2026-12-01 --months 2 --dry-run
```