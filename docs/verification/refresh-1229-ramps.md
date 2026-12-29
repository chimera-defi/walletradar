# Ramps refresh 2026-12-29

Scope: every cell in `data/tables/RAMPS.md` and `data/tables/RAMPS_DETAILS.md` marked ‡, TBD, ?, Unknown, Unverified, Verify or "partial data", plus the named Transak fees and Coinbase Commerce status. Sources were read live on 2026-12-29, one request at a time, 1-2 s apart. `node scripts/sync_table_scores.js --write` was used because Bun is not installed on this host.

## Cells

| Product | Field | Old | New / unchanged / blocked | Source URL | Date checked |
|---------|-------|-----|---------------------------|------------|--------------|
| BitPay | Min Fee (RAMPS.md) | ~$1.00 ‡ | Not published (merchant fee 2% + $0.25 is not a consumer minimum) | https://bitpay.com/pricing | 2026-12-29 |
| Changelly | Min Fee (RAMPS.md) | ~$5.00 ‡ | Not published (no end-user minimum fee on business page) | https://changelly.com/business | 2026-12-29 |
| Guardarian | Min Fee (RAMPS.md) | ~€5.00 ‡ | Not published (zero extra costs; no minimum fee; daily minimum amount €15) | https://guardarian.com/ | 2026-12-29 |
| Simplex | Min Fee (RAMPS.md) | ~$10.00 ‡ | Not published (official site gives no fee figure) | https://www.simplex.com/ | 2026-12-29 |
| Utorg | Min Fee (RAMPS.md) | ~$5.00 ‡ | 0% service fee (widget; no minimum published) | https://utorg.com/ | 2026-12-29 |
| Utorg | Funding (RAMPS.md) | 🔴 Unknown | 🟡 VC (backed by Dragonfly and TA Ventures) | https://utorg.com/about-utorg | 2026-12-29 |
| Coinify | Min Fee (RAMPS.md) | ~€5.00 ‡ | Not published (service temporarily unavailable; fee page shows no figure) | https://www.coinify.com/ | 2026-12-29 |
| CoinSwitch | Min Fee (RAMPS.md) | ~₹100 ‡ | ~₹100 minimum entry (fees not published) | https://coinswitch.co/ | 2026-12-29 |
| Coinmama | Min Fee (RAMPS.md) | ~$30.00 ‡ | Third-party provider fees; Coinmama adds none | https://www.coinmama.com/fees | 2026-12-29 |

## Notes

- Blocked pages on this batch: https://www.bitpay.com/buy-crypto (403), https://changelly.com/buy/btc (403), https://support.simplex.com/hc/en-gb/search?query=fees (403), https://coinswitch.co/fees (404), https://www.simplex.com/fees (404), https://changelly.com/fees (404). The official pricing/home/business pages above returned 200 and were used where possible.
- Coinify's fees URL https://www.coinify.com/trade?targetPage=fees returned 200 but served a generic marketing page with no fee schedule; home banner says services are temporarily unavailable.
- `node scripts/sync_table_scores.js --write` moved scores: Changelly 85->86, Guardarian 85->86, Simplex 81->84, Utorg 78->79 (funding plus min fee), Coinify 77->78, Coinmama 62->67, BitPay 89->86 (Min Fee is Not published), Transak 85->81 (coverage 64->25), and re-sorted the table. The generated edit to `articles/best-crypto-onramp.md` is included because the frontend smoke test fails on score drift if it is reverted.

## Reviewer fixes (rv-wr-d-ramps-1229b)

- BitPay's Min Fee cell held its merchant processing fee (`2% + $0.25`) despite the report saying no consumer minimum is published; changed to `Not published`, which rescores BitPay 89->86 and reorders the table and generated snapshots.
- Updated the article's stale Transak country count (~64 -> ~25, API with site claim), dates/lastUpdated, prose/ranking for BitPay 86, and the matching public `llms.txt` description.

## Batch 2 (Transak, spread cells, onesafe, Coinbase Commerce)

| Product | Field | Old | New / unchanged / blocked | Source URL | Date checked |
|---------|-------|-----|---------------------------|------------|--------------|
| Transak | Coverage (RAMPS.md) | ~64 Countries (sources conflict) ‡ | ~25 Countries (API; site claims 52+) | https://api.transak.com/api/v2/countries | 2026-12-29 |
| Transak | Fee schedule / Spread / Min Fee (RAMPS_DETAILS.md) | Varies by method / UNVERIFIED / €1 SEPA on-ramp etc. | Apple Pay / Google Pay 3.5% (EUR) or 5.5% (non-EUR), min €1; card 3.5% (EUR) or 5.5% (non-EUR) + €1; SEPA 0.99%, min €1; off-ramp card 0.99% (EUR, min €3.49) or 4.99% (non-EUR, min €5.99), SEPA 0.6%, min €3; spread 0% to 2.5% | https://support.transak.com/en/articles/7845942-how-does-transak-calculate-prices-and-fees | 2026-12-29 |
| Ramp | Est. Spread (RAMPS_DETAILS.md) | UNVERIFIED | Not disclosed (pricing policy lists processing and network fees only) | https://rampnetwork.com/pricing-policy | 2026-12-29 |
| MoonPay | Est. Spread (RAMPS_DETAILS.md) | UNVERIFIED | Not disclosed (pricing disclosure says asset price includes any applicable spread) | https://www.moonpay.com/legal/pricing_disclosure | 2026-12-29 |
| Coinbase Pay (Onramp) | Est. Spread (RAMPS_DETAILS.md) | UNVERIFIED | Not disclosed (FAQ says a spread is included in the price) | https://docs.cdp.coinbase.com/onramp/additional-resources/faq | 2026-12-29 |
| onesafe | Funding (RAMPS.md) | 🔴 Unknown | unchanged: no public funding disclosure on the official site | https://onesafe.io/ | 2026-12-29 |
| Coinbase Commerce | Status (QR_PAYMENTS.md, out of edit scope) | ⚠️ Verify | blocked: commerce.coinbase.com HTTP 502, help.coinbase.com Cloudflare 403, coinbase.com/commerce redirects to Coinbase Business with no Commerce status/date; migration guide HTTP 200 gives no closure date | https://docs.cdp.coinbase.com/coinbase-business/checkout-apis/migrate-from-commerce/overview ; https://commerce.coinbase.com/ ; https://help.coinbase.com/en/transitioning-from-coinbase-commerce-to-coinbase-business ; https://www.coinbase.com/commerce | 2026-12-29 |

- Transak countries API returned 25 entries on 2026-12-29, all `isAllowed: true` (was 26 on 2026-10-17). `transak.com/pricing` served `transak.com/talk-to-us` and states 52+ countries, so the table notes both with the API figure used.
- Transak `transak.com/pricing` redirected to `https://transak.com/talk-to-us`; the support fee schedule was readable and is the source for the fee and spread values.
- Coinbase Commerce was not edited because the brief limits table edits to `data/tables/RAMPS.md` and `RAMPS_DETAILS.md`; recorded here for the QR lane.

## Verification

- `bun scripts/sync_table_scores.js --write`: ran at root; clean after write.
- `bunx vitest run tests/` (via `bun x vitest run tests/` because the Bun zip has no `bunx` file): 94 test files / 706 tests passed. Does not exercise live network fetches or page content beyond fixtures.
- `bun run test` in `frontend/`: smoke test passed, including Ramps scoring and score-sync cleanliness. Does not verify externally sourced facts against the live web.
- Bun was installed locally at `~/.bun/bin/bun` (1.5.0) because it was absent on this host; `bun install` ran at root and in `frontend/`.
