# Rebase landing report (rbb-walletradar-5)

Base: main = 6501a97 (local main, same base as the other rbb-* lanes).
Each branch was rebased in a fresh copy on main, conflicts resolved keeping both sides' intent,
then squashed to one commit per branch. No force-push, no reset --hard.

## 1. lane/sec-walletradar-r3-cont-swarm -> rebase/rbb5-sec-cont @ a3a061d
Conflicts resolved:
- scripts/refresh-github-data.sh (kept main's safety comment; main already carried the jq JSON escaping)
- scripts/refresh-hardware-wallet-data.sh (same dedup)
- tests/export-brands.test.ts (add/add: kept both tests, main's fixture plus lane's helper/normal-id test)
- frontend/scripts/build-redirects.js (kept lane's typeof guard and out/ escape checks on top of main)
- tests/build-redirects.test.ts (add/add: union of redirect cases incl. %2e%2e, tab, backslash)
- frontend/src/components/EnhancedMarkdownRenderer.tsx (kept safeMarkdownImageSrc import and cellNumber import)
- frontend/src/lib/articles.ts (kept isSafeArticleSlug + cache and lane's articles/ confinement)
Tests: npx vitest run tests/ -> 42 files, 366 tests passed.

## 2. lane/sec-walletradar-r3-swarm -> rebase/rbb5-sec @ ec2f31e
Conflicts resolved:
- scripts/refresh-github-data.sh (same comment-only dedup)
- scripts/refresh-hardware-wallet-data.sh (same)
- tests/export-brands.test.ts (same merged test file as branch 1)
- frontend/scripts/build-redirects.js (same merge as branch 1)
- tests/build-redirects.test.ts (same merged test file as branch 1)
- frontend/src/components/EnhancedMarkdownRenderer.tsx (same import merge)
Tests: npx vitest run tests/ -> 41 files, 363 tests passed.

Install used to run Node tests: npm install (root) + npm ci --prefix frontend (Bun absent).
