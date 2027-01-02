# Review: lane/supply-walletradar-scripts-apply-activity-js-20270102-swarm

Commit reviewed: `d926a6f458b18af6b4ff05f9f41c190af32da96a` (branch also includes `c7e6d6a`).

## Was the asked thing done?

Yes. The branch hardens `scripts/apply_activity.js` against symlink escapes:
- `c7e6d6a` opens activity JSON inputs, table inputs and table outputs with `O_NOFOLLOW` and requires regular files.
- `d926a6f` adds `insideRepo`, which resolves checkout paths with `realpathSync` and refuses any path whose real target is outside the repository root, covering symlinked `data/` or `data/tables/` directories that `O_NOFOLLOW` alone does not guard.

The diff is confined to `scripts/apply_activity.js` and `tests/apply-activity.test.ts`.

## Tests run (whole files)

- `./node_modules/.bin/vitest run tests/apply-activity.test.ts tests/refresh-scripts-json.test.ts tests/scripts-startup.test.ts` — 3 files passed, 47 tests passed.
- Tests touching `apply_activity.js`: `tests/apply-activity.test.ts`, `tests/refresh-scripts-json.test.ts`, `tests/scripts-startup.test.ts`; all three were run whole. No file was skipped.

## Broken-case reproduction

Built the CLI fixture with `data/tables` replaced by a symlink to a directory outside the checkout containing `SOFTWARE_WALLETS.md`, then ran `node scripts/apply_activity.js --write` in the fixture:
- exit status: `1`
- stderr: `<tmp>/data/tables/SOFTWARE_WALLETS.md: resolves outside the repo`
- outside file remained byte-for-byte unchanged (`outside unchanged true`).

## New tests on base code

Applied `tests/apply-activity.test.ts` from this branch to `main` (`9628000`) and ran it whole: 11 passed, 1 failed (`refuses to read or write a symlinked table`, expected status 1 but got 0). This confirms the new regression test fails before the fix.

## Findings

No real defects found in the changed logic (no wrong logic, data loss, or leak). The `d926a6f` change has no dedicated automated regression test for the symlinked-directory case; the case was verified manually above. Per the brief, extra tests are not required.

## What the passing tests do NOT cover

- `tests/apply-activity.test.ts` covers normal table rewriting, malformed input handling, and a symlinked table file, but not the symlinked-directory escape path added in `d926a6f` (verified manually).
- `tests/refresh-scripts-json.test.ts` and `tests/scripts-startup.test.ts` only exercise script startup/JSON refresh aspects, not symlink handling.
- TOCTOU races between `realpathSync` and `openSync` are not covered and were not part of the brief.

VERDICT: land — symlink escape fix is correct and verified on the broken case, with full targeted tests passing and new test failing on base; commands: `./node_modules/.bin/vitest run tests/apply-activity.test.ts tests/refresh-scripts-json.test.ts tests/scripts-startup.test.ts`, base-worktree `./node_modules/.bin/vitest run tests/apply-activity.test.ts`, and the fixture `node scripts/apply_activity.js --write` symlinked-directory reproduction.
