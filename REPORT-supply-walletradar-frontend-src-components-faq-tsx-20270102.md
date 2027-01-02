# Review: fix(faq): let long accordion answers grow on narrow screens

Branch: `lane/supply-walletradar-frontend-src-components-faq-tsx-20270102-swarm`
Commit: `613050cd3d623bcc17e52567bd40334e2393b55c` (author model: DeepSeek V4.1 Flash)
Reviewer: different model (opencode).

## Was the asked thing done?

Yes. `frontend/src/components/FAQ.tsx` replaced `overflow-hidden max-h-96 pb-4` on the
accordion panel with a `grid` row transition (`grid-rows-[1fr]` open / `grid-rows-[0fr]`
collapsed) and moved `overflow-hidden` onto the inner `<p>`, so an open answer is no longer
capped at `max-h-96` (24rem) and can take its full height on narrow screens (e.g. 280px).
`tests/faq-filter.test.tsx` gained a regression test asserting the open panel has
`grid-rows-[1fr]` and no `max-h-*` cap.

## Commands and results

Ran whole test file (only test file importing the touched component):

- `node_modules/.bin/vitest run tests/faq-filter.test.tsx`
  - current commit: 3 passed (3)
  - base code (`frontend/src/components/FAQ.tsx` at `613050c^`): 2 passed, 1 failed —
    `lets an open answer grow beyond a fixed height cap` failed with
    `expected 'overflow-hidden transition-all duration-200 max-h-96 pb-4' to contain 'grid-rows-[1fr]'`,
    showing the old `max-h-96` cap on base. (restored afterwards)

No file could not be run. Note: `frontend/node_modules` and `~/.bun` were absent in this
fresh worktree, so `npm ci --prefix frontend` was run to make the test runnable; the test
was run with `node_modules/.bin/vitest` (Node), as the root package uses vitest.

## Notes / findings

- CSS logic is sound: the `overflow-hidden` on the `<p>` grid item resolves `min-height:auto`
  to 0 so `grid-rows-[0fr]` collapses fully, while open (`1fr`) shows full content height;
  `aria-hidden` behaviour is unchanged.
- No addresses, hosts, users or key file names added.
- No unasked guards/hooks/checks added; `AGENTS.md` invariants untouched.
- Not run: `bun run lint`, `bun run type-check`, `bun run build` (Bun not installed on this
  host; change is a className-only edit and the touched test file passes). Also did not
  render in a real browser — jsdom has no layout, so the visual growth is verified only by
  the class assertion, not computed layout.

VERDICT: land — the `max-h-96` cap bug reproduces on base and the grid-row fix removes it with a passing regression test; commands: `node_modules/.bin/vitest run tests/faq-filter.test.tsx` (current and base), `npm ci --prefix frontend`.
