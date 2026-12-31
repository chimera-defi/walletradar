# QR Payments Verification Log

Moved work-log text from the QR payment pages. Not published on the site.

## Verification Status

**Verification Status:** Re-checked 2026-10-15. Items that could not be confirmed from a primary page are marked UNVERIFIED. Scores live only in the main table [QR_PAYMENTS.md](./QR_PAYMENTS.md). They are older estimates, and no script computes QR scores, so they were not recomputed. Values marked with "~" are approximate. Check them on official provider websites before integration.

## Data Accuracy Note

> ⚠️ **Data Accuracy Note:** Re-checked 2026-10-15 against provider pages. Changes: BitPay's fee is tiered 2% + 25¢ (not 1%). NOWPayments starts at 1% (not 0.5%). YODL Pay is live in AR, BO, BR, CO, ID, PE, PH, TH and VN (Indonesia and Thailand need in-app verification), with IN and CH listed as coming soon ([yodl.me](https://yodl.me/), 2026-12-24). Its page shows no support for MY or UPI. Coinbase said the Commerce portal would close after 2026-03-31. Its current state was not verified on 2026-12-05 (official pages returned 502/403). Flexa's SPEDN consumer app shut down on 2026-03-31. **Scores are estimates and were not recomputed:** no script scores this table, so they still reflect the older inputs. Binance Pay regional columns and ordinary checkout fee, and Alchemy Pay figures, remain UNVERIFIED. Flexa publishes a 1% fee (see [December re-check](#re-check-2026-12-05)).

## Re-check 2026-12-05

Research covered 8 QR provider rows (24 field checks). Six checks were blocked across two rows: Coinbase Commerce (HTTP 502 at the portal, 403 on Coinbase's other pages) and Alchemy Pay (unreadable JS pages).

- **Flexa** published a 1% fee per payment ([Flexa Payments](https://flexa.co/payments), read 2026-12-05), replacing the unverified fee estimate.
- **YODL Pay**, **Binance Pay** and **Alchemy Pay** are now 🟢 to match the [table legend](./QR_PAYMENTS.md#legend) for scores of 75 and higher. Scores are unchanged.
- **Coinbase Commerce:** Coinbase said the Commerce portal would close after 2026-03-31; current state not verified 2026-12-05. Status stays ⚠️. [Commerce portal](https://commerce.coinbase.com/) and [Coinbase Commerce page](https://www.coinbase.com/commerce), attempted 2026-12-05 (HTTP 502 and 403).

## Recheck log (2026-10-17, pass 3)

Items below remained UNVERIFIED at the time; the Flexa fee entry is superseded.

| Item | Result | Source |
|------|--------|--------|
| Coinbase Commerce status | coinbase.com/commerce now serves the "Coinbase Business" page (available in the US and Singapore). It does not mention Commerce, so the retirement date is not confirmed by a page we reached. commerce.coinbase.com still returns 502, help.coinbase.com a bot check, docs.cdp.coinbase.com/commerce a 404. Row keeps the Verify mark. | https://www.coinbase.com/commerce, https://commerce.coinbase.com/ |
| Flexa fee | Superseded by the 2026-12-05 re-check: Flexa publishes a 1% fee per payment. | https://flexa.co/ |
| Binance Pay merchant fee | pay.binance.com and binance.com help pages render empty in headless Chromium; developers.binance.com Binance Pay docs carry no fee figure. Stays UNVERIFIED. | https://developers.binance.com/docs/binance-pay/introduction |

## Fact check 2026-12-24

Read 2026-12-24:

- YODL Pay countries and SDK: [yodl.me](https://yodl.me/), [SDK](https://yodl.me/sdk/)
- Binance Pay fees: [FAQ](https://www.binance.com/en/support/faq/binance-pay-fees-6ff1944867e54b9a9576bce3109c7f7a)
- Flexa channels: [Flexa Payments](https://flexa.co/payments)
- BitPay settlement: [pricing](https://bitpay.com/pricing/)
- Coinbase Commerce link: [migration guide](https://docs.cdp.coinbase.com/coinbase-business/checkout-apis/migrate-from-commerce/overview)

## Fact check 2026-12-26

Read 2026-12-26. No QR table value changed.

- **Coinbase Commerce:** [migration overview](https://docs.cdp.coinbase.com/coinbase-business/checkout-apis/migrate-from-commerce/overview) and [FAQ](https://docs.cdp.coinbase.com/coinbase-business/checkout-apis/migrate-from-commerce/faq) give no portal closure date; commerce.coinbase.com returned HTTP 502 and coinbase.com/commerce HTTP 403/Cloudflare. Status stays ⚠️.
- **Binance Pay:** pay.binance.com and the fee FAQ returned HTTP 202 with an empty body. Unverified cells unchanged.
- **Alchemy Pay:** alchemypay.org returned only the page title without JavaScript. Unverified cells unchanged.
- **No change:** [Flexa](https://flexa.co/payments) 1% fee; [NOWPayments](https://nowpayments.io/) from 1%; [BitPay](https://bitpay.com/pricing/) tiered 2% + 25¢ down to 1% + 25¢; [CoinGate](https://coingate.com/pricing) and [YODL Pay](https://yodl.me/) pages showed no change to checked cells.

## Fact check 2026-12-25

CoinGate's settlement time was "Same day"; its pricing page lists weekly automatic settlements on Standard and weekly or on-request on Enterprise ([pricing](https://coingate.com/pricing), read 2026-12-25). Pages for Flexa, NOWPayments, BitPay, CoinGate and YODL Pay read the same day showed no change to the fees and coverage checked. The Binance Pay pages returned HTTP 202 with an empty body and alchemypay.org serves only a title without JavaScript, so those rows were not re-checked. The Coinbase migration guide read that day gives no closure date for the Commerce portal.

## Verification Notes

**Verification Notes:**
- Re-checked 2026-10-15 from provider pages. UNVERIFIED items are listed in QR_PAYMENTS.md and below
- Check fee structures and coverage with providers before integration
- Values marked with "~" are approximate
- Emerging providers may have limited documentation

### Notes from the 2026-10-15 check

- **Coinbase Commerce:** A Coinbase help-centre search result reported that the portal would close after 2026-03-31 and that the replacement, Coinbase Business, was open to US or Singapore businesses only. The official pages were not readable. See the [December re-check](#re-check-2026-12-05).
- **Not re-checked (no primary figure found):** Binance Pay merchant fee and regions (pay.binance.com and the merchant fee FAQ returned an empty page to headless Chromium on 2026-10-17; Binance's own post lists seven LATAM and Asia QR countries for tourist payments: Argentina, Bolivia, Brazil, Colombia, Peru, Philippines, Vietnam); Alchemy Pay QR fees and rewards. (CoinGate settlement time was checked 2026-12-25, see the fact check above.)

## Fact check 2026-12-29 (oldest read dates)

Read 2026-12-29. Scope: all 8 QR providers. No main table cell changed; updated stale read dates in the details fee notes.

- **BitPay:** [pricing](https://bitpay.com/pricing/) still lists 2% + 25¢ under $500k/month, 1.5% + 25¢ to $1M, 1% + 25¢ at $1M+, daily fiat settlements. Details fee date updated from 2026-10-15 to 2026-12-29.
- **NOWPayments:** [pricing](https://nowpayments.io/pricing) lists 1% service fee; home page states 1% starting fee with loyalty discounts. Details fee date updated from 2026-10-15 to 2026-12-29.
- **Flexa:** [Flexa Payments](https://flexa.co/payments) lists 1% per payment and instant settlement; no change.
- **CoinGate:** [pricing](https://coingate.com/pricing) lists 1% per transaction, weekly settlements on Standard; no change.
- **YODL Pay:** [yodl.me](https://yodl.me/) lists Argentina, Bolivia, Brazil, Colombia, Indonesia, Peru, Philippines, Thailand and Vietnam, with India and Switzerland coming soon, and "no Yodl fee"; no change.
- **Binance Pay:** pay.binance.com and the fees FAQ returned HTTP 202 with an empty body; cells unchanged.
- **Alchemy Pay:** [API integration docs](https://alchemypay.readme.io/docs/api-integration-3) show the 3% merchant-fee example; no change.
- **Coinbase Commerce:** commerce.coinbase.com returned HTTP 502; the [migration overview](https://docs.cdp.coinbase.com/coinbase-business/checkout-apis/migrate-from-commerce/overview) loaded without a closure date; cells unchanged.
