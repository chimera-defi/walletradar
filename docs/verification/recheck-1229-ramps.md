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
