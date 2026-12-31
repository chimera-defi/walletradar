# Review: 6548fdf8c4..7081fbf (branch lane/rv-supply-walletradar-frontend-scripts-generate-og-a1255f-20261231-swarm)

Was the asked thing done? Yes. Commit 7081fbf guards the `--only=how-wallet-radar-works`
`mkdirSync` with `assertSafeOutputPath` before creating `og/articles` (previously the mkdir
ran first and could create directories through a symlinked `public/og` before the write guard fired).

Tests run (whole files, named):
- `node node_modules/vitest/vitest.mjs run tests/og-symlink-output.test.ts tests/finder-og.test.ts` -> 2 files, 5 tests passed.
  These cover `assertSafeOutputPath` on an existing fixture tree and static finder-OG checks; they do not
  run `--only=how-wallet-radar-works` end to end (frontend deps/canvas not installed).

Broken case run: temp fixture with `frontend/public/og -> outside`, canvas stubbed.
- New code: `node frontend/scripts/generate-og-images.js --only=how-wallet-radar-works` -> exit 1,
  "Refusing to use path outside output directory", `outside/` remained empty (mkdir not reached).
- Base code (6548fdf8c4): same command created `outside/articles` before failing at image generation.
Full image generation and `bun run generate-og` were not run.

Note: if `public/og` itself is absent, the new guard throws ENOENT, whereas the old mkdir created it;
the directory is tracked in the repo, so normal checkouts are unaffected.
VERDICT: land, the guard now rejects the symlinked output path before the mkdir side effect, verified by the two test files and the broken-case run: node vitest on tests/og-symlink-output.test.ts tests/finder-og.test.ts and node frontend/scripts/generate-og-images.js --only=how-wallet-radar-works in a temp fixture on base and HEAD.
