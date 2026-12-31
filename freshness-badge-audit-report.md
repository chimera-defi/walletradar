# FreshnessBadge security pass — report

## Scope
`frontend/src/components/FreshnessBadge.tsx` and its callers:
- `frontend/src/app/wallets/[type]/[id]/page.tsx:766`
- `frontend/src/app/compare/[slug]/page.tsx:75`
- `frontend/src/components/ComparisonTool.tsx:523`
- `frontend/src/components/WalletTable.tsx:413,488`

Underlying lib: `frontend/src/lib/card-freshness.ts` (`cardFreshness`, `isValidVerificationDate`, `STALE_AFTER_DAYS`).

## Method
Read the module and all callers; checked `git log --all -S` for an existing fix (only the original feature commit `653cda8`, no fix); ran the covering test.

## Result
No input-validation or permissions defect reproduces. Source unchanged.

- **Input validation:** the badge delegates date validation entirely to `isValidVerificationDate`/`cardFreshness`, which return `unknown` for `null`/`undefined`/empty/non-ISO/calendar-invalid/future dates (`card-freshness.ts:11-16,24-28`). `lastVerified` is only interpolated into `label`/`title` when state is `fresh`/`stale`, which requires a valid parsed date, so no arbitrary string reaches rendered output. React additionally escapes all JSX interpolations (`title`, `label`).
- **Permissions:** none applicable — a `'use client'` presentational component with no auth boundary.

## Coverage
No dedicated component render test exists for `FreshnessBadge.tsx` (`@testing-library/react` is not installed). The covering test for the validation lib it delegates to is `tests/card-freshness.test.ts`.

Command: `npx vitest run tests/card-freshness.test.ts`
Result: `Test Files 1 passed (1), Tests 5 passed (5)` — the `cardFreshness` describe block (boundary fresh/stale, unknown for bad/future dates, same-day fresh) passes.

## Left
Nothing to fix; no source changes committed. Branch remains at `6548fdf`. Report committed locally with `git add -f` per the read-only audit-brief instruction; not pushed or merged.
