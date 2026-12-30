# QR Payment Crypto Providers Comparison

## Complete QR Payment Comparison (All 8 Providers)

| Provider | Score | Best For | Key Regions | Fee Model | Min Fee | Dev UX | Merchant Fiat | Type | QR Support | Status |
| ---------- | ------- | ---------- | ------------- | ----------- | --------- | -------- | --------------- | ------ | ------------ | -------- |
| [**Flexa**](https://flexa.co/) | 88 🟢 | Retail POS | US ✅ CA ✅ EU ⚠️ APAC ❌ | Low (1%) | None | Excellent (SDK/API) | ✅ | Both | ✅ | ✅ |
| [**NOWPayments**](https://nowpayments.io/) | 85 🟢 | Multi-Crypto | US ✅ CA ✅ EU ✅ UK ✅ TH ✅ LATAM ✅ | Low (from 1%) | None | Excellent (API) | ✅ | Both | ✅ | ✅ |
| [**Coinbase Commerce**](https://docs.cdp.coinbase.com/coinbase-business/checkout-apis/migrate-from-commerce/overview) | 83 🟢 | Brand Trust | US ✅ CA ✅ EU ✅ UK ✅ TH ✅ APAC ✅ | Low (1%, UNVERIFIED) | None | Great (SDK) | ✅ | Both | ✅ | ⚠️ |
| [**BitPay**](https://bitpay.com/) | 82 🟢 | Bitcoin Focus | US ✅ CA ✅ EU ✅ UK ✅ APAC ✅ | Medium (2% + 25¢, tiered) | 25¢ | Good (API) | ✅ | Both | ✅ | ✅ |
| [**CoinGate**](https://coingate.com/) | 80 🟢 | EU Merchants | EU ✅ UK ✅ US ✅ CA ✅ APAC ⚠️ | Low (1%) | None | Good (API) | ✅ | Both | ✅ | ✅ |
| [**YODL Pay**](https://yodl.me/) | 78 🟢 | Emerging Markets | BR ✅ AR ✅ BO ✅ CO ✅ PE ✅ PH ✅ VN ✅ TH ✅ ID ✅ IN 🔄 | All-in fee routed per payment (processor fee + min fee + FX quote; Yodl protocol fee 0.10% waived) | Varies by processor | Good (SDK) | ✅ | In-Store | ✅ | ✅ |
| [**Binance Pay**](https://pay.binance.com/) | 77 🟢 | Binance Users | EU ✅ UK ✅ APAC ✅ TH ✅ US ❌ CA ❌ | Zero (P2P); Mini Program merchants 1%; merchant checkout MDR variable per Merchant Agreement | None | Good (API) | ⚠️ | Both | ✅ | ✅ |
| [**Alchemy Pay**](https://alchemypay.org/) | 75 🟢 | Hybrid Fiat+Crypto | APAC ✅ TH ✅ EU ✅ US ✅ CA ✅ | Variable (configured per merchant; 3% docs example) | Custom | Good (SDK) | ✅ | Both | ✅ | ✅ |

### Legend

**Scoring & Recommendation:**
| Symbol | Meaning |
|--------|---------|
| **Score** | 0-100 weighted score estimate ([methodology](./QR_PAYMENTS_DETAILS.md#scoring-methodology)) |
| **Rec** | 🟢 Recommended (75+) · 🟡 Situational (50-74) · 🔴 Avoid (<50) |

**QR Payment Details:**
| Column | Values |
|--------|--------|
| **Type** | In-Store (physical POS), Both (in-store + online) |
| **QR Support** | ✅ Native QR code generation and scanning |
| **Merchant Fiat** | ✅ Merchants receive local fiat currency | ⚠️ Crypto only |
| **Status** | ✅ Active | ⚠️ Legacy (e.g. Coinbase Commerce: legacy service, [March 31, 2026 transition deadline](https://help.coinbase.com/en/transitioning-from-coinbase-commerce-to-coinbase-business) passed) | 🔄 Launching soon |
| **Key Regions** | ✅ Confirmed supported | ⚠️ Limited/partial | 🔄 Coming soon | ❌ Not available |
| **Fee Model** | Transaction fee percentage (Low/Medium/Variable) |
| **Dev UX** | Developer experience rating (Excellent/Great/Good) |

**Region Codes:**
| Code | Region |
|------|--------|
| US | United States |
| CA | Canada |
| EU | European Union |
| UK | United Kingdom |
| TH | Thailand |
| APAC | Asia-Pacific (AU, NZ, SG, JP, KR, HK) |
| LATAM | Latin America |
| BR | Brazil |
| ID | Indonesia |
| MY | Malaysia |
| IN | India |
| AR | Argentina |
| BO | Bolivia |
| CO | Colombia |
| PE | Peru |
| PH | Philippines |
| VN | Vietnam |

**Fee Structure Notes:**
- **Processing Fee:** Charged by the payment provider (from 1% for CoinGate, NOWPayments and BitPay's top tier; 2% + 25¢ for BitPay under $500k/month)
- **Network Fee:** Blockchain gas costs (varies by network)
- **Spread:** Price difference from market rate (some providers hide fees in spread)

**QR Payment Flow:**
1. Customer scans QR code with crypto wallet
2. Wallet app opens with pre-filled payment details
3. Customer confirms and signs transaction
4. Merchant receives notification and settlement (often in local fiat)

**KYC & Compliance:**
- Transaction limits may vary by verification level
- Flexa describes its settlement as guaranteed with no chargebacks (flexa.co/payments)

**Supported Cryptocurrencies:**
- **Flexa:** 99+ digital assets (flexa.co, 2026-10-17); docs list 112 payment currencies across 19 network labels (docs.flexa.co/payments/currencies)
- **NOWPayments:** 300+ cryptocurrencies (nowpayments.io, 2026-10-15)
- **Coinbase Commerce:** Major cryptos (BTC, ETH, USDC, etc.)
- **BitPay:** BTC, BCH, ETH, DOGE, LTC, XRP, SOL plus stablecoins and tokens incl. USDC, USDT, PYUSD, WBTC (bitpay.com/pricing; bitpay.com/legal/crypto-assets-supported read 2026-12-29)
- **CoinGate:** 10+ crypto assets accepted per coingate.com home page (2026-10-15)
- **YODL Pay:** USDT and major stablecoins (expanding)
- **Binance Pay:** 100+ cryptocurrencies for merchant payments, 400+ for peer-to-peer (pay.binance.com, 2026-10-15)
- **Alchemy Pay:** Major cryptos with fiat hybrid support

---

> ⚠️ **Data Accuracy Note:** Scores are estimates and were not recomputed. Binance Pay regional columns were not re-checked in this refresh; its merchant checkout MDR is set in the Merchant Agreement. Alchemy Pay merchant fees are configured per merchant (docs example 3%). Check provider pages before integration.

---

> 📖 **View full documentation:** [Detailed Reviews, Methodology, Integration Guides, and more →](./QR_PAYMENTS_DETAILS.md)

---

## Quick Summary

> **TL;DR:** Use **Flexa** (88) for retail in-store payments with guaranteed settlement. Use **NOWPayments** (85) for wide crypto support (300+ coins, from 1%), **BitPay** (82) for Bitcoin-focused merchants and **CoinGate** (80) for EU compliance. **Coinbase Commerce** (83) is a historical score. Coinbase set March 31, 2026 as the deadline to switch providers or move to Coinbase Business. **YODL Pay** (78) supports payments in Argentina, Bolivia, Brazil, Colombia, Indonesia, Peru, the Philippines, Thailand and Vietnam, **Binance Pay** (77) suits Binance users, and **Alchemy Pay** (75) suits hybrid fiat and crypto setups.

**Last Updated:** December 29, 2026 | [Scoring Methodology](./QR_PAYMENTS_DETAILS.md#scoring-methodology) | [Integration Guides](./QR_PAYMENTS_DETAILS.md#integration-guides)

**Related:** See [Crypto On/Off-Ramp Comparison](./RAMPS.md), [Crypto Credit Card Comparison](./CRYPTO_CARDS.md), and [Software Wallet Comparison](./SOFTWARE_WALLETS.md) for related recommendations.

> 📖 **More detail:** [provider reviews, scoring breakdowns and integration guides](./QR_PAYMENTS_DETAILS.md).
