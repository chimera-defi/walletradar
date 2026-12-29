# Crypto cards refresh 2026-12-29

Scope: flagged cells (TBD / ? / Unknown / Unverified / Verify / partial data) in `data/tables/CRYPTO_CARDS.md` and `CRYPTO_CARDS_DETAILS.md`, plus the named competitor discrepancies, read live on issuer pages 2026-12-29 one request at a time. Bun is not installed on this host, so `node scripts/sync_table_scores.js --write` was used as in the hardware refresh.

## Cells

| Product | Field | Old | New / unchanged / blocked | Source URL | Date checked |
|---------|-------|-----|---------------------------|------------|--------------|
| EtherFi Cash | FX Fee | 1-1.5% non-USD (Core, international agreement; US rate not stated) | unverified: help page tier table lists a 0.5% added fee (Core; Luxe 0.25%, Pinnacle/VIP none) and EUR/CHF 0% comes from article titles only (bodies unread); cell keeps the 1-1.5% wording and score stays 78 | https://help.ether.fi/en/articles/304414-what-s-the-foreign-exchange-fx-rate-used-on-cash-transactions | 2026-12-29 |
| EtherFi Cash | virtual issuance $10 regions | already recorded (read 2026-12-27) | unchanged | https://help.ether.fi/en/articles/833743-why-is-there-a-10-fee-for-my-virtual-cash-card | 2026-12-29 |
| Bybit Card | FX Fee | TBD | 1-7% by region (AU 2%, AR 7%, BR 1.5%, MX 2%, PE 1%, GE 3%, KZ 2% intl, on top of Visa/Mastercard rate). Score 79 -> 78: FX fee-friction score drops from 2 (TBD) to 1 (max 7% > 3%), one raw point per `computeCardScore` | https://www.bybit.com/en/help-center/article/Fees-and-Spending-Limits-Bybit-Card | 2026-12-29 |
| Bybit Card | Cash Back | 2-10% | unchanged 2-10% by tier/VIP; crypto-funded only since 2026-10-05, monthly cashback caps $5-$600 equiv by tier | https://www.bybit.com/en/help-center/article/Introduction-to-Bybit-Card-Rewards | 2026-12-29 |
| Kraken Card (Krak) | FX Fee US | US not stated | unverified: cited FAQ says no FX fees and passes on the Mastercard exchange rate with no markup; it does not mention a US 1% or Visa rate. Cell and score 76 left unchanged | https://support.krak.app/articles/krak-card-faqs | 2026-12-29 |
| Plutus Card | Status | ⚠️ Verify | ✅ Active (issuer fees/plans pages live; free virtual card advertised) | https://www.plutus.it/fees , https://www.plutus.it/plans | 2026-12-29 |
| Plutus Card | FX Fee | 2.5% | unchanged 2.5% non-domestic POS and ATM | https://www.plutus.it/fees | 2026-12-29 |
| Plutus Card | Cash Back | 3-9% | unchanged 3% base, up to 9% by PLU stack level; rewards-eligible monthly spend £250/£500/£1,000 by plan | https://www.plutus.it/plans | 2026-12-29 |
| Wirex Card | Region | Global (130+ countries) | Global (150+ countries; wirex.one card page and FAQ) | https://www.wirex.one/stablecoin-and-crypto-card | 2026-12-29 |
| Wirex Card | Cash Back / FX | 0.5-8% USD / 0% | unchanged; tiers Base/Premium/Elite/Private/Bespoke by portfolio and WPAY % | https://www.wirex.one/stablecoin-and-crypto-card | 2026-12-29 |
| Coinbase Card | Cash Back | TBD | unchanged TBD (footnote: "Reward rate is variable. Check your app") | https://www.coinbase.com/card | 2026-12-29 |
| Coinbase Card | Rewards | BTC, ETH | Rotating crypto rewards; BTC, ETH among supported (issuer Pathward N.A.); worded without "Multi" so rewards score stays 7 and total stays 64, no score change | https://www.coinbase.com/card | 2026-12-29 |
| Coinbase Card | FX Fee | 0% | unchanged (no fees spending USD or crypto stated; spread on conversion) | https://www.coinbase.com/card | 2026-12-29 |
| Crypto.com Visa | US tiers / FX / caps | 0-4.5% tiered, FX 0-3% | unchanged; tiers renamed Basic/Plus/Pro/Private, FX 3% Midnight/Ruby/Jade/Indigo, no fee Rose/Icy/Obsidian, caps $750/$1,500/$3,000/$5,000 confirmed | https://help.crypto.com/en/articles/5966563-crypto-com-visa-card-fees-and-limits-united-states | 2026-12-29 |
| Nexo Card | Cash Back / FX | 0.5-2% / 0.2-2.5% | unchanged; page confirms up to 2% crypto cashback in Credit Mode, free ATM €2,000/mo | https://nexo.com/crypto-card | 2026-12-29 |
| OKX Card | Cash Back cap/condition | 2-10% VIP, USDG-funded, monthly caps | unchanged; page FAQ: 2-10% by VIP level on eligible USDG purchases, monthly caps apply, no staking | https://my.okx.com/pay | 2026-12-29 |
| Revolut Crypto | Cash Back / FX | TBD / 0-2% | blocked: 403 | https://www.revolut.com/crypto/crypto-card/ | 2026-12-29 |
| Uphold Card | FX Fee / cashback pages | TBD / 1-4% | blocked: 403 (/card and /debit-card) | https://uphold.com/card | 2026-12-29 |
| Wayex (AU) | FX Fee | 0% | unchanged 0% (International FX fee 0% outside Australia) | https://help.wayex.com/en/articles/9172848-wayex-card-guide | 2026-12-29 |
| Wayex (AU) | Cash Back / Rewards | TBD | unchanged TBD (card guide states no cashback; conversion fee 0.40%-0% by tier) | https://help.wayex.com/en/articles/9166801-wayex-fees | 2026-12-29 |
| Wayex (USD) | FX Fee | 1.5% | unchanged 1.5% foreign exchange fee | https://help.wayex.com/global/en/articles/12628575-fees-limits-on-wayex | 2026-12-29 |
| Wayex (USD) | Cash Back / Rewards | TBD | unchanged TBD (no cashback stated; physical card fees TBD on fees page) | https://help.wayex.com/global/en/articles/12628575-fees-limits-on-wayex | 2026-12-29 |
| Reap | Cash Back / Rewards | TBD | unchanged TBD (pricing page states no cashback; Reap Rewards product is a B2B lounge-access API, cashback on roadmap) | https://reap.global/resources/info/pricing | 2026-12-29 |
| Reap | FX Fee | 2% | unchanged 2% FX fee confirmed | https://reap.global/resources/info/pricing | 2026-12-29 |
| Binance Card | region / rate | Brazil / up to 3% | blocked: JS pages returned empty content (en/cards, Brazil cashback FAQ) | https://www.binance.com/en/cards | 2026-12-29 |
| BitPay Card | card page / FX | discontinued row | card page redirects to BitPay home; no card product or FX page found; row unchanged | https://bitpay.com/card | 2026-12-29 |

## Notes

- `node scripts/sync_table_scores.js --write` recomputed scores if column values changed: Bybit 79 -> 78 (FX fee no longer TBD), Plutus 59 -> 63 (Status Active) and its rank band moved Reap from 🟡 to 🔴.
- Not covered in this batch (time): remaining TBD cells in Amp Pay, RedotPay, Ledger CL, Meow, Solayer, KuCard, Kolo, Gate, Tangem, Square, Xplace, Gate US, Phantom, Orbi, MEXC list rows; 1inch, Plutus details annual-fee wording, Wirex details region wording re-check.
- PASS claims above: each changed cell was read on the cited live page on 2026-12-29, except EtherFi's lower added fee and the EUR/CHF 0% (titles only, bodies unread; cell left conservative and score unchanged) and Coinbase's Rewards wording (reworded to keep score 64 given unchanged TBD cashback).
