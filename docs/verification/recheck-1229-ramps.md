# Ramps recheck 2026-12-29

Scope: every product in `data/tables/RAMPS.md` / `RAMPS_DETAILS.md` that `docs/verification/freshness-1229.md` did not mark verified 2026-12-29: CoinGate, Stripe, Alchemy Pay, Banxa, Mercuryo, Sardine, Modern Treasury, Robinhood Connect, Reap (9 products). Official provider pages (and GitHub where linked) were read live on 2026-12-29. `freshness-1229.md` and `CHANGELOG.md` were not edited.

## Batch 1 (CoinGate, Stripe, Alchemy Pay, Banxa, Mercuryo)

| Product | Field | Old | New / result | Source URL | Date checked |
|---------|-------|-----|--------------|------------|--------------|
| CoinGate | Coverage / Fee Model / Min Fee / Dev UX / On-Ramp / Off-Ramp / Status / Founded (RAMPS.md) | Global; Low; €0.50 + 0.5% (crypto payouts); Good (API); ✅/✅/✅; 2014 | unchanged: 1% processing, crypto payouts 0.50 EUR + 0.5%, 180+ countries; consumer buy/sell provided by Transak and Simplex; founded 2014 | https://coingate.com/pricing ; https://coingate.com/about-us | 2026-12-29 |
| CoinGate | Funding (RAMPS.md) | 🟢 Self | unchanged: site publishes no funding round or outside investor; no contradiction found | https://coingate.com/about-us | 2026-12-29 |
| CoinGate | Merchant fee / Min Fee / source date (RAMPS_DETAILS.md) | 1% processing; crypto payouts €0.50 + 0.5%; source date 2026-10-15 | unchanged values; source date updated 2026-10-15 -> 2026-12-29 | https://coingate.com/pricing | 2026-12-29 |
| CoinGate | MoR note date (RAMPS.md + RAMPS_DETAILS.md) | 2026-12-24 | updated 2026-12-24 -> 2026-12-29 (consumer buy/sell via third parties confirmed on coingate.com) | https://coingate.com/ | 2026-12-29 |
| Stripe | Coverage / Fee Model / Min Fee / Dev UX / Status / Founded / Funding (RAMPS.md) | Global; Usage Based; Custom; Excellent (SDK); ✅; 2010; 🟢 PublicCo | unchanged; stablecoins docs cover payouts, cards, treasury, acceptance; onramp is public preview with application; usage-based/custom pricing | https://docs.stripe.com/stablecoins ; https://docs.stripe.com/crypto/onramp ; https://docs.stripe.com/llms.txt | 2026-12-29 |
| Stripe | Off-Ramp / Type (RAMPS.md), fee table date (RAMPS_DETAILS.md) | Both; Off-Ramp ✅; Stripe docs date 2026-10-15 | Off-Ramp/Type unchanged: official docs index lists only fiat-to-crypto onramp and `docs.stripe.com/crypto/offramp` returned 404, so no crypto-to-fiat off-ramp is documented; fee-table date updated 2026-10-15 -> 2026-12-29 | https://docs.stripe.com/crypto/offramp (404) ; https://docs.stripe.com/crypto/onramp | 2026-12-29 |
| Alchemy Pay | Founded (RAMPS.md) | 2018 | 2018 -> 2017 (official about page: "Founded in 2017") | https://www.alchemypay.org/about (read via https://r.jina.ai/https://www.alchemypay.org/about because the direct site is JS-only) | 2026-12-29 |
| Alchemy Pay | Coverage / Fee Model / Min Fee / Dev UX / Type / Status / Funding (RAMPS.md) | ~170+ Countries; Variable; Custom; Advanced (Plugin/API); Both; ✅; 🟡 VC | unchanged: 173 countries; processing fee varies by payment method; Page Redirect, API and SDK; buy and sell both offered; no funding statement on official site | https://www.alchemypay.org/ ; https://ramp.alchemypay.org/ | 2026-12-29 |
| Banxa | Coverage / Fee Model / Min Fee / Dev UX / Type / Status / Funding (RAMPS.md) | Global; Variable; Custom; Good; Both; ✅; 🟢 OSL Group | unchanged: partner pricing flexible/customised; APIs/SDKs; on/off-ramp; OSL take-private effective 2026-01-02 at C$1.55/share | https://banxa.com/ ; https://www.newsfilecorp.com/release/279359 | 2026-12-29 |
| Banxa | OSL note date (RAMPS_DETAILS.md) | no date | added read date 2026-12-29 | https://www.newsfilecorp.com/release/279359 | 2026-12-29 |
| Mercuryo | Coverage / Fee Model / Min Fee / Dev UX / Type / Status / Founded (RAMPS.md) | ~150+ Countries; Medium; Custom; Good; Both; ✅; 2018 | unchanged: 150 countries on on-ramp, 2018 founded; API/iFrame widget | https://mercuryo.io/on-ramp ; https://mercuryo.io/about | 2026-12-29 |
| Mercuryo | Country note date (RAMPS_DETAILS.md) | read 2026-12-26 | updated read date 2026-12-26 -> 2026-12-29 | https://mercuryo.io/on-ramp | 2026-12-29 |

Status: CoinGate verified; Stripe verified; Alchemy Pay verified; Banxa verified; Mercuryo verified.

## Batch 2 (Sardine, Modern Treasury, Robinhood Connect, Reap)

| Product | Field | Old | New / result | Source URL | Date checked |
|---------|-------|-----|--------------|------------|--------------|
| Sardine | Coverage (RAMPS.md) | US + ~80 Countries | US + ~80 Countries -> US + 80+ Countries (excl. NY, AK) (docs: 80+ countries; US all states except NY and AK; NY/AK listed) | https://docs.payments.sardine.ai/coverage/supported_geos | 2026-12-29 |
| Sardine | Fee Model / Min Fee / Dev UX / Type / Status (RAMPS.md) | Variable (Risk based); Custom; Advanced (API/SDK); Both; ✅ | unchanged: pricing quote-based by payment method, region and volume; on/off-ramp products both documented | https://docs.payments.sardine.ai/overview/pricing ; https://docs.payments.sardine.ai/llms.txt | 2026-12-29 |
| Sardine | Notes (RAMPS_DETAILS.md) | no coverage/pricing detail | added coverage (US + 80+ countries, NY/AK excluded) and pricing note, read 2026-12-29 | https://docs.payments.sardine.ai/coverage/supported_geos ; https://docs.payments.sardine.ai/overview/pricing | 2026-12-29 |
| Modern Treasury | Coverage / Fee Model / Min Fee / Dev UX / Type / Status (RAMPS.md) | US + Select; Usage Based; Custom; Excellent (API); Both; ✅ | unchanged: pricing FAQ confirms US rails plus stablecoins, on- and off-ramps with fiat rail fee + conversion fee; usage-based pricing | https://www.moderntreasury.com/pricing ; https://www.moderntreasury.com/ | 2026-12-29 |
| Modern Treasury | Notes (RAMPS_DETAILS.md) | no pricing detail | added usage-based and on/off-ramp fee composition note, read 2026-12-29 | https://www.moderntreasury.com/pricing | 2026-12-29 |
| Robinhood Connect | Coverage / Fee Model / Min Fee / Type / Status (RAMPS.md) | US (ex-NY); Low (0.0-1.5%); None stated; Both; ✅ | unchanged: available all US states plus USVI, PR and DC except NY (NC/HI/PR need brokerage account); debit/bank 0.0-1.5%, no fee on buying power/transfers; both buy and sell | https://robinhood.com/us/en/support/articles/robinhood-connect/ | 2026-12-29 |
| Robinhood Connect | Selling note date (RAMPS.md) | read 2026-12-24 | updated read date 2026-12-24 -> 2026-12-29; support page confirms selling requires a Robinhood investing account | https://robinhood.com/us/en/support/articles/robinhood-connect/ | 2026-12-29 |
| Reap | Coverage / Fee Model / Min Fee / Dev UX / Type / On-Ramp / Off-Ramp / Status / Founded (RAMPS.md) | Global; Variable; Custom; Good (API); Off-Ramp; ⚠️ MX only (SPEI → USDC); ✅; ✅; 2018 | unchanged: on-ramp FAQ says Mexico today (MXN over SPEI to USDC), other markets on roadmap; off-ramp documented; founded 2018 per site | https://reap.global/products/on-ramp ; https://reap.global/products/off-ramp ; https://reap.global/ | 2026-12-29 |
| Reap | Partial on-ramp note date (RAMPS_DETAILS.md) | read 2026-12-05 | updated read date 2026-12-05 -> 2026-12-29 | https://reap.global/products/on-ramp | 2026-12-29 |

Status: Sardine verified; Modern Treasury verified; Robinhood Connect verified; Reap verified.

## Totals

- Verified: 9 (CoinGate, Stripe, Alchemy Pay, Banxa, Mercuryo, Sardine, Modern Treasury, Robinhood Connect, Reap).
- Blocked: 0. Notes: Alchemy Pay's direct site is JS-only and was read via `r.jina.ai`; direct `docs.alchemypay.org` returned a transport error. Stripe's Off-Ramp cell is not documented on `docs.stripe.com` (llms index lists only onramp; `/crypto/offramp` 404) and was left unchanged rather than guessed. Sardine's direct `/pricing/` returned 404; its docs pricing page was used.

## Edits

- `data/tables/RAMPS.md`: Alchemy Pay Founded 2018 -> 2017; Sardine Coverage `US + ~80 Countries` -> `US + 80+ Countries (excl. NY, AK)`; CoinGate MoR note and Robinhood Connect note dates updated to 2026-12-29.
- `data/tables/RAMPS_DETAILS.md`: Stripe/CoinGate source dates, Mercuryo/Reap read dates and Banxa acquisition date updated; Sardine, Modern Treasury and Banxa notes added/dated.
- `scripts/sync_table_scores.js --write` (run with `node` because Bun is not installed on this host): ramps/ramps-details clean; no score changes.
- `freshness-1229.md` and `CHANGELOG.md` untouched.

## Verification

- `node frontend/scripts/smoke-test-wallet-data.js`: passed (all tables and score sync clean).
- `node_modules/.bin/vitest run tests/ --testTimeout=60000`: 96 files / 717 tests passed. (Bun is absent; `npm ci` was run in `frontend/` first so the root tests could resolve frontend dependencies. This does not exercise live provider pages.)
- Not run: `bun scripts/sync_table_scores.js --write` (Bun absent; equivalent `node scripts/sync_table_scores.js --write` run instead); full `frontend` lint/build (not required for data-only edits in this host environment).
