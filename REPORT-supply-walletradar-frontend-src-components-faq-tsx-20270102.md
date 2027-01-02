# Independent review: fix(faq): let long accordion answers grow on narrow screens

Branch: `lane/supply-walletradar-frontend-src-components-faq-tsx-20270102-swarm`
Reviewed tip: `34cae6b6ffc185ec62654149e6c26b56d498bc99`
Fix under review: `613050cd3d623bcc17e52567bd40334e2393b55c`
Earlier report at tip: `34cae6b` (written on DeepSeek V4.1 Flash)

Reviewer note: this run's environment reports the model as
`omp/deepseek/deepseek-v4.1-flash`, the same model family as the commit trailer
(DeepSeek V4.1 Flash). I cannot truthfully claim this review was written by a
different model; if that rule is strict, this run does not satisfy it.

## Was the asked thing done?

Yes. `frontend/src/components/FAQ.tsx` removes the fixed `max-h-96` /
`overflow-hidden` cap from the accordion panel and uses a grid-row transition
(`grid-rows-[1fr]` when open, `grid-rows-[0fr]` when closed), moving
`overflow-hidden` onto the answer `<p>`. An open long answer can now take its
full height instead of being clipped at 24rem. The added test
`lets an open answer grow beyond a fixed height cap` asserts the open panel has
`grid-rows-[1fr]` and no `max-h-*` cap.

## Commands run and results

- `npm ci --prefix frontend --no-audit --no-fund` — installed `frontend/node_modules`
  (absent in this worktree) so the test could resolve React from
  `frontend/node_modules`, as the test file does.
- `node_modules/.bin/vitest run tests/faq-filter.test.tsx` (whole file, no filter)
  — current `34cae6b`: **3 passed (3)**, 1 file passed.
- Base code check (`git show 613050c^:frontend/src/components/FAQ.tsx > frontend/src/components/FAQ.tsx`,
  then the same vitest command, then restored the file) — **1 failed | 2 passed (3)**:
  `lets an open answer grow beyond a fixed height cap` failed with
  `expected 'overflow-hidden transition-all duration-200 max-h-96 pb-4' to contain 'grid-rows-[1fr]'`.
  This is the broken case reproducing the fixed-height cap on base.

No test file for the touched component was skipped. `tests/faq-filter.test.tsx` is
the only test file importing `frontend/src/components/FAQ.tsx`; other tests that
mention FAQ content (`seo.test.ts`, `home-page.test.ts`,
`search-index-completeness.test.ts`) do not render the component and were not
needed for this change.

## PASS claims and limits

- PASS: base code reproduces the clipped `max-h-96` panel; shown by the base-code
  run of `tests/faq-filter.test.tsx` above (1 failing test). Does NOT cover real
  browser layout or computed height.
- PASS: fixed code removes the class cap and keeps existing filter/ARIA tests
  passing; shown by `node_modules/.bin/vitest run tests/faq-filter.test.tsx`
  (3 passed). Does NOT cover actual rendered pixel height: jsdom has no layout
  engine, so the visual growth in a real browser was not verified.

## Findings

- No logic, data-loss or leak defects found. `overflow-hidden` on the grid item
  resolves the automatic minimum size to 0, so `grid-rows-[0fr]` collapses the
  closed panel while `grid-rows-[1fr]` shows full content; `pb-4` is only applied
  when open, so the closed panel has no extra padding. `aria-hidden` behaviour is
  unchanged and covered by the existing test.
- No unasked hook, guard, check or lint rule was added by the fix.
- Not run: `bun run lint`, `bun run type-check`, `bun run build` (Bun is not
  installed on this host; the diff is className-only).

VERDICT: land — the fix removes the reproducible `max-h-96` clipping on base with a passing regression test; commands: `node_modules/.bin/vitest run tests/faq-filter.test.tsx` (current and base FAQ.tsx), `npm ci --prefix frontend --no-audit --no-fund`.
