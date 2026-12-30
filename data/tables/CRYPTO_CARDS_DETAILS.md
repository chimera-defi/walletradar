# Crypto Credit Card Detailed Comparison

> **Guide to crypto-backed and crypto rewards credit/debit cards**

> **Source of truth note:** Current `Score` values are generated from the visible columns in [CRYPTO_CARDS.md](./CRYPTO_CARDS.md); trust the main comparison table for current rankings.

<!-- GENERATED_CARDS_SNAPSHOT_START -->
> **Current generated snapshot:** Ethena Pay (86, Tiered AVAX cashback; US card terms allow up to 3% FX + 3% cross-border, 🟢), Wirex Card (86, Wirex One card; tiered USD cashback, 🟢), OKX Card (84, OKX Pay EU users; higher rates need VIP tiers and USDG-funded spend, 🟢), and Bleap (83, MPC self-custodial wallet, Mastercard (custody labelled CeFi: issuing bank and card funding path not stated); rates above 1% apply to listed categories only, 🟢). Regenerated from [CRYPTO_CARDS.md](./CRYPTO_CARDS.md) by `scripts/sync_table_scores.js` using methodology `2026-04-visible-columns-v3`.

### Current Top Rows (generated)
| Rank | Card | Score | Best For | Rec |
| ---- | ---- | ----- | -------- | --- |
| 1 | **Ethena Pay** | 86 | Tiered AVAX cashback; US card terms allow up to 3% FX + 3% cross-border | 🟢 |
| 2 | **Wirex Card** | 86 | Wirex One card; tiered USD cashback | 🟢 |
| 3 | **OKX Card** | 84 | OKX Pay EU users; higher rates need VIP tiers and USDG-funded spend | 🟢 |
| 4 | **Bleap** | 83 | MPC self-custodial wallet, Mastercard (custody labelled CeFi: issuing bank and card funding path not stated); rates above 1% apply to listed categories only | 🟢 |
| 5 | **Hyperbeat Pay** | 82 | Self-custodial HyperEVM wallet; Visa; Cash Mode (debit) or Credit Mode against crypto collateral | 🟢 |
<!-- GENERATED_CARDS_SNAPSHOT_END -->

**Last Updated:** 2026-12-29. Custody: KAST, 1inch, Jupiter, CryptoSpend/Wayex, CoinJar, Spendly, Bitget Wallet Card, Nummus Wallet Card, SafePal Card and Xapo Bank Card are CeFi/card-platform; OKX Card and Coinbase One Card are Exch (OKX Pay holds the balance; Coinbase One rewards and assets on Coinbase).

---

## Table of Contents

1. [Scoring Methodology](#scoring-methodology)
2. [Custody Model Taxonomy](#custody-model-taxonomy)
3. [Card Categories](#card-categories)
4. [Detailed Card Reviews](#detailed-card-reviews)
5. [Rewards Comparison](#rewards-comparison)
6. [Fee Analysis](#fee-analysis)
7. [Eligibility & Requirements](#eligibility--requirements)
8. [Security & Trust](#security--trust)
9. [Tax Considerations](#tax-considerations)

---

## Scoring Methodology

Scores are generated from the visible columns in [CRYPTO_CARDS.md](./CRYPTO_CARDS.md) using the buckets below.

Current scoring buckets are:

1. **Product Model (10):** `Type` + `Biz` support.
2. **Custody & Coverage (25):** card spend-path `Custody` model + `Region` reach.
3. **Rewards Value (25):** `Cash Back` + reward asset quality from `Rewards`.
4. **Fee Friction (20):** `Annual Fee` + `FX Fee`.
5. **Delivery Confidence (10):** `Status` signal.

Raw card totals are normalized to a 0-100 score, so changes in visible columns show up in the score without manual overrides.

Recommendation bands are percentile-based per sync run:

- **🟢 Recommended:** top half of active cards
- **🟡 Situational:** middle quartile of active cards (and launching cards are capped here)
- **🔴 Avoid:** bottom quartile or inactive cards

Why this model:

- Uses only table-visible inputs to prevent hidden-variable drift.
- Keeps recommendations reproducible and auditable from the table.
- Avoids hand-tuned score edits. Update the row data to change a score.

### Custody Model Taxonomy

WalletRadar keeps three primary custody labels for crypto cards. The labels classify the **card spend path**, not the provider's broader wallet marketing.

| Label | WalletRadar Meaning | Use When |
|-------|---------------------|----------|
| 🔐 Self | Self-custody spend path | Official card docs say funds remain user-controlled until card authorization or purchase. |
| 🏦 Exch | Exchange custody | The card draws from a centralized exchange account, spot wallet, card funding wallet, or assets-on-platform balance. |
| 📋 CeFi | CeFi / card-platform custody | Card spend uses prepaid balances, fintech ledgers, partner banks, card issuers, custodians, or other non-exchange centralized rails. |

Hybrid products should be classified by the actual card spend path. If a product includes a non-custodial wallet but requires users to deposit, convert, preload, or transfer assets into a card balance before spending, the primary label is **📋 CeFi**. The non-custodial wallet integration can be documented in notes. It should not earn the self-custody signal unless official card docs say assets stay user-controlled until authorization or purchase.

### Custody by Card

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
| SafePal Card | CeFi | Fiat24 Swiss IBAN account, KYC by Fiat24; balances recorded as EUR24/USD24/CHF24 on Arbitrum behind an account NFT; issuer handles compliance | Fiat24 jointly with SafePal (Mastercard) |
| Exa Card | Self | Non-custodial smart contracts; user transfers funds to a self-custodial wallet; cards issued by licensed third parties | Nimbus LLC d/b/a Third National; Rain |
| Coinbase One Card | Exch | Rewards and assets on Coinbase; card offered via Coinbase/Cardless | First Electronic Bank (Amex) |
| Hyperbeat Pay | Self | Self-custodial smart wallet on HyperEVM controlled by passkey; collateral stays in user wallet; operator authorized for settlement | Visa (issuer not named) |
| Xapo Bank Card | CeFi | Xapo Bank Limited, regulated Gibraltar credit institution; crypto via Xapo VASP MPC custody, crypto deposits not under GDGS | Visa/Mastercard metal debit, Xapo Bank Limited |
| 1inch, Jupiter, Wayex, Nexo, Plutus, Shakepay, Reap, CoinJar | CeFi | Prepaid/partner-held balances | Monavate; Rain+DCS; Lead Bank/Bridge; Lead Bank; DiPocket; Modulr; Peoples Trust; Reap (Visa principal); EML |

---

## Card Categories

### By Card Type

#### Credit Cards
- **EtherFi Cash** - Non-custodial DeFi credit card
- **Gemini Credit Card** - Traditional credit card with crypto rewards
- **Nexo Card** - Crypto-backed credit line
- **Avici Money** - Collateral-backed Visa credit card
- **Exa Card** - Collateral-backed Visa Signature credit card (US via Rain/Third National)
- **Coinbase One Card** - Amex credit card for Coinbase One members
- **Hyperbeat Pay** - Visa credit mode against crypto collateral

#### Debit Cards
- **MetaMask Card** - Self-custodial Mastercard debit card
- **Solflare Card** - Self-custody Solana debit card (46 countries)
- **Kast Card** - Stablecoin Visa debit card (partner-custody, tiered rewards)
- **ThorWallet Card** - Non-custodial Mastercard with Swiss IBAN
- **Amp Pay Black Card** - Solana-powered debit card
- **Payy Card** - Privacy-preserving Visa debit card
- **Coinbase Card** - Debit card with instant crypto rewards
- **Crypto.com Visa** - Prepaid debit card with tiered rewards
- **Binance Card** - Debit card with BRL cashback (Brazil only)
- **Wirex Card** - Multi-crypto debit card
- **Uphold Card** - Multi-crypto debit card (US/EU)
- **Plutus Card** - UK debit card
- **Swissborg Card** - EEA/UK/CH debit card
- **Fold Card** - Bitcoin rewards debit card
- **CoinJar Card** - Australia rewards points card
- **SafePal Card** - Master debit card with Swiss IBAN via Fiat24 (virtual)
- **Xapo Bank Card** - Metal debit card for Xapo Bank members
- ~~**Kontigo Card**~~ - USDC neobank card (Discontinued Jan 2026)

#### Prepaid Cards
- **Wayex (AU)** - Australian Flexewallet prepaid Visa
- **Wayex (USD)** - Lead Bank prepaid Visa funded through a USD balance
- **Tuyo Card** - Self-custodial Visa prepaid (USDC on Base)
- **Fuse Wallet Card** - Virtual Visa prepaid (Solana smart wallet)
- ~~**Spendly Card**~~ - Privacy-focused virtual prepaid cards (Discontinued; domain parked)
- ~~**BitPay Card**~~ - Bitcoin prepaid card (Discontinued)
- **Shakepay Card** - Canada Bitcoin rewards prepaid card
- **Tria Card** - Self-custodial Visa prepaid card (1,000+ cryptos)

### By Reward Currency

#### Bitcoin Rewards
- Fold Card
- Shakepay Card
- Xapo Bank Card (2% BTC, qualifying spend capped at 20% of avg USD balance)
- ~~Kontigo~~ (10% BTC - Discontinued)
- ~~BitPay Card~~ (discontinued)

#### Multi-Crypto Rewards
- EtherFi Cash (ETHFI)
- Tria Card (USDT cashback - up to 6%)
- ThorWallet Card (Multi-currency support; 0.5% USDC cashback on Premium)
- Amp Pay (USDC/SOL, cashback TBD)
- Coinbase Card (BTC, ETH, others)
- Gemini Card (BTC or 50+ cryptos)
- Wirex Card (USD cashback)
- Uphold Card (XRP, BTC, ETH, others)
- Coinbase One Card (BTC, crypto, cash or stocks)

#### Stablecoin-Focused (No Traditional Rewards)
- Kast Card (USD cashback - 1.5-3% by tier)
- Solflare Card (up to 1.5% cashback, capped at $50 per month)
- Fuse Wallet Card (No rewards)
- Payy Card (No rewards - privacy-focused)
- MetaMask Card (1% mUSD back on virtual card purchases, auto-deposited to the Money Account)
- Tuyo Card (1.5% cashback)
- ~~Spendly Card~~ (No rewards; discontinued)
- Avici Money (No rewards - collateral model)
- Exa Card (None; invitation/promo offers only)
- SafePal Card (None; SFP tier points unlock fee rebates only)

#### Token-Specific Rewards
- Crypto.com Visa (CRO)
- Nexo Card (NEXO or BTC)
- Plutus Card (PLU)
- Swissborg Card (BORG)
- Hyperbeat Pay (HYPE)

### Geographic Availability

#### US Only
- Coinbase Card
- Gemini Credit Card
- Fold Card
- Coinbase One Card

#### EU/UK
- Nexo Card (EU, UK)
- Plutus Card (UK)
- Swissborg Card (EEA, UK, CH)
- 1inch Card (formerly EU/UK, new sign-ups closed)

#### Canada
- Shakepay Card

#### Brazil Only
- Binance Card (**January 2026 Update:** Now Brazil-only, not global)

#### Select Jurisdictions
- EtherFi Cash (US personal state limits)
- Wayex (AU) (Australia)
- Wayex (USD) (US and select markets)
- SafePal Card (61 countries by gateway regions API; US not listed)
- Exa Card (select countries + 30 US states; EU/UK/CA not listed)

#### Global (Multi-Region)
- Crypto.com Visa Card
- Plasma One (150+ countries; US supported)
- Wirex Card
- Bleap (EEA, Mexico, Brazil, Colombia; listed for completeness)
- Hi Card
- KuCard (EEA only; listed for completeness)
- Revolut Crypto
- RedotPay
- Hyperbeat Pay (Europe, LatAm, Africa, AU/NZ, JP, HK, SG, MY, TH, PH, PK, BD, UAE, most US states)
- Xapo Bank Card (card accepted in 100+ countries; membership eligibility varies)

#### Regional Notes
- Uphold Card - US/EU regions ⚠️ (card pages time out)

*Note: Availability within "global" regions varies - verify on official websites before applying*

---

## Detailed Card Reviews

### Coinbase Card

**Website:** [coinbase.com/card](https://www.coinbase.com/card)

**Overview:**
The Coinbase Card is a debit card for spending crypto and earning crypto rewards. It links directly to your Coinbase account.

**Key Features:**
- Instant crypto rewards (no waiting for statement)
- No credit check required
- Supports multiple cryptocurrencies
- US-only availability
- Business Support: ❌ Personal only

**Rewards Structure:**
- Cash back: TBD (not stated on the retrievable issuer page)
- Rewards paid in BTC, ETH, or other supported cryptos

**Fees:**
- Annual Fee: $0
- Foreign Transaction Fee: 0%
- ATM Fee: Standard ATM fees may apply
- Crypto Conversion: Spread fees apply

**Requirements:**
- Coinbase account
- US residency
- KYC verification

**Best For:**
- Coinbase users who want simple crypto rewards
- Users who prefer debit cards over credit cards
- Those who want instant rewards

**Limitations:**
- US only
- Requires Coinbase account
- Debit card (no credit building)

---

### Crypto.com Visa Card

**Website:** [crypto.com/cards](https://crypto.com/cards)

**Overview:**
The Crypto.com Visa Card is a prepaid debit card with tiered rewards based on CRO token staking. Higher staking tiers bring better rewards and perks.

**Business Support:** ✅ Yes (Crypto.com Business accounts available)

**Key Features:**
- Tiered reward system (0-4.5%)
- Additional perks at higher tiers (Netflix, Spotify, etc.)
- Global availability (varies by region)
- Prepaid debit card

**Rewards Structure:**
- 0% Basic (Midnight); Plus (Ruby) 1.5% on the first $750/mo; Pro (Jade/Indigo) 2.5% on the first $1,500/mo; Icy/Rose 3.5% on the first $3,000/mo then 0.5%; Obsidian 4.5% on the first $5,000/mo then 1% ([Rewards & Benefits](https://help.crypto.com/en/articles/2742447-crypto-com-prepaid-visa-card-rewards-benefits), read 2026-12-27; [US fees and limits](https://help.crypto.com/en/articles/5966563-crypto-com-prepaid-visa-card-fees-and-limits-united-states), read 2026-12-27)
- Rewards require a 12-month CRO lockup/stake or a Level Up subscription; cardholders who do not participate in Level Up are not eligible; monthly caps reset at 00:00 UTC on the first day of the month.
- Per-tier rates: now listed above; excluded merchant categories apply.

**Additional Perks (Higher Tiers):**
- Netflix/Spotify rebates
- Airport lounge access
- Higher ATM withdrawal limits
- Crypto.com Exchange fee discounts

**Fees:**
- Annual Fee: $0
- Foreign Transaction Fee: 3% on non-USD purchases and ATM withdrawals for Midnight, Ruby, Jade and Indigo; 0% for Rose, Icy and Obsidian ([US fees and limits](https://help.crypto.com/en/articles/5966563-crypto-com-prepaid-visa-card-fees-and-limits-united-states), read 2026-12-27)
- ATM: 2% above the monthly free limit; inactivity $5.95/month after 12 months (from 2026-09-01); Midnight physical issuance $4.99, Ruby $29.99 unless waived ([US fees and limits](https://help.crypto.com/en/articles/5966563-crypto-com-prepaid-visa-card-fees-and-limits-united-states), read 2026-12-27)
- Staking Lock: 12 months (US, for staking tiers)

**Requirements:**
- Crypto.com account
- CRO staking for higher tiers (optional for base tier)
- KYC verification

**Best For:**
- Users willing to stake CRO for better rewards
- Those who want additional perks (Netflix, Spotify, etc.)
- Global users (availability varies)

**Limitations:**
- 12-month staking lock for tier benefits (US)
- CRO token value volatility risk
- Prepaid card (no credit building)

---

### Gemini Credit Card

**Website:** [gemini.com/credit-card](https://www.gemini.com/credit-card)

**Overview:**
The Gemini Credit Card is a traditional credit card that earns crypto rewards. It is issued by WebBank and has flexible crypto reward options.

**Business Support:** ❌ Personal only

**Key Features:**
- Traditional credit card (builds credit)
- Choice of BTC or 50+ cryptos as rewards
- No annual fee
- US-only availability

**Rewards Structure:**
- Base: 1% cash back
- Category bonuses: 4% on gas, EV charging and transit on up to $300 of spend per month (then 1%), 3% dining, 2% groceries ([issuer page](https://www.gemini.com/credit-card), read 2026-12-22)
- Rewards paid in BTC or another supported crypto (user choice)

**Fees:**
- Annual Fee: $0
- Foreign Transaction Fee: 0%
- Standard credit card interest rates apply

**Requirements:**
- Credit check required
- US residency
- Gemini account
- KYC verification

**Best For:**
- Users who want to build credit
- Those who prefer credit cards over debit cards
- Gemini exchange users

**Limitations:**
- US only
- Requires credit check
- Credit card interest if balance carried

---

### Nexo Card

**Website:** [nexo.com/crypto-card](https://nexo.com/crypto-card)

**Overview:**
The Nexo Card is a crypto-backed credit card that uses your crypto holdings as collateral for a credit line. Available in EU and UK.

**Business Support:** ✅ Yes (Nexo Business accounts available)

**Key Features:**
- Crypto-backed credit line
- No credit check required
- Spend without selling crypto
- EU/UK availability

**Rewards Structure:**
- 0.5-2% cashback by loyalty tier ✅ Verified
- Additional rewards in NEXO tokens (for NEXO holders)
- Dual-mode: Debit Mode (spend digital assets) and Credit Mode (borrow against crypto)

**Fees:**
- Annual Fee: $0 ✅ Verified (No monthly/annual/inactivity card fees)
- Foreign Transaction Fee: 0.2-2.5% (FX/ATM terms vary by tier and region)
- Interest on credit line (varies by collateral)

**Requirements:**
- Nexo account
- Crypto collateral
- EU/UK residency
- KYC verification

**Best For:**
- Users who want to spend without selling crypto
- EU/UK residents
- Those with crypto holdings to use as collateral

**Limitations:**
- EU/UK only
- Requires crypto collateral
- Credit line interest rates

---

### Binance Card

**Website:** [binance.com/en/cards](https://www.binance.com/en/cards)

**Overview:**
The Binance Card is a debit card linked to your Binance account. It pays cashback in BRL and converts crypto to fiat instantly.

**Business Support:** ⚠️ Partial (Binance Business accounts available)

**Key Features:**
- Instant crypto-to-fiat conversion
- BRL cashback
- Brazil only
- Debit card

**Rewards Structure:**
- Up to 3% cash back, tiered by monthly spend ([Binance Brazil FAQ](https://www.binance.com/en/support/faq/how-does-binance-card-brazil-cashback-work-3bccbd63d7ca4d1b9b70cbeb3e1dc48a), updated 2026-09-25)
- Cashback credited in BRL

**Fees:**
- Annual Fee: $0
- Foreign Transaction Fee: 0-2%
- Conversion fees may apply

**Requirements:**
- Binance account
- KYC verification
- Availability varies by region

**Best For:**
- Binance exchange users
- Users in Brazil
- Those holding BNB

**Limitations:**
- Availability varies by region
- Requires Binance account
- Debit card (no credit building)

---

### Bybit Card

**Website:** [Bybit Card](https://www.bybit.com/en/cards/)

**Overview:** Bybit Card cashback is 2-10% by tier/VIP level on crypto-funded spend only, capped at $5-$600/mo (Bybit help centre rewards introduction). $100 ATM withdrawals free, then 2% fee. This global card is not available to EEA customers; eligible EEA residents can apply for the separate Bybit EU Card through Bybit EU ([Bybit FAQ](https://www.bybit.com/en/help-center/article/FAQ-Changes-to-Bybit-Card-Services-in-the-EEA-CH-region), read 2026-12-27).

**Business Support:** ✅ Yes.

**Rewards Structure:**
- 2-10% cashback by tier/VIP level, crypto-funded spend only, capped at $5-$600/mo

**Fees:**
- ATM: $100 free, then 2%

**Best For:**
- $100 ATM free then 2%

---

### Wirex Card

**Website:** [Wirex One card](https://www.wirex.one/stablecoin-and-crypto-card); [Wirex One home](https://www.wirex.one); [Status](https://status.wirexapp.com/)

**Overview:** Fetched 2026-12-22. Wirex One is the current app and product; the official FAQ defines "the Wirex Card" as the card inside Wirex One. There is no separate current Wirex Card programme on wirex.one: the card is virtual or physical (Visa or Mastercard) and Visa Signature Metal, unlocked as membership grows. Wirex One is available in 130+ countries (home page) / card page says zero FX fees in 150+ countries. The legacy Wirex app was discontinued in most markets on 2026-10-29 11:00 UTC (status.wirexapp.com: affected regions are most markets worldwide excluding the UK and El Salvador, and Private service customers are excluded); legacy deposits, withdrawals, exchanges and card payments are disabled for affected customers, who should upgrade to Wirex One with the same email. The earlier EEA 2026-09-30 date was the prior status entry and is superseded.

**Business Support:** ✅ Yes (Wirex Business accounts and corporate cards are linked from wirex.one).

**Key Features:**
- One current product: Wirex One, with the Wirex Card inside it (virtual/physical Visa or Mastercard, Visa Signature Metal)
- Membership tiers: Base, Premium, Elite, Private, Bespoke; portfolio size and share held in WPAY both must meet thresholds, recalculated daily, no subscription fee or lock-up
- Zero FX fees and fee-free ATM withdrawals worldwide (wirex.one home/card pages)
- Apple Pay and Google Pay, 50% subscription rebates capped at the standard plan price

**Rewards Structure:**
- 0.5%-8% cashback in USD depending on membership tier; every eligible purchase earns between 0.5% and 8%, credited to the Rewards Balance on transaction clearance and redeemable (wirex.one card FAQ, 2026-12-22). Older "Cryptoback" in WXT and paid subscription tiers are superseded.
- Subscription rebates: 50% refunded in USD monthly for eligible subscriptions (Uber One, ChatGPT Plus, Claude Pro, Perplexity Pro, Whoop, Bloomberg, Financial Times), capped at the standard plan price and tier-gated.

**Fees:**
- Annual / monthly fee: $0 (no monthly fee, no annual charge, no subscription fee — wirex.one card page and FAQ)
- Foreign Transaction Fee: 0% ("Zero FX Fees", wirex.one card page)
- ATM: "fee-free ATM withdrawals worldwide" (wirex.one home page; limits not stated)
- Legacy Cardano Card (issued by Wirex): was due to end 2026-10-31 as Wirex drops custody, per Altcoin Buzz 2026-10-13 quoting the card's official X account (secondary; X post not fetched)

**Custody Model:** 📋 CeFi. wirex.one markets "Your money, your rules" but does not state that card-spend funds remain user-controlled until authorization; balances and card spend sit in the Wirex One account. The June 2026 self-custody evidence maps to Wirex One / Wirex BaaS marketing, not to a self-custodial card spend path.

**Requirements:**
- Wirex One account
- KYC verification
- Availability varies by jurisdiction; legacy app excluded UK, El Salvador and Private customers from the discontinuation

**Best For:**
- Wirex One users and those migrating from the discontinued legacy Wirex app
- USD-denominated cashback by portfolio/WPAY membership tier
- Global spending with 0% FX

**Limitations:**
- Availability varies by jurisdiction
- Legacy Wirex app discontinued 2026-10-29 in most markets; upgrade to Wirex One required
- Card annual/monthly fee and membership tiers depend on the Wirex One programme, not the legacy card

---

### Fold Card

**Website:** [foldapp.com](https://foldapp.com)

**Overview:**
The Fold Card is a Bitcoin rewards debit card available in the US, with reserve-based reward boosts.

**Business Support:** ❌ Personal only

**Key Features:**
- Bitcoin-only rewards
- Reward rate depends on Fold Reserve balance
- US-only availability
- Debit card

**Rewards Structure:**
- Base: 0.25% in BTC; up to 3% with a $100,000 Fold Reserve (boosts on first $5,000/mo)
- Rewards paid in BTC

**Fees:**
- Annual Fee: $0
- Foreign Transaction Fee: 0-3%

**Requirements:**
- US residency
- KYC verification

**Best For:**
- Bitcoin-focused users
- US residents
- Those who want Bitcoin-only rewards

**Limitations:**
- US only
- Bitcoin rewards only
- Debit card (no credit building)

---

---

### Plutus Card

**Website:** [plutus.it](https://plutus.it)

**Status:** ✅ Active (issuer fees/plans pages live; free virtual card advertised)

**Overview:**
The Plutus Card is a debit card available in the UK that pays PLU token rewards. The base rate is 3% and can climb to 9% via loyalty tiers.

**Business Support:** ❌ Personal only

**Key Features:**
- PLU token rewards (PLUS Rewards)
- UK availability
- Debit card
- Foreign transaction fee: 2.5%

**Rewards Structure:**
- 3% base cash back ✅ Verified
- Up to 9% via loyalty tiers ✅ Verified
- Rewards paid in PLU token (PLUS Rewards)
- Additional perks with PLU staking
- Up to £10 back monthly at 50+ Perks ✅ Verified

**Fees:**
- Annual Fee: £0 in free mode (PlutusLite, earns no rewards); paid plans £6.99, £9.99 or £19.99 per month
- Foreign Transaction Fee: 2.5%

**Requirements:**
- UK residency
- KYC verification

**Best For:**
- UK residents
- Those interested in PLU token
- Debit card users

**Limitations:**
- UK only
- Requires Plutus account
- Debit card (no credit building)

---

### Swissborg Card

**Website:** [swissborg.com/crypto-debit-card](https://swissborg.com/crypto-debit-card)

**Status:** ✅ Active (card page read 2026-12-24).

**Overview:**
The Swissborg Card is a virtual Mastercard debit card that sells crypto at the time of purchase.

**Business Support:** ❌ Personal only

**Key Features:**
- Virtual card for SwissBorg app users
- Available to residents of the EEA, United Kingdom and Switzerland
- Debit card

**Rewards Structure:**
- No cashback on spend; 5% to 99% of the 0.99% exchange fee is returned in BORG by loyalty rank ([card rulebook](https://swissborg.com/legal/card-rulebook))

**Fees:**
- Annual Fee: $0 (no service or annual fees)
- Foreign Transaction Fee: none added by SwissBorg (Mastercard rate; Mastercard foreign fees may apply; crypto-to-fiat exchange fee applies)

**Requirements:**
- EEA, UK or Swiss residency
- KYC verification

**Best For:**
- SwissBorg ecosystem users

**Limitations:**
- Virtual card only
- Requires Swissborg account
- Debit card (no credit building)

---

### Shakepay Card

**Website:** [shakepay.com/card](https://shakepay.com/card)

**Status:** ✅ Active (✅ Verified December 2025)

**Overview:**
The Shakepay Card is a Bitcoin rewards prepaid Visa card available in Canada.

**Business Support:** ❌ Personal only

**Key Features:**
- Bitcoin-only rewards
- Canada-only availability
- Prepaid card
- No credit checks ✅ Verified

**Rewards Structure:**
- 0.5-1.5% cash back in Bitcoin ✅ Verified
- Rewards paid in BTC
- Automatically settled to bitcoin balance in Shakepay account

**Fees:**
- Annual Fee: $0 ✅ Verified (No annual fees)
- Foreign Transaction Fee: 0-3% by status (Base 3%, Bright 1.5%, Blue 0%)

**Requirements:**
- Canada residency
- KYC verification

**Best For:**
- Canadian residents
- Bitcoin-focused users
- Prepaid card users

**Limitations:**
- Canada only
- Bitcoin rewards only
- Prepaid card (no credit building)

---

### BitPay Card

**Website:** [bitpay.com](https://bitpay.com)

**Status:** ❌ Discontinued. Bitcoin.com News (2023-05-19, secondary) reported BitPay's announcement that last use was 2023-06-15; bitpay.com/card now redirects to the home page and no relaunch was found (checked 2026-12-24). The details below are historical.

**Overview:**
The BitPay Card was a prepaid debit card for spending Bitcoin, formerly available in the US.

**Business Support:** ⚠️ Partial (BitPay Business accounts available)

**Key Features:**
- Bitcoin spending
- US-only availability
- Prepaid card

**Rewards Structure:**
- 1% cash back (historical; terms unverified)
- Focus on Bitcoin spending utility

**Fees:**
- Annual Fee: $0
- Foreign Transaction Fee: 0%

**Requirements:**
- US residency
- KYC verification

**Best For:**
- Bitcoin users who want to spend BTC
- US residents
- Prepaid card users

**Limitations:**
- US only
- Discontinued; historical reward terms unverified
- Prepaid card (no credit building)

---

### Uphold Card

**Website:** [uphold.com](https://uphold.com)

**Status:** ⚠️ **Verification Required** - `/card` and `/debit-card` time out in headless Chromium.

**Overview:**
The Uphold Card has been listed historically, but current card landing pages time out in headless Chromium. Treat all card details as unverified until Uphold publishes an active card page.

**Business Support:** ⚠️ Partial (Uphold Business accounts available)

**Key Features:**
- Multi-crypto rewards (XRP, BTC, ETH, others)
- Tiered rewards (1-4%)
- US and EU availability
- Debit card

**Rewards Structure:**
- Base: 1% cash back
- Higher tiers: Up to 4% cash back
- Rewards paid in XRP, BTC, ETH, or other supported cryptos

**Fees:**
- Annual Fee: $0-$99.99/yr
- Foreign Transaction Fee: TBD

**Requirements:**
- Uphold account
- US or EU residency (varies)
- KYC verification

**Best For:**
- Multi-crypto users
- XRP holders
- US and EU users

**Limitations:**
- Availability varies by region
- Requires Uphold account
- Debit card (no credit building)

---

### CoinJar Card

**Website:** [coinjar.com/au/card](https://www.coinjar.com/au/card)

**Status:** ⚠️ Verify

**Overview:**
The CoinJar Card is a crypto debit card for Australia. The official AU card page confirms no monthly fees and rewards points on spend.

**Business Support:** ❌ Personal only

**Key Features:**
- Rewards points on every purchase (1% transaction fee returned)
- Australia-only availability
- Mastercard debit card (digital + physical)

**Rewards Structure:**
- 1% transaction fee returned as CoinJar Rewards points

**Fees:**
- Annual Fee: $0
- Purchase fee: 1% (returned as Rewards points)
- ATM withdrawal: 1%
- Foreign Transaction Fee: 2.99%

**Requirements:**
- Australia residency
- CoinJar account
- KYC verification

**Best For:**
- Australian residents
- CoinJar account holders
- Debit card users

**Limitations:**
- Australia only
- Rewards paid in points only
- Debit card (no credit building)

---

### Wayex (AU)

CryptoSpend Pty Ltd trades as Wayex. The Australian program is a custodial, reloadable prepaid Visa issued by Flexewallet for eligible Australian users subject to KYC. It has no annual fee or added card FX fee; crypto-funded purchases incur a separate 0–0.40% conversion fee by volume. Any of the 137 crypto assets listed on Wayex can fund it, including BTC, ETH, USDT and USDC. Recurring cashback and reward asset are TBD. [AU card](https://www.wayex.com/au/card/) · [Terms](https://www.wayex.com/au/applegal/appterms/) · [Fees](https://help.wayex.com/en/articles/9166801-wayex-fees).

### Wayex (USD)

The separate USD program is a custodial prepaid Visa issued by Lead Bank with Bridge as program manager. It uses a USD balance, has no annual fee, charges 1.5% card FX on non-USD purchases and no card FX fee on USD purchases. Funding and conversion costs are separate. The issuer lists 18 eligible markets including the US and Argentina. Recurring cashback and reward asset are TBD. [Card](https://www.wayex.com/en/card/) · [Availability](https://help.wayex.com/global/en/articles/13008621-supported-countries-for-the-wayex-card) · [Fees](https://help.wayex.com/global/en/articles/12628575-fees-limits-on-wayex).

---

### Ethena Pay

**Website:** [pay.ethena.fi](https://pay.ethena.fi); [Pricing](https://pay.ethena.fi/pricing); [Card Terms](https://pay.ethena.fi/card-terms) (read 2026-12-27)

**Eligibility:** 47 listed jurisdictions plus 31 US states.

Ethena Pay is a self-custody spend-path credit card issued by Third National with Rain as program manager; collateral stays in the user's wallet but the issuer holds a security interest and can liquidate it. Rewards are paid in AVAX by user tier and progressive calendar-month spend bands: Standard 4% on $0-$2,500 then 1% to $4,000 then 0%; Pro 4.5% on $0-$8,000, 2% to $10,000, 1% to $12,000, 0.5% after; VIP 5% on $0-$20,000, 2% to $30,000, 1% to $40,000, 0.5% after. The pricing page states there is no separate monthly, annual or lifetime cashback cap; purchases under $1 earn nothing and categories such as cash advances, ATM withdrawals, crypto/stablecoin/NFT/securities purchases, gambling and government payments are excluded.

Fees: no recurring account or card fee, free virtual issuance and replacement. The US card terms differ: they allow up to 3.00% foreign exchange fee and up to 3.00% cross-border fee ([US card terms](https://pay.ethena.fi/us-card-terms), updated 2026-12-17, read 2026-12-27). Under the non-US terms, non-USD purchases pass through Visa's conversion fee at cost, typically around 1%, with no issuer markup and no cross-border fee; USD purchases have no conversion cost. ATM withdrawal costs $1.00 plus 0.65% of the amount where available. [Pricing](https://pay.ethena.fi/pricing) (effective 2026-09-01, read 2026-12-27) · [Card Terms](https://pay.ethena.fi/card-terms) (effective 2026-06-01, read 2026-12-27).

---

### EtherFi Cash

EtherFi Cash is a self-custody spend-path credit card with business support. Its score is 78 on Core terms, below Ethena Pay and Wirex Card at 86, OKX Card at 84 and Bleap at 83. Eligibility is restricted by jurisdiction; US personal accounts have state limits. [Retail eligibility](https://help.ether.fi/en/articles/758780-in-which-countries-is-the-ether-fi-card-available) · [Business eligibility](https://help.ether.fi/en/articles/909315-in-which-countries-are-business-accounts-available) · [Cash product](https://etherfi.gitbook.io/etherfi/products/cash.md).

Core standard spend earns 3% on the first US$2,000 monthly, 1% on the next $1,000 and 0.5% thereafter. EUR/CHF purchases use US$800 and $1,500 equivalent bands, then 0.1%; one progressive monthly counter applies and merchant currency determines the rate. Cashback is claimable in ETHFI; there is no separate monthly cashback cap, only the spend bands. Business terms differ. Core rates change for new members on 2027-01-08 and existing members on 2027-02-08. [Cashback schedule](https://help.ether.fi/en/articles/262374-how-does-cashback-work) (read 2026-12-27).

Core has no recurring fee. On non-USD purchases Core FX is 1-1.5% under the international cardholder agreement (1% base plus up to 0.5%; US rate not stated); the FX help page lists a 0.5% added fee outside USD/EUR, but the EUR/CHF 0% comes from article titles only (bodies unread), so the lower added fee and EUR/CHF 0% remain unverified. Core virtual issuance costs $10 per card, including the first, in Argentina, Bangladesh, Bolivia, Colombia, Ecuador, Malaysia, Mexico, Nigeria, Peru, Philippines, South Africa and Thailand. Optional paid upgrades and other tiers have different terms. [Membership](https://help.ether.fi/en/articles/303625-how-do-membership-levels-work) · [FX](https://help.ether.fi/en/articles/304414-what-s-the-foreign-exchange-fx-rate-used-on-cash-transactions) · [Issuance](https://help.ether.fi/en/articles/833743-why-is-there-a-10-fee-for-my-virtual-cash-card).

---

### Gnosis Pay legacy card

New direct signups and new IBANs are closed. Existing cards stopped at 2026-12-20 23:59 UTC and the old app is withdrawals-only. The Safe and funds remain accessible without a withdrawal deadline. GNO cashback eligibility ended 2026-09-30. [Formal notice](https://help.gnosispay.com/articles/1452055581-formal-notice-closure-of-the-gnosis-pay-web-app-and-card-21-september-2026) · [Cashback and withdrawals](https://help.gnosispay.com/articles/3101071374).

Card transaction downloads in the web app were offered until the 2026-12-20 23:59 UTC cutoff; request records from Gnosis Pay support. [Issuer preparation guide](https://help.gnosispay.com/articles/9540714906).

Eligible EUR users can migrate to Rebind. Picnic is the Brazil migration route, but first card orders are paused. MiniPay is a new account, not an import of the Safe, balance or card. Partner products do not inherit the legacy score or terms. [Migration guide](https://help.gnosispay.com/articles/9340240615) · [Picnic notice](https://usepicnic.com/br/help/articles/novos-pedidos-cartao-picnic-temporariamente-pausados).

---

### MetaMask Card

**Website:** [metamask.com/card](https://metamask.com/card)

**Status:** ⚠️ Active; US signups temporarily paused (UK remains available)

**Overview:**
The MetaMask Card is a self-custodial Mastercard debit card developed by MetaMask. Users spend cryptocurrency directly from their MetaMask wallet, without pre-loading funds or using custodial wallets (provider Crypto Life, issuer Monavate per the card FAQ).

**Business Support:** ❌ Personal only

**Key Features:**
- **Self-custodial:** No pre-loading, funds stay in your wallet until spent
- **Smart contract authorization:** Payments verified on-chain in <5 seconds
- **Apple Pay & Google Pay support:** Contactless payments
- **Virtual card:** free; Metal card closed to new orders (existing cards work until they expire)
- **Global acceptance:** 150M+ Mastercard merchants worldwide
- **Multiple tokens:** mUSD, wETH, EURe, GBPe, USDC, USDT (card page, read 2026-12-29)

**Rewards Structure:**
- 1% mUSD back on virtual card purchases, auto-deposited as mUSD to your Money Account
- Exclusive benefits from global partner network

**Fees:**
- Annual Fee: $0 (Virtual); Metal closed to new orders
- Foreign Transaction Fee: 0%
- Maintenance Fee: None

**Requirements:**
- MetaMask wallet
- KYC verification
- Available regions: Andorra, Argentina, Austria, Belgium, Brazil, Bulgaria, Canada, Chile, Colombia, Costa Rica, Croatia, Cyprus, Denmark, Dominican Republic, El Salvador, Finland, France, Germany, Gibraltar, Greece, Guatemala, Guernsey, Hungary, Iceland, Ireland, Isle of Man, Italy, Japan, Jersey, Liechtenstein, Luxembourg, Malta, Mexico, Monaco, Netherlands, New Zealand, Norway, Panama, Poland, Portugal, Romania, Slovakia, Slovenia, Spain, Sweden, Switzerland, Thailand, United Kingdom, Uruguay, Vietnam; US signups temporarily closed (card page FAQ, read 2026-12-29)

**Best For:**
- MetaMask users wanting self-custodial spending
- Users who prefer not to use custodial card services
- International travelers (0% FX fees)

**Limitations:**
- US signups temporarily paused (UK remains available)
- Metal card closed to new orders

**Custody Model:** 🔐 Self-custody via smart contracts

**Score: 74**

---

### Tria Card

**Website:** [tria.so](https://tria.so) (card docs read 2026-12-26)

**Status:** ⚠️ Verify (invite-only beta per Tria FAQ)

**Overview:**
Tria Card is a self-custodial Visa prepaid card. It spends from 1,000+ cryptocurrencies while the user keeps full control of private keys. It is part of Tria's cross-chain neobank platform, which has gas-free transactions.

**Business Support:** ❌ Personal only

**Key Features:**
- **Self-custodial prepaid card:** Spend from 1,000+ cryptos
- **Three tiers:** Lite ($20/yr), Pro, Max
- **Gas-free transactions:** Cross-chain swaps without manual gas fees
- **Global availability:** 150+ countries
- **Apple Pay & Google Pay:** Mobile wallet support
- **Daily limits:** Up to $1M depending on tier
- **Airport lounge access:** Premium tier benefit

**Rewards Structure:**
| Tier | Cashback | Notes |
|------|----------|-------|
| Lite (was Virtual) | 1.5% | First $1,000/mo, then 0.5%; paid in USDT |
| Pro (was Signature) | 4.5% | First $1,000/mo, then 1%; paid in USDT |
| Max (was Premium) | 6% | First $2,000/mo, then 1%; paid in USDT |

**Important:** Cashback is paid in USDT on Arbitrum.

**Fees:**
- Annual Fee: From $20/yr (Lite); Pro/Max TBD. Card terms (2026-01-09) list $25 virtual / $109 plastic / $250 metal
- Foreign Transaction Fee: Up to 3% (US and international card terms); international terms add up to 1% international transactions and up to 1% USDC settlement/deposit
- Deposits/Withdrawals/Top-ups: $0 (promotional)

**Requirements:**
- Tria wallet account
- KYC verification
- No staking required

**Best For:**
- Users wanting high cashback rewards
- Multi-chain crypto holders
- Self-custody advocates

**Limitations:**
- Beta stage platform

**Custody Model:** 🔐 Self-custody

**Score: 67**

---

### Solflare Card

**Website:** [solflare.com/card](https://solflare.com/card)

**Status:** ✅ Active. Virtual Visa card issued by Rain, available in 46 countries and territories, not the US ([Solflare](https://help.solflare.com/en/articles/18852168-where-the-solflare-card-is-available), read 2026-12-24).

**Overview:**
Solflare Card is a virtual Visa card issued by Rain that spends USDC from your own Solflare wallet.

**Business Support:** ❌ Personal only

**Key Features:**
- **Self-custodial:** First true self-custody card on Solana
- **No top-ups required:** Instant conversion at point of sale
- **Zero hidden fees:** All fees displayed on transaction statements
- **Visa network:** virtual card
- **Apple Pay and Google Pay:** Supported (added manually)
- **Multi-factor authentication:** 2-of-3 key approval system

**Rewards Structure:**
- Up to 1.5% cashback in eligible regions, capped at $50 per calendar month ([Solflare](https://solflare.com/crypto-card), read 2026-12-05).
- Earlier (historical): no traditional cashback. Raffle rewards ran until Feb 14, 2026; each transaction earned raffle points or tickets, prizes included cars (ending with a Porsche 911 GT3), and a live leaderboard tracked entries.

**Fees:**
- Annual Fee: $0
- Foreign Transaction Fee: 1% Visa cross-border on USD payments, 2% total in other currencies ([Solflare](https://solflare.com/crypto-card), read 2026-12-05).
- Top-up fees: $0
- Conversion fees: Transparent, shown per transaction

**Requirements:**
- Solflare wallet
- KYC verification
- Residency in one of 46 supported countries and territories

**Best For:**
- Solana ecosystem users
- Users wanting self-custody without complexity
- Residents of supported countries

**Limitations:**
- 46 countries and territories; not available in the US
- Cashback capped at $50 per month

**Custody Model:** 🔐 Self-custody (2-of-3 multisig)

**Score: 77**

---

### Kast Card

**Website:** [kast.xyz](https://kast.xyz)

**Status:** ✅ Active (150+ countries, multiple tiers available)

**Overview:**
Kast is a stablecoin banking platform. Its Visa debit cards let users spend USDT, USDC, and USDe across 100M+ merchants worldwide. It has a tiered cashback system paid in USD; KAST Points are a separate reward.

**Business Support:** ✅ Yes (virtual USD bank accounts available)

**Key Features:**
- **Card tiers:** Standard, Premium, Private
- **Stablecoin-native:** USDT, USDC, USDe support
- **Virtual USD accounts:** ACH and Fedwire support
- **24/7 support:** Available across all tiers
- **Instant virtual cards:** Available in <2 minutes post-KYC

**Rewards Structure:**
| Tier | Annual Fee | Cashback | Notes |
|------|------------|----------|-------|
| Standard | $0 | 1.5% | Cashback in USD |
| Premium | $1,000/year | 2% | Cashback 2%; separate Reserve rate on balances up to 10% (not cashback) |
| Private | $10,000/year | 3% | Cashback 3%; separate Reserve rate on balances up to 12% (not cashback) |

**Fees:**
- Annual Fee: $0 (Standard) to $10,000/year (Private)
- Foreign Transaction Fee: 2% (on non-USD transactions)
- Standard Physical Card: Free (pay shipping $40)
- ATM Withdrawal: $3 + 2% (USD), additional 2% FX fee (non-USD)
- Small transaction fee: $0.25 per transaction under $20

**Requirements:**
- Kast account
- KYC verification (virtual card in 2 minutes)
- Available in 150+ countries

**Best For:**
- Stablecoin holders
- Users wanting tiered rewards
- International users needing USD accounts

**Limitations:**
- Annual fees for higher tiers
- Cashback is in USD; KAST Points are a separate reward
- Some tiers are expensive ($10K/year)
- Card funding uses partner custody / KAST treasury handling rather than user-controlled keys

**Custody Model:** 📋 CeFi / partner custody. June 2026 recheck moved this from self-custody. The reason: official KAST terms say user-transferred virtual assets are sold to KAST and then managed by a custodian for KAST, not held for the user.

**Score: 61**

---

### ThorWallet Card

**Website:** [thorwallet.org/cards](https://thorwallet.org/cards)

**Status:** ✅ Active (Basic; Premium coming soon). Available to residents of 175+ countries; exclusions include Bulgaria, China, India, Kenya, Nigeria, Russia and Vietnam ([ThorWallet](https://thorwallet.org/cards), read 2026-12-29).

**Overview:**
ThorWallet offers Mastercard debit cards that spend directly from your non-custodial DeFi wallet, with Swiss IBAN access. The [Basic virtual card](https://thorwallet.org/cards) has no top-up fee for USDC on Ethereum.

**Business Support:** ❌ Personal only

**Key Features:**
- **Non-custodial:** Full ownership of funds
- **Swiss IBAN:** SEPA payments from crypto account
- **Two card tiers:** Basic (free with invite code, else $5 one-off), Premium ($124 one-off; $99 with referral)
- **40M+ merchants:** Mastercard acceptance
- **Multiple payment platforms:** PayPal, Apple Pay, Google Pay, Samsung Pay
- **New 2026 program:** Instant activation, fee-free USDC top-ups

**Rewards Structure:**
- 0.5% USDC cashback on Premium (coming soon): first $5,000/mo for 3 months, then $2,000/mo ($5,000 with Community Tier); none on Basic
- Tier benefits vary by card level

**Fees (annual $0-$124 one-off; FX 1.5%):**
| Tier | Sign-up Fee | Top-up Fee | FX Fee |
|------|-------------|------------|--------|
| Basic | Free with invite code, else $5 one-off | 0% | 1.5% |
| Premium | $124 one-off ($99 with referral) | 0% | 1.5% |

**2026 Program Updates:**
- Physical and virtual cards
- Instant activation from day one
- USD-denominated cards
- Fee-free USDC top-ups

**Requirements:**
- THORWallet app
- KYC verification
- Available in 175+ countries (exclusions include Bulgaria, China, India, Kenya, Nigeria, Russia and Vietnam)

**Best For:**
- Cross-chain DeFi users
- Users wanting Swiss IBAN access
- Multi-currency crypto holders

**Limitations:**
- Cashback limited to Premium (0.5%, coming soon)
- One-off fee for Premium
- Some features "coming soon"

**Custody Model:** 🔐 Self-custody spend path

**Score: 71**

---

### Amp Pay Black Card

**Website:** [getamppay.com/amp-black-card](https://www.getamppay.com/amp-black-card) (read 2026-12-29)

**Status:** ✅ Offered (virtual card free, physical card available)

**Overview:**
Amp Pay is a self-custodial Solana wallet with a Visa secured credit card (US terms: credit card account, set credit limit; issuer Third National).

**Business Support:** ❌ Personal only

**Rewards Structure:**
- Cashback: up to 4% on qualifying spend per the card page Card Details table (read 2026-12-29); no current rate table beyond expired promotions
- The only rate terms read are the expired [March 2026 promotion](https://www.getamppay.com/card-promotion-tos): premium physical card required, 4% on the first $250, then 1%

**Fees:**
- Annual and monthly fee: $0
- Foreign currency: 1% ([US terms](https://www.getamppay.com/card-tos)); up to 3% ([international terms](https://www.getamppay.com/intl-card-tos))

**Requirements:**
- Amp Pay account
- Identity verification

**Custody Model:** 🔐 Self-custody

**Score: 70**

---

### Payy Card

**Website:** [payy.network](https://payy.network) or [docs.payy.network](https://docs.payy.network)

**Status:** ✅ Active (virtual card issued instantly after identity verification; card classification secured credit card, docs.payy.network, read 2026-12-29)

**Overview:**
Payy Card is the first non-custodial, privacy-preserving stablecoin Visa card. Built by a former Apple engineer, it uses zero-knowledge proofs so that spending does not reveal transaction data on public blockchains.

**Business Support:** ❌ Personal only

**Key Features:**
- **Privacy-first:** Zero-knowledge proofs hide transaction details
- **Self-custodial:** Spend USDC from Payy Wallet
- **No public blockchain exposure:** Transactions remain private
- **Visa acceptance:** Global merchant network
- **Non-custodial architecture:** You control your USDC

**Rewards Structure:**
- No cashback or card rewards currently (Payy Rewards app points have no monetary value)
- Focus on privacy rather than rewards

**Fees:**
- Annual Fee: $0
- Foreign Transaction Fee: 0% (Payy charges no fees; Visa/bank FX applies on non-USD purchases, docs read 2026-12-29)
- Standard Visa fees may apply

**Requirements:**
- Payy Wallet
- USDC holdings
- KYC verification

**Best For:**
- Privacy-conscious users
- USDC holders
- Users wanting self-custody with privacy

**Limitations:**
- No cashback/rewards
- USDC only (no multi-crypto)
- New platform (August 2025 launch)

**Custody Model:** 🔐 Self-custody with ZK privacy

**Score: 72**

---

### Tuyo Card

**Website:** [tuyo.com/card](https://tuyo.com/card)

**Status:** ✅ Active (1.5% instant cashback; dollar-balance Visa card, read 2026-12-29)

**Overview:**
Tuyo Card is a self-custodial Visa prepaid card that spends your eligible dollar balance. It pays 1.5% cashback, credited instantly.

**Business Support:** ❌ Personal only

**Key Features:**
- **Self-custodial:** Full control of USDC on Base
- **Visa prepaid card:** Virtual available now, physical coming soon
- **Apple Pay & Google Pay support:** Mobile wallet integration
- **41 countries:** US, Spain, EU, LATAM (NOT Australia or the UK; UK excluded per site footer, read 2026-12-29)
- **Cashback:** 1.5% on every eligible purchase

**Rewards Structure:**
- 1.5% cashback on every eligible purchase, credited instantly (refunds and declined payments do not earn; euro purchases earn 1.5% of the dollars charged) ([Tuyo](https://tuyo.com/card), read 2026-12-29)

**Fees:**
- Issuance Fee: $0
- Monthly / yearly Fee: $0
- USD transactions within the US: 0% fee
- FX and purchases outside the US: 1% FX (non-USD) + 1% outside the US, up to 2% total ([Tuyo](https://tuyo.com/card), read 2026-12-29).
- Daily spending limit: up to $50,000/day to start, rising to $100,000 then $200,000 as spending grows ([Tuyo](https://tuyo.com/card), read 2026-12-29).

**Requirements:**
- Tuyo account
- USDC on Base blockchain
- KYC verification
- Residency in supported countries

**Best For:**
- USDC holders on Base
- Users in supported 41 countries
- Users wanting flat cashback

**Limitations:**
- NOT available in Australia or the UK (despite @itstuyo handle)
- Only USDC (no multi-crypto)
- FX spread on non-USD

**Custody Model:** 🔐 Self-custody on Base

**Score: 72**

---

### Fuse Wallet Card

**Website:** [fusewallet.com](https://fusewallet.com)

**Status:** ✅ Active (Lead Bank prepaid Visa, Bridge program manager; cardholder agreement read 2026-12-29)

**Overview:**
Fuse Pay is a virtual Visa prepaid card built into the Fuse Solana smart wallet. It spends stablecoins directly from your wallet. It partners with Bridge for payment processing.

**Business Support:** ❌ Personal only

**Key Features:**
- **Solana smart wallet:** 2-of-3 multisig, no seed phrases
- **Virtual Visa prepaid:** Issued by Lead Bank
- **Bank transfers:** ACH (US) and SEPA (EU) support
- **No seed phrase:** Multi-factor authentication instead
- **Squads Protocol:** Built on Solana's smart account standard

**Rewards Structure:**
- No cashback currently
- Focus on utility and security over rewards

**Fees:**
- Annual Fee: $0
- Foreign Transaction Fee: 0%
- Standard Visa prepaid fees may apply

**Requirements:**
- Fuse wallet (iOS)
- Residency in a supported country. Fuse lists 18 countries on its card support page: US (excl. NY, AK), Argentina, Bolivia, Brazil, Colombia, Costa Rica, Dominican Republic, Ecuador, El Salvador, Ghana, Guatemala, Honduras, Mexico, Panama, Nigeria, Paraguay, Peru, Uruguay ([Fuse Card support page](https://fusewallet.com/support/fuse-visa-card), read 2026-12-29).
- KYC verification
- Stablecoin holdings

**Best For:**
- Solana ecosystem users
- US residents wanting stablecoin spending
- Users preferring no seed phrase model

**Limitations:**
- Over 18 countries; excluded US states include NY and AK
- Virtual card only (no physical)
- No cashback/rewards
- iOS only currently

**Custody Model:** 🔐 Self-custody (2-of-3 multisig)

**Score: 69**

---

### Spendly Card

**Website:** [usespendly.com](https://www.usespendly.com)

**Status:** ❌ Discontinued (domain parked)

**Overview:**
Spendly was a service offering instant no-KYC virtual prepaid cards funded with cryptocurrency. It supported multiple cryptocurrencies and converted crypto into usable cards in seconds. The service is discontinued and the domain is parked.

**Business Support:** ❌ Personal only

**Previous Features (When Active):**
- **No KYC:** Minimal info required
- **Instant cards:** Available within minutes
- **Apple Pay & Google Pay:** Mobile wallet support
- **180+ countries:** Global availability
- **Multiple cryptos:** BTC, ETH, SOL, BNB, XRP, LTC, USDC, USDT
- **Flexible balances:** $25 to $10,000 per card

**Rewards Structure (when active):**
- No cashback
- No subscriptions
- Focused on convenience and privacy

**Fees (when active):**
- Annual Fee: $0
- Subscription: None
- Card creation: Per-card pricing (one-time)
- Funded with crypto: 1:1 conversion minus fees

**Requirements (when active):**
- Minimal KYC
- Cryptocurrency holdings
- Supported: USDC (SOL, ERC20, BEP20), USDT (TRC20, ERC20, SOL, BEP20), BTC, ETH, SOL, BNB, XRP, LTC

**Previous Best For:**
- Privacy-focused users
- No-KYC spending needs
- Travelers needing quick cards
- Small to medium transactions

**Limitations:**
- Service discontinued; domain parked
- No cashback
- Prepaid only (reload required)
- Per-card fees
- Virtual only (no physical)

**Current Status:** Do not recommend - service discontinued; domain parked

**Custody Model:** 📋 CeFi / prepaid top-up conversion. June 2026 recheck found official Spendly terms describing crypto top-ups and card loading, but no official statement that users retain keys or self-custody through card spend.

**Score: 29**

---

### Avici Money Card

**Website:** [avici.money](https://avici.money) (docs read 2026-12-26; fees read 2026-12-27)

**Status:** ✅ Active (3 years operating, turned 3 on Jan 3, 2026)

**Overview:**
Avici is a self-custodial neobank with a collateral-backed Visa credit card. Users post crypto as collateral to get a spending limit without selling their assets.

**Business Support:** ✅ Business cards (virtual or physical Visa)

**Key Features:**
- **Collateral-backed credit:** Lock crypto, get spending power
- **Self-custodial:** Full control of funds
- **Physical card:** Available (Platinum $50, Signature $75)
- **Apple Pay & Google Pay:** Mobile wallet support
- **Real-time collateral:** Smart contract backing

**Collateral Model:**
- Post $500 crypto → Get $500 spending limit (1:1 ratio)
- Crypto locked in smart contract
- Provider fronts payment, crypto backs position
- Liquidation risk if collateral value drops

**Rewards Structure:**
- No cashback currently
- Focus on crypto preservation rather than rewards

**Fees:**
- Annual Fee: Platinum $0 recurring (one-time $15 first virtual card then $10, $50 physical); Signature $30 first year then $20/yr (virtual) or $75 physical then $20/yr from year two ([fees](https://docs.avici.money/getting-started/secured-credit-cards/fees-and-limits.md), read 2026-12-27)
- FX Fee: 0% forex markup; Visa may charge 0.4-1% cross-border on non-USD transactions ([fees](https://docs.avici.money/getting-started/secured-credit-cards/fees-and-limits.md))
- ATM withdrawal fees: Apply
- Penalty fees: Late payment, returned payment, liquidation events

**Requirements:**
- Avici account (iOS/Android)
- Cryptocurrency holdings for collateral
- KYC verification

**Best For:**
- Users wanting to avoid selling crypto
- Holders with volatile assets
- Users comfortable with collateral risk

**Limitations:**
- Visa cross-border fee of 0.4-1% on non-USD transactions (issuer charges no FX markup)
- Liquidation risk if collateral drops
- Multiple potential penalty fees
- No cashback rewards
- Collateral lock-up required

**Custody Model:** 🔐 Self-custody (smart contract collateral)

**Score: 71**

---

### Kontigo Card (DISCONTINUED)

**Website:** [kontigo.com](https://kontigo.com)

**Status:** ❌ Discontinued (Card program shut down January 2026)

**Overview:**
Kontigo was a USDC-focused neobank that offered stablecoin cards with Bitcoin cashback, primarily serving Latino markets. Rain terminated the card program in January 2026, following banking access issues and a $340K hack.

**Timeline of Issues:**
- **December 2025:** JP Morgan and Checkbook cut banking access citing Venezuela compliance risks
- **January 2026:** $340K USDC stolen from 1,005 user accounts
- **January 2026:** Rain shut down card program
- **Status:** Company refunded affected users but card program remains closed

**Previous Features (When Active):**
- 10% BTC cashback on purchases
- USDC wallet and stablecoin card
- 10% USDC yield
- USDT credit line
- Tokenized US stock investment

**Business Support:** ⚠️ Was available

**Score note:** the score is generated from the table columns; the card program is discontinued.

**Best For:**
- ~~Latino market users~~ (Service discontinued)

**Current Status:** Do not recommend - card program shut down

**Score: 51** (Discontinued)

---

### Bleap

**Website:** [bleap.finance](https://bleap.finance) (fetched 2026-10-15)

**Status:** ✅ Live in the EEA, Mexico, Brazil and Colombia per the card page ("More countries are on the way"); the help article still says EEA and Switzerland only.

**Overview:**
Mastercard debit card on an MPC wallet. Issuer entity: Bleap SIA (Latvia), MiCA CASP licence No. 27-55/2026/14 from Latvijas Banka; parent Bleap Ltd (UK). The page does not name the card-issuing bank.

**Rewards (USDC):** 20% on streaming, gaming and AI subscriptions; 3% on rides and food delivery; 1% at restaurants and supermarkets; 1% on everything else (per-category monthly spend limits; withdrawal needs €200 of everyday card spend in the last 30 days).

**Fees:** card issuance free; no monthly or annual fee; no markup on crypto-to-fiat conversion; 0% FX fees and no foreign transaction fees on payments in any currency; ATM free up to EUR 400 across 3 withdrawals every 30 days with the physical card.

**Custody Model:** Page says wallets are self-custodial MPC ("No single party, including Bleap, ever holds your complete key"). The table labels the spend path 📋 CeFi because the page does not say funds stay user-controlled until authorization, and the issuing bank is not named.

**Unverified:** business support, card-issuing bank. Card limits stated on the card page FAQ: €10,000 per payment, €15,000 per day, €30,000 every 30 days.

---

### Tangem Pay

**Website:** [tangem.com/en/tangem-pay](https://tangem.com/en/tangem-pay/) (fetched 2026-10-15)

**Status:** ✅ Basic and Plus available; Prestige on waitlist; welcome bonus and boosted rates "coming soon".

**Overview:** Visa card issued by Rain (Visa Principal Member). Basic is Visa Platinum, Plus is Signature, Prestige is Infinite.

**Rewards:** Basic 1%, Plus 2%, Prestige 4%; monthly caps $100 / $300 / $1,000. Basic is free; Plus is $29.99/month (waived at $4,500 monthly spend or $65,000 in Yield Mode); Prestige is $999/year (coming soon). ATM fee 4% / 2% / 1%. Daily spend limits $10,000 / $50,000 / $100,000. Bank top-up Basic: $1 ACH or $10 FedWire.

**Custody Model:** Main assets stay in the non-custodial Tangem Wallet, but only the balance loaded onto the card can be spent, so the table labels the spend path 📋 CeFi.

**Availability:** US and select countries in LATAM, APAC, MEA and Africa ([Tangem Pay](https://tangem.com/en/tangem-pay/), read 2026-12-05). The table shows available tiers only (Basic 1%, Plus 2%). Prestige 4% / $999 per year is waitlisted.

**Unverified:** FX fee, full list of eligible jurisdictions, KYC wording.

---

### Phantom Cash Card

**Website:** [phantom.com/cash](https://phantom.com/cash) (fetched 2026-10-15)

**Status:** ⚠️ Early rollout. The page says the card is "launching first in the U.S., except in New York". SpendNode (secondary) dates the US launch 2026-03-31.

**Overview:** Visa card issued by Lead Bank; Bridge Ventures LLC is program manager; Phantom is platform provider. Spends the CASH stablecoin balance. Identity verification is required for the card (handled by Stripe).

**Rewards / fees:** no cashback stated. "Fees may apply"; amounts, FX and annual fee not listed (TBD).

**Custody Model:** 📋 CeFi (prepaid card balance held with issuer and program manager).

---

### OKX Card

**Website:** [okx.com/card](https://www.okx.com/card); [Cashback FAQ](https://www.okx.com/en-eu/help/okx-card-eea-ongoing-cashback-faq) (updated 2026-12-25, read 2026-12-27); [Card Terms addendum](https://www.okx.com/en-eu/help/eea-regional-addendum-to-pay-wallet-terms)

The OKX Card is an EEA debit card funded from OKX Pay. Ongoing cashback (effective 2026-09-01) ranges from 2% to 10% by VIP level and is paid in USDG only on USDG-funded purchases; EUR-funded spending earns no cashback. Monthly cashback caps are calculated on a calendar-month basis and reset at the start of each month: Non-VIP 2% capped at EUR 50/mo (full at EUR 2,500 spend), VIP 1 4% cap EUR 300 (EUR 7,500), VIP 2 4.5% cap EUR 450 (EUR 10,000), VIP 3 5% cap EUR 1,000 (EUR 20,000), VIP 4+ 10% cap EUR 1,000 (EUR 10,000). The top 10% rate therefore requires VIP 4+, a EUR 1,000/month cashback cap, and USDG-funded purchases. VIP status depends on OKX activity/assets such as account balance and trading volume. Excluded merchant categories (MCC list) do not earn, and refunded purchases claw back cashback.

Fees: the card page states no transaction or FX fees, with a 0.1% market-rate conversion spread when converting crypto to fiat at purchase ([OKX Card](https://www.okx.com/card), read 2026-12-27). Cashback is credited in USDG to the OKX Pay account within 72 hours of settlement. [Cashback FAQ](https://www.okx.com/en-eu/help/okx-card-eea-ongoing-cashback-faq) (read 2026-12-27).

---

### Oobit

**Website:** [oobit.com/crypto-card](https://www.oobit.com/crypto-card); [Fees](https://www.oobit.com/fees); [5X Reward Terms](https://www.oobit.com/legal/5x-reward-terms) (last updated 2026-10-19, read 2026-12-27)

Oobit is a Visa card, usable with Apple Pay and Google Pay, funded from a connected wallet or stablecoin balance; the 5X Reward Terms set the rates and caps: stablecoin rewards are 5% of eligible transactions paid in USDT or USDC, capped at a maximum spend of USD 200; token rewards are 10% on eligible transactions paid with OOB tokens, capped at a maximum spend of USD 1,000. ATM withdrawals and transfers are not eligible; points are a separate programme (1,000 points = USD 1).
Fees: no fee to get the card and no monthly card fee. Card payments carry a 1% fee (card terms: $0.25 or 1%, whichever is higher, per transaction); the card is denominated in USD and payments in other currencies incur a 0-1.5% foreign exchange fee (card terms Important Disclosures); ATM withdrawals carry a 2.5% fee ([Fees](https://www.oobit.com/fees), read 2026-12-27; [Card Terms](https://www.oobit.com/legal/card-terms), read 2026-12-29). Swap crypto 1.10%. Custody: the card page says you can pay directly from your connected wallet with funds staying in crypto until you pay and no preloading, or send stablecoins to an Oobit balance; the card terms name Third National as Issuer creditor funding payments against your crypto, so the row labels the spend path 🔐 Self with the prefund-balance option noted.

---

### Kraken Card (Krak)

**Website:** [kraken.com/app/crypto-card](https://www.kraken.com/app/crypto-card); US launch post [blog.kraken.com/product/krak/us-launch](https://blog.kraken.com/product/krak/us-launch); [Krak Debit Card FAQ](https://support.krak.app/articles/krak-card-faqs), [pricing](https://krak.app/pricing) and [US cashback terms](https://krak.app/legal/us-card-cashback-terms) (read 2026-12-27)

- **UK/EEA:** virtual and physical Mastercard debit card for UK and EEA residents, issued by UAB Monavate. Up to 2% back in BTC or local currency (EEA tiers 0.5% from EUR 200, 1% from EUR 1,000, 1.5% from EUR 10,000, 2% from EUR 50,000 average balance; Starter below EUR 200 earns 0%). No annual, monthly, transaction or FX fees; Mastercard rate passed on without markup, with a variable spread when spending crypto.
- **US:** Visa debit card issued by Lead Bank (Stripe technology), launched 2026-08-18; up to 2% in USD or BTC; "No hidden fees, monthly fees, or annual fees"; FX fee not stated. US cashback terms (krak.app/legal/us-card-cashback-terms, read 2026-12-27) list Starter below $1,000 0%, Lite $1,000 1%, Pro $10,000 1.5%, Elite $75,000 1.75% and Max $150,000 2% (30-day average assets), with no daily or monthly cashback caps; tiers may change. The support page (support.krak.app/articles/us-krak-card-cashback-overview) lists different thresholds (0.5% / 1% / 1.5% / 2% at USD 200 / 1,000 / 10,000 / 50,000); the two pages conflict above Starter, only "up to 2%" is consistent.
- **Conversion fees besides FX (all regions):** card crypto spend adds a variable spread to the conversion; separately, an Instant Buy/Sell/Convert order before transfer carries a fixed 1% trading fee plus a spread (Small Balance Conversions below the minimum order size: fixed 3%) ([Krak pricing](https://krak.app/pricing), read 2026-12-27).

---

### Reap

Reap offers a secured corporate Visa credit card with physical and virtual cards, 1:1 collateral and USD/HKD settlement. Reap holds the collateral; USDC and USDT are collateral or repayment assets, not rewards. Entity KYB is required. Reap confirms issuance in Hong Kong and Mexico; wider KYB documentation is not a card issuance whitelist. [Product](https://reap.global/products/cards) · [KYB](https://support.reap.global/hc/en-us/articles/16363991667343-KYB-document-requirements-by-country).

The annual fee is $0 and purchase FX is 2% outside the card's settlement currency. ATM and payout FX fees are separate. Recurring cashback and its reward asset are TBD. [Pricing](https://reap.global/resources/info/pricing).

A one-time offer pays 10% of the first $5,000 qualifying spend, up to $500 once per eligible notified new business. It applies to qualifying advertising, software and cloud spend in a 30-day window, under the dated KYB and invitation terms. It is excluded from recurring cashback rankings. [Offer terms](https://reap.global/legal/reap-new-business-cashback-offer-terms-and-conditions).

---

### Kolo

**Website:** [kolo.xyz](https://kolo.xyz); [Terms of Use](https://kolo.xyz/docs/terms-of-use) (updated 2026-07-01); [Bitcoin cashback page](https://promo.kolo.xyz/bitcoin-cashback/bitcoin-main/)

Fetched 2026-12-22. Kolo is a crypto-funded card from Hardline Holding Limited (Kazakhstan), with Card Services provided in collaboration with Signify Holdings Inc (Rain). The Terms describe a non-custodial MPC wallet, but card services and card funding run through the Rain program; this row labels card-spend custody **📋 CeFi**. The main page says 160+/170+ countries, top up with crypto (BTC, ETH, USDC, and others), automatic conversion at payment, and Apple Pay / Google Pay support. The cashback page states 2% back in BTC on every card purchase, a free virtual Kolo Visa, no monthly fees, and low swap fees; the Terms set a 1% base fee for exchange/swap orders and say cashback rates, limits and the program itself may change or stop. Card annual fee and FX fee are not stated, so **TBD**.

### Solid

**Website:** [solid.xyz](https://www.solid.xyz); [What is the Solid Card](https://support.solid.xyz/articles/what-is-the-solid-card) (updated 2026-12-29)

Rechecked 2026-12-29. Free virtual Visa issued by Wirex, spending the Solid Wallet from a non-custodial smart account; available in 69 countries including the UK, every EU member state, and countries across Latin America, Africa, Asia, the Middle East and Australia. Cash is the default debit-like spend mode; Credit mode is live and borrows against Earn collateral; Smart is coming soon. Tiers: Core 3% back (first $250/mo, free); Prime 4% (first $2,000/mo, $299/yr or 250K FUSE locked / $15,000 in Earn); Ultra 5% (first $4,000/mo, $1,199/yr or 1M FUSE / $75,000 in Earn); 1% applies above each band with no monthly cap, and Prime/Ultra add category boosts up to 10%/20%. Cashback is held 14 days and paid into Earn as FUSE (default, no fee), or USD/EUR as soUSD/soEURC or BTC as WBTC at 90% (help centre read 2026-12-29). No issuance or monthly fee; non-USD purchases from the dollar balance cost 2% (Core), 0.75% (Prime), 0% (Ultra); USD purchases and euro-balance euro purchases are free. Business support is not stated on the fetched card page (**⚠️**).

### Pulsar Money

**Website:** [pulsar.money](https://pulsar.money); [Help Centre](https://help.pulsar.money); [Cards & Payments](https://help.pulsar.money/en/collections/19824578-cards-payments)

Fetched 2026-12-22. USD and EUR accounts funded 1:1 with USDT/USDC (USD) or EURC (EUR), no Pulsar funding fee; virtual Visa card with Apple Pay / Google Pay. The card spends the available USD or EUR balance (**📋 CeFi**), with 0% Pulsar FX fees for same-currency spending and 1% for cross-currency; direct ETH funding and ETH card spending are not supported yet. Up to 5% cashback is awarded as points (rates depend on plan and monthly spend band) and redeemable into the USD balance; plans are Free ($0), PRO ($120/yr or $9.99/mo) and Ultra ($1,200/yr or $100/mo). Crypto deposits are supported on EVM networks, Solana and TRON (including USDT on TRON). The page is Europe-focused and says global spending, and residents of 73 countries can apply for the card (list checked by Pulsar 2026-11-10; US not included); the page markets a non-custodial wallet while card balances sit in the funded account, and states regulated services are provided by authorised providers under their own terms.

### Peanut

**Website:** [peanut.me/peanut-card](https://peanut.me/peanut-card); [Card Terms — International](https://peanut.me/en/card-terms-international) (effective 2026-07-14)

Fetched 2026-12-22. Virtual Visa only (no physical card), spending the Peanut balance; no monthly or annual fees. Dollar purchases do not convert; other currencies convert at the Visa rate plus 1%, and international terms add 1% cross-border (up to 2%), with no Peanut fee on top. The card page says card spending uses USDC held in a dedicated smart contract and funds can be added from the Peanut wallet; the International Card Terms name Third National as Issuer and Signify Holdings (Rain) as program sponsor, and describe a secured Account with collateral in a linked wallet, a security interest and liquidation on default. Peanut and the Issuer do not hold custody but can liquidate collateral, so the row is **🔐 Self** with that caveat; the Terms call it a secured credit Account (Type Credit). The International Terms exclude US citizens (US terms are separate) and limit use to personal, family or household use; country availability is not listed. Cashback and reward currency are not stated (**TBD**). Card applications require verification, at least $10 in Peanut balance, and approval.

### Rizon

**Website:** [getrizon.com/card](https://www.getrizon.com/card); [Spend page](https://www.getrizon.com/spend); [Fees and limits](https://www.getrizon.com/fees-and-limits)

Fetched 2026-12-22. Rizon offers virtual, physical and (coming soon) metal Visa Platinum cards, with Apple Pay / Google Pay and ATM withdrawals. The card page says 2.5% cashback on every eligible dollar spent plus RizPoints on every swipe; the Spend page also says "up to 2.5% cashback". Rizon markets the wallet as non-custodial and says wallets are controlled solely by users (Privy infrastructure); card, smart-contract wallet and transfer services are provided by Signify Holdings Inc and Nimbus LLC (Rain), so the row is **🔐 Self** with Rain as the licensed service provider. Fees page: account maintenance free; card issuance/replacement price is "Check app for price" (no annual fee shown, so the annual fee and the issuance price stay **TBD**); USD card spend free; non-USD card spend 1.7% + $0.10 (1.02% with the Rizon Emerald subscription, advertised from $5.59/month); deposits, Rizon-user sends and limits free/no limit. The site footer restricts services to US and LATAM residents, while the card page claims 122+ countries supported and spending in 147+ countries; the country list is not published, so the row records both claims. Business support is linked in navigation but not stated on the card page (**⚠️**).

### Solayer Pay

**Website:** [solayer.org/product/solayer-pay](https://solayer.org/product/solayer-pay)

Fetched 2026-12-22. Solayer Pay is a crypto-native Visa card that spends stablecoins directly from the wallet with on-chain settlement, available as virtual and physical cards, with Apple Pay / Google Pay and P2P transfers at 0% fees; the site says 45,000+ cardholders. The product page says it works globally at Visa merchants and mentions yield on eligible balances and a points system, but does not state card cashback or FX fee (the travel page states zero annual fees), issuer, supported-region list or business support; those stay **TBD** rather than using secondary snippets. An official @Solayer_Pay X post indexed in search says 2% cashback for everyone and 3% for new cardholders on the first $1,000, but the post was not fetched, so it is not applied.

### SafePal Card

**Website:** [safepal.com/en/bank](https://www.safepal.com/en/bank); [Fee Rates for the SafePal Fiat Gateway and Mastercard](https://safepalsupport.zendesk.com/hc/en-us/articles/22647224575643-Fee-Rates-for-the-SafePal-Fiat-Gateway-and-Mastercard); [FAQs](https://safepalsupport.zendesk.com/hc/en-us/articles/22646856800027-FAQs-about-the-SafePal-Fiat-Gateway-and-Mastercard); [Account Tiers, Points and Privileges](https://safepalsupport.zendesk.com/hc/en-us/articles/22646881975195-Introducing-the-Account-Tiers-Points-and-Privileges-of-the-SafePal-Fiat-Gateway-Services)

Fetched 2026-12-29. SafePal Card is a virtual Master debit card jointly issued by SafePal and Fiat24, tied to a Swiss IBAN account with KYC by Fiat24 (**CeFi**); balances are recorded as EUR24/USD24/CHF24 on Arbitrum behind an account NFT and the issuer handles compliance. No account opening or management fees, 1% FX on non-USD, and no card cashback: SFP tier points only unlock top-up fee rebates and referral tiers, so Rewards is None (SFP tier points). Eligibility covers 61 countries listed by the gateway regions API (`getCountry`), with the US not listed; `/en/bank/regions` is JS-rendered and its `getMasterCountries` API returned empty data. Personal IBAN and card only, so Biz is ❌. Page title metadata says "Visa cards" but the page FAQ and support articles say Mastercard jointly issued with Fiat24, which the row follows.

### Exa Card

**Website:** [exactly.app/exa-card](https://www.exactly.app/exa-card); [About the Exa Card](https://help.exactly.app/en/articles/8977122-about-the-exa-card); [Card availability and usage](https://help.exactly.app/en/articles/8979641-card-availability-and-usage); [Where is the Exa Card issued](https://help.exactly.app/en/articles/10209480-where-is-the-exa-card-issued); [Fees](https://help.exactly.app/en/articles/9055779-exa-card-associated-fees-and-costs); [Terms and conditions](https://help.exactly.app/en/articles/10707672-exa-card-terms-and-conditions)

Fetched 2026-12-29. Exa Card is a collateral-backed Visa Signature credit card issued in the US via Rain/Third National (Nimbus LLC d/b/a Third National); users transfer funds to a self-custodial wallet and the card runs on non-custodial smart contracts (**Self**), with cards issued by licensed third parties. Pay now in USDC or in 1-9 installments at 0% APR under terms effective 2026-12-22. Fees: 1.5% foreign exchange plus 1% cross-border; no general cashback (invitation/promo offers only), Rewards None, annual fee $0 ("The Exa Card comes 100% free with your Exa Wallet"). Region follows the current allow-list of select countries plus 30 US states (EU/UK/CA not listed; a separate prohibited-countries list applies) — an older help article's "180+ countries" was superseded by the updated allow-list. Exa Business Card exists, so Biz ✅.

### Coinbase One Card

**Website:** [coinbase.com/creditcard](https://www.coinbase.com/creditcard)

Fetched 2026-12-29. Coinbase One Card is an American Express network credit card issued by First Electronic Bank and offered via Coinbase/Cardless for Coinbase One members (**Exch**: rewards and assets sit on Coinbase). US only, excluding U.S. territories, and the security-deposit variant is not available in DC. Cash back is tiered by Coinbase assets: 2% up to $10K assets, 2.5% at $10K-50K, 3% at $50K-200K and 4% at $200K+, with 2.5-4% capped at $10K purchases per month and 5% on the travel portal; FX 0% ("no foreign transaction fees"). Rewards pay BTC, crypto, cash or stocks, with USD cash back to the Coinbase USD Wallet. The card itself is $0 but requires a paid Coinbase One membership (annual plan from $49.99/yr). Consumer card only, Biz ❌.

### Hyperbeat Pay

**Website:** [hyperbeat.org/credit-card](https://hyperbeat.org/credit-card); [hyperbeat.org/fees](https://hyperbeat.org/fees)

Fetched 2026-12-29. Hyperbeat Pay is a Visa card for self-custodial HyperEVM wallets (**Self**): a passkey-controlled smart wallet keeps collateral in the user wallet while the operator is authorized for settlement. Cash Mode spends beatUSD like a debit card; Credit Mode borrows beatUSD against BTC/ETH/SOL/HYPE/beHYPE/USD+ collateral. Cash back is 0.20% base, up to 1.0% with four boosters (uncapped) and up to 12% with trading-volume tiers on capped spend, paid in HYPE; FX is 0.4% to 1% on the Visa exchange rate; Rewards HYPE. First virtual card free, $5 each additional card, no annual fee. Region covers Europe, much of Latin America and Africa, Australia, New Zealand, Japan, Hong Kong, Singapore, Malaysia, Thailand, Philippines, Pakistan, Bangladesh, UAE and most US states, with an excluded list on help. Business Banking nav lists Cards but no business card page was read, so Biz ⚠️.

### Xapo Bank Card

**Website:** [xapobank.com/en/banking/transact](https://www.xapobank.com/en/banking/transact); [FAQ payments](https://www.xapobank.com/en/help/faq/payments-and-global-transfers); [Membership](https://www.xapobank.com/en/membership)

Fetched 2026-12-29. Xapo Bank Card is a metal Visa/Mastercard debit card (instant virtual card also available) for Xapo Bank members (**CeFi**: Xapo Bank Limited, a regulated Gibraltar credit institution; crypto services via Xapo VASP Limited MPC custody, crypto deposits not under GDGS). The card is accepted for purchases and ATM in 100+ countries, while membership eligibility varies and no issuer page lists eligible countries, so Region records the acceptance reach with eligibility varies. Cash back is 2% in BTC on qualifying card spend, capped so qualifying spend is limited to 20% of the average USD balance; FX 0% with unlimited free FX at card scheme rates (BTC conversion spread 0.29%); Rewards BTC. Membership costs $1,000/yr, which the row records as the annual fee; other card fees: ATM over $100/month 2%, replacement card $25. Consumer membership card only, Biz ❌.

---

## Rewards Comparison

### Highest Cash Back Rates

Headline maximums. Many require staking or tiers, and several are unverified (see [CRYPTO_CARDS.md](./CRYPTO_CARDS.md) for current figures).

Active (✅) cards only, highest headline first.

1. **Bleap** - up to 20% in listed categories, 1% base
2. **ToonPay** - 1-15%, conditions apply
3. **OKX Card** - 2-10% in stablecoins
4. **Wirex Card** - 0.5-8% in USD, by tier
5. **Ethena Pay** - 4-5% in AVAX, falling by spend band
6. **Solid** - up to 5%, by plan
7. **Pulsar Money** - up to 5% in points, by tier and spend band

### Base Cash Back Rates (No Staking)

1. **Plutus Card** - 3% (spending paused late 2025; free virtual card advertised again, checked 2026-12-25)
2. **Coinbase Card** - TBD (not stated on issuer page)
3. **Uphold Card** - 1% (up to 4% with higher tiers)
4. **Gemini Card** - 1% (up to 4% categories)
5. **Crypto.com Midnight Blue** - 0%
6. **Fold Card** - 0.25% base, up to 3% with Fold Reserve
7. **Shakepay Card** - 0.5-1.5%
8. **Swissborg Card** - 0% on spend (BORG rebate of exchange fee)
9. **CoinJar Card** - 1% (rewards points)

### Recommendations by Use Case

#### Best for Building Credit
- **Gemini Credit Card** - Traditional credit card reports to credit bureaus

#### Best for High Cash Back (No Staking)
- **Plutus Card** - 3% base (UK; spending paused late 2025; virtual card advertised again, checked 2026-12-25)

#### Best for Bitcoin Rewards
- **Fold Card** - 0.25% base, up to 3% with Fold Reserve (US)
- **Shakepay Card** - 0.5-1.5% (Canada)

#### Best for Multi-Crypto Rewards
- **Coinbase Card** - BTC, ETH, others (US)
- **Gemini Card** - BTC or 50+ cryptos (US)

#### Best for No Staking Required
- **Coinbase Card** - cash back TBD (US; not stated on issuer page)
- **Gemini Card** - 1-4% (US)
- **Plutus Card** - 3% (UK; spending paused late 2025; virtual card advertised again, checked 2026-12-25)
- **Fold Card** - 0.25% base, up to 3% with Fold Reserve (US)

#### Best for Staking Rewards
- **Crypto.com Visa** - Up to 4.5% with CRO stake

#### Best for EU/UK Users
- **Nexo Card** - Crypto-backed credit (EU, UK)
- **Plutus Card** - 3% PLU rewards (UK; spending paused late 2025; virtual card advertised again, checked 2026-12-25)
- **Swissborg Card** - BORG rebate on exchange fees (EEA, UK, CH)

#### Best for Global Users
- **Crypto.com Visa** - Tiered rewards (Global)
- **Wirex Card** - USD cash rewards (Global)
- **Uphold Card** - Multi-crypto (US/EU ⚠️ unverified)

#### Best for Australia
- **CoinJar Card** - 1% rewards points (current status not verified)
- **Wayex (AU)** - prepaid Visa; recurring rewards TBD

---

## Fee Analysis

### Annual Fees

See the Annual Fee column in [CRYPTO_CARDS.md](./CRYPTO_CARDS.md).

*Note: Some premium tiers or subscription services may have fees (e.g., Coinbase One for higher rewards)*

### Foreign Transaction Fees

See the Foreign Fee column in [CRYPTO_CARDS.md](./CRYPTO_CARDS.md) (FX Fee).

### Other Fees

- **ATM Fees:** Vary by card (check individual terms)
- **Crypto Conversion Fees:** Spread fees may apply (check individual terms)
- **Staking Lock Fees:** Crypto.com requires 12-month lock for tier benefits (US)
- **Credit Card Interest:** Gemini and Nexo charge interest if balance carried

---

## Eligibility & Requirements

### Credit Check Required

- **Gemini Credit Card** - Yes (traditional credit card)
- **Nexo Card** - No (crypto-backed, uses collateral)

### Staking Requirements

- **Crypto.com Visa** - Optional (no stake or subscription = 0% cash back; per the US issuer page, checked 2026-12-23, rewards need a 12-month CRO stake: Ruby $500, Jade/Indigo $5,000, Icy/Rose $50,000, Obsidian $500,000; Ruby and Jade/Indigo can use a Level Up subscription instead)
- **Plutus Card** - Optional (for additional perks)
- **Other cards** - None required

### Account Requirements

- Most cards require an account with the issuer (Coinbase, Gemini, etc.)
- KYC verification required for all cards
- Geographic restrictions apply (see below)

### Business Account Support

#### Cards with Business Account Support

**Crypto.com Visa Card**
- **Website:** [crypto.com/cards](https://crypto.com/cards)
- **Business Support:** ✅ Yes
- **Notes:** Crypto.com offers business accounts with card access

**Nexo Card**
- **Website:** [nexo.com/crypto-card](https://nexo.com/crypto-card)
- **Business Support:** ✅ Yes
- **Notes:** Nexo Business accounts available with card access

**Binance Card**
- **Website:** [binance.com/en/cards](https://www.binance.com/en/cards)
- **Business Support:** ⚠️ Verify
- **Notes:** Binance Business accounts exist; business use of the card is not verified

**Wirex Card**
- **Website:** [wirex.one/stablecoin-and-crypto-card](https://www.wirex.one/stablecoin-and-crypto-card)
- **Business Support:** ✅ Yes
- **Notes:** Wirex Business accounts and corporate cards available (Wirex One card inside Wirex One)

**BitPay Card**
- **Website:** [bitpay.com](https://bitpay.com)
- **Business Support:** ⚠️ Verify
- **Notes:** Card discontinued (see BitPay Card section)

**Uphold Card**
- **Website:** [uphold.com](https://uphold.com)
- **Business Support:** ⚠️ Verify
- **Notes:** Uphold Business accounts exist; business use of the card is not verified

**Reap**
- **Website:** [reap.global](https://reap.global)
- **Business Support:** ✅ Yes (Business-focused platform)
- **Notes:** Secured corporate Visa; HK/MX issuance and KYB eligibility vary.

#### Cards with Personal Only

- Coinbase Card
- Gemini Credit Card
- Plutus Card
- Swissborg Card
- Fold Card
- Shakepay Card
- CoinJar Card
- Wayex (AU)
- Wayex (USD)

---

## Security & Trust

### Considerations

1. **Regulatory Compliance:** Verify cards are licensed in your jurisdiction
2. **Insurance:** Check if funds are insured (FDIC, etc.)
3. **Company Track Record:** Research company history and security incidents
4. **Token Volatility:** Staking requirements expose you to token price risk
5. **Lock-up Periods:** Crypto.com requires 12-month staking lock (US)

### Trust Indicators

- **Established Companies:** Coinbase, Gemini, Binance, Crypto.com
- **Regulatory Status:** Check licensing in your jurisdiction
- **Security Audits:** Research if cards/platforms have been audited
- **User Reviews:** Check community feedback and reviews

---

## Tax Considerations

### Important Notes

⚠️ **Tax Implications Vary by Jurisdiction**

**US Considerations:**
- Crypto rewards may be taxable as income
- Spending crypto may trigger capital gains/losses
- Consult a tax professional

**EU/UK Considerations:**
- Tax treatment varies by country
- Some jurisdictions treat crypto rewards differently
- Consult a tax professional

**General:**
- Keep records of all transactions
- Track reward earnings
- Document crypto conversions
- Consult a tax professional familiar with crypto taxation

---

## Sources

- **1inch Card:** programme discontinued, new sign-ups closed ([1inch Card FAQ](https://help.1inch.com/en/articles/17662416-1inch-card-faq)).
- **Avici Money:** secured credit card docs, regions and prohibitions, virtual and physical cards, and business cards ([secured credit cards](https://docs.avici.money/getting-started/secured-credit-cards.md), [regions](https://docs.avici.money/getting-started/secured-credit-cards/regions-and-prohibitions-for-avici-card.md), [virtual and physical cards](https://docs.avici.money/getting-started/secured-credit-cards/virtual-and-physical-cards.md), [business cards](https://docs.avici.money/getting-started/business-cards/what-are-business-cards.md)).
- **Binance Card:** Brazil card overview and cashback terms ([Brazil FAQ](https://www.binance.com/en/support/faq/an-overview-of-the-binance-brazil-card-53e464e091ba40d39f88f5f62882166c)).
- **Bitget Wallet Card:** card rewards and campaign ([Bitget Wallet](https://web3.bitget.com/card)); Nigeria listing lead ([Bitcompare](https://bitcompare.net/blog/best-crypto-cards#monolith)).
- **BitMart Card:** discontinued card listing and notice ([ucard.observer](https://ucard.observer/en/compare/), [The Block](https://www.theblock.co/post/409670)).
- **BitPay Card:** card page ([bitpay.com](https://bitpay.com/card)).
- **Bitpanda Card:** card page and spend path ([bitpanda.com/en/card](https://www.bitpanda.com/en/card)).
- **Bleap:** card page ([bleap.finance](https://www.bleap.finance/card)).
- **Bybit Card:** rewards introduction ([bybit.com](https://www.bybit.com/en/help-center/article/Introduction-to-Bybit-Card-Rewards)).
- **COCA:** card availability, cashback rules and fees ([COCA](https://coca.xyz), [cashback docs](https://docs.coca.xyz/coca/membership-and-rewards/8-cashback.md), [fees and limits](https://help.coca.xyz/support/solutions/articles/205000075586-coca-fees-and-limits)).
- **Crypto.com Visa:** US fees and limits and rewards/benefits ([fees and limits](https://help.crypto.com/en/articles/5966563-crypto-com-prepaid-visa-card-fees-and-limits-united-states), [rewards and benefits](https://help.crypto.com/en/articles/2742447-crypto-com-prepaid-visa-card-rewards-benefits)).
- **Cypher Card:** wind-down page, notice of termination and Nium acquisition ([wind-down](https://www.cypherhq.io/wind-down-support/what-is-happening-to-cypher), [notice](https://www.cypherhq.io/notice-of-termination), [Nium](https://www.nium.com/newsroom/nium-acquires-cypher)).
- **Deblock:** cards and pricing plans ([cards](https://deblock.com/en/cards), [pricing](https://deblock.com/en/pricing-plans)).
- **Ethena Pay:** pricing, card terms and general terms ([pricing](https://pay.ethena.fi/pricing), [card terms](https://pay.ethena.fi/card-terms), [terms](https://pay.ethena.fi/terms)).
- **EtherFi Cash:** international cardholder agreement ([international agreement](https://etherfi.gitbook.io/etherfi/legal/ether.fi-legal/ether.fi-cash-cardholder-agreement-inc.-international.md)).
- **Fold Card:** terms and conditions ([terms](https://foldapp.com/legal/terms-and-conditions)).
- **Gate Card:** international card page ([Gate Card](https://www.gate.com/card)); 40+ markets report ([crypto.news](https://crypto.news/gate-lets-users-spend-crypto-with-visa-in-40-markets/)).
- **Gate US Card:** card page ([Gate US Card](https://www.gate.com/en-us/card)).
- **Gnosis Pay:** next-era blog and consumer-card shutdown report ([Gnosis Pay](https://gnosispay.com/blog/gnosis-pay-the-next-era), [Crypto Briefing](https://cryptobriefing.com/gnosis-pay-shutdown-consumer-cards-b2b/)).
- **Hi Card:** debit card rewards suspension ([help center](https://help.hi.com/en/articles/7992716-membership-benefits-at-hi)).
- **Jupiter Card:** card docs ([Jupiter docs](https://docs.jup.ag/user-docs/global/spend/jupiter-card)).
- **Kast:** rewards programme terms ([terms](https://kast.xyz/en/legal/rewards-program-terms-and-conditions)).
- **Kraken:** card FAQs, pricing and US cashback terms ([Kraken support](https://support.krak.app/articles/krak-card-faqs), [pricing](https://krak.app/pricing), [US terms](https://krak.app/legal/us-card-cashback-terms)).
- **KuCard:** terms of use ([terms](https://www.kucoin.com/announcement/KuCard-Terms-of-Use)).
- **Kulipa:** CEO denies insolvency ([The Condia](https://thecondia.com/kulipa-ceo-denies-insolvency/)).
- **Lava Card:** card page ([lava.xyz/card](https://lava.xyz/card), [www.lava.xyz/card](https://www.lava.xyz/card)).
- **Ledger CL Card:** availability, legal pages and fee schedules ([Ledger CL Card](https://shop.ledger.com/pages/cl-card-crypto-card), [withcl.com/legal](https://www.withcl.com/legal), [platform fees](https://www.withcl.com/legal/cl-platform-fees), [US fees](https://www.withcl.com/legal/us-customer-fees)).
- **Meow Card:** reward terms ([meow.com terms](https://meow.com/card-reward-terms), [www.meow.com terms](https://www.meow.com/legal/card-reward-terms)).
- **MetaMask Card:** card FAQ, Metal card and what-is-MetaMask-Card pages ([card FAQ](https://support.metamask.com/trade/metamask-card/card-faq/), [Metal card](https://support.metamask.com/trade/metamask-card/metal-card/), [what is MetaMask Card](https://support.metamask.com/trade/metamask-card/what-is-metamask-card/)).
- **MEXC Global Card:** card page, cashback terms, discontinuation notice and APAC report ([MEXC Card](https://www.mexc.com/buy-crypto/mexc-card), [MEXC learn](https://www.mexc.com/learn/article/what-is-the-mexc-global-card-cashback-7-apr-fees-limits-and-how-to-apply/1), [MEXC notice](https://x.com/MEXC/status/2122954741085040696), [cryptonewsz](https://www.cryptonewsz.com/mexc-global-card-service-shut-down/)).
- **Nummus Wallet Card:** plans ([Nummus Wallet](https://nummuswallet.com/)).
- **OKX Card:** card page, cashback FAQ and card terms addendum ([OKX Card](https://www.okx.com/card), [cashback FAQ](https://www.okx.com/en-eu/help/okx-card-eea-ongoing-cashback-faq), [terms](https://www.okx.com/en-eu/help/eea-regional-addendum-to-pay-wallet-terms)).
- **Oobit:** card page, fees and 5X reward terms ([crypto card](https://www.oobit.com/crypto-card), [fees](https://www.oobit.com/fees), [5X reward terms](https://www.oobit.com/legal/5x-reward-terms)).
- **Pionex Card:** fee schedule and card review ([fee schedule](https://help.pionex.com/en/articles/14616381-visa-card-fees-schedule), [Pionex blog](https://www.pionex.com/blog/pionex-card-review/)).
- **Plasma One:** plans and cashback ([plasma.org compare](https://www.plasma.org/compare), [Plasma Personal](https://www.plasma.org/personal)).
- **Plutus Card:** migration FAQ, fees, UK terms and plans ([migration FAQ](https://www.plutus.it/blog/plutus-q1-migration-faq), [fees](https://www.plutus.it/fees), [UK terms](https://www.plutus.it/legal/terms-and-conditions/gbp), [plans](https://www.plutus.it/plans)).
- **Pulsar Money:** Pro, Ultra and supported countries ([Pulsar Pro](https://help.pulsar.money/en/articles/16752652-pulsar-pro), [Pulsar Ultra](https://help.pulsar.money/en/articles/19006054-pulsar-ultra-explained), [supported countries](https://pulsar.money/en/blog/pulsar-money-supported-countries)).
- **Ready Card:** esports communities, Base launch, rewards terms and partnership report ([esports communities](https://www.ready.co/blog/ready-for-esports-communities), [Base launch](https://www.ready.co/blog/ready-is-now-on-base), [rewards terms](https://www.ready.co/legal/ready-rewards-terms-and-conditions), [Esports Radar](https://esportsradar.gg/method-and-ready-partner-on-new-fan-funding-visa-card/), [The Defiant](https://thedefiant.io/news/cefi/ready-shuts-card-program-after-issuer-winds-down)).
- **RedotPay:** card help and Pro plan ([card help](https://helpcenter.redotpay.com/en/articles/10566200), [Pro plan](https://helpcenter.redotpay.com/en/articles/14686020-getting-started-with-redotpay-pro)).
- **SafePal Card:** card page ([safepal.com/en/bank](https://www.safepal.com/en/bank)).
- **Shakepay Card:** cashback, fees and cardholder agreement ([cashback](https://help.shakepay.com/en/articles/5274309-cashback-rewards-with-the-shakepay-prepaid-visa-card), [fees and limits](https://help.shakepay.com/en/articles/5567198-what-are-the-fees-and-limits-of-the-shakepay-card), [agreement](https://legal.shakepay.com/master/shakepay-visa-card-cardholder-agreement)).
- **Slash Platinum Card:** cashback terms and pricing ([cashback terms](https://www.slash.com/legal/cashback-terms), [pricing](https://www.slash.com/pricing)).
- **Solflare Card:** about, cashback FAQ and cashback mechanics ([about](https://help.solflare.com/en/articles/18852170-about-the-solflare-card), [cashback FAQ](https://help.solflare.com/en/articles/18932370-solflare-card-cashback-faq), [how cashback works](https://help.solflare.com/en/articles/18932389-solflare-card-cashback-how-it-works)).
- **Solid:** fees and limits overview ([support](https://support.solid.xyz/articles/solid-fees-and-limits-the-complete-overview)).
- **Square Credit Card:** bitcoin rewards roadmap ([Block roadmap](https://block.xyz/bitcoin/roadmap/item/earn-bitcoin-back-with-square-credit-card-032)).
- **StartaleApp Card:** card news lead ([cryptocard.guide](https://cryptocard.guide/news)).
- **Swissborg Card:** crypto debit card FAQs ([help](https://help.swissborg.com/hc/en-gb/articles/42850564502545-SwissBorg-Crypto-Debit-Card-FAQs)).
- **ThorWallet Card:** cards page and FAQ ([cards page](https://thorwallet.org/cards.html), [FAQ](https://faqs.thorwallet.org/thorwallet-card)).
- **Tria Card:** card page, season 3 cashback and memberships ([tria.so](https://www.tria.so), [season 3](https://blogs.tria.so/en/season-3-cashback-and-membership), [memberships](https://blogs.tria.so/en/tria-memberships-lite-pro-max)).
- **Uphold Card:** report ([The Block](https://www.theblock.co/post/376864)).
- **Wirex Card:** Wirex One card page ([wirex.one](https://wirex.one)).
- **Xplace Platinum:** membership, international terms and cashback ([membership](https://x.place/membership/), [card terms](https://x.place/card-terms-international/), [cashback](https://x.place/cashback/), [spendnode](https://spendnode.io/crypto-cards/xplace-platinum-card/)).
- **ZePay:** cards, fees, card terms and service terms ([cards](https://getzepay.com/cards/), [ZePay AI](https://getzepay.com/cards/#card-everyday), [ZePay](https://getzepay.com/cards/#card-wallet), [fees](https://getzepay.com/fees/), [card terms](https://getzepay.com/card-terms/), [terms](https://getzepay.com/terms/)).
