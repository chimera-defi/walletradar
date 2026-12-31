# QR Payment Crypto Providers - Full Documentation

> **TL;DR:** **Flexa** leads for retail POS, with guaranteed settlement; **NOWPayments** has the widest stated asset support. **NOWPayments** offers payments from 1% (0.5% appears only in third-party reports, not on its official pages) with 300+ cryptos. **Coinbase Commerce** is listed for historical comparison. Coinbase set a [March 31, 2026 transition deadline](https://help.coinbase.com/en/transitioning-from-coinbase-commerce-to-coinbase-business) for merchants to keep accepting payments. **YODL Pay** enables QR payments in emerging markets where merchants receive local fiat.

**Data Sources:** Developer Documentation, Fee Schedules, Integration Guides (re-checked 2026-12-29).

**Verification Status:** Items that could not be confirmed from a primary page are marked UNVERIFIED or recorded as blocked in [the 2026-12-29 refresh log](../../docs/verification/refresh-1229-qr.md). Scores are older estimates and were not recomputed. Values marked with "~" are approximate; check them on official provider websites before integration.

---

## Fee Structure Analysis

Fees matter for merchant adoption.

| Provider | Est. Processing Fee | Spread | Settlement | Notes |
|----------|---------------------|--------|------------|-------|
| **Flexa** | 1% | Low | Guaranteed | No chargebacks. [Flexa Payments](https://flexa.co/payments), read 2026-12-29 |
| **NOWPayments** | 1% starting fee with loyalty discounts (nowpayments.io, 2026-12-29). Third-party reviews cite 0.5%; not published on the official page | Low | Crypto or Fiat | Non-custodial option |
| **Coinbase Commerce** | 1% UNVERIFIED (third-party only) | Low | Fiat or Crypto | Legacy service, transition deadline passed |
| **BitPay** | 2% + 25¢ under $500k/month; 1.5% + 25¢ to $1M; 1% + 25¢ above (bitpay.com/pricing, read 2026-12-29, unchanged) | Low | Fiat (daily) or Crypto | Higher rates for high-risk industries |
| **CoinGate** | 1% | Low | Fiat or Crypto | EU compliant; 1% transaction fee ([coingate.com/pricing](https://coingate.com/pricing), 2026-12-29) |
| **YODL Pay** | No static fee table: all-in fee routed per payment (processor fee + minimum/fixed service fee + FX quote; Yodl protocol fee 0.10%, currently waived) | FX quote part of all-in; gas sponsored by Yodl except Ethereum (payer pays) and SOL | Local Fiat via licensed local partner | docs.yodl.me/pricing read 2026-12-29; Yodl does not custody payer funds; licensed local partners pay merchants |
| **Binance Pay** | Merchant transaction fee (MDR) is variable and set in the individual Merchant Agreement; mini-program merchants 1% (+1,000 USD monthly minimum below 90,000 USD in the previous quarter); payouts 0.80% capped at USD 5 ([Binance Pay PDS](https://bin.bnbstatic.com/static/cms/cg08ou2ak0tn7mcplvfg/file/eaef6fc1cdc12e57ab07d42942de96950f911fffd5ee40c5ecb64c7f4f536794.pdf), effective 2026-04-24, read 2026-12-29; the [fees FAQ](https://www.binance.com/en/support/faq/binance-pay-fees-6ff1944867e54b9a9576bce3109c7f7a) returned HTTP 202 with an empty body) | Variable | Crypto | Binance ecosystem only |
| **Alchemy Pay** | Variable (configured per merchant; docs example 3%) ([API integration](https://alchemypay.readme.io/docs/api-integration-3), 2026-12-29) | Variable | Fiat | ACH token rewards |
| **Noncer** (unscored) | [1% per paid mainnet checkout](https://noncer.io/accept-usdt-payments), billed monthly | None listed (USDT amount at market rate when customer picks) | Crypto to merchant wallet | Testnet checkouts are free. The separate PDF invoice tool requires manual reconciliation. |

*Noncer was submitted by someone who works for Noncer ([#449](https://github.com/chimera-defi/walletradar/pull/449)) and is not scored. Claims checked against the linked noncer.io pages on 2026-12-26 and re-checked 2026-12-29; no payment was made.*

> **Key Insight:** CoinGate lists 1% and NOWPayments from 1%. BitPay is tiered from 1% to 2% plus 25¢. Flexa lists 1% per payment. Binance Pay settles in crypto only.

---

## QR Payment Technology

### How QR Payments Work

1. **QR Code Generation:** Merchant generates a unique QR code for the transaction
2. **Customer Scan:** Customer scans QR with their crypto wallet app
3. **Wallet Recognition:** Wallet recognizes payment URI (bitcoin:, ethereum:, etc.)
4. **Transaction Signing:** Customer reviews and confirms payment
5. **Settlement:** Merchant receives confirmation and settlement

### QR Code Standards

- **Bitcoin URI:** `bitcoin:<address>?amount=<value>&label=<merchant>`
- **Ethereum URI:** `ethereum:<address>@<chainId>?value=<wei>`
- **EIP-681:** Standard for Ethereum payment requests
- **BIP-21:** Standard for Bitcoin payment URIs

---

## Developer Experience (DX)

### 1. Integration Methods

| Provider | Widget | API | SDK | POS Integration |
|----------|--------|-----|-----|-----------------|
| **Flexa** | ❌ | ✅ | ✅ | ✅ Existing POS |
| **NOWPayments** | ✅ | ✅ | ✅ | ✅ Plugin |
| **Coinbase Commerce** | ✅ | ✅ | ✅ | ✅ Shopify/WooCommerce |
| **BitPay** | ✅ | ✅ | ✅ | ✅ POS App |
| **CoinGate** | ✅ | ✅ | ✅ | ✅ Web POS |
| **YODL Pay** | ❌ | ✅ Payments API and webhooks (for wallets) | ✅ React Native (for wallets) | ❌ |
| **Binance Pay** | ✅ | ✅ | ✅ | ⚠️ Limited |
| **Alchemy Pay** | ✅ | ✅ | ✅ | ✅ Custom |

### 2. Wallet Compatibility

- **Flexa:** Works with most major wallets (docs list 112 payment currencies across 19 network labels, including Lightning; docs.flexa.co/payments/currencies, 2026-10-17)
- **NOWPayments:** Compatible with all standard crypto wallets
- **Coinbase Commerce:** Legacy integration optimized for Coinbase Wallet
- **BitPay:** BitPay Wallet optimized, supports all Bitcoin wallets
- **CoinGate:** Universal wallet support
- **YODL Pay:** any EIP-1193 wallet (MetaMask, Ledger, Coinbase Wallet, Trust Wallet) or Solana wallet (docs.yodl.me, read 2026-12-29)
- **Binance Pay:** Binance App, Trust Wallet, other compatible
- **Alchemy Pay:** Universal wallet support

### 3. Guaranteed Settlement

| Provider | Chargeback Protection | Settlement Time | Settlement Currency |
|----------|----------------------|-----------------|---------------------|
| **Flexa** | ✅ Guaranteed (per Flexa) | Instant | Fiat (USD, EUR, etc.) |
| **NOWPayments** | ❌ | 10-60 min | Crypto or Fiat |
| **Coinbase Commerce** | ✅ Crypto finality | Varies | Crypto or Fiat |
| **BitPay** | ✅ Guaranteed | Daily (bitpay.com/pricing, read 2026-12-29) | Crypto or Fiat |
| **CoinGate** | ✅ | Weekly automatic on Standard; weekly or on request on Enterprise ([coingate.com/pricing](https://coingate.com/pricing), 2026-12-25) | Crypto or Fiat |
| **YODL Pay** | ⚠️ | Instant | Local Fiat |
| **Binance Pay** | ✅ Crypto finality | Instant | Crypto |
| **Alchemy Pay** | ✅ | Variable | Fiat |

---

## Recommendation Guide

### "I need..."

* **...to accept crypto at my retail store:**
    * 👉 **Flexa**. Integrates with existing POS systems, guaranteed settlement, no chargebacks.

* **...the widest crypto support:**
    * 👉 **NOWPayments**. from 1%, 300+ cryptocurrencies, non-custodial option.

* **...to migrate a Coinbase Commerce integration:**
    * Coinbase set March 31, 2026 as the date after which the Commerce portal becomes inaccessible. See the [migration guide](#coinbase-commerce-integration) for the Coinbase Business Checkouts API.

* **...Bitcoin-focused payments:**
    * 👉 **BitPay**. Established Bitcoin payment processor, daily fiat settlement.

* **...EU compliance and local payment methods:**
    * 👉 **CoinGate**. Strong EU focus, 10+ accepted crypto assets, MiCA-authorised (Bank of Lithuania, per coingate.com).

* **...to accept crypto in emerging markets:**
    * 👉 **YODL Pay**. Local QR code scanning, merchants receive local currency, no bank account needed.

* **...zero fees for Binance ecosystem:**
    * 👉 **Binance Pay**. P2P transfers without gas fees, 100+ cryptos for merchant payments. Mini Program merchants pay 1% (monthly minimum can apply); the merchant checkout MDR is set in the Merchant Agreement.

* **...hybrid fiat and crypto payments:**
    * 👉 **Alchemy Pay**. Bridges fiat and crypto, ACH token rewards, listed for APAC, Thailand, the EU, the US and Canada.

---

## Implementation Checklist

1. **Choose Settlement Preference:** Decide if you want to settle in crypto, fiat, or both
2. **KYC/KYB Onboarding:** Complete merchant verification with chosen provider
3. **Integration Method:** Choose widget, API, SDK, or POS integration
4. **Testing:** Use testnet/sandbox mode before going live
5. **QR Code Display:** Size QR codes so they scan reliably
6. **Webhooks:** Set up webhooks for payment confirmations
7. **Fallback Options:** Provide alternative payment methods

---

## Scoring Methodology

The scoring system evaluates QR payment providers across multiple dimensions:

1. **Coverage & Accessibility (25 points):** Geographic availability and merchant onboarding ease
2. **Fee Structure (20 points):** Processing fees, spreads, and hidden costs
3. **Developer Experience (20 points):** SDK quality, documentation, integration ease
4. **Crypto Support (15 points):** Number of cryptocurrencies and blockchains supported
5. **Settlement (10 points):** Settlement speed, currency options, and guarantees
6. **Reliability (10 points):** Uptime, transaction success rates, brand trust

**Scoring Adjustments:**
- **+5 pts** Guaranteed settlement with no chargebacks
- **+3 pts** Excellent developer documentation and SDKs
- **-5 pts** Limited crypto support or regional restrictions
- **-3 pts** High or hidden fees

**Scoring Notes:**
- Scores are estimates based on available documentation and industry knowledge
- All providers scored using same methodology
- Scores should be considered approximate until verified with official provider documentation

---

## Integration Guides

### Flexa Integration
- **Website:** [flexa.co](https://flexa.co/)
- **Method:** SDK/API integration with existing POS systems
- **Documentation:** Detailed API docs
- **Support:** Enterprise support available
- **Key Feature:** Connects directly to existing payment infrastructure

### NOWPayments Integration
- **Website:** [nowpayments.io](https://nowpayments.io/)
- **Method:** Widget, API, or plugins (Shopify, WooCommerce, PrestaShop)
- **Documentation:** Excellent API documentation
- **Support:** Email support, developer resources
- **Key Feature:** Non-custodial option, 300+ cryptos

### Coinbase Commerce Integration
- **Legacy integration.** Coinbase directed merchants to switch by March 31, 2026.
- **Website:** [Coinbase's Commerce migration guide](https://docs.cdp.coinbase.com/coinbase-business/checkout-apis/migrate-from-commerce/overview) (commerce.coinbase.com returned 502 on 2026-12-24)
- **Method:** Hosted checkout, embedded, or API
- **Documentation:** Good documentation
- **Support:** Coinbase support
- **Key Feature:** Brand trust, easy onboarding

### BitPay Integration
- **Website:** [bitpay.com](https://bitpay.com/)
- **Method:** API, plugins, or BitPay Checkout
- **Documentation:** Merchant API docs
- **Support:** Merchant support
- **Key Feature:** Bitcoin focus, fiat settlement

### CoinGate Integration
- **Website:** [coingate.com](https://coingate.com/)
- **Method:** Web POS app, API, or plugins
- **Documentation:** Good API documentation
- **Support:** Email support
- **Key Feature:** EU compliance, web POS for physical stores

### YODL Pay Integration
- **Website:** [yodl.me](https://yodl.me/)
- **Method:** React Native SDK, Payments API and webhooks for wallets and neobanks; the mobile app is for payers, and merchants keep their existing local QR ([yodl.me/sdk](https://yodl.me/sdk/), 2026-12-24)
- **Documentation:** Public SDK docs ([docs.yodl.me](https://docs.yodl.me/))
- **Support:** In-app support
- **Key Feature:** Scan local QR codes (like Pix), merchants receive local fiat

### Binance Pay Integration
- **Website:** [pay.binance.com](https://pay.binance.com/)
- **Method:** API, QR code checkout
- **Documentation:** Binance Pay API docs
- **Support:** Binance support
- **Key Feature:** Zero fees on P2P; Mini Program merchants 1%; Binance ecosystem

### Alchemy Pay Integration
- **Website:** [alchemypay.org](https://alchemypay.org/)
- **Method:** SDK, API, or white-label
- **Documentation:** Developer docs available
- **Support:** Enterprise support
- **Key Feature:** Fiat-crypto bridge, ACH token rewards

### Noncer Integration

- **Hosted checkout.** Create a payment link in the dashboard or call `POST /v1/checkouts` with an order reference. The [checkout page](https://noncer.io/crypto-payment-gateway) shows the amount, network, payment address and QR code. Use the [API documentation](https://noncer.io/docs) to verify the signed webhook and match the confirmed payment to the order.
- **PDF invoice.** The [invoice generator](https://noncer.io/crypto-invoice-generator) encodes only the wallet address in the QR code. The merchant chooses the network and coin; the customer sends the amount to the address in the QR code. The merchant checks the transfer in a wallet or block explorer.

---

## Provider-Specific Notes

### Flexa
- **Website:** [flexa.co](https://flexa.co/)
- Leader in retail crypto payments
- 99+ digital assets (flexa.co, 2026-10-17); the docs list 112 payment currencies across 19 network labels (docs.flexa.co/payments/currencies, 2026-10-17)
- Guaranteed settlement - no chargebacks
- Works with existing POS systems (Square, Clover, etc.)
- The SPEDN consumer app shut down on 2026-03-31 (support.flexa.co); Flexa continues with Flexa Payments and the Flexa SDK for merchants. The earlier retailer examples (Home Depot, Whole Foods) ran through SPEDN and are no longer shown as current

### NOWPayments
- **Website:** [nowpayments.io](https://nowpayments.io/)
- 300+ cryptocurrencies supported
- 1% starting fee (nowpayments.io pricing page, 2026-12-29)
- Non-custodial option available
- No KYC required for basic usage
- Plugins for major e-commerce platforms

### Coinbase Commerce
- **Website:** [Coinbase's Commerce migration guide](https://docs.cdp.coinbase.com/coinbase-business/checkout-apis/migrate-from-commerce/overview) (commerce.coinbase.com returned 502 on 2026-12-24)
- Backed by Coinbase brand trust
- Full custody of payments
- Easy Shopify/WooCommerce integration
- Supports major cryptocurrencies
- These features describe the legacy service.

### BitPay
- **Website:** [bitpay.com](https://bitpay.com/)
- Oldest and most established (since 2011)
- Bitcoin-focused with altcoin support
- Daily fiat settlement
- Strong compliance and fraud prevention
- Tiered pricing: 2% + 25¢ under $500k/month, down to 1% + 25¢ at $1M+

### CoinGate
- **Website:** [coingate.com](https://coingate.com/)
- Strong EU compliance focus
- 10+ crypto assets (home page)
- Web-based POS for physical stores
- 1% payment processing fee (coingate.com/pricing)
- Good for EU-based merchants

### YODL Pay
- **Website:** [yodl.me](https://yodl.me/)
- Designed for emerging markets
- Live in Argentina, Bolivia, Brazil, Colombia, Indonesia, Peru, the Philippines, Thailand and Vietnam (Indonesia KYC required; Thailand asks verify in-app before the first payment) ([yodl.me](https://yodl.me/), read 2026-12-29); India "coming soon" per docs.yodl.me. Switzerland conflicts: consumer nav says "coming soon", SDK docs list it live (Swiss QR-bill, KYC required, read 2026-12-28) — logged unresolved
- Scan local QR codes (Pix in Brazil, Mercado Pago, VietQR, QR Ph, Yape/Plin, etc.)
- Pay with USDT/crypto, merchant receives local fiat
- Works without bank accounts or ATMs
- "Spend crypto like cash" approach

### Binance Pay
- **Website:** [pay.binance.com](https://pay.binance.com/)
- No gas fees on peer-to-peer transfers; Mini Program merchants pay 1%; the ordinary merchant checkout MDR is variable and set in the Merchant Agreement (payouts 0.80% capped at USD 5)
- 100+ cryptocurrencies for merchant payments, 400+ for P2P
- Binance ecosystem integration
- QR code and customized checkout
- FATF compliant with Proof of Reserves

### Alchemy Pay
- **Website:** [alchemypay.org](https://alchemypay.org/)
- Hybrid fiat-crypto gateway
- QR code scanning and wallet connections
- ACH token rewards for merchants and customers
- Settles in local currency
- Listed for APAC, Thailand, the EU, the US and Canada, with local payment methods

---

## Use Cases

### Street Vendors & Small Merchants
- **Recommended:** YODL Pay
- No complex integration needed
- Works with local QR standards
- Instant local fiat settlement

### E-Commerce
- **Recommended:** NOWPayments. The Coinbase Commerce transition deadline passed on March 31, 2026.
- Easy plugin integration
- Wide crypto support
- Good documentation

### Retail Stores
- **Recommended:** Flexa or BitPay
- POS integration
- Guaranteed settlement
- Chargeback protection

### Enterprise
- **Recommended:** Alchemy Pay or Flexa
- White-label options
- Custom pricing
- Enterprise support

---

## Sources

- BitPay: fees and daily fiat settlement ([pricing](https://bitpay.com/pricing/)).
- Binance Pay: [API docs](https://developers.binance.com/docs/binance-pay/introduction) (no fee figure; redirects to an HTTP 202 empty page on 2026-12-29); [fees FAQ](https://www.binance.com/en/support/faq/binance-pay-fees-6ff1944867e54b9a9576bce3109c7f7a) (HTTP 202 empty body on 2026-12-29); [Product Disclosure Statement](https://bin.bnbstatic.com/static/cms/cg08ou2ak0tn7mcplvfg/file/eaef6fc1cdc12e57ab07d42942de96950f911fffd5ee40c5ecb64c7f4f536794.pdf) (merchant MDR variable per agreement; payouts 0.80% capped at USD 5).

---

## Related Resources

- [Crypto On/Off-Ramp Comparison](./RAMPS.md)
- [Crypto Credit Card Comparison](./CRYPTO_CARDS.md)
- [Software Wallet Comparison](./SOFTWARE_WALLETS.md)
- [Hardware Wallet Comparison](./HARDWARE_WALLETS.md)

---

**Last Updated:** December 29, 2026
