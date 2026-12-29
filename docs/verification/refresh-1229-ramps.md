# Ramps refresh 2026-12-29

Scope: every cell in `data/tables/RAMPS.md` and `data/tables/RAMPS_DETAILS.md` marked ‡, TBD, ?, Unknown, Unverified, Verify or "partial data", plus the named Transak fees and Coinbase Commerce status. Sources were read live on 2026-12-29, one request at a time, 1-2 s apart. `node scripts/sync_table_scores.js --write` was used because Bun is not installed on this host.

## Cells

| Product | Field | Old | New / unchanged / blocked | Source URL | Date checked |
|---------|-------|-----|---------------------------|------------|--------------|
| BitPay | Min Fee (RAMPS.md) | ~$1.00 ‡ | 2% + $0.25 (merchant; no consumer minimum published) | https://bitpay.com/pricing | 2026-12-29 |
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
- `node scripts/sync_table_scores.js --write` moved scores: Changelly 85->86, Guardarian 85->86, Simplex 81->84, Utorg 78->79 (funding plus min fee), Coinify 77->78, Coinmama 62->67, and re-sorted the table. The generated edit to `articles/best-crypto-onramp.md` was reverted to keep the brief's "only these table files" scope.
