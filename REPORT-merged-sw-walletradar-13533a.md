# REPORT merged-sw-walletradar-13533a

## brief supply-walletradar-frontend-src-components-theme-fe9d6b-20270101
Found and fixed one real defect in frontend/src/components/ThemeProvider.tsx: the mount effect read
localStorage.getItem('theme') and cast it straight to Theme (`as Theme | null`) without validating the
value, so any stored garbage ('blue', 'Dark', ...) leaked into the theme state and broke the
'dark' | 'light' invariant callers rely on (ThemeToggle icons / aria-pressed, class toggling,
toggleTheme direction). Reproduced before the fix with a scratch jsdom render
(localStorage.theme='blue', defaultTheme='dark' -> useTheme().theme === 'blue', assertion
expected 'blue' to be 'dark' failed). Fix: accept only 'dark' | 'light' from storage, otherwise fall
through to the defaultTheme branch (frontend/src/components/ThemeProvider.tsx). One regression test
added to tests/theme-provider.test.tsx (invalid saved theme falls back to defaultTheme).
Commit: 1bb050bee on lane/merged-sw-walletradar-13533a-swarm (local only, not merged/pushed).
Proof commands (from repo root, Bun at ~/.bun/bin):
- `bunx vitest run tests/theme-provider.test.tsx` -> 2 passed (2) (the new test fails on the pre-fix
  module with expected 'blue' to be 'dark'; passes after the fix)
- `cd frontend && bun run lint` -> clean; `bun run type-check` -> clean
What the test does NOT cover: no browser/localStorage-permission-denied case, no SSR hydration
diff, no setTheme() runtime input from untrusted callers. Left: localStorage access in the effect and
in setTheme() is unguarded (throws in sandboxed/denied-storage contexts); not reproduced as a mount
failure in jsdom, left unchanged per one-defect scope.

## brief supply-walletradar-frontend-src-lib-rehype-colla-d01bac-20270101
Bug hunt in frontend/src/lib/rehype-collapsible.ts: no incorrect behaviour reproduced, so nothing was
changed (no commit for this brief). Checks run:
- Baseline `bunx vitest run tests/rehype-collapsible.test.ts` -> 2 passed; the two known defects
  (stale parent, merged as 372be143c; defaultTheme sibling duplicates on other lanes) are already in
  HEAD, no redo needed.
- Differential fuzz (scratch, deleted): 4000 random heading trees x2 (non-collapsed headings and
  section-header headings) comparing the `parent` argument of collapse() against the nearest enclosing
  H2-section text in the output tree -> 0 mismatches on both dimensions.
- Real-content probes with the renderer's exact BY_PATTERN options on data/tables/HARDWARE_WALLETS.md
  headings (Legend stays a sibling of Pros & Cons, FAQ keeps its questions inside its details) and
  DETAILS_PART options on a Detailed Card Reviews sequence (reviews siblings inside DR, h4 Fees kept
  inside Coinbase) -> structures match the comments in EnhancedMarkdownRenderer.tsx:49-58.
- Neighbouring suites green: tests/markdown-*.test.ts (68 passed), tests/refresh-scripts-json.test.ts
  + tests/check-external-links.test.ts (29 passed) - the files changed since the last pass.
What was NOT run: full suite (boxrun command not used; host policy), frontend build for the rehype
module (no change made). Left: nothing found to fix in this module under the documented semantics.
