# Crypto Cards verification log

Maintainer work-log moved from the published crypto card pages. Not published on the site.

## Changelog (from CRYPTO_CARDS.md)

### Changelog

**Methodology Update (April 2026):**
- Scores are generated directly from the table columns, not from manual bonus / penalty overrides.
- The score comes from card type, business support, status, custody model, region coverage, rewards, annual fee and FX fee.
- To change a score, update the data columns and rerun `scripts/sync_table_scores.js --write`.
- Custody labels classify the **card spend path**, not the provider's broader wallet marketing. If a product offers a non-custodial wallet but requires loading, converting, or transferring funds into a card/issuer/partner balance before spend, it belongs in **📋 CeFi**. The exception is when official card docs say funds remain user-controlled until authorization or purchase.

**Update (2026-12-11):** EtherFi is scored on Core; Wayex AU and USD are separate programs; Reap’s one-time offer is excluded from recurring rewards; Gnosis Pay is closed to new signups and its legacy card stopped on 2026-12-20 23:59 UTC. [Evidence](#re-check-2026-12-11).

**Market sweep (October 17, 2026):** web research for launches, changes and shutdowns since about 2026-07-15. Sources and open items are in [CRYPTO_CARDS_DETAILS.md](#market-sweep-2026-10-17).
- **Added** (new to the table; fields the issuer page does not state are TBD or marked secondary): Ledger CL Card, Xplace Platinum, COCA, Oobit, Deblock, Lava Card.
- **Updated**: Wirex (legacy app discontinued for EEA 2026-09-30), Gnosis Pay (cashback ended 2026-09-30, secondary), Plutus (status set to Verify), link fixes for Payy, Amp Pay and CryptoSpend.

**Recheck (October 15, 2026):** issuer pages re-fetched. The full log with sources is in [CRYPTO_CARDS_DETAILS.md](#recheck-2026-10-15).
- **Gnosis Pay**: consumer card and web app are being wound down in favour of partner cards (issuer blog 2026-09-03). Press gives 2026-12-20 as the end date. Status set to ⚠️.
- **Ready Card** and **Solflare Card**: issuer Kulipa wound down in late July 2026. Ready is marked Discontinued. Solflare cards are still paused on 2026-10-15 (return "expected in August" not met).
- **Cypher Card**: marked Discontinued (cards cancelled 2026-08-08, service ended 2026-09-06).
- **Wirex Card**: issuer page now advertises Wirex One with up to 8% cashback in USD. The old monthly fee range is no longer stated and is TBD. The Wirex-issued Cardano Card ends 2026-10-31 (secondary).
- **Added**: Bleap, Tangem Pay, Phantom Cash Card. **Updated**: Kraken (Krak US Visa card launched 2026-08-18; UK/EEA Mastercard), OKX FX 0%, Nummus annual fee, Gemini and Bitget reward assets, region asterisks removed for Tuyo, Fuse and Jupiter (US availability stated on their pages).

**Key corrections:**
- **Wirex Card vs Wirex One (December 22, 2026):** official wirex.one pages describe one current product, Wirex One; "Wirex Card" is the card inside Wirex One (official FAQ), with no separate current Wirex Card programme. Status set to ✅, annual fee $0, FX 0%, cashback 0.5-8% USD by membership tier, Biz ✅; legacy Wirex app discontinued 2026-10-29 in most markets outside UK/El Salvador (status.wirexapp.com).
- **Custody recheck (June 2026):** KAST changed from **🔐 Self** to **📋 CeFi** because official KAST terms say transferred virtual assets are sold to KAST and managed through a custodian for KAST. CryptoSpend/Wayex and Spendly also moved from **🔐 Self** to **📋 CeFi** because official materials describe custodial/prepaid top-up models rather than user-controlled keys through card spend.
- **Second-pass custody review (June 2026):** Jupiter Card changed from **🔐 Self** to **📋 CeFi** because official Jupiter docs say Spend/card balances are managed by regulated financial partners. Bitget Wallet Card changed from **🔐 Self** to **📋 CeFi** because card terms authorize program access/liquidation of wallet assets and DCS card prepayments are not held for the user. Nummus Wallet Card returned to **📋 CeFi** because the card is issued/managed by external financial providers even though Nummus can integrate a non-custodial crypto wallet.
- **OKX custody (superseded, Oct 2026):** a June 2026 note moved OKX Card to Self. The Oct 2026 review returned it to **🏦 Exch** because OKX Pay holds the balance. OKX's own explainer is ambiguous.
- **Wirex custody note (June 2026):** Wirex stays **📋 CeFi** in this table. The self-custody evidence found during review maps to Wirex One / Wirex BaaS, not clearly to the legacy Wirex Card row.
- **Gnosis Pay**: The former regional listing is historical; direct signups are closed and the legacy card stopped on 2026-12-20 23:59 UTC.
- **MetaMask Card**: Available in most of the EU/EEA, UK, Switzerland, Canada, select LATAM, Japan, New Zealand, Thailand, Vietnam, Bahrain and Oman. **US signups temporarily closed**. New Metal card orders are closed (existing cards keep 3% cashback until they expire); the virtual card pays 1%.
- **Binance Card**: Region changed from Global to **🇧🇷 Brazil only** - verified via binance.com January 2026; FX fee is 1-2%
- **RedotPay**: Region clarified to **🌍 Global\*** (US and Singapore unavailable per official issuance restrictions); annual fee corrected to **$0** with one-time card issuance fees tracked separately
- Ready Card: relaunched as esports community cards that earn points, not cashback (checked 2026-12-24)
- Binance Card: Max cash back is **3%** (was incorrectly listed as "Up to 8%")
- Crypto.com Visa: Base tier has **0%** cash back (requires $400+ CRO stake for rewards); US now has **Visa Signature® Credit Card** with different tier structure
- Nexo Card: Has **FX fees on weekdays** (was listed as 0%)
- **Hi Card**: Website shows 2021-2022 copyright, card product status uncertain ⚠️
- **Kontigo**: ❌ Card program shut down by Rain in January 2026. The company had a $340K USDC hack affecting 1,005 users
- **Tuyo**: Available in 41 countries (US, Spain, EU, LATAM) but NOT Australia; correct URL is tuyo.com/card
- **Fuse Wallet Card**: "available in over 18 countries" (excluded US states: NY, AK); virtual prepaid Visa issued by Lead Bank, program manager Bridge Ventures (fusewallet.com)
- **Solflare Card**: 46 countries and territories, not the US (checked 2026-12-24); up to 1.5% cashback capped at $50/mo (read 2026-12-05). Earlier: no cashback, raffle rewards until Feb 2026
- **Bybit Card**: 2-10% by tier/VIP level on crypto-funded spend (help centre, checked 2026-12-24); free issuance, $100 ATM withdrawals free then 2% fee; product is not available to EEA customers and supports USD fiat + BTC/ETH/XRP/TON/USDT/USDC/MNT/BNB.
- **Swissborg Card**: Card page is [swissborg.com/crypto-debit-card](https://swissborg.com/crypto-debit-card) (checked 2026-12-24)
- **Uphold Card**: Card pages `/card` and `/debit-card` could not be retrieved at check time; product status uncertain
- **Slash Platinum Card**: Verified on slash.com corporate cards page (April 2026): up to 2% cashback, free/pro pricing tiers ($0 or $25/month), and 1% foreign transaction fee (min $0.4). Card issued by Column N.A. (Member FDIC), Slash is fintech not bank.
- **Meow Card**: Verified on meow.com/cards (April 2026): unlimited virtual/physical cards, no annual fee, no credit checks, global regions listed, and up to 1.5% cashback with variable rewards disclosures. Meow is fintech; card issued by Lead Bank.
- **ToonPay Card**: Verified on toonpay.io (April 2026): Web2-to-Web3 debit card messaging, up to 15% cashback headline (and up to 30% via activated cashback plans), with published baseline plan fees showing 2% FX + 2% processing, $12 KYC, and $80 basic physical card.
- **Nummus Wallet Card**: App Store listing (April 2026) confirms offshore accounts + virtual/physical cards + ATM withdrawals + fiat/crypto transfers. June 2026 terms confirm non-custodial wallet integration, but card issuance and financial accounts are controlled by external financial service providers, so custody remains **📋 CeFi** for card spend.


## Original Last Updated note (from CRYPTO_CARDS_DETAILS.md)

**Last Updated:** 2026-12-22 ([market sweep 2026-12-22](#market-sweep-2026-12-22); earlier: [ZePay provider submission](#market-sweep-2026-12-12); [sweep log](#market-sweep-2026-10-17); re-check of issuer pages on 2026-10-15, see [Recheck log](#recheck-2026-10-15); earlier Oct 2026 issuer-source verification: see [Verification Log](#verification-log-october-2026). Custody: KAST, 1inch, Jupiter, CryptoSpend/Wayex, CoinJar, Spendly, Bitget Wallet Card, and Nummus Wallet Card are CeFi/card-platform; OKX Card is Exch because OKX Pay holds the balance.)

## Fact check 2026-12-29

Ten oldest-dated rows re-read against issuer pages on 2026-12-29. Fields checked: status, annual fee, FX fee, cashback and regions.

| Card | What the issuer page says (read 2026-12-29) | Change | Source |
|------|---------------------------------------------|--------|--------|
| Kast | Active; Standard $0, Premium $1,000/yr, Private $10,000/yr; cashback 1.5%/2%/3%; 170+ countries; non-USD card FX 0.5-1.75% (can vary); ATM $3 + 2% plus 2% FX non-USD | FX cell and detail changed from "Up to 2-3%" / "2%" to 0.5-1.75% non-USD (can vary); score 61 -> 63 | [home](https://www.kast.xyz), [fees](https://www.kast.xyz/en/blog/learn/what-are-zero-fees-in-crypto-every-kast-fee-explained), [rewards terms](https://www.kast.xyz/en/legal/rewards-program-terms-and-conditions) |
| Bitpanda Card | Active debit card; free card, $0 monthly/annual; 0% non-EUR FX (Visa mark-up applies); 1% cashback on crypto spend only (not fiat/metals/stocks/stablecoins); euro-area residents | None | [bitpanda.com/en/card](https://www.bitpanda.com/en/card) |
| Fuse Wallet Card | Active virtual Visa prepaid; US excluding NY/AK plus 17 listed countries; no annual, top-up, card transaction or FX fees; no cashback | Status changed from ⚠️ Verify to ✅ Active; score 69 -> 73; detail status updated | [fusewallet.com](https://fusewallet.com), [Fuse Card support](https://fusewallet.com/support/fuse-visa-card) |
| Tuyo | Active; $0 annual and issuance; 1.5% instant cashback; FX 1% non-USD + 1% outside the US (up to 2% combined); site not intended for the UK; 41-country list not restated on page | None | [tuyo.com/card](https://tuyo.com/card) |
| Meow Card | Active business Global Cards (prepaid debit issued by Lead Bank, Stripe program manager); reward terms 2.5% OpenAI/Anthropic, 1.5% everything else (lower at Walmart/Costco/Amazon); FX not stated, non-USD purchases do not earn rewards | None | [meow.com/cards](https://www.meow.com/cards), [reward terms](https://www.meow.com/legal/card-reward-terms) |
| Jupiter Card | Active virtual Visa, physical rolling out in phases; annual fee none, standard virtual card free; 2% base cashback; FX 1% Rain / 1.8% DCS; issuers Rain and DCS | Status changed from ⚠️ Verify to ✅ Active; score 67 -> 71 | [card docs](https://docs.jup.ag/user-docs/global/spend/jupiter-card), [fees and limits](https://docs.jup.ag/user-docs/global/spend/fees-and-limits.md) |
| Nexo Card | Active; up to 2% crypto cashback in Credit Mode; no monthly, annual or inactivity card fees; available to residents of selected European countries including EEA and UK; FX 0.2-2.5% not restated on page | None | [nexo.com/crypto-card](https://nexo.com/crypto-card) |
| ThorWallet | Active Basic, Premium coming soon; 175+ countries including US; not available list includes Bulgaria, China, India, Kenya, Nigeria, Russia, Vietnam; Basic $5 one-off (free with invite), Premium $124 one-off ($99 invite); FX 1.5%; 0.5% USDC cashback Premium | None | [thorwallet.org/cards](https://thorwallet.org/cards) |
| RedotPay | Active; card issuance $10 virtual / $100 physical; no card management, monthly or annual fees; optional Pro $12.90/mo or $129/yr gives 3% cashback on Apple/Google Pay capped at $18/mo in expiring USDs; issuance restricted incl US and Singapore; FX fee schedule is an image, not re-read | None; FX 1.2% left as previously recorded | [card fees](https://helpcenter.redotpay.com/en/articles/10339271-redotpay-card-fees-limits), [issuance fee](https://helpcenter.redotpay.com/en/articles/10566200-are-there-any-fees-for-getting-a-card), [restrictions](https://helpcenter.redotpay.com/en/articles/14254838-card-issuance-restrictions), [Pro](https://helpcenter.redotpay.com/en/articles/14686020-getting-started-with-redotpay-pro) |
| Shakepay Card | Active; Canada all 13 provinces and territories; Visa prepaid issued by Peoples Trust; no annual or activation fees; bitcoin cashback Base 0.5% / Bright 1% / Blue 1.5%; FX Base 3% / Bright 1.5% / Blue 0% | None | [shakepay.com/card](https://shakepay.com/card), [cashback help](https://help.shakepay.com/en/articles/5274309-cashback-rewards-with-the-shakepay-prepaid-visa-card), [fees help](https://help.shakepay.com/en/articles/5567198-what-are-the-fees-and-limits-of-the-shakepay-card) |

## Fact check 2026-12-26

Oldest-dated rows re-read against issuer pages on 2026-12-26. Fields checked: status, annual fee, FX fee, cashback and regions.

| Card | What the issuer page says (read 2026-12-26) | Change | Source |
|------|---------------------------------------------|--------|--------|
| Avici Money | Active; Platinum virtual first card $15 / physical $50 one-time, Signature $30 first year then $20/yr; Forex markups 0% (Visa may add 0.4-1% cross-border); 0% cashback; 48 listed countries + 31 US states | FX cell and detail section changed from 1-3% to 0% plus Visa cross-border 0.4-1% | [fees](https://docs.avici.money/getting-started/secured-credit-cards/fees-and-limits.md), [regions](https://docs.avici.money/getting-started/secured-credit-cards/regions-and-prohibitions-for-avici-card.md) |
| Crypto.com Visa | Active prepaid Visa; annual fee $0 (optional Level Up subscription); FX 3% on Midnight/Ruby/Jade/Indigo, 0% Rose/Icy/Obsidian; CRO rewards 0-4.5% by tier (Basic 0%) | None | [US fees and limits](https://help.crypto.com/en/articles/5966563-crypto-com-visa-card-fees-and-limits-united-states), [US cards](https://crypto.com/us/cards) |
| Tria | Invite-only beta; tiers Lite/Pro/Max with 1.5%/4.5%/6% cashback (caps $1,000/$1,000/$2,000 per month, then 0.5%/1%/1%); card terms list annual fee $25 virtual / $109 plastic / $250 metal, blog lists Lite $20/yr; FX up to 3% (US and international terms; international adds up to 1% intl transactions and up to 1% USDC settlement/deposit); 150+ countries with prohibited-jurisdiction list | FX cell changed from TBD to Up to 3%; detail updated with fees and annual-fee terms | [card docs](https://docs.tria.so/card), [memberships](https://blogs.tria.so/en/tria-memberships-lite-pro-max), [international terms](https://docs.tria.so/card-terms-international), [US terms](https://docs.tria.so/card-terms-us), [cashback terms](https://docs.tria.so/card-cashback-terms) |
| Bleap | Active in EEA, Mexico, Brazil and Colombia; no card/monthly fee; 0% FX; 1-20% cashback in USDC (1% base, category rates above) | None | [bleap.finance/card](https://bleap.finance/card) |
| Plasma One | Active; Standard $0, Premium $600/yr, Platinum $2,500/yr; cashback up to 1%/2%/3% in XPL; FX 1% Standard, 0% up to $3,000/mo then 1.5% Premium, unlimited 0% Platinum; 150+ countries and services to US residents via Bridge Building Inc. | Region changed from Global* to Global (150+ countries; US supported); added to US-Available Cards and card-jurisdictions | [personal](https://www.plasma.org/personal), [compare](https://www.plasma.org/compare), [standard](https://www.plasma.org/standard) |
| Gemini Card | Active; $0 annual fee; 0% foreign transaction fee; 4% gas/EV/transit on first $300/mo then 1%, 3% dining, 2% groceries, 1% base; BTC or 50+ cryptos; WebBank, US | None | [gemini.com/credit-card](https://www.gemini.com/credit-card) |
| OKX Card | Active for EEA; no transaction or FX fees (0.1% conversion spread); 2-10% crypto cashback by VIP level; annual fee $0 | None | [my.okx.com/pay](https://my.okx.com/pay) |
| Kraken Card | Active in UK, EEA and US; $0 annual/monthly/transaction fees; no FX fees stated for UK/EEA, US not stated (Mastercard rate, variable crypto spread); up to 2% cashback in BTC or local currency, tiers 0.5%/1%/1.5%/2% by balance | FX cell changed from 0-1% to 0% for UK/EEA (variable crypto spread); the FAQ and pricing pages do not state a US FX fee | [Krak FAQ](https://support.krak.app/articles/krak-card-faqs), [pricing](https://krak.app/pricing), [Kraken card page](https://www.kraken.com/app/crypto-card) |
| Bitget Wallet Card | Active; 0 annual fee; 2% base and up to 3% assetback (BTC, gold, stocks, USDC); 50+ listed countries: EEA/UK, LatAm, APAC, Africa, South Asia; FX range 0-1.7% and $10 activation not restated on the card page | Status set to Active; region replaced Global* with the issuer's country groups | [web3.bitget.com/card](https://web3.bitget.com/card) |
| ToonPay Card | Active; up to 15% cashback (Starter 1%); FX 2% plus 2% processing; virtual card $0 / KYC $12 / physical $80; annual fee $0 | None | [toonpay.io](https://www.toonpay.io/) |

## Vendor re-verification (2026-12-25)

Each source was opened on 2026-12-25.

- **MEXC Global Card:** discontinued 2026-11-18 ([MEXC notice](https://x.com/MEXC/status/2122954741085040696)). Row marked ❌.
- **Hi Card:** debit card rewards suspended ([help center](https://help.hi.com/en/articles/7992716-membership-benefits-at-hi)).
- **Binance Card:** cashback in BRL, tiered by monthly spend ([FAQ](https://www.binance.com/en/support/faq/how-does-binance-card-brazil-cashback-work-3bccbd63d7ca4d1b9b70cbeb3e1dc48a)).
- **Ledger CL:** $0 annual fee. The current [platform](https://www.withcl.com/legal/cl-platform-fees) and [US](https://www.withcl.com/legal/us-customer-fees) schedules charge 2% on crypto card spend; the FX cell stays TBD.
- **Amp Pay:** cashback stays TBD; the page says "Up to 4%" with no current rate table.
- **RedotPay:** cashback stays TBD; the 3% rate needs the paid Pro plan and is paid as expiring USDs card credit.
- **EtherFi Cash:** 1% base FX plus up to 0.5% on non-USD for Core ([international agreement](https://etherfi.gitbook.io/etherfi/legal/ether.fi-legal/ether.fi-cash-cardholder-agreement-inc.-international.md)); US rate not stated.
- **Tangem Pay:** cashback paid in USDC ([product FAQ](https://tangem.com/en/tangem-pay/)). **ThorWallet:** USDC cashback on Premium, still "coming soon" ([cards page](https://thorwallet.org/cards)).
- **Other cells:** [Tuyo](https://tuyo.com/card) excludes the UK; [RedotPay Pro](https://helpcenter.redotpay.com/en/articles/14686020-getting-started-with-redotpay-pro); [Meow rewards terms](https://www.meow.com/legal/card-reward-terms); [Solayer Pay](https://solayer.org/product/solayer-pay) points; [Nexo](https://nexo.com/crypto-card) pays NEXO or BTC; [Solid](https://support.solid.xyz/articles/solid-fees-and-limits-the-complete-overview) reward assets.

## Market sweep (2026-12-22)

Issuer-page sweep for the new card rows; all access dates 2026-12-22 unless noted.

**Added rows**

| Card | What the issuer page says | Not stated / unverified | Source |
|------|---------------------------|-------------------------|--------|
| Kolo | Crypto-funded card via Rain; 160+/170+ countries claimed; top up with BTC/ETH/USDC/etc, auto-convert at payment, Apple/Google Pay; 2% BTC cashback, free virtual Visa, no monthly fees; Terms: 1% base exchange/swap fee, non-custodial MPC wallet | Card annual fee, FX fee, business support, country list | [kolo.xyz](https://kolo.xyz), [terms](https://kolo.xyz/docs/terms-of-use), [cashback](https://promo.kolo.xyz/bitcoin-cashback/bitcoin-main/) |
| Solid | Free virtual Visa issued by Wirex; non-custodial smart account; 69 countries; Cash (default) and Credit modes; Core/Prime/Ultra 3/4/5% cashback with monthly caps $50/$100/$200 and first $500/$2,000/$4,000 then 1%; annual fees $0/$299/$1,199 (or FUSE lock / Earn); FX 1.5/0.75/0%; no issuance or monthly fee | Business support | [solid.xyz](https://www.solid.xyz), [Solid Card help](https://support.solid.xyz/articles/what-is-the-solid-card) |
| Pulsar Money | USD/EUR accounts funded 1:1 with USDT/USDC/EURC; virtual Visa; card spends balance; 0% same-currency, 1% cross-currency FX; up to 5% cashback as points at select merchants, redeemable USD; Free/Pro/Ultra plans; Apple/Google Pay; EVM/Solana/TRON deposits | Annual fee/plans pricing, full country list, business support | [pulsar.money](https://pulsar.money), [help centre](https://help.pulsar.money) |
| Peanut | Virtual Visa only; $0 monthly/annual; USD purchases no conversion, other currencies Visa rate +1%, international terms add 1% cross-border (up to 2%); USDC smart-contract balance; International Terms: Issuer Third National, sponsor Rain, secured Account with collateral, non-custodial with security interest/liquidation, personal use, excludes US citizens (US terms separate) | Cashback/reward currency, country list, business support | [peanut.me/peanut-card](https://peanut.me/peanut-card), [International Card Terms](https://peanut.me/en/card-terms-international) |
| Rizon | Virtual/physical Visa Platinum cards (metal coming soon); non-custodial wallet, card services via Rain; 2.5% cashback + RizPoints; account maintenance free, issuance priced in app; USD spend free, non-USD 1.7% + $0.10 (1.02% with Emerald); 122+ countries supported claimed; site footer says US/LATAM | Issuance price, full country list, business support, annual fee confirmation | [getrizon.com/card](https://www.getrizon.com/card), [fees](https://www.getrizon.com/fees-and-limits), [spend](https://www.getrizon.com/spend) |
| Solayer Pay | Crypto-native Visa card; spend stablecoins directly from wallet with on-chain settlement; virtual and physical cards; Apple/Google Pay; 0% P2P fees; 45,000+ cardholders; global Visa acceptance claimed | Cashback, FX fee, issuer, region list, business support ($0 annual fee per solayer.org/solayer-travel); official X post snippet (2%/3% intro) not fetched | [solayer.org/product/solayer-pay](https://solayer.org/product/solayer-pay) |

**Changed rows**

| Card | Change | Source |
|------|--------|--------|
| Wirex Card | Settled Wirex Card vs Wirex One: wirex.one has one current product, Wirex One; "the Wirex Card" is the card inside Wirex One. Status ⚠️ to ✅; annual fee TBD to $0; cashback to 0.5-8% USD by membership tier; Biz ⚠️ to ✅; region 130+ countries (card page claims 0% FX in 150+). Legacy Wirex app discontinued 2026-10-29 in most markets outside UK and El Salvador (Private excluded) | [Wirex One card](https://www.wirex.one/stablecoin-and-crypto-card), [home/FAQ](https://www.wirex.one), [status](https://status.wirexapp.com/) |



## Market sweep (2026-12-12)

The ZePay team submitted two USD-denominated virtual Mastercards for review:

- [ZePay AI](https://getzepay.com/cards/#card-everyday) costs $49.90 to issue. The provider describes it as an online-only card for AI tools and subscriptions billed to a card number, and for shopping online. It does not support Apple Pay or Google Pay.
- [ZePay](https://getzepay.com/cards/#card-wallet) costs $59.90 to issue and supports Apple Pay and Google Pay on compatible devices in supported regions.

Both cards list $0 monthly service. Issuance is separate from the spending balance. USDT top-ups on TRON (TRC-20) carry a 3% service fee on the USD amount credited, plus the network fee in the quote. The provider's example for a $100 credit is about 108 USDT, including an estimated 5 USDT network fee at 1 USDT = $1. The sending wallet or exchange may add its own fee. The minimum top-up is $5 credited, the USDT total rounds up in 0.50 USDT steps, and the daily spending limit is up to $50,000. [Card conditions](https://getzepay.com/card-terms/) · [Fee schedule and calculator](https://getzepay.com/fees/).

**Open for verification before scoring:** issuing institution, the operating company (getzepay.com names no legal entity, registration or jurisdiction), debit or prepaid classification, eligible issuance countries and purchase FX fees. The [cards page](https://getzepay.com/cards/) says issuance requires provider approval. The [service terms](https://getzepay.com/terms/) say availability depends on location, applicable rules and the provider's eligibility requirements. Mobile-wallet availability does not establish eligibility to order a card in a given country.

Maintainer re-check, 2026-12-14: the issue fees, the $0 monthly fee, the 3% top-up fee with the 108 USDT example, and Apple Pay and Google Pay on ZePay only all match getzepay.com [/cards/](https://getzepay.com/cards/), [/fees/](https://getzepay.com/fees/), [/card-terms/](https://getzepay.com/card-terms/) and [/terms/](https://getzepay.com/terms/). None of those pages, nor /about/, names the issuer or the operator.

## Re-check 2026-12-11

EtherFi Core, Wayex AU and USD, Reap and Gnosis Pay were rechecked against the linked issuer sources in their sections above. Gnosis legacy fees remain secondary inputs; the card stops 2026-12-20 23:59 UTC.

## Re-check 2026-12-05

Research covered 63 card rows (227 field checks). Of those, 23 checks across 10 rows were blocked (HTTP 403/429/503, a timeout or unreadable JS pages): Bybit, Coinbase, EtherFi Cash, Orbi, Payy, Revolut, Uphold, Binance Card, Deblock and Pionex. Card freshness was advanced only for the seven issuer Status receipts marked confirmed or changed.

| Card | Applied finding | Source |
|------|-----------------|--------|
| 1inch Card | Programme discontinued. New sign-ups are closed. Contact Crypto Life for card status or remaining balances. | [1inch Card FAQ](https://help.1inch.com/en/articles/17662416-1inch-card-faq), rechecked 2026-12-18 |
| MetaMask Card | Sign-ups temporarily closed in the US only. The UK remains available. | [MetaMask Card](https://metamask.com/card), read 2026-12-05 |
| Plasma One | Cashback up to 3% (1%, 2% and 3% tiers). | [Plasma Personal](https://www.plasma.org/personal), read 2026-12-05 |
| Tuyo | 1% FX plus 1% abroad, up to 2% combined. | [Tuyo Card](https://tuyo.com/card), read 2026-12-05 |
| Fuse Wallet Card | Available in over 18 countries, not listed as global. | [Fuse Wallet](https://fusewallet.com/), read 2026-12-05 |
| Solflare Card | Up to 1.5% cashback, capped at $50 per calendar month. USD payments carry a 1% Visa cross-border fee; other currencies cost 2% total. This does not re-verify the rollout status. | [Solflare Card](https://solflare.com/crypto-card), read 2026-12-05 |
| Ledger CL Card | Available in the EEA, UK, US, Canada, Switzerland, Colombia, Mexico and Brazil. | [Ledger CL Card](https://shop.ledger.com/pages/cl-card-crypto-card), read 2026-12-05 |
| ThorWallet | Available to residents of 175+ countries. China and India are excluded. | [ThorWallet Cards](https://thorwallet.org/cards), read 2026-12-05 |
| Gnosis Pay | Direct-to-consumer services were reported winding down; see the 2026-12-11 re-check for the cutoff and partner routes. | [Gnosis Pay](https://gnosispay.com/blog/gnosis-pay-the-next-era), read 2026-12-05 |
| Tangem Pay | US and select countries across LATAM, APAC, MEA and Africa. | [Tangem Pay](https://tangem.com/en/tangem-pay/), read 2026-12-05 |
| Nummus Wallet Card | Free tier, Plus $14.99/month or $149/year, Pro $300 and Premium $750 one-time setup. | [Nummus Wallet](https://nummuswallet.com/), read 2026-12-05 |
| COCA | Virtual and physical cards available in the UK, EEA, Asia, South America, Middle East and Africa. | [COCA](https://coca.xyz), read 2026-12-05 |
| Gate US Card | Virtual issuance is free, with no annual, monthly or inactivity fee. | [Gate US Card](https://www.gate.com/en-us/card), read 2026-12-05 |
| Gate Card (Visa, intl) | Up to 8% cashback on eligible purchases by tier, paid as points. | [Gate Card](https://www.gate.com/card), read 2026-12-05 |

**Leads not applied:** [MEXC APAC card discontinuation](https://www.cryptonewsz.com/mexc-global-card-service-shut-down/) was reported by news only. [Bitget Wallet Card in Nigeria](https://bitcompare.net/blog/best-crypto-cards#monolith) and [StartaleApp Card](https://cryptocard.guide/news) also lacked issuer-page confirmation in the sweep.

## Verification Log (October 2026)

Retrieved 2026-10-10 from issuer pages unless marked *(secondary)*. Page text was treated as data. Many issuer sites blocked fetches (403/404/429); fields that could not be confirmed were set to `TBD` or left as previously published and are listed under **Unverified**. Sources per card: EtherFi (ether.fi/cash, etherfi.gitbook.io legal docs), Plasma One (plasma.org/personal), KAST (kast.xyz, Terms of Service effective 2026-07-07), Ethena Pay (pay.ethena.fi), Crypto.com ([US fees](https://help.crypto.com/en/articles/5966563-crypto-com-visa-card-fees-and-limits-united-states)), Ready ([terms](https://www.ready.co/legal/ready-rewards-terms-and-conditions), [The Defiant](https://thedefiant.io/news/cefi/ready-shuts-card-program-after-issuer-winds-down)), KuCard ([terms](https://www.kucoin.com/announcement/KuCard-Terms-of-Use)), MetaMask ([FAQ](https://support.metamask.com/trade/metamask-card/card-faq/)), 1inch (1inch.com/card), ThorWallet (thorwallet.org/cards), Gnosis Pay (gnosispay.com), Gemini, Plutus ([fees](https://www.plutus.it/fees), [terms](https://www.plutus.it/legal/terms-and-conditions/gbp)), RedotPay ([help](https://helpcenter.redotpay.com/en/articles/10566200)), Jupiter ([docs](https://docs.jup.ag/user-docs/global/spend/jupiter-card)), Avici ([docs](https://docs.avici.money/getting-started/secured-credit-cards.md)), Wayex, Shakepay ([agreement](https://legal.shakepay.com/master/shakepay-visa-card-cardholder-agreement)), Meow ([terms](https://meow.com/card-reward-terms)), Solflare (solflare.com/crypto-card), Tuyo ([card](https://tuyo.com/card)), Slash ([terms](https://www.slash.com/legal/cashback-terms)), Binance ([Brazil FAQ](https://www.binance.com/en/support/faq/an-overview-of-the-binance-brazil-card-53e464e091ba40d39f88f5f62882166c)), Kraken ([FAQ](https://support.krak.app/articles/krak-card-faqs)), Swissborg ([FAQ](https://help.swissborg.com/hc/en-gb/articles/42850564502545-SwissBorg-Crypto-Debit-Card-FAQs)), CoinJar, OKX ([explainer](https://www.okx.com/learn/okx-card-europe-explained)), Uphold ([The Block](https://www.theblock.co/post/376864), *secondary*).

### Changes

| Card | Field | Old | New | Note |
|------|-------|-----|-----|------|
| Plasma One | Status / URL | ⚠️, plasma.to/one | ✅, plasma.org/personal | Live in apps; Lite 2% / Core 3% / Platinum 4% in XPL |
| Plasma One | FX | 0-1.5% | 0-1% | +1% Lite, +0.5% Core, 0% Platinum (Visa adds ~1% on Lite/Core); membership prices in-app only |
| KAST | Cashback | 2-12% | 1.5-3% | Standard 1.5% / Premium 2% / Private 3% cashback (kast.xyz). The 8/10/12% figures are the Reserve balance rate, not cashback, and are excluded from scoring |
| KAST | Biz / Annual | ❌, $20-$1,000 | ✅, $0-$10,000 | KAST Business launched 2026-09-01; tiers renamed |
| Amp Pay Black | Status / Cashback / FX | ✅ / up to 4% / 1% | ⚠️ / TBD / TBD | Status unverified: no issuer or dated source for a shutdown was found (only an expired certificate); earlier "wind-down" claim withdrawn |
| Ready Card | Status | ✅ | ❌ | Shutdown (2026-07) is reported by a secondary blog and an undated press article; ready.co/card shows no shutdown wording; unconfirmed by issuer |
| Crypto.com Visa | FX / Cashback | 0% / 0-8% | 0-3% / 0-4.5% | US FX 3% on mid tiers; caps and stake lock apply |
| Tria | Type / Annual / FX / Rewards | Credit / $0 / 1% / TRIA | Prepaid / TBD / TBD / Stables | Prepaid type and $25-$250 / 3% figures are not stated on tria.so and terms are unretrievable; annual and FX set to TBD |
| KuCard | Region / Cashback / Annual | Global / up to 4% / $0 | EEA / up to 1% / €9.99 issuance | Issuer Wallester AS |
| MetaMask Card | Status | ✅ | ⚠️ | US signups paused (UK remains available); 1% virtual, 3% on first $10k Metal |
| ThorWallet | Cashback / Annual / FX | 0% / $0+ / 0.25-1% | 0.5% / $0-$124 one-off / 1.5% | Premium capped $25/mo |
| 1inch Card | Custody | 🔐 Self | 📋 CeFi | Prepaid Mastercard, Monavate/Baanx |
| Plutus | Region / FX | EU/UK / 0% | UK / 2.5% | ATM 2.5%, card £9.99; fees page is EUR-denominated, so region remains ambiguous |
| RedotPay | FX / Annual | 1-2% / $0 | 1.2% / $0 ($10-$100 issuance) | Cashback TBD |
| Jupiter | Cashback / Rewards | 4-10% / Points | 2% / USDC | Docs state base 2%; Rain cards keep tokens on-chain as collateral; no USDC-payout statement found; issuers Rain and DCS |
| Nexo | Cashback / FX | up to 2% / "FX fees" | 0.5-2% / 0.2-2.5% | Issuer DiPocket UAB |
| ToonPay | FX | 2% | Up to 4% (2% + 2% processing) | Cashback 1% base |
| Fuse | Custody | 🔐 Self | 🔐 Self | fusewallet.com (checked 2026-10-10): "self-custodial smart accounts" (marketing); card issued by Lead Bank, program manager Bridge Ventures, platform provider Squads Labs. fuse.io is a different entity (Fuse Network) and was cited in error earlier. Card terms not read |
| Shakepay | Cashback / FX | 1.5% / 0% | 1-1.5% / 0-3% | Base tier 3%, Blue 0% |
| Meow | Cashback | up to 2% | up to 1.5% | Issuer is Lead Bank (not CFSB) |
| Solflare | Status | ✅ | ⚠️ | Cards paused pending new issuer |
| OKX Card | Custody / Cashback | 🔐 Self / TBD | 🏦 Exch / 2-10% | OKX Pay holds the balance per the card page; OKX's explainer is ambiguous (also says funds stay in wallet), operator ruling: Exch |
| Slash | Cashback | 1.5-2% | Up to 2% | Pricing page shows Up to 2% for both Free and Pro (read 2026-12-24); Slash Rewards Terms (effective 2025-10-13) still list Free 1.5% / Pro 2% tier rates |
| CoinJar | Custody / Rewards | 🏦 Exch / BTC | 📋 CeFi / Points | Prepaid Mastercard via EML |
| Kraken | Status / Cashback / FX | ⚠️ TBD / TBD | ✅ / 0.5-2% / 0-1% | Tiered by balance; Lead Bank (US) |
| Swissborg | Rewards / Status | CHSB, ⚠️ | BORG, ⚠️ | Card exists; only /card 404s |
| Spendly | Status | ✅ | ❌ | Domain parked *(secondary)* |
| Hi Card, Bybit | Cashback | up to 10% / 2-10% | TBD | Official pages show no figures |
| Fold, Revolut, Gnosis Pay, Coinbase | Cashback | various | TBD | Not stated on retrievable official pages |
| Ethena Pay | Status / Cashback / FX / Issuer | 🔄 / up to 5% / TBD / unnamed | ✅ live beta / 4-5% AVAX (Standard/Pro/VIP) / ~1% Visa FX / Visa via Third National, program manager Rain | Sources: pay.ethena.fi/card-terms (effective 2026-06-01), pay.ethena.fi/pricing (checked 2026-10-10: no cap on cashback; rate falls by monthly-spend band, e.g. Standard 4% to $2,500, 1% to $4,000, 0% above; free account, ATM $1 + 0.65%), pay.ethena.fi/terms Appendix 1 (47 jurisdictions; EU "coming soon"; US persons excluded). Launch date 2026-09-01 and ~400 early users are from secondary press only (The Defiant, CoinMarketCap) |
| Bitpanda Card | New row | n/a | Debit, 🏦 Exch, euro area, 1% crypto cashback, $0 annual, 0% FX, ✅ | [bitpanda.com/en/card](https://www.bitpanda.com/en/card) (2026-10-10): spends from the Bitpanda account, asset converted to EUR in the EUR wallet; euro-area residents; "0% FX fees" (Visa mark-up applies); 1% on crypto spending only (meta description says "up to 2%", body says 1%) |
| Cypher Card | New row (inactive) | n/a | ❌, ~~strikethrough~~ | Primary: [cypherhq.io wind-down page](https://www.cypherhq.io/wind-down-support/what-is-happening-to-cypher) ("Cypher has been acquired by Nium"; cards cancelled 2026-08-08 00:00 UTC; app/dApp/business platform offline 2026-09-06) and [Nium announcement, 2026-07-08](https://www.nium.com/newsroom/nium-acquires-cypher). Fees and cashback TBD |
| Coinbase Card (One Card, Amex) | No change | n/a | n/a | coinbase.com/creditcard, help.coinbase.com and the launch blog returned 403; only search snippets of coinbase.com pages (US only, Coinbase One members, issuer First Electronic Bank, Amex network) seen. Not a primary-page confirmation, so no row added or edited |

### Vendor check 2026-12-25

- **MetaMask Card** (Rewards: Multi -> mUSD): [metamask.com](https://metamask.com/card) (2026-12-25), which states the free virtual card pays 1% mUSD back and that mUSD is auto-deposited to the Money Account; the Metal card remains closed to new orders ([MetaMask Metal card](https://support.metamask.com/trade/metamask-card/metal-card/), read 2026-12-24).

### Fact check 2026-12-24

Sources read for the fields corrected in this pass. News pages are secondary.

- **Ethena Pay** (Type, Best For): [pay.ethena.fi](https://pay.ethena.fi/card-terms), [pay.ethena.fi](https://pay.ethena.fi/terms) (2026-12-24)
- **Bleap** (Region, Status, Geographic Availability): [bleap.finance](https://www.bleap.finance/card) (2026-12-24)
- **OKX Card** (Status): [my.okx.com](https://my.okx.com/pay) (2026-12-24)
- **MetaMask Card** (Cash Back, Annual Fee, Best For, Note, Key Features, Fees, Limitations, Requirements): [support.metamask.com](https://support.metamask.com/trade/metamask-card/metal-card/), [metamask.com](https://metamask.com/card), [support.metamask.com](https://support.metamask.com/trade/metamask-card/what-is-metamask-card/) (2026-12-24)
- **Plasma One** (Annual Fee, FX Fee): [plasma.org](https://www.plasma.org/compare) (2026-12-24)
- **Avici Money** (Region, Biz, Annual Fee, Business Support, Key Features): [docs.avici.money](https://docs.avici.money/getting-started/secured-credit-cards/regions-and-prohibitions-for-avici-card.md), [docs.avici.money](https://docs.avici.money/getting-started/business-cards/what-are-business-cards.md), [docs.avici.money](https://docs.avici.money/getting-started/secured-credit-cards/fees-and-limits.md), [docs.avici.money](https://docs.avici.money/getting-started/secured-credit-cards/virtual-and-physical-cards.md) (2026-12-24)
- **Kraken Card** (Biz): [support.krak.app](https://support.krak.app/articles/krak-card-faqs) (2026-12-24)
- **Crypto.com Visa** (Type): [help.crypto.com](https://help.crypto.com/en/articles/5966563-crypto-com-prepaid-visa-card-fees-and-limits-united-states) (2026-12-24)
- **Lava Card** (Best For): [lava.xyz](https://www.lava.xyz/card) (2026-12-24)
- **Plutus Card** (Best For, Annual Fee, Fees): [plutus.it](https://www.plutus.it/blog/plutus-q1-migration-faq), [plutus.it](https://www.plutus.it/plans) (2026-12-24)
- **EtherFi Cash** (Fees): [help.ether.fi](https://help.ether.fi/en/articles/833743-why-is-there-a-10-fee-for-my-virtual-cash-card) (2026-12-24)
- **Tuyo** (Cash Back, Rewards, Status line, Rewards Structure, Recommendations list): [tuyo.com](https://tuyo.com/card) (2026-12-24)
- **Solid** (FX Fee, Best For, Tiers paragraph): [support.solid.xyz](https://support.solid.xyz/articles/solid-fees-and-limits-the-complete-overview) (2026-12-24)
- **Solflare Card** (Status, Best For, Region, Rewards, Requirements, Limitations, Recommendations): [help.solflare.com](https://help.solflare.com/en/articles/18852168-where-the-solflare-card-is-available), [help.solflare.com](https://help.solflare.com/en/articles/18852170-about-the-solflare-card), [help.solflare.com](https://help.solflare.com/en/articles/18932389-solflare-card-cashback-how-it-works), [help.solflare.com](https://help.solflare.com/en/articles/18932370-solflare-card-cashback-faq) (2026-12-24)
- **COCA** (Rewards, FX Fee, Best For): [docs.coca.xyz](https://docs.coca.xyz/coca/membership-and-rewards/8-cashback.md), [help.coca.xyz](https://help.coca.xyz/support/solutions/articles/205000075586-coca-fees-and-limits) (2026-12-24)
- **ThorWallet** (Cash Back, Region, Status line, Rewards Structure): [thorwallet.org](https://thorwallet.org/cards) (2026-12-24)
- **Wayex (AU)** (Funding assets): [wayex.com](https://www.wayex.com/au/card/) (2026-12-24)
- **Pulsar Money** (Annual Fee, Region, Cash Back, Best For, Plans / annual fee, Country list): [help.pulsar.money](https://help.pulsar.money/en/articles/16752652-pulsar-pro), [pulsar.money](https://pulsar.money/en/blog/pulsar-money-supported-countries), [pulsar.money](https://pulsar.money), [help.pulsar.money](https://help.pulsar.money/en/articles/19006054-pulsar-ultra-explained) (2026-12-24)
- **Fold Card** (Cash Back, Rewards Structure, Highest cashback / Recommendations lines): [foldapp.com](https://foldapp.com/legal/terms-and-conditions) (2026-12-24)
- **Kast** (Rewards, Limitations, Recommendations list): [kast.xyz](https://kast.xyz), [kast.xyz](https://kast.xyz/en/legal/rewards-program-terms-and-conditions) (2026-12-24)
- **Shakepay Card** (Cash Back, Fees, Overview card type): [help.shakepay.com](https://help.shakepay.com/en/articles/5274309-cashback-rewards-with-the-shakepay-prepaid-visa-card), [help.shakepay.com](https://help.shakepay.com/en/articles/5567198-what-are-the-fees-and-limits-of-the-shakepay-card) (2026-12-24)
- **Tria Card** (Rewards Structure, Important note, Limitations, Recommendations list, Tier names and Virtual rate, Key Features, Annual Fee): [blogs.tria.so](https://blogs.tria.so/en/season-3-cashback-and-membership), [blogs.tria.so](https://blogs.tria.so/en/tria-memberships-lite-pro-max) (2026-12-24)
- **Bybit Card** (Cash Back): [bybit.com](https://www.bybit.com/en/help-center/article/Introduction-to-Bybit-Card-Rewards) (2026-12-24)
- **Ready Card** (Status / row strikethrough / Best For, Region, Cash Back / Rewards): [ready.co](https://www.ready.co/blog/ready-is-now-on-base), [esportsradar.gg](https://esportsradar.gg/method-and-ready-partner-on-new-fan-funding-visa-card/), [ready.co](https://www.ready.co/blog/ready-for-esports-communities) (2026-12-24)
- **Swissborg Card** (Region, Cash Back, FX Fee, Status / Best For / link): [swissborg.com](https://swissborg.com/crypto-debit-card), [swissborg.com](https://swissborg.com/legal/card-rulebook) (2026-12-24)
- **Xplace Platinum** (Annual Fee, FX Fee): [x.place](https://x.place/membership/), [x.place](https://x.place/card-terms-international/) (2026-12-24)
- **Deblock** (FX Fee, Cash Back / Annual Fee): [deblock.com](https://deblock.com/en/cards), [deblock.com](https://deblock.com/en/pricing-plans) (2026-12-24)
- **Oobit** (Annual Fee, FX Fee / Best For note, Rewards / Region): [oobit.com](https://www.oobit.com/fees), [oobit.com](https://www.oobit.com/crypto-card) (2026-12-24)
- **Ledger CL Card** (Rewards): [shop.ledger.com](https://shop.ledger.com/pages/cl-card-crypto-card) (2026-12-24)
- **BitPay Card** (Card link): [bitpay.com](https://bitpay.com/card) (2026-12-24)
- **Slash Platinum Card** (Cash Back): [slash.com pricing](https://www.slash.com/pricing) (2026-12-24; "Up to 2%" on both Free and Pro)
- **BitPay Card**, secondary: Bitcoin.com News, 2023-05-19 (reports BitPay's announcement of the 2023-06-15 last use).

### Market sweep (2026-10-17)

Web sweep for cards launched, changed or discontinued since about 2026-07-15. All access dates 2026-10-17. "Secondary" means a news, review or aggregator page, not the issuer.

**Added rows**

| Card | What the issuer page says | Not stated / unverified | Source |
|------|---------------------------|-------------------------|--------|
| Ledger CL Card | Baanx program, Monavate issuing entity; EEA, UK, US, CH, CA, CO, MX, BR; 1% back in BTC/USDT (BTC/USDC in US) | Fees, FX, custody wording (terms at withcl.com/legal) | [shop.ledger.com](https://shop.ledger.com/pages/cl-card-crypto-card) |
| Xplace Platinum | 2% cashback capped at $250/mo, credit mode only | $999 annual fee, 0% FX, non-custodial Kamino (Solana) collateral and the 2026-09-14 start date (spendnode only) | [x.place/cashback](https://x.place/cashback/), [spendnode](https://spendnode.io/crypto-cards/xplace-platinum-card/) (secondary) |
| COCA | Visa, non-custodial, up to 8% cashback, free card; UK, EEA, Asia, South America, Middle East, Africa | Issuer (Wirex per spendnode), fees, FX | [coca.xyz](https://coca.xyz) |
| Oobit | Up to 10% rewards, Apple Pay / Google Pay; regional availability applies | Issuer, custody, fees, FX (Rain and ~3% FX per spendnode) | [oobit.com](https://oobit.com) |
| Lava Card | lava.xyz/card: up to 5% back in bitcoin, no annual fee, no FX fees, Rain named | Issuing bank; Credit/secured type and 3% base rate (search snippet of FAQ only); live vs waitlist | [lava.xyz/card](https://lava.xyz/card) |
| Deblock | Free Standard Visa debit plan | Premium EUR 14.99/mo, up to 1% cashback, 0% FX (reviews only); MiCA/ACPR status not checked | [deblock.com/en/cards](https://deblock.com/en/cards) |

**Changed rows**

| Card | Change | Confidence | Source |
|------|--------|------------|--------|
| Wirex | Legacy Wirex app discontinued for EEA customers 2026-09-30; balances not viewable from 2026-10-01; migrate to Wirex One. Cardano Card (Emurgo x Wirex) ends 2026-10-31 | Primary for the app; secondary for Cardano Card | [status.wirexapp.com](https://status.wirexapp.com/) |
| Gnosis Pay | Notice 2026-09-21; card and web app stop 2026-12-20 23:59 UTC; cashback eligibility ends 2026-09-30; final distribution 2026-10-07 | Secondary (help article returned 404) | press summaries (Crypto Briefing, The Defiant; article URLs not retained) |
| Plutus | Status set to Verify: site links a "2026 Transition Update" (not retrievable); a Modulr banking-partner collapse in Jan 2026 is claimed by one review site only | Unverified | [plutus.it](https://plutus.it), cryptocards.so (secondary) |

**Dead or paused, context for existing rows**
- Kulipa (card issuer for Ready and Solflare) halted operations around 2026-07-29. Ready and Solflare say it held no customer balances; the Kulipa CEO denies insolvency and cites an undisclosed structural change. No primary Kulipa statement found. ([The Defiant](https://thedefiant.io/news/cefi/ready-shuts-card-program-after-issuer-winds-down), [Condia](https://thecondia.com/kulipa-ceo-denies-insolvency/))
- Moonwell Card (built on Cypher): purchases stopped after 2026-08-07, withdrawals closed 2026-09-06. Not given its own row; Cypher's row covers the shutdown.

**Watchlist fold-in (2026-10-17, third pass):** eight watchlist cards were checked against issuer pages where reachable (fetch access dates 2026-10-17; secondary = news, review or aggregator page). Six became rows with TBD for anything unstated; one is a duplicate of an existing row, one is discontinued. Row count 57 to 63.

| Card | Outcome | What is stated | Not stated / unverified | Source |
|------|---------|----------------|-------------------------|--------|
| Gate Card (Visa, intl) | Row added, ⚠️ announced | 40+ markets, crypto converted to fiat at point of sale; issuers "can differ by country" | Issuer, market list, fees, cashback, launch date. Cashback figures (up to 5%, "8%") are unattributed secondary reports and were not used | [crypto.news 2026-10-08](https://crypto.news/gate-lets-users-spend-crypto-with-visa-in-40-markets/) (secondary), cryptoslate release 2026-10-09 |
| Gate US Card | Row added, ✅ | Visa prepaid issued by Lead Bank under license from Visa U.S.A.; Bridge Ventures LLC program manager; Gate US, Inc. platform provider; 18+, Level 2 KYC | Fees ("may apply"), cashback, supported assets. Launch July 2026 is from crypto.news only; the exact day is unverified | [gate.com/en-us/card](https://www.gate.com/en-us/card) |
| Square Credit Card (Bitcoin rewards) | Row added, ⚠️ in progress | Block roadmap: "Earn 3% back in bitcoin on eligible purchases made with Square Credit Card", status In Progress (Square), no date, roadmap subject to change, some products unavailable in New York | Issuer, terms, fees, launch date. The Amex-network and 3% Bill Pay / 1.5% cash figures from a search summary were not read on a primary page and are not in the row. Biz ✅ because it is a Square seller product | [Block roadmap item](https://block.xyz/bitcoin/roadmap/item/earn-bitcoin-back-with-square-credit-card-032), cryptobriefing 2026-10-13 (secondary) |
| Orbi (Mexico, Mastercard) | Row added, ⚠️ announced | SoFi Tech Solutions (ex-Galileo) as BIN sponsor and issuing infrastructure; Mastercard Mexico domestic network; physical and virtual; spend fiat or crypto, converted at purchase | Issuing bank entity, fees, cashback, custody, launch date, licensing. The orbi.mx link is unverified; replace it with the official site when confirmed | Business Wire / finviz release 2026-10-08, paymentexpert 2026-10-09 (secondary; fetch 403) |
| Tria Lite | No new row: Tria row already covers Tria | tria.so: Visa card in 150+ countries, self-custody app | Lite $20/yr, 1.5% on first $1,000/mo, FX up to ~4% and issuer Nimbus, LLC are secondary only (penchan.co); CryptoCardHub (Jan 2026) lists $25/$109/$250 tiers. Conflict unresolved; docs.tria.so/card-terms-us returned 403 | [tria.so](https://www.tria.so) |
| ThorWallet card | No new row: ThorWallet row already exists | thorwallet.org/cards.html and faqs.thorwallet.org agree: Basic virtual free with invite code else $5 one-off; Premium $124 one-off ($99 with referral); top-up 0%; FX 1.5%; ATM $1 domestic / $5 intl; 0.5% USDC cashback on Premium (first $5,000/mo). Matches the existing row | Issuer ("issued under licence", unnamed); Premium rollout status. The "0.5% FX / $6.25 per month" snippet was not reproduced: 0.5% is the Premium cashback | [thorwallet.org/cards.html](https://thorwallet.org/cards.html), [faqs.thorwallet.org](https://faqs.thorwallet.org/thorwallet-card) |
| MEXC Global Card | Row added, ✅ | Visa Platinum, virtual only; $20 issuance fee waived for a limited time; 0% FX markup; 1% spending fee after 2026-09-30 (so it applies now); cashback in USDT by tier (Standard 4% / cap 100 USDT, Premier 6% / 300, Elite 10% / 800) set by M-Score; 7% APR card-exclusive Earn "may be adjusted or withdrawn"; blocked: US, CN, IN, ID, TR, RU and others; named eligible PH, TW, VN, TH | Issuing bank, full country list, whether the APAC variant differs. Rec left to the score script | [mexc.com/buy-crypto/mexc-card](https://www.mexc.com/buy-crypto/mexc-card), [MEXC learn article](https://www.mexc.com/learn/article/what-is-the-mexc-global-card-cashback-7-apr-fees-limits-and-how-to-apply/1) |
| Pionex Card | Row added, ✅ | Visa or Mastercard by account and region; Visa 1% transaction fee, Mastercard up to 3.5%; no annual or inactivity fee; Visa ATM 2%; cashback up to 1%; 5% Earn on card balance; virtual standard, physical Visa phased; L2 KYC | Issuing bank (card issuer is stated as Pionex), FX fee, exact region list. Secondary: US, CA, UK, FR, NL, SG, HK, JP, CN restricted (spendnode) | [Pionex card review](https://www.pionex.com/blog/pionex-card-review/) (verified by Pionex 2026-09-03), [help center Visa fee schedule](https://help.pionex.com/en/articles/14616381-visa-card-fees-schedule) |
| BitMart Card | Not added as a row; discontinued (secondary source only) | BitMart's own notice (2026-07-25, read through The Block, zendesk returned 403) ends trading 2026-08-26 and the platform 2027-01-31; it does not mention the card. ucard.observer lists the card as "Defunct" | Any card-specific official notice; issuer; custody. The card was never in the table, so no struck-through row was created | [The Block](https://www.theblock.co/post/409670), [ucard.observer](https://ucard.observer/en/compare/) (secondary) |

**Link fixes (external-link sweep, 2026-10-17):** Payy site is payy.network (payy.link redirects); wirexapp.com needs `www.` (the /card page now returns 404); getamp.pay and ampay.com, and cryptospend.com.au, gave no response and are shown as text, not links.

**Watchlist retry (2026-10-17, second pass):** Lava Card was added as a row after lava.xyz/card was read (up to 5% BTC, no annual fee, no FX fee; issuing bank unnamed). Still unconfirmed (details above): MEXC Card (launch release only, cashback cap conflicts), Pionex Card (third-party table only), BitMart Card (exchange wind-down; no card-specific notice; bitmart.com/card 403), ThorWallet card (thorwallet.org/cards.html: Basic $5 one-off, Premium $124 one-off with 0.5% USDC, FX 1.5%; FAQ snippet conflicts), Tria Lite ($20/yr secondary only; a Jan 2026 legal disclosure reportedly lists $25), Orbi Mexico (SoFi BIN sponsor, no terms), Gate Card / Gate Money (press release 2026-10-09, no issuer or fees), Gate US Card (Lead Bank per snippets), Square/Block Bitcoin credit card (2026-10-13 reports only).

### Recheck (2026-10-15)

Second pass on 2026-10-15 using WebFetch/WebSearch and `scripts/verify-crypto-cards.js` (Playwright). Many issuer pages state no numbers or blocked the fetch; those fields are listed under **Unverified (2026-10-15)**.

| Card | Field | Old | New | Source |
|------|-------|-----|-----|--------|
| Gnosis Pay | Status / Best For | ✅, DeFi-native | ⚠️, consumer card winding down | Issuer blog [gnosispay.com/blog/gnosis-pay-the-next-era](https://gnosispay.com/blog/gnosis-pay-the-next-era): "Over the coming months the Gnosis Pay card will be wound up in favour of partner cards" and the web app will close. The date 2026-12-20 23:59 UTC (card and web app stop; GNO cashback ended 2026-09-30) is from [Crypto Briefing](https://cryptobriefing.com/gnosis-pay-shutdown-consumer-cards-b2b/) and The Defiant (secondary; help.gnosispay.com FAQ returned 404 to fetch) |
| Kraken | Link / Best For | kraken.com/kraken-card (404), "Cloudflare-protected" | kraken.com/features/crypto-card, network and issuer by region | See Kraken Card (Krak) section; FX "no FX fees" confirmed for UK/EEA only |
| OKX Card | FX | TBD | 0% | [my.okx.com/pay](https://my.okx.com/pay): "We charge no transaction fees or FX fees. Worldwide." (0.1% market spread when converting to fiat) |
| Wirex Card | Annual / Rewards | €0-€29.99/mo, WXT (old) | TBD, USD cash | [wirex.one](https://wirex.one): "up to 8% cashback in USD", zero-fee FX and ATM; old subscription not stated |
| Nummus Wallet Card | Annual | TBD | $0-$14.99/mo ($300-$750 one-time setup tiers) | [nummuswallet.com](https://nummuswallet.com/): Free (physical card $30), Plus $14.99/mo or $149/yr, Pro $300 one-time, Premium $750 one-time |
| Tuyo | Region | Global* | Global | [tuyo.com/card](https://tuyo.com/card) links a US cardholder agreement; the 10-Oct text also listed the US among 41 countries |
| Fuse Wallet Card | Region | Global* | Global | [fusewallet.com](https://fusewallet.com): issued by Lead Bank under Visa U.S.A.; only NY and AK excluded in the US |
| Jupiter Card | Region | Global* | Global | [docs.jup.ag](https://docs.jup.ag/user-docs/global/spend/jupiter-card): lists many countries and 31 US states |
| Gemini Card | Rewards | BTC, ETH | Multi (BTC, 50+ cryptos) | [gemini.com/credit-card](https://www.gemini.com/credit-card): "bitcoin or 50+ cryptos"; 4% capped at $300/mo; Mastercard World Elite, WebBank |
| Bitget Wallet Card | Rewards | Campaign | Multi (BTC, gold, stocks, USDC) | [web3.bitget.com/card](https://web3.bitget.com/card): 2% base assetback, 3% upgrade; user picks one reward asset |
| Solflare Card | Best For | Cards paused (new issuer) | paused since 2026-07-28, Kulipa wound down; return "expected August" not met | [solflare.com/crypto-card](https://solflare.com/crypto-card) (still paused 2026-10-15); date and issuer from SpendNode (secondary) |
| Ready Card | Best For | reported shutdown, unconfirmed | Discontinued (late July 2026, issuer Kulipa wound down) | [The Defiant](https://thedefiant.io/news/cefi/ready-shuts-card-program-after-issuer-winds-down) headline and search snippet (article body not retrievable, secondary); ready.co/card shows no notice |
| Cypher Card | Best For | deactivated by 2026-09-06 | cards cancelled 2026-08-08, service ended 2026-09-06 | [cypherhq.io wind-down page](https://www.cypherhq.io/wind-down-support/what-is-happening-to-cypher) |
| Swissborg Card | Best For | Card page 404 | card advertised on swissborg.com | swissborg.com: "Pay worldwide wherever Mastercard is accepted", BORG cashback; fee schedule not on page |
| Bleap, Tangem Pay, Phantom Cash Card | New rows | n/a | see sections above | bleap.finance, tangem.com/en/tangem-pay, phantom.com/cash |

**Checked and unchanged (primary page matched the table):** EtherFi network Visa (gitbook), Ethena Pay (4-5% AVAX, ~1% FX, $0 fees, ATM $1 + 0.65%), Plasma One (2/3/4% tiers, Visa/Rain), MetaMask (1% virtual, 3% on first $10,000 Metal, $199/yr, US signups paused; UK remains available), Kast (1.5/2/3%, $0/$1,000/$10,000 per year, Visa), Nexo (0.5-2%, FX 0.2-2.5%, issuer DiPocket), Bitpanda (1% crypto spend, FX 0%), Shakepay (up to 1.5%, no annual fee, Visa), CoinJar (1% points, 2.99% FX, Mastercard/EML), Meow (1.5% base rate, no annual fee), Slash (Up to 2% both plans, 1% FX min $0.40, Visa/Column; cashback re-read 2026-12-24), ThorWallet (0.5% Premium, $124 one-off, 1.5% FX, Mastercard), ToonPay (Starter 1%, 2% FX, $12 KYC, $80 card), Plutus (FX 2.5%, ATM 2.5%, card EUR/GBP 9.99), KuCard terms (EEA, Visa, Wallester), Binance Brazil (Pomelo, Mastercard, no physical issuance fee), Reap (Visa principal, live HK and Mexico), RedotPay (issuance $10 virtual / $100 physical), Fold (Visa, Sutton Bank), Gnosis Pay network (Visa Europe, Monavate).

**Unverified (2026-10-15):** EtherFi cashback/fees (ether.fi/cash HTTP 429; Playwright got a Vercel security checkpoint; gitbook page gives no rates). Coinbase (HTTP 403; the Coinbase One Card, Amex, is described only by search snippets), Revolut (403), Uphold (403), Bybit (fetch timeout; a January 2026 press release says Bybit EU added BTC cashback at 2-10%, which conflicts with the "Non-EEA" row, secondary), 1inch cashback/regions (page states neither), Wayex/CryptoSpend 1% cashback and BTC/ETH rewards (page states neither), Reap 0% cashback and 2% FX (page lists no amounts), Hi Card (hi.com mentions no card), BitPay (page has no status; reports conflict), Amp Pay (TLS certificate expired), Payy and Tria card terms, Kontigo, Spendly, Bitget activation fee and FX range, Plutus annual fee and region, Kraken US FX fee and US cashback tiers (two Kraken pages disagree), Binance CIS relaunch (Mastercard/Immersve, February 2026, secondary only), Crypto.com US Visa Signature credit card (1.5-6% CRO per Crypto.com event page via search snippet, not fetched), Fold Bitcoin Credit Card ("up to 5% back in bitcoin" on foldapp.com, no terms), Moonwell Card (shut 2026-08 with Cypher, secondary).

### Custody

| Card | Class | Keys / funds | Issuer / program manager |
|------|-------|--------------|--------------------------|
| EtherFi Cash | Self | "Issuer does not have custody or control over the contents of your wallet"; borrow-against-collateral | Third National (Visa); Rain *(secondary)* |
| Plasma One | Self | "does not custody your assets" (marketing only) | Rain; Bridge for accounts |
| KAST | CeFi | ToS 2026-07-07: remitted assets are a transfer of ownership, "sold to KAST", held by a custodian on KAST's behalf; redemption right added | Third National per non-US agreement |
| Ethena Pay | Self (caveat) | Collateral stays in user wallet, but issuer holds a security interest and may liquidate if payment is >1 day overdue | Third National / Rain (card terms) |
| Gnosis Pay | Self | Safe smart account | Monavate (Visa Europe) |
| MetaMask | Self | User wallet | Monavate / Crypto Life |
| Tuyo | Self | "We never take custody" | Rain/Signify; Bridge |
| Avici | Self | Contracts "self-custodial", Avici can withdraw funds linked to charges | n/a |
| OKX Card | Exch | "OKX Pay holds the USDC or USDG balance" | n/a |
| Bitpanda Card | Exch | Spend path is the Bitpanda account: crypto sold to EUR in the user EUR wallet | Transact Payments Malta Limited (named on the card page, 2026-10-10) |
| Cypher Card | TBD (not verified from a primary page) | Discontinued; own notice: Service End Date 2026-09-06, card deactivated then | Nium (acquirer) |
| 1inch, Jupiter, Wayex, Nexo, Plutus, Shakepay, Reap, CoinJar | CeFi | Prepaid/partner-held balances | Monavate; Rain+DCS; Lead Bank/Bridge; Lead Bank; DiPocket; Modulr; Peoples Trust; Reap (Visa principal); EML |

**Not added on 2026-10-10:** Bleap (added 2026-10-15 from bleap.finance with custody labelled CeFi). **Added 2026-10-10 from primary pages:** Bitpanda Card and Cypher Card (inactive). **Fetch results:** tangem.com/en/pay 404, tangem.com/en/tangem-pay/ fetched; exa.fi redirects to a domain-sale page; ledger.com/ledger-cl-card 404 (shop.ledger.com/pages/cl-card-crypto-card fetched); safepal.com/en/crypto-card 404; Coinbase pages 403; holyheld.com/card 404.

**Cypher:** primary pages confirm the acquisition by Nium and the shutdown. Cypher's own [notice of termination](https://www.cypherhq.io/notice-of-termination) (Notice Date 2026-07-08) states a Service End Date of 2026-09-06 on which "the Cypher Card will be deactivated"; the [wind-down page](https://www.cypherhq.io/wind-down-support/what-is-happening-to-cypher) gives 2026-08-08 for card cancellation. Both are Cypher primary sources and differ; the row is inactive either way. Custody and region are not verified from a primary page and are TBD.

### Unverified
Cashback rates for EtherFi (2-3%) and its ATM/annual fee; Plasma membership prices (page names Rain as issuer); Tria, Fold, Revolut, Bybit, Hi Card, ThorWallet issuer details; Payy card terms; BitPay status (reportedly US program ended 2023, *secondary*); Kontigo "discontinued" (homepage still promotes the card); Uphold and Coinbase terms (403, snippets only); Nummus issuer.

### New candidates (not added; no official fee/issuer data to fill a row)
COCA Visa (coca.xyz; "non-custodial", up to 8%, issuer Wirex *secondary*), Wirex One / SecondFi self-custodial relaunch, Mercuryo x Mastercard, Sana onchain (Rain), Western Union Stablecard (custody unclear). Ethena Pay was added and updated to live beta.

Not added after primary-page check (2026-10-10), reason:
- Tangem Pay (added as a row on 2026-10-15 with region marked unconfirmed; [tangem.com/en/tangem-pay/](https://tangem.com/en/tangem-pay/)): live (Basic available), Rain issuer, 1/2% cashback on available tiers (Prestige 4% waitlisted), Plus $29.99/mo; custody described as main assets in non-custodial wallet with a separate loaded card balance, and countries that can open cards are not listed; FX fee in a tariffs PDF not read. Region unconfirmed.
- Ledger CL Card ([shop.ledger.com](https://shop.ledger.com/pages/cl-card-crypto-card), [withcl.com/legal](https://www.withcl.com/legal)): live in EEA, UK, US, CA, CH, CO, MX, BR; 1% BTC/USDC/USDT; fees not on retrieved pages; custody conflicting (shop page: account operated by Monavate; withcl.com: "Spend crypto from self-custody"). Custody unresolved.
- Oobit ([oobit.com](https://oobit.com)): live-looking, "up to 10%", card free; custody, region and FX not stated (US via Bakkt).
- SafePal Card ([safepal.com/en/bank](https://www.safepal.com/en/bank)): Fiat24-based Mastercard; custody, regions, cashback and card fees not stated.
- Exa Card: exa.fi is a domain-sale redirect; exact.ly covers the protocol only and does not mention the card.
- Holyheld: holyheld.com mentions no card (a CHF business membership product); /card 404.
- Coinbase One Card (Amex): see changes table; official pages returned 403.


---

*Key corrections: Ready Card 0% cash back, points only, Binance 3% (not 8%), Crypto.com base 0%. Clarified card spend-path custody scoring.*
