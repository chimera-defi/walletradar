# Crypto On/Off-Ramp Comparison - Full Documentation

> **Source of truth note:** Current `Score` values are generated from the visible columns in [RAMPS.md](./RAMPS.md); trust the main comparison table for current rankings.

> **TL;DR:** The generated snapshot below mirrors the main table's order and scores. Use it for the latest rankings. The sections after it explain fee structures, geographic coverage and integration tradeoffs.

<!-- GENERATED_RAMPS_SNAPSHOT_START -->
> **Current generated snapshot:** CoinGate (93, Low fees, 🟢), Ramp (87, EU / Speed, 🟢), BitPay (86, Bitcoin focus, 🟢), and Changelly (86, Exchange, 🟢). Regenerated from [RAMPS.md](./RAMPS.md) by `scripts/sync_table_scores.js` using methodology `2026-04-visible-columns-v3`.

### Current Top Rows (generated)
| Rank | Provider | Score | Best For | Rec |
| ---- | -------- | ----- | -------- | --- |
| 1 | **CoinGate** | 93 | Low fees | 🟢 |
| 2 | **Ramp** | 87 | EU / Speed | 🟢 |
| 3 | **BitPay** | 86 | Bitcoin focus | 🟢 |
| 4 | **Changelly** | 86 | Exchange | 🟢 |
| 5 | **Guardarian** | 86 | EU focus | 🟢 |
<!-- GENERATED_RAMPS_SNAPSHOT_END -->

**Data Sources:** Provider fee pages, developer docs, ESMA MiCA CASP register, company press releases. Where a page blocked the fetch (HTTP 403) or published no figure, the value is marked UNVERIFIED rather than guessed. Values marked "~" are approximate.

---

## Fee Structure Analysis

Fees are the biggest friction point for users. They typically consist of three parts:
1.  **Processing Fee:** charged by the ramp (e.g., 1% - 3.5%).
2.  **Network Fee:** Gas costs (user pays).
3.  **Spread:** The difference between the quoted price and market spot price (often hidden, 1% - 3%).

| Provider | Est. Processing Fee | Est. Spread | Min. Fee | Notes |
|----------|---------------------|-------------|----------|-------|
| **Ramp** | Up to 1.40% (manual bank transfer), up to 2.40% (easy bank transfer), up to 3.9% (card in USD/EUR/GBP), up to 5.45% (card in other currencies), up to 2.90% (Pix) | Not disclosed (pricing policy lists processing and network fees only) | €2.49 | Source: rampnetwork.com/pricing-policy, 2026-12-29. Percentages are maximums; pricing varies by asset, currency and country |
| **Transak** | Apple Pay / Google Pay 3.5% (EUR) or 5.5% (non-EUR), min €1; card 3.5% (EUR) or 5.5% (non-EUR) + €1; SEPA 0.99%, min €1; off-ramp card 0.99% (EUR, min €3.49) or 4.99% (non-EUR, min €5.99), SEPA 0.6%, min €3 | 0% to 2.5% | €1 SEPA on-ramp; €3 SEPA off-ramp; €3.49 EUR card off-ramp; €5.99 non-EUR card off-ramp | Minimum fees, not minimum amounts: "Where the calculated percentage-based fee is lower than the applicable minimum fee, the minimum fee will apply instead." Spread "0% to 2.5%, depending on how volatile the currency is at the time". [Transak fee schedule](https://support.transak.com/en/articles/7845942-how-does-transak-calculate-prices-and-fees), read 2026-12-29. Use the quote endpoint for live fees. |
| **MoonPay** | Up to 4.5% (card) | Not disclosed (pricing disclosure says asset price includes any applicable spread) | Up to $3.99 direct, up to $4.50 for partner referrals | Source: moonpay.com/legal/pricing_disclosure, 2026-12-29. Non-USD orders add 0.25% to 10% to the minimum. Virtual accounts typically about 1%. Cash App Pay 2.9% + $0.30 |
| **Stripe** | Custom | Custom | Custom | Usage-based pricing for businesses. Stripe docs (2026-12-29) publish no fee figures; hosted onramp is in public preview and needs an application |
| **Coinbase Pay (Onramp)** | 2.5% debit card, 1% ACH, plus spread | Not disclosed (FAQ says a spread is included in the price) | n/a (not a fee; Apple Pay / Google Pay minimum purchase about $5) | Source: docs.cdp.coinbase.com FAQ, 2026-12-29. Free for developers. Guest checkout in the hosted widget deprecated 2026-06-30 |
| **CoinGate** (merchant) | 1% payment processing | n/a | Crypto payouts €0.50 + 0.5% | Source: [coingate.com/pricing](https://coingate.com/pricing), 2026-12-29 |
| **BitPay** (merchant) | 2% + $0.25 under $500k/month; 1.5% + $0.25 to $1M; 1% + $0.25 above | n/a | n/a | Source: bitpay.com/pricing, 2026-10-15 |

> **Note:** "Zero Fee" promotions often hide costs in the **Spread**. Always check the final "Amount Received" vs. Spot Price.

---

## Developer Experience (DX)

### 1. Integration Methods
*   **Widget (No-Code/Low-Code):** The easiest way. You embed an iframe or use a React component.
    *   *Supported by:* Transak, MoonPay, Ramp, Banxa.
*   **API (Custom UI):** You build the UI, they handle the logic. Requires more compliance work (PCI-DSS often handled by them, but UI is on you).
    *   *Supported by:* Sardine, Stripe, MoonPay (Enterprise), Transak (Enterprise).

### 2. KYC & Compliance
*   **Merchant of Record (MoR)** varies by provider, so check who handles chargebacks, fraud and KYC. Coinmama and CoinGate's consumer buy/sell pass orders to third-party providers (coinmama.com/fees, coingate.com, 2026-12-29)
*   **KYC tiers vary by provider:** Ramp, for example, asks for an identification document on all purchases and proof of address above $5,000 or €5,000 (rampnetwork.com/pricing-policy, 2026-12-24)
*   **Friction:** **Sardine** and **Stripe** are noted for better fraud detection, which reduces false declines. False declines are a major issue with crypto purchases.

### 3. Supported Chains
*   **Transak & MoonPay:** Support the widest range of long-tail assets and chains (L1s, L2s, some L3s).
*   **Coinbase Pay:** Strong Coinbase ecosystem integration (Base, Ethereum, Solana, Bitcoin, and Coinbase-supported chains).
*   **Ramp:** Strong focus on Ethereum L2s (Arbitrum, Optimism, zkSync, Base).
*   **Stripe:** More conservative asset list (mostly majors: BTC, ETH, SOL, USDC).
*   **Modern Treasury:** Enterprise payment infrastructure with crypto capabilities, primarily US-focused.
*   **BitPay:** Bitcoin-focused with some altcoin support (BCH, ETH, LTC, XRP, DOGE).
*   **Guardarian, Utorg, CoinGate:** Multi-chain support with varying coverage of major chains.

---

## Recommendation Guide

### "I need..."

*   **...to support the most countries & tokens:**
    *   👉 **Simplex** (~190+ countries) for reach, or **Guardarian** (~170+ countries, 1,000+ coins) for tokens.

*   **...the lowest fees for my users:**
    *   👉 Compare **Transak** (SEPA 0.99%, minimum €1) with **Ramp Network** (manual bank transfer up to 1.40%, minimum €2.49).

*   **...higher limits & instant settlement in the US:**
    *   👉 **Sardine**. Their "Instant ACH" suits high-value NFT mints or DeFi deposits.

*   **...my users to feel safe:**
    *   👉 **Stripe**. Users recognize the brand and UI.

*   **...to support local payment methods (e.g., iDEAL in the Netherlands):**
    *   👉 **Banxa**. They specialize in local payment rails.

---

## Implementation Checklist
1.  **Webhooks:** Set up webhooks to listen for `ORDER_COMPLETED` or `ORDER_FAILED` events to update your UI.
2.  **Environment:** Always test in `STAGING` / `SANDBOX` mode first. Real money testing is painful.
3.  **Geo-Blocking:** Handle unsupported regions (e.g., New York, Texas, Crimea) gracefully in your UI if the widget doesn't auto-detect them.

---

## Scoring Methodology

Scores are generated from the visible columns in [RAMPS.md](./RAMPS.md) using the weights below.

Current category weights (100 total):

1. **Coverage (25):** Country/region reach from `Coverage`.
2. **Product Breadth (15):** Whether provider supports both `On-Ramp` and `Off-Ramp`.
3. **Developer UX (18):** Integration quality from `Dev UX`.
4. **Pricing Shape (25):** Combined `Fee Model` and `Min Fee` friction.
5. **Operational Confidence (15):** Live status from `Status`.
6. **Company Track Record (2):** Light confidence signal from `Founded` + `Funding`.

Recommendation bands:

- **🟢 Recommended:** top half of active providers
- **🟡 Situational:** middle quartile of active providers
- **🔴 Avoid:** bottom quartile or inactive provider

Why this model:

- Uses only table-visible inputs to prevent hidden-variable drift.
- Keeps business durability (`Founded`, `Funding`) as a small tie-breaker, not a dominant factor.
- Ensures every scored column is explicit and auditable in the markdown table.

---

## Integration Guides

### Transak Integration
- **Widget:** React SDK available, easy integration
- **API:** Enterprise API for custom UI
- **Documentation:** Detailed docs with examples
- **Support:** Active developer community

### MoonPay Integration
- **Widget:** Simple iframe or React component
- **API:** Enterprise tier available
- **Documentation:** Good documentation
- **Support:** Email support, developer resources

### Ramp Integration
- **Widget:** SDK available
- **API:** Custom integration possible
- **Documentation:** Good documentation
- **Support:** Developer support available

### Sardine Integration
- **Widget:** Limited widget support
- **API:** Primary integration method (API/SDK)
- **Documentation:** Advanced documentation
- **Support:** Enterprise support available

### Stripe Integration
- **Widget:** Stripe-style integration
- **API:** Full API access
- **Documentation:** Excellent documentation (Stripe standard)
- **Support:** Premium support available

### Coinbase Pay Integration
- **Widget:** React SDK available
- **API:** Full API access
- **Documentation:** Excellent Coinbase documentation
- **Support:** Coinbase developer support

### Simplex Integration
- **Widget:** Simple widget integration
- **API:** API available
- **Documentation:** Good documentation
- **Support:** Email support

### Modern Treasury Integration
- **Widget:** No widget (API-only)
- **API:** Full REST API
- **Documentation:** Excellent enterprise documentation
- **Support:** Enterprise support available

### Guardarian Integration
- **Widget:** Widget available
- **API:** API available
- **Documentation:** Good documentation
- **Support:** Email support

### CoinSwitch Integration
- **Widget:** Limited widget
- **API:** Primary integration method
- **Documentation:** Good API docs
- **Support:** Developer support

### Utorg Integration
- **Widget:** Widget available
- **API:** API available
- **Documentation:** Good documentation
- **Support:** Email support

### CoinGate Integration
- **Widget:** No widget (API-only)
- **API:** Full API
- **Documentation:** Good API documentation
- **Support:** Email support

### BitPay Integration
- **Widget:** No widget (API-only)
- **API:** Full API
- **Documentation:** Good merchant API docs
- **Support:** Merchant support

### Changelly Integration
- **Widget:** No-code exchange widget (changelly.com/business, 2026-12-24)
- **API:** Full API, including a Fiat API
- **Documentation:** Good API documentation
- **Support:** Email support

### Coinify Integration
- **Widget:** No widget (API-only)
- **API:** Full API
- **Documentation:** Good API documentation
- **Support:** Email support

### onesafe Integration
- **Widget:** No widget (API-only)
- **API:** Full API
- **Documentation:** Enterprise documentation
- **Support:** Enterprise support

### Reap Integration
- **Widget:** No widget (API-only)
- **API:** Off-ramp and Mexico-only on-ramp
- **Documentation:** Business API documentation
- **Support:** Business support

### Coinmama Integration
- **Widget:** Basic widget
- **API:** Limited API
- **Documentation:** Basic documentation
- **Support:** Email support

---

## Provider-Specific Notes

### Transak
- **Website:** [transak.com](https://transak.com/)
- Production countries API lists 25 allowed countries (read 2026-12-29); transak.com/pricing states 52+ countries
- Fee schedule: SEPA on-ramp 0.99% (min €1), card 3.5% + €1 EUR or 5.5% + €1 non-EUR, spread 0% to 2.5% ([fee schedule](https://support.transak.com/en/articles/7845942-how-does-transak-calculate-prices-and-fees), read 2026-12-29)
- Best for developers seeking React SDK
- Wide chain and token support
- Good documentation
- Medium fees

### MoonPay
- **Website:** [moonpay.com](https://www.moonpay.com/)
- Broad coverage: 170 countries allow buying and 101 allow selling ([MoonPay countries API](https://api.moonpay.com/v3/countries), read 2026-12-25)
- Pricing disclosure says the asset price shown includes any applicable spread, without a percentage ([pricing disclosure](https://www.moonpay.com/legal/pricing_disclosure), read 2026-12-29)
- Highest conversion rates
- High fees but reliable
- Good widget integration

### Coinbase Pay
- **Website:** [docs.cdp.coinbase.com/onramp](https://docs.cdp.coinbase.com/onramp/introduction/welcome)
- Now branded Coinbase Onramp (developer docs: docs.cdp.coinbase.com/onramp). Available in all countries Coinbase operates in except Japan; debit cards in the US plus 90+ countries, credit cards in 90 countries excluding the US, ACH US only
- Guest checkout (debit card, Apple Pay) via the hosted widget was deprecated on 2026-06-30
- FAQ says Coinbase Onramp includes a spread in the price for buys, without a percentage ([FAQ](https://docs.cdp.coinbase.com/onramp/additional-resources/faq), read 2026-12-29)
- Close integration with the Coinbase ecosystem
- Strong Base L2 support
- Excellent SDK and documentation
- Medium fees
- Best for apps targeting Coinbase users

### Ramp
- **Website:** [rampnetwork.com](https://rampnetwork.com/)
- Pricing policy lists processing and network fees only and gives no spread figure ([pricing policy](https://rampnetwork.com/pricing-policy), read 2026-12-29)
- Lowest fees for bank transfers
- Strong EU/SEPA support
- Focus on L2 chains
- Good SDK

### Sardine
- **Website:** [sardine.ai](https://www.sardine.ai/)
- Coverage: US + 80+ countries, with NY and AK excluded ([supported geos](https://docs.payments.sardine.ai/coverage/supported_geos), read 2026-12-29); pricing is quote-based by payment method, region and volume ([pricing](https://docs.payments.sardine.ai/overview/pricing), read 2026-12-29)
- Best for US market
- Instant ACH settlement
- Advanced fraud detection
- Higher limits

### Stripe
- **Website:** [docs.stripe.com/stablecoins](https://docs.stripe.com/stablecoins)
- Fiat-to-crypto onramp only: docs list wallet/stablecoin payouts and an onramp, but no fiat off-ramp product ([onramp docs](https://docs.stripe.com/crypto/onramp), [stablecoins](https://docs.stripe.com/stablecoins), read 2026-12-29)
- Mainstream brand recognition
- Excellent developer experience
- Conservative asset list
- Usage-based pricing

### Simplex
- **Website:** [simplex.com](https://www.simplex.com/)
- No fee minimum is published on the official site (read 2026-12-29)
- High transaction limits
- Strong card processing
- Good widget integration
- Medium to high fees
- Widely integrated

### Modern Treasury
- **Website:** [moderntreasury.com](https://www.moderntreasury.com/)
- Usage-based pricing across rails; on/off-ramp includes a fiat rail fee plus a conversion fee ([pricing](https://www.moderntreasury.com/pricing), read 2026-12-29)
- Enterprise payment infrastructure
- Strong API and developer tools
- US-focused with select global
- Usage-based pricing
- Best for large-scale operations

### Banxa
- **Website:** [banxa.com](https://banxa.com/)
- Taken private by OSL Group (863.HK); arrangement effective 2026-01-02 at C$1.55 per share (Banxa press release via Newsfile, read 2026-12-29). Banxa is now a wholly owned OSL subsidiary
- Local payment methods
- Good global coverage
- Variable fees
- B2B focus

### Mercuryo
- **Website:** [mercuryo.io](https://mercuryo.io/)
- B2B focused
- 150+ countries, 70+ cryptocurrencies, 10+ payment methods per [mercuryo.io](https://mercuryo.io/) and [mercuryo.io/on-ramp](https://mercuryo.io/on-ramp) (read 2026-12-29)
- Medium fees
- Good for enterprise

### Guardarian
- **Website:** [guardarian.com](https://guardarian.com/)
- European focus
- Good widget integration
- Competitive fees
- Strong EU payment methods
- 170+ countries per guardarian.com, 1000+ coins, 20+ payment methods (2026-12-29); site says "zero extra costs" and gives no minimum fee figure (daily minimum amount €15)

### CoinSwitch
- **Website:** [coinswitch.co](https://coinswitch.co/)
- India only: users must be Indian citizens resident in India (coinswitch.co terms, read 2026-12-24); homepage says trading starts from ₹100 (read 2026-12-29), no fee schedule published
- Good API integration
- Local payment methods (UPI, etc.)
- Medium fees
- Best for Indian market

### Utorg
- **Website:** [utorg.com](https://utorg.com/)
- Multi-chain support
- Good widget integration
- Widget shows "Service fee 0%"; no other schedule published (utorg.com/about-utorg, 2026-12-29); backed by Dragonfly and TA Ventures
- 130+ countries per utorg.com (restricted residency list includes Germany, Netherlands, Austria, Japan, Singapore), 30+ local payment methods (2026-12-29)
- Balanced offering

### CoinGate
- **Website:** [coingate.com](https://coingate.com/)
- Low fees
- Strong API
- Global coverage
- Bitcoin and altcoin support
- Good for cost-sensitive applications

### BitPay
- **Website:** [bitpay.com](https://bitpay.com/)
- Merchant pricing: 2% + $0.25 under $500k/month, 1.5% + $0.25 to $1M, 1% + $0.25 above ([pricing](https://bitpay.com/pricing), read 2026-12-29); no consumer minimum fee published
- Bitcoin-focused
- Strong merchant tools
- Good API
- Medium fees
- Best for Bitcoin-heavy applications

### Changelly
- **Website:** [changelly.com](https://changelly.com/)
- No end-user minimum fee is published on changelly.com/business (read 2026-12-29)
- Exchange-focused
- Good API integration
- Medium fees
- Global coverage
- Best for exchange integrations

### Coinify
- **Website:** [coinify.com](https://www.coinify.com/)
- **Status:** ⚠️ The site says services are temporarily unavailable (read 2026-12-29).
- European focus
- Good API
- Medium fees
- 170+ countries per coinify.com (2026-12-29); fee page publishes no figure and the site banner says services are temporarily unavailable
- EU payment methods

### onesafe
- **Website:** [onesafe.io](https://onesafe.io/)
- No public funding disclosure on the official site (read 2026-12-29), so Funding stays 🔴 Unknown
- Enterprise-focused
- 0.15% for fiat deposits and withdrawals, plus 0.25% on FX deposits; USDC is free on paid plans ([onesafe pricing](https://onesafe.io/pricing), read 2026-12-25).
- Select global coverage
- Good API
- Best for enterprise use cases

### Reap
- **Website:** [reap.global](https://reap.global/)
- **Partial on-ramp:** deposit pesos via SPEI in Mexico to receive USDC; the page says "a CLABE in Mexico, or a virtual IBAN in other markets" ([Reap On-Ramp](https://reap.global/products/on-ramp), read 2026-12-29).
- Business-focused
- Global coverage
- Variable fees
- Best for business off-ramp needs

### Coinmama
- **Website:** [coinmama.com](https://www.coinmama.com/)
- **Partial off-ramp:** Selling is available only through European banks that support SEPA bank transfers ([Coinmama Sell](https://www.coinmama.com/sell), read 2026-12-29).
- Simple integration
- High fees
- ~190+ countries (buying), per coinmama.com 2026-10-15
- Coinmama adds no fee of its own; third-party providers process purchases and show their fees before confirmation ([Coinmama fees](https://www.coinmama.com/fees), read 2026-12-29)
- Basic widget
- Best for simple on-ramp needs

---

## Licences (ESMA MiCA CASP register)

The table matches provider hosts to the ESMA CASP register (`esma.europa.eu/sites/default/files/2024-12/CASPS.csv`, entries last updated up to 2026-09-21; checked 2026-10-15 and 2026-12-24: all nine rows match on entity, home state and authorisation date). "No host match" only means no entry under that web domain. It does not mean the provider is unlicensed.

| Provider | Register entity | Home state | Authorised |
|----------|-----------------|------------|------------|
| Coinbase Pay | Coinbase Luxembourg S.A. | LU | 20/06/2025 |
| CoinGate | UAB Decentralized | LT | 16/12/2025 |
| BitPay | BitPay B.V. | NL | 16/07/2026 |
| Banxa | EU Internet Ventures B.V. | NL | 08/10/2025 |
| Simplex | Nuvei Liquidity UAB | LT | 16/12/2025 |
| MoonPay | MoonPay Europe B.V. | NL | 30/12/2024 |
| Coinify | Coinify ApS | DK | 29/05/2026 |
| Ramp | Ramp Swaps (Ireland) Limited (domain rampnetwork.com, matched by hand after the table link was corrected) | IE | 02/12/2025 |
| Robinhood Connect | Robinhood Europe UAB. This is the EU entity, not the US on-ramp product, so it is not a licence for Connect | LT | 29/05/2025 |

No host match (not verified either way): Stripe, Changelly, Sardine, Guardarian, Alchemy Pay, Mercuryo, Transak, CoinSwitch, onesafe, Utorg, Modern Treasury, Reap, Coinmama. Utorg's own site says "Aligned with MiCA" without naming an authorisation. The register lists an entity-level match only; product and region scope were not checked.

## Sources

- **Changelly:** widget and Fiat API ([Changelly business](https://changelly.com/business)).
- **Coinbase Onramp:** fees FAQ ([FAQ](https://docs.cdp.coinbase.com/onramp/additional-resources/faq)).
- **Coinmama:** fees and Merchant of Record ([Coinmama fees](https://www.coinmama.com/fees)).
- **CoinSwitch:** eligibility terms ([terms](https://coinswitch.co/bc/terms-of-use)).
- **Offramp:** reported shutdown, not a table provider ([Offramp blog](https://www.offramp.xyz/blog/were-shutting-down-offramp/)).
- **Ramp:** KYC tiers and pricing policy ([pricing policy](https://rampnetwork.com/pricing-policy)).
- **Robinhood Connect:** buys and sells ([support page](https://robinhood.com/us/en/support/articles/robinhood-connect/)).
- **Sardine:** supported geographies ([supported geos](https://docs.payments.sardine.ai/coverage/supported_geos)).

## Related Resources

- [Software Wallet Comparison](./SOFTWARE_WALLETS.md)
- [Hardware Wallet Comparison](./HARDWARE_WALLETS.md)
- [Crypto Credit Card Comparison](./CRYPTO_CARDS.md)

---

**Last Updated:** December 29, 2026

**Verification Notes:**
- Sources are cited inline.
- Coverage counts, fees and limits change often. Check the provider before integrating.
- Values marked with "~" are approximate. UNVERIFIED means the provider page was blocked or published no figure.
