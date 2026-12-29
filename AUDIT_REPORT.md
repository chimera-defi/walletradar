Audited b0f197534d5bb440273ad502a49ac18b839b286d (`scripts/refresh_perp_metrics.js`) against `git diff refs/remotes/origin/main...b0f19753`.
Reproduced on main with boardOi=0: `~Infinity%` is written to PERP_DEXES "Deepest liquidity" and all four Hyperliquid article share rows; the frozen head removes Infinity/NaN.
With boardOi=0 both `patchProse` and `patchHyperliquidArticle` still succeed under b0, so skipping replacements introduces no new `replaceOnce` failure.
But b0 still writes `$0.00` board totals and a fresh date while leaving stale 37%/10%/4%/0.3% shares and old row OI: skipping the replacements leaves stale, now-incoherent numbers.
`articleFigures`/`requiredFinite` accept 0, so the right fix is to fail closed (throw or skip the whole article/table update) when boardOi <= 0, not partially patch.
No regression test was added for the zero-board path; existing targeted article test passes.
Test run: `cd /tmp/opencode/audit-b0 && ./node_modules/.bin/vitest run tests/refresh-perp-articles.test.ts --reporter=dot` (2 passed); full suite not run.
VERDICT: fix
