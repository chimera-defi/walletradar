# Review: tier_drift missing/flag-like --root/--out values

Commit reviewed: 06a1df4d9a461e76ea0695e7988a9ed47f9cb445 (author model: DeepSeek V4.1 Flash).

## Was the asked thing done?
Yes. The commit rejects a missing, empty, or flag-like value after `--root`/`--out`
with exit code 2 instead of consuming the next flag or resolving an empty string to cwd.
Logic is correct and preserves prior valid-path behavior.

## Tests run
- `./node_modules/.bin/vitest run tests/tier-drift.test.ts` — 5 passed.
- `./node_modules/.bin/vitest run tests/scripts-startup.test.ts tests/tier-drift.test.ts` — 23 passed (covers the other test file that references tier_drift).
- New test on base code (`git show HEAD~1:scripts/tier_drift.js` temporarily restored): fails at `expect(swallowed.status).toBe(2)` with received 0, confirming it exercises the fix.

## Broken case verification
- Fixed: `node scripts/tier_drift.js --root /tmp/td-broken --out --dry-run` in an empty dir prints `Missing value for --out`, exits 2, creates no file.
- Base: same invocation wrote a file named `--dry-run` and exited 0.

PASS claims and limits: tests do not cover `--months`/`--as-of` missing-value parsing or paths that legitimately begin with `-` (intentionally rejected).

VERDICT: land — fix is correct, tested, and verified against the broken case; ran `./node_modules/.bin/vitest run tests/tier-drift.test.ts`, `./node_modules/.bin/vitest run tests/scripts-startup.test.ts tests/tier-drift.test.ts`, new test on base code, and the `--out --dry-run` reproduction.
