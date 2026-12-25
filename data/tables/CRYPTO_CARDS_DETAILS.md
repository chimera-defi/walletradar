# Crypto Credit Card Detailed Comparison

> **Guide to crypto-backed and crypto rewards credit/debit cards**

> **Source of truth note:** Current `Score` values are generated from the visible columns in [CRYPTO_CARDS.md](./CRYPTO_CARDS.md) via `scripts/sync_table_scores.js` (`2026-04-visible-columns-v3`). If a long-form section below mentions older rankings or manual bonuses, trust the main comparison table.

<!-- GENERATED_CARDS_SNAPSHOT_START -->
> **Current generated snapshot:** Ethena Pay (86, AVAX-cashback spend card (47 listed jurisdictions plus 31 US states; EU coming soon); US card terms allow up to 3% FX and up to 3% cross-border; rate falls by monthly-spend band, 🟢), Wirex Card (86, Wirex One card (official FAQ: "What is the Wirex Card?"); 0.5-8% USD cashback by portfolio-size + WPAY membership tier; no annual/monthly fee or subscription; 0% FX in 150+ countries; Visa/Mastercard virtual/physical and Visa Signature Metal; legacy Wirex app discontinued 2026-10-29 in most markets outside UK/El Salvador (status.wirexapp.com), 🟢), OKX Card (84, OKX Pay EU users, 🟢), and Bleap (83, MPC self-custodial wallet, Mastercard (custody labelled CeFi: issuing bank and card funding path not stated); rates above 1% apply to listed categories only, 🟢). Regenerated from [CRYPTO_CARDS.md](./CRYPTO_CARDS.md) by `scripts/sync_table_scores.js` using methodology `2026-04-visible-columns-v3`.

### Current Top Rows (generated)
| Rank | Card | Score | Best For | Rec |
| ---- | ---- | ----- | -------- | --- |
| 1 | **Ethena Pay** | 86 | AVAX-cashback spend card (47 listed jurisdictions plus 31 US states; EU coming soon); US card terms allow up to 3% FX and up to 3% cross-border; rate falls by monthly-spend band | 🟢 |
| 2 | **Wirex Card** | 86 | Wirex One card (official FAQ: "What is the Wirex Card?"); 0.5-8% USD cashback by portfolio-size + WPAY membership tier; no annual/monthly fee or subscription; 0% FX in 150+ countries; Visa/Mastercard virtual/physical and Visa Signature Metal; legacy Wirex app discontinued 2026-10-29 in most markets outside UK/El Salvador (status.wirexapp.com) | 🟢 |
| 3 | **OKX Card** | 84 | OKX Pay EU users | 🟢 |
| 4 | **Bleap** | 83 | MPC self-custodial wallet, Mastercard (custody labelled CeFi: issuing bank and card funding path not stated); rates above 1% apply to listed categories only | 🟢 |
| 5 | **Bybit Card** | 79 | $100 ATM free then 2% | 🟢 |
<!-- GENERATED_CARDS_SNAPSHOT_END -->

**Last Updated:** 2026-12-22 ([market sweep 2026-12-22](#market-sweep-2026-12-22); earlier: [ZePay provider submission](#market-sweep-2026-12-12); [sweep log](#market-sweep-2026-10-17); re-check of issuer pages on 2026-10-15, see [Recheck log](#recheck-2026-10-15); earlier Oct 2026 issuer-source verification: see [Verification Log](#verification-log-october-2026). Custody: KAST, 1inch, Jupiter, CryptoSpend/Wayex, CoinJar, Spendly, Bitget Wallet Card, and Nummus Wallet Card are CeFi/card-platform; OKX Card is Exch because OKX Pay holds the balance.)

---

## Table of Contents

1. [Scoring Methodology](#scoring-methodology)
2. [Custody Model Taxonomy](#custody-model-taxonomy)
3. [Card Categories](#card-categories)
4. [Detailed Card Reviews](#detailed-card-reviews)
5. [Rewards Comparison](#rewards-comparison)
6. [Fee Analysis](#fee-analysis)
7. [Eligibility & Requirements](#eligibility--requirements)
8. [Geographic Availability](#geographic-availability)
9. [Security & Trust](#security--trust)
10. [Tax Considerations](#tax-considerations)
11. [Recommendations by Use Case](#recommendations-by-use-case)
12. [Verification Log (October 2026)](#verification-log-october-2026)

---

## Scoring Methodology

Scores are generated from visible columns in [CRYPTO_CARDS.md](./CRYPTO_CARDS.md) by `scripts/sync_table_scores.js`, using `computeCardScore` from `frontend/src/lib/scoring.js`.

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
- Keeps recommendations reproducible and auditable via one sync script.
- Avoids hand-tuned score edits. Update the row data, then rerun sync.

### Custody Model Taxonomy

WalletRadar keeps three primary custody labels for crypto cards. The labels classify the **card spend path**, not the provider's broader wallet marketing.

| Label | WalletRadar Meaning | Use When |
|-------|---------------------|----------|
| 🔐 Self | Self-custody spend path | Official card docs say funds remain user-controlled until card authorization or purchase. |
| 🏦 Exch | Exchange custody | The card draws from a centralized exchange account, spot wallet, card funding wallet, or assets-on-platform balance. |
| 📋 CeFi | CeFi / card-platform custody | Card spend uses prepaid balances, fintech ledgers, partner banks, card issuers, custodians, or other non-exchange centralized rails. |

Hybrid products should be classified by the actual card spend path. If a product includes a non-custodial wallet but requires users to deposit, convert, preload, or transfer assets into a card balance before spending, the primary label is **📋 CeFi**. The non-custodial wallet integration can be documented in notes. It should not earn the self-custody signal unless official card docs say assets stay user-controlled until authorization or purchase.

---

## Card Categories

### By Card Type

#### Credit Cards
- **EtherFi Cash** - Non-custodial DeFi credit card
- **Gemini Credit Card** - Traditional credit card with crypto rewards
- **Nexo Card** - Crypto-backed credit line
- **Avici Money** - Collateral-backed Visa credit card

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

#### Stablecoin-Focused (No Traditional Rewards)
- Kast Card (USD cashback - 1.5-3% by tier)
- Solflare Card (up to 1.5% cashback, capped at $50 per month; see December re-check)
- Fuse Wallet Card (No rewards)
- Payy Card (No rewards - privacy-focused)
- MetaMask Card (1% mUSD back on virtual card purchases, auto-deposited to the Money Account)
- Tuyo Card (1.5% cashback)
- ~~Spendly Card~~ (No rewards; discontinued)
- Avici Money (No rewards - collateral model)

#### Token-Specific Rewards
- Crypto.com Visa (CRO)
- Nexo Card (NEXO or BTC)
- Plutus Card (PLU)
- Swissborg Card (BORG)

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
- 0-4.5% cash back by card tier and CRO stake; 0% base
- Per-tier rates: TBD

**Additional Perks (Higher Tiers):**
- Netflix/Spotify rebates
- Airport lounge access
- Higher ATM withdrawal limits
- Crypto.com Exchange fee discounts

**Fees:**
- Annual Fee: $0
- Foreign Transaction Fee: 0-3%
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

**Status:** ⚠️ Verify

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

### EtherFi Cash

EtherFi Cash is a self-custody spend-path credit card with business support. Its score is 78 on Core terms, below Ethena Pay and Wirex Card at 86, OKX Card at 84 and Bleap at 83. Eligibility is restricted by jurisdiction; US personal accounts have state limits. [Retail eligibility](https://help.ether.fi/en/articles/758780-in-which-countries-is-the-ether-fi-card-available) · [Business eligibility](https://help.ether.fi/en/articles/909315-in-which-countries-are-business-accounts-available) · [Cash product](https://etherfi.gitbook.io/etherfi/products/cash.md).

Core standard spend earns 3% on the first US$2,000 monthly, 1% on the next $1,000 and 0.5% thereafter. EUR/CHF purchases use US$800 and $1,500 equivalent bands, then 0.1%; one progressive monthly counter applies and merchant currency determines the rate. Cashback is claimable in ETHFI. Business terms differ. Core rates change for new members on 2027-01-08 and existing members on 2027-02-08. [Cashback schedule](https://help.ether.fi/en/articles/262374-how-does-cashback-work).

Core has no recurring fee. On non-USD purchases Core FX is 1-1.5% under the international cardholder agreement (1% base plus up to 0.5%; US rate not stated); the FX help page lists a 0.5% added fee outside USD/EUR. Core virtual issuance costs $10 per card, including the first, in Argentina, Bangladesh, Bolivia, Colombia, Ecuador, Malaysia, Mexico, Nigeria, Peru, Philippines, South Africa and Thailand. Optional paid upgrades and other tiers have different terms. [Membership](https://help.ether.fi/en/articles/303625-how-do-membership-levels-work) · [FX](https://help.ether.fi/en/articles/304414-what-s-the-foreign-exchange-fx-rate-used-on-cash-transactions) · [Issuance](https://help.ether.fi/en/articles/833743-why-is-there-a-10-fee-for-my-virtual-cash-card).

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
The MetaMask Card is a self-custodial Mastercard debit card developed by MetaMask in partnership with Baanx and Mastercard. Users spend cryptocurrency directly from their MetaMask wallet, without pre-loading funds or using custodial wallets.

**Business Support:** ❌ Personal only

**Key Features:**
- **Self-custodial:** No pre-loading, funds stay in your wallet until spent
- **Smart contract authorization:** Payments verified on-chain in <5 seconds
- **Apple Pay & Google Pay support:** Contactless payments
- **Virtual card:** free; Metal card closed to new orders (existing cards work until they expire)
- **Global acceptance:** 150M+ Mastercard merchants worldwide
- **Multiple stablecoins:** mUSD, amUSD, wETH, EURe, GBPe, USDC, aUSDC, aBasUSDC, USDT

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
- Available regions: most of the EU/EEA, UK, Switzerland, Canada, select LATAM, Japan, New Zealand, Thailand, Vietnam, Bahrain and Oman; US signups temporarily paused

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

**Website:** [tria.so](https://tria.so)

**Status:** ⚠️ Verify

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
- Annual Fee: From $20/yr (Lite); Pro/Max TBD
- Foreign Transaction Fee: TBD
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

**Status:** ✅ Active (Basic; Premium coming soon). Available to residents of 175+ countries; exclusions include Bulgaria, China, India, Kenya, Nigeria, Russia and Vietnam ([ThorWallet](https://thorwallet.org/cards), read 2026-12-24).

**Overview:**
ThorWallet offers Mastercard debit cards that spend directly from your non-custodial DeFi wallet, with Swiss IBAN access and fee-free USDC top-ups. A new card program is launching in 2026.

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

**Website:** [getamppay.com/amp-black-card](https://www.getamppay.com/amp-black-card) (read 2026-12-25)

**Status:** ✅ Offered (virtual card free, physical card available)

**Overview:**
Amp Pay is a self-custodial Solana wallet with a Visa card.

**Business Support:** ❌ Personal only

**Rewards Structure:**
- Cashback: TBD; the product page says "up to 4% cash back" but has no current rate table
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

**Status:** ⚠️ Verify (launched August 2025 by Polybase Labs)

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
- No cashback currently
- Focus on privacy rather than rewards

**Fees:**
- Annual Fee: $0
- Foreign Transaction Fee: 0%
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

**Status:** ✅ Active (41 countries, 1.5% instant cashback)

**Overview:**
Tuyo Card is a self-custodial Visa prepaid card for spending USDC on the Base blockchain. It pays 1.5% cashback, credited instantly.

**Business Support:** ❌ Personal only

**Key Features:**
- **Self-custodial:** Full control of USDC on Base
- **Visa prepaid card:** Virtual available now, physical coming soon
- **Apple Pay & Google Pay support:** Mobile wallet integration
- **41 countries:** US, Spain, EU, LATAM (NOT Australia or the UK)
- **Cashback:** 1.5% on every eligible purchase

**Rewards Structure:**
- 1.5% cashback on every eligible purchase, credited instantly ([Tuyo](https://tuyo.com/card), read 2026-12-24)

**Fees:**
- Issuance Fee: $0
- Monthly Fee: $0
- USD transactions: $0
- FX and abroad fees: 1% FX plus 1% abroad, up to 2% combined ([Tuyo](https://tuyo.com/card), read 2026-12-05).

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

**Status:** ⚠️ Verify (fusewallet.com advertises the card; card terms not read)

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
- Residency in a supported country. Fuse says it is available in over 18 countries ([Fuse Wallet](https://fusewallet.com/), read 2026-12-05).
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

**Website:** [avici.money](https://avici.money)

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
- Annual Fee: Platinum $0 recurring (one-time $15 virtual / $50 physical); Signature $30 first year then $20/yr (virtual) ([fees](https://docs.avici.money/getting-started/secured-credit-cards/fees-and-limits.md))
- FX Fee: 1% (promotional), up to 3% standard
- Cross-border fees: Up to 3%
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
- 1-3% FX fees (higher than competitors)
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

**Rewards (USDC):** 20% on streaming, gaming and AI subscriptions; 3% on rides and food delivery; 2% at restaurants and supermarkets; 1% on everything else.

**Fees:** card issuance free; no monthly or annual fee; no markup on crypto-to-fiat conversion; no FX fee on non-EUR payments; ATM free up to EUR 400 per month.

**Custody Model:** Page says wallets are self-custodial MPC ("No single party, including Bleap, ever holds your complete key"). The table labels the spend path 📋 CeFi because the page does not say funds stay user-controlled until authorization, and the issuing bank is not named.

**Unverified:** spending limits, business support, card-issuing bank.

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

### Kraken Card (Krak)

**Website:** [kraken.com/app/crypto-card](https://www.kraken.com/app/crypto-card); US launch post [blog.kraken.com/product/krak/us-launch](https://blog.kraken.com/product/krak/us-launch) (fetched 2026-10-15)

- **UK/EEA:** virtual Mastercard debit card issued by Monavate; up to 2% back in BTC or EUR (0.5% from EUR 200, 1% from EUR 1,000, 1.5% from EUR 10,000, 2% from EUR 50,000 average balance); "no transaction, FX or ATM withdrawal fees" (a variable spread applies when spending across assets).
- **US:** Visa debit card issued by Lead Bank (Stripe technology), launched 2026-08-18; up to 2% in USD or BTC; "No hidden fees, monthly fees, or annual fees"; FX fee not stated. Support page (support.krak.app/articles/us-krak-card-cashback-overview) lists 0.5% / 1% / 1.5% / 2% at USD 200 / 1,000 / 10,000 / 50,000, but the US cashback terms (krak.app/legal/us-card-cashback-terms) list 1% / 1.5% / 1.75% / 2% at USD 1,000 / 10,000 / 75,000 / 150,000 and say tiers may change. The two Kraken pages conflict; only "up to 2%" is consistent.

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

**Website:** [solid.xyz](https://www.solid.xyz); [What is the Solid Card](https://support.solid.xyz/articles/what-is-the-solid-card) (updated 2026-11-30)

Fetched 2026-12-22. Free virtual Visa issued by Wirex, spending the Solid Wallet from a non-custodial smart account; available in 69 countries including the UK, every EU member state, and countries across Latin America, Africa, Asia, the Middle East and Australia. Cash is the default debit-like spend mode; Credit mode is live and borrows against Earn collateral; Smart is coming soon. Tiers: Core 3% back (first $250/mo, free); Prime 4% (first $2,000/mo, $299/yr or 250K FUSE locked / $15,000 in Earn); Ultra 5% (first $4,000/mo, $1,199/yr or 1M FUSE / $75,000 in Earn); 1% applies above each band with no monthly cap, and Prime/Ultra add category boosts up to 10%/20%. Cashback is held 14 days and paid into Earn as FUSE (default), soUSD/soEURC or BTC. No issuance or monthly fee; non-USD purchases from the dollar balance cost 2% (Core), 0.75% (Prime), 0% (Ultra); USD purchases and euro-balance euro purchases are free. Business support is not stated on the fetched card page (**⚠️**).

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

---

## Geographic Availability

### US Only
- Coinbase Card
- Gemini Credit Card
- Fold Card

### EU/UK
- Nexo Card (EU, UK)
- Plutus Card (UK)
- Swissborg Card (EEA, UK, CH)
- 1inch Card (formerly EU/UK, new sign-ups closed)

### Canada
- Shakepay Card

### Brazil Only
- Binance Card (**January 2026 Update:** Now Brazil-only, not global)

### Select Jurisdictions
- EtherFi Cash (US personal state limits)
- Wayex (AU) (Australia)
- Wayex (USD) (US and select markets)

### Global (Multi-Region)
- Crypto.com Visa Card
- Wirex Card
- Bleap (EEA, Mexico, Brazil, Colombia; listed for completeness)
- Hi Card
- KuCard (EEA only; listed for completeness)
- Revolut Crypto
- RedotPay

### Regional Notes
- Uphold Card - US/EU regions ⚠️ (card pages time out)

*Note: Availability within "global" regions varies - verify on official websites before applying*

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

## Business Account Support

### Cards with Business Account Support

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

### Cards with Personal Only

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

## Recommendations by Use Case

### Best for Building Credit
- **Gemini Credit Card** - Traditional credit card reports to credit bureaus

### Best for High Cash Back (No Staking)
- **Plutus Card** - 3% base (UK; spending paused late 2025; virtual card advertised again, checked 2026-12-25)

### Best for Bitcoin Rewards
- **Fold Card** - 0.25% base, up to 3% with Fold Reserve (US)
- **Shakepay Card** - 0.5-1.5% (Canada)

### Best for Multi-Crypto Rewards
- **Coinbase Card** - BTC, ETH, others (US)
- **Gemini Card** - BTC or 50+ cryptos (US)

### Best for No Staking Required
- **Coinbase Card** - cash back TBD (US; not stated on issuer page)
- **Gemini Card** - 1-4% (US)
- **Plutus Card** - 3% (UK; spending paused late 2025; virtual card advertised again, checked 2026-12-25)
- **Fold Card** - 0.25% base, up to 3% with Fold Reserve (US)

### Best for Staking Rewards
- **Crypto.com Visa** - Up to 4.5% with CRO stake

### Best for EU/UK Users
- **Nexo Card** - Crypto-backed credit (EU, UK)
- **Plutus Card** - 3% PLU rewards (UK; spending paused late 2025; virtual card advertised again, checked 2026-12-25)
- **Swissborg Card** - BORG rebate on exchange fees (EEA, UK, CH)

### Best for Global Users
- **Crypto.com Visa** - Tiered rewards (Global)
- **Wirex Card** - USD cash rewards (Global)
- **Uphold Card** - Multi-crypto (US/EU ⚠️ unverified)

### Best for Australia
- **CoinJar Card** - 1% rewards points (current status not verified)
- **Wayex (AU)** - prepaid Visa; recurring rewards TBD

---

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
