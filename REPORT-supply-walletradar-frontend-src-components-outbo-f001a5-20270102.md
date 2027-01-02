# REPORT — OutboundLink security pass (20270102)

## What was found

`frontend/src/components/OutboundLink.tsx:13` called `href.replace(...)` in
`isSafeHref` with no type check. A non-string `href` (undefined, null, number,
array) thrown at a data/JS boundary therefore crashed the render with
`TypeError: Cannot read properties of undefined (reading 'replace')` /
`href.replace is not a function` instead of taking the existing unsafe-href
`<span>` path. Reproduced before the fix with a temporary vitest probe
(4 failing cases, stack at `OutboundLink.tsx:13`) and with the committed
regression test (red: 1 failed / 9 passed in `tests/outbound-link-safety.test.ts`).
This is the same defect class already fixed in `AffiliateDisclosure` (e0d79a8).

Scheme/protocol-relative validation itself held up: a WHATWG-URL brute-force
probe (slash/backslash/control-character prefixes before an evil host, and
obfuscated `javascript:`/`data:`/`blob:`/`file:` schemes) found no case where
`isSafeHref` allowed a dangerous scheme or a browser-resolved external host
that the regex intended to block.

## Fix

Commit `9894ea1ba6367b5852b77ec8cdeaeac0da964f91`
("fix(security): render a span instead of throwing on a non-string OutboundLink href"):
`isSafeHref` now takes `unknown` and returns `false` for non-strings, so the
component renders the existing span fallback. One regression test added to
`tests/outbound-link-safety.test.ts`. Public prop types unchanged.

## Commands that prove it

- Red (before fix): `./node_modules/.bin/vitest run tests/outbound-link-safety.test.ts`
  → 1 failed (TypeError at `OutboundLink.tsx:13`), 9 passed.
- Green (after fix, and re-run post-commit):
  `./node_modules/.bin/vitest run tests/outbound-link-safety.test.ts tests/outbound-link-middle-click.test.tsx`
  → 2 files passed, 11 tests passed.
- `npm --prefix frontend run type-check` → clean (tsgo --noEmit, no errors).
- Not run: full test suite, lint, build (brief: narrowest tests covering the module).

## Rehype lanes named in the brief

Already done on main: `git diff lane/supply-walletradar-frontend-src-lib-rehype-colla-d01bac-20270101-train main -- frontend/src/lib/rehype-collapsible.ts tests/rehype-collapsible.test.ts`
and the same for `lane/trainpr-walletradar-f2d90d52-train` are both empty.
The fix landed on main as 2cfb112 + 9b63883 (merged in fd3b060); the two train
lanes carry identical content under different shas. No further change made there.

## What is left

- Not fixed (observed, out of the one-defect scope): `target="_blank "` (padded)
  and named targets such as `target="blank"` render without `rel="noopener
  noreferrer"` (`OutboundLink.tsx:46` compares untrimmed), so a padded/named
  context would keep `window.opener`. No current caller passes such a target
  (MarkdownAnchor and ComparisonTool hardcode `_blank`), and browser opener
  behaviour was not executable in this environment, so it is reported here
  rather than fixed unproven.
- Branch kept local; not merged or pushed.
