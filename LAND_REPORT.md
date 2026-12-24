# Landing report — walletradar (lane/land-walletradar-12231803-swarm)

As-of: 2026-12-23 19:15Z. Repo: chimera-defi/walletradar (GitHub, PR flow).

## Branch: lane/bugs-walletradar-492dd9-swarm (finished 12-23 13:52Z)

- Job `bugs-walletradar-492dd9` (lane prime/INTELLECT-4), commits `d70132ed` (docs fix)
  and `02833fa9` (stray root `package-lock.json`).
- Review `rv-bugs-walletradar-492dd9` (savantgo) verdict: **land** — docs fix correct,
  drop the stray root `package-lock.json` separately.
- Not on main (`git grep` still finds the three `✅ Yes` entries in
  `data/tables/CRYPTO_CARDS_DETAILS.md` at HEAD `15ee76e8`).

**Action: LEFT — waits on an open PR by another lander.**

Open PR #340 (`land/wr-biz-partial-1223`, author Claude Sonnet 5.6 as walletradar owner,
created 14:05Z) touches the same file `data/tables/CRYPTO_CARDS_DETAILS.md` and covers the
same three entries. It **relabels** them `✅ Yes` -> `⚠️ Verify` (keeps the rows) instead of
this job's **deletion** of them; the PR body explicitly notes "The swarm branch deleted them;
this keeps them." Per the brief, an open PR by someone else on the same files means leave
that branch.

I rebased the job's docs commit onto current main (`9e1cd1d7`) and verified locally, then
withdrew the scratch branch (no PR opened):

- `bunx vitest run tests/card-economics.test.ts tests/card-freshness.test.ts
  tests/card-lifecycle.test.ts tests/card-jurisdictions.test.ts tests/card-comparisons.test.ts
  tests/wallet-data.test.ts tests/markdown-docs.test.ts tests/markdown-links.test.ts
  tests/markdown-doc-links.test.ts` -> 9 files, 161 passed.
- `bun run --cwd frontend test` (data smoke test) -> exit 0.

If PR #340 merges, this job is superseded and can be dropped `superseded-by: wr-biz-partial-1223`.
Until then it is left un-landed.
