# Ramps verification log

Maintainer work-log moved from the published ramp pages. Not published on the site.

### Ramps URL Verification (Automated)

Ran `scripts/verify-ramps.py` on 2026-10-15 and again on 2026-10-17 (the licence table below is unchanged) (direct fetch, `r.jina.ai` fallback, ESMA MiCA CASP register lookup).

**Direct FAIL + proxy OK:** Coinbase Pay, Banxa, Simplex  
**Bot/Access flags:** Sardine, Mercuryo, Transak, MoonPay, Modern Treasury (access denied); MoonPay and Modern Treasury also return "not found" text. CoinGate and CoinSwitch fail only through the proxy.  
**Other notable:** `ramp.network` now 301-redirects to `rampnetwork.com` and `utorg.pro` to `utorg.com`; the table links were updated. Transak and the Coinbase help centre return 403 to automated fetches.

---

## Re-check 2026-12-05

Research covered 22 ramp rows (110 field checks). Five checks were blocked, all for Alchemy Pay (no readable content; the docs host also returned ENOTFOUND). The refresh marked Coinify temporarily unavailable, documented Coinmama's SEPA-only European off-ramp and Reap's Mexico-only SPEI-to-USDC on-ramp, and updated Transak's method-specific EUR minimum fees and onesafe's 0.15% fiat fee. The issuer links and read dates are in the provider and fee notes above.

**Lead not applied:** [Offramp's reported shutdown](https://www.offramp.xyz/blog/were-shutting-down-offramp/) was a news lead only. The official post was not read and Offramp is not a table provider.

## Verification status by provider (2026-10-15)

| Provider | Checked and updated | UNVERIFIED (reason) |
|----------|--------------------|---------------------|
| Coinbase Pay | Fees 2.5% debit card / 1% ACH (2026-12-24), countries, payment methods, rename, guest-checkout deprecation (docs.cdp.coinbase.com) | Table min fee (~$1.00 had no source, now "Not published"); limits not published |
| CoinGate | 1% fee, 180+ payout countries, MiCA licence (coingate.com) | Min fee ~€0.01 (only crypto payout €0.50 + 0.5% found) |
| BitPay | Merchant fee tiers, NYDFS licence mention, coins (bitpay.com/pricing) | Ramp-specific min fee and country list (not published) |
| Stripe | Link moved from stripe.com/docs/crypto (redirects) to docs.stripe.com/stablecoins on 2026-10-17: the page covers stablecoin payouts (160+ countries) and accepting crypto payments; the fiat-to-crypto onramp (public preview, application needed; Stripe is merchant of record) is documented separately at docs.stripe.com/crypto/onramp | Fees, countries, tokens (docs publish none); fiat off-ramp product (the stablecoins page lists wallet payouts and an onramp, but no fiat off-ramp product); third-party claims not used |
| Ramp | Fees, min fee €2.49, 150+ countries, 120+ assets, payment methods (rampnetwork.com) | Founded/funding |
| Changelly | none | FAQ page published no fees or countries |
| Sardine | 80+ countries for on-ramp and off-ramp; US except New York and Alaska (docs.payments.sardine.ai, 2026-12-24) | Fees and limits not published |
| Guardarian | 170+ countries, 1000+ coins, 20+ payment methods | Min fee ~€5.00 (site says "zero extra costs") |
| Alchemy Pay | 173 countries for fiat-crypto purchases (alchemypay.org, 2026-10-17) | Fees (no figures published) |
| Mercuryo | Homepage says 150+ countries, 70+ coins, 10+ payment methods | Fees not published; table says Global |
| Banxa | OSL take-private effective 2026-01-02; MiCA authorisation stated on site | Fees ("flexible, customised"), country count (counter showed 0) |
| Simplex | 190+ countries, payment methods | Fees, limits (not published) |
| Transak | Production KYC country API (api.transak.com/api/v2/countries) lists 26 allowed countries on 2026-10-17; fees page not published (headless Chromium reached transak.com, no fee figure); re-tried 2026-10-17 pass 3: transak.com/pricing renders without a fee figure, docs.transak.com guides say only that Transak's baseline fee varies by payment method (plus a partner fee up to 5%) and point to a Notion page that does not load, and the public quote API needs a partner key, so fees stay UNVERIFIED | Fees;  sources conflict on country count (26+ on global-coverage page, 162+ elsewhere), so ~64 is unchanged |
| CoinSwitch | Still operating as an India crypto exchange; minimum entry ₹100 | Ramp fees, API product details |
| MoonPay | Card fee up to 4.5%, min fee up to $3.99 / $4.50; countries: 170 allow buying, 101 allow selling ([countries API](https://api.moonpay.com/v3/countries), 2026-12-25; moonpay.com/business advertises 180+ across products and was not used) | Token count |
| onesafe | none | Not re-fetched |
| Utorg | 130+ countries, 0% widget service fee, 30+ payment methods | Min fee ~$5.00 |
| Coinify | 170+ countries, MiCA authorisation (register) | Fees, payment methods |
| Modern Treasury | Stablecoin on/off-ramp orchestration product exists | Fees, countries |
| Reap | Card issuing, payments in 200+ countries, licensed in Hong Kong and Mexico | Off-ramp-only label; "ramps" listed as a module; no fees |
| Robinhood Connect | Debit card and bank account 0.0-1.5%, no fee from Robinhood buying power or for crypto transfers; the participating platform may add its own fee; all US states except New York, plus DC, Puerto Rico and the US Virgin Islands; a Robinhood account is required (robinhood.com support, read 2026-12-24) | none |
| Coinmama | 190+ countries (buying), payouts in 180 countries, $50 minimum | Off-ramp availability, ~$30 min fee |

New providers: none added. No candidate had primary-source figures for every column this run.

---

## Re-check 2026-12-26

Started from the oldest read dates and the UNVERIFIED rows; covered 8 providers.

- **Mercuryo:** Homepage and on-ramp page say 150+ / 150 countries, 70+ cryptocurrencies, 10+ payment methods ([mercuryo.io](https://mercuryo.io/), [mercuryo.io/on-ramp](https://mercuryo.io/on-ramp), read 2026-12-26). Changed `Coverage` from `Global` to `~150+ Countries`; fees still not published.
- **Alchemy Pay:** [ramp.alchemypay.org](https://ramp.alchemypay.org/) still only serves a JavaScript shell with no readable content; no change.
- **Changelly:** [changelly.com/business](https://changelly.com/business) and [fiat-api](https://changelly.com/business/fiat-api) show the Fiat on/off-ramp API (200+ crypto assets, 100+ fiat currencies, 20+ payment methods) and partner integration is free with flexible partner fees; no end-user fee figure or country list, so the UNVERIFIED min fee and Medium fee model are unchanged.
- **Guardarian:** [guardarian.com](https://guardarian.com/) still shows 170+ countries, 1000+ cryptocurrencies, 30+ fiat currencies, 20+ payment methods and "Zero extra costs"; FAQ gives daily limits €15-€50,000. No fee figure, so min fee stays UNVERIFIED. [Terms](https://guardarian.com/terms-of-service) (updated 2026-12-18) say EEA services are provided by MiCA-authorised third parties.
- **Utorg:** [utorg.com](https://utorg.com/) and [embedded-onramp](https://utorg.com/embedded-onramp) show 130+ countries, 30+ payment methods, 30+ coins across 14 blockchains, on-/off-ramp in one widget; [personal](https://utorg.com/personal) mentions 30+ local payment methods. No minimum fee published; ~$5.00 stays UNVERIFIED.
- **Coinify:** [coinify.com](https://www.coinify.com/) home still carries the "services are temporarily unavailable" banner and shows 170+ countries; status ⚠️ and coverage unchanged. Fee page not fetched.
- **Modern Treasury:** [moderntreasury.com](https://www.moderntreasury.com/) and [pricing](https://www.moderntreasury.com/pricing) describe usage-based pricing across rails incl. stablecoins; pricing FAQ says an on/off-ramp includes a fiat rail fee plus a conversion fee, both varying by rail. No figures, so Usage Based/Custom unchanged.
- **onesafe:** [onesafe.io/pricing](https://onesafe.io/pricing) confirms 0.15% fiat deposit/withdrawal, $25 wire withdrawal, 0.25% FX deposit fee and free USDC on paid plans (USDT 0.1%); availability is global except OFAC-sanctioned countries and certain US states. Table cells unchanged.

---

## Fact check 2026-12-24

Read 2026-12-24:

- Robinhood Connect buys and sells: [support page](https://robinhood.com/us/en/support/articles/robinhood-connect/)
- Coinbase Onramp fees: [FAQ](https://docs.cdp.coinbase.com/onramp/additional-resources/faq)
- CoinSwitch eligibility: [terms](https://coinswitch.co/bc/terms-of-use)
- Sardine coverage: [supported geos](https://docs.payments.sardine.ai/coverage/supported_geos)
- KYC tiers: [Ramp pricing policy](https://rampnetwork.com/pricing-policy)
- Merchant of Record: [Coinmama fees](https://www.coinmama.com/fees), [CoinGate](https://coingate.com/)
- Changelly widget and Fiat API: [Changelly business](https://changelly.com/business)

---

---

## Re-check 2026-12-29 (ramps lane)

Started from the oldest read dates and covered 8 providers. All links read 2026-12-29.

- **CoinGate:** [coingate.com/pricing](https://coingate.com/pricing) shows 1% Standard transaction fee, 180+ countries, crypto payouts 0.50 EUR + 0.5% (converted 0.50 EUR + 1.5%). Cells unchanged; fee-table source date refreshed.
- **Stripe:** [docs.stripe.com/crypto/onramp](https://docs.stripe.com/crypto/onramp) covers only fiat-to-crypto purchases (public preview, application needed); [docs.stripe.com/stablecoins](https://docs.stripe.com/stablecoins) lists stablecoin payouts, cards, Treasury and accepting stablecoins, but no fiat off-ramp product. Fixed the table row from `Both` / Off-Ramp ✅ to `On-Ramp` / Off-Ramp ❌ (also removed the stale `BitPay (89)` and `Stripe (88)` intro/FAQ lines and article score prose). Score resynced 88 -> 81.
- **Sardine:** [supported geos](https://docs.payments.sardine.ai/coverage/supported_geos) says on-ramp and off-ramp across 80+ countries, US except NY and AK. Cells unchanged.
- **Alchemy Pay:** [ramp.alchemypay.org](https://ramp.alchemypay.org/) still serves only a JavaScript shell with no readable content. Cells unchanged.
- **Mercuryo:** [mercuryo.io](https://mercuryo.io/) shows 150+ countries, 70+ cryptocurrencies, 10+ payment methods. Cells unchanged; note date refreshed.
- **Banxa:** [banxa.com](https://banxa.com/) counters render as 0 in text and pricing is "flexible and customized"; MiCA authorisation by AFM stated in footer. Cells unchanged.
- **Modern Treasury:** [pricing](https://www.moderntreasury.com/pricing) confirms usage-based pricing across rails including stablecoins; FAQ says on/off-ramp has a fiat rail fee plus a conversion fee, no figures. Cells unchanged.
- **Reap:** [on-ramp](https://reap.global/products/on-ramp) says each user gets "a CLABE in Mexico, or a virtual IBAN in other markets", so `MX only` was stale; table On-Ramp cell and FAQ/details note now state Mexico SPEI plus virtual IBAN in other markets. [off-ramp](https://reap.global/products/off-ramp) and [pricing](https://reap.global/resources/info/pricing) give no country list or ramp fee figures; coverage/fee cells unchanged.
- Also re-read Coinmama [sell](https://www.coinmama.com/sell): selling still limited to European SEPA banks; note date refreshed, cell unchanged.
