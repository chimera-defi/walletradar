# REPORT — security pass on frontend/scripts/verify-build-output.js

Branch: lane/supply-walletradar-frontend-scripts-verify-build-534ade-20270102-swarm (local only, no merge/push).

## Existing fixes checked first (already in HEAD, not redone)
- ff648f9 fail cleanly on malformed sitemap locs and redirects JSON
- c998d3d escape CSP meta tag / read quoted values whole (also fixed the CSP value regex in this module)
- d4b3534 skip missing compare page before og check
No lane/* branch carried a newer fix for this module.

## What reproduced (real defect, before the fix)
Symlinks inside `out/` were followed everywhere:
- `collectHtml` pushed a symlinked `*.html` entry and `readFileSync` crashed with an uncaught `EISDIR` stack trace (line 93) instead of the checker's error report — reproduced with `out/dirlink.html -> <dir>`.
- A symlink to a file outside `out/` was read: its title/canonical surfaced in the report (`evil.html: canonical https://evil.com/x/ should be ...`) — arbitrary read outside the build output.
- Same follow-any-symlink class in `resolveInOut` (sitemap locs, og:image, redirect stub/target), required-file list, `amplify-redirects.json`, dynamic-route `title()` and the slug scan.

## Fix (commit e863986)
`frontend/scripts/verify-build-output.js`: `resolveInOut` now realpath-resolves and rejects anything escaping `out/`; `realFile()` requires a real regular file inside `out/` for the required list; `collectHtml` skips symlink entries; the dynamic-route slug scan skips symlinked entries; `title()` refuses symlinked/non-file targets; `amplify-redirects.json` is realpath-checked before reading. All rejections fail closed with the existing error messages ("escapes out/", missing-file reports) — no new exit paths, no behavior change for a normal build.

Test added (the only one): `tests/verify-build-output.test.ts` "ignores symlinks inside out/ instead of reading outside it" — symlinked `evil.html` -> outside secret and `dirlink.html` -> dir; asserts exit 0, `Build output OK`, and the outside canonical never appears.

## Commands that prove it
- `bun x vitest run tests/verify-build-output.test.ts` → 4 passed (was 3 before; the new test fails on the pre-fix script: EISDIR crash / outside read).
- End-to-end scratch harness in /tmp (copy of the script, fixture out/): pre-fix `node scripts/verify-build-output.js` crashed EISDIR; post-fix symlink file+dir skipped, and escape paths report `redirect stub path escapes out/ for /old/` and `amplify-redirects.json missing or invalid: path escapes out/` with exit 1 and no outside content in output.
- `node --check frontend/scripts/verify-build-output.js` clean.

## What I did not run
- `cd frontend && bun run lint` fails in this worktree pre-existing: ESLint 6.4.0 "couldn't find a configuration file" (no eslint config present); not caused by the change.
- `bun run type-check` fails pre-existing: `tsgo: command not found` (script exit 127).
- Full suites / build never run (per brief); only `tests/verify-build-output.test.ts`, the module's covering test file, was run. The new PASS covers symlink skip inside `out/` collection and outside-read rejection paths exercised by the harness; it does NOT cover symlinked ancestors of required files beyond `realFile`, CSP/customHttp.yml symlinks outside `out/` (repo-root file, fixed path), or redirects JSON null-byte inputs (not reproduced, not fixed).

Commit sha of the fix: e863986 (amend of 0f3257d, same tree). Report file committed alongside.
