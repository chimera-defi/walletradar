# Hardware wallet refresh 2026-12-29

Scope: every cell in `data/tables/HARDWARE_WALLETS.md` and `data/tables/HARDWARE_WALLETS_DETAILS.md` that was marked ‡, TBD, ?, Unknown, Unverified, Verify or "partial data", plus the ‡/unverified prices named in the brief. Sources were read live on 2026-12-29, one request at a time. `node scripts/sync_table_scores.js --write` was used because Bun is not installed on this host.

## Cells

| Product | Field | Old | New / unchanged / blocked | Source URL | Date checked |
|---------|-------|-----|---------------------------|------------|--------------|
| ColdCard Mk4 | Price | ~$160‡ | blocked: page is HTTP 200 but says "Mk4 is no longer sold" and shows no price; ~$160 kept | https://coldcard.com/mk4 | 2026-12-29 |
| Ledger Nano S | Price | ~$59* | blocked: official URL redirects to the Nano S Plus page ($69); no Nano S price is shown | https://shop.ledger.com/products/ledger-nano-s | 2026-12-29 |
| Krux | Price | ~$30-100* | unchanged: official getting-started docs publish no price; DIY part cost varies | https://selfcustody.github.io/krux/getting-started/ | 2026-12-29 |
| SeedSigner | Price | ~$50 or less* | unchanged: "for less than $50" | https://seedsigner.com/ | 2026-12-29 |
| Specter DIY | Price | ~$50-150* | blocked: shopping doc returned HTTP 429 and specter.solutions/hardware lists no price | https://github.com/cryptoadvance/specter-diy/blob/master/docs/shopping.md | 2026-12-29 |
| Firefly | Price | ~$5* | unchanged: "around $5 in parts" | https://firefly.city/ | 2026-12-29 |
| Foundation Passport Prime | Price | ~$349 | unchanged: $349 with US ship-to | https://foundation.xyz/products/passport-prime?country=US | 2026-12-29 |
| Bitkey | Price | ~€230 | ~$250 | https://bitkey.world/ | 2026-12-29 |
| BC Vault | Price | ~€160 | unchanged: BC Vault ONE list €159.99 (current €131.14 sale) | https://bc-vault.com/shop/bc-vault-one/ | 2026-12-29 |
| Keycard | Price | ~€29 | unchanged: €29 | https://keycard.tech/ | 2026-12-29 |
| BitBox02 | Price | ~$152 | ~$158 | https://shop.bitbox.swiss/en/products/bitbox02-80/ | 2026-12-29 |
| BitBox02 Nova | Price | ~$179 | ~$186 | https://shop.bitbox.swiss/en/products/bitbox02-nova-79/ | 2026-12-29 |
| imKey Pro | Price | ~$110 | unchanged: $109.99 | https://imkey.im/products/imkey-pro-crypto-hardware-wallet | 2026-12-29 |
| OneKey Pro 2 | Activity | TBD | 🔒 Private | https://onekey.so/blog/learn/hardware-wallet-buying-guide/ | 2026-12-29 |
| OneKey Pro 2 | GitHub | TBD | Private (safeOS 2 source not public) | https://onekey.so/blog/learn/hardware-wallet-buying-guide/ | 2026-12-29 |
| OneKey Pro 2 | "partial data" label | present | removed; all columns now have a value | https://onekey.so/products/onekey-pro-2/ | 2026-12-29 |
| Firefly | Conn | TBD | 2.4GHz Radio | https://firefly.city/ | 2026-12-29 |
| Firefly | Founded | TBD | 2017 | https://api.github.com/repos/firefly/wallet | 2026-12-29 |
| Firefly | Funding | 🔴 Unknown | 🔴 Community | https://firefly.city/ | 2026-12-29 |
| Firefly | "partial data" label | present | removed; all columns now have a value | https://firefly.city/ | 2026-12-29 |
| imKey Pro | Air-Gap | TBD | ❌ (USB link to the phone during signing) | https://imkey.im/products/imkey-pro-crypto-hardware-wallet | 2026-12-29 |
| imKey Pro | Display | TBD | Screen (page states a screen, not the panel type) | https://imkey.im/products/imkey-pro-crypto-hardware-wallet | 2026-12-29 |
| imKey Pro | "partial data" label | present | removed; all columns now have a value | https://imkey.im/products/imkey-pro-crypto-hardware-wallet | 2026-12-29 |
| ERA Wallet | Multisig (details) | Unknown | ✅ (Bitcoin multisig guide) | https://guide.era-wallet.com/ | 2026-12-29 |
| ERA Wallet | Duress PIN (details) | Unknown | ❌ (no duress/decoy feature in the vendor guide) | https://guide.era-wallet.com/ | 2026-12-29 |
| ERA Wallet | Anti-Tamper (details) | Unknown | ✅ (authenticity check and tamper protection) | https://era-wallet.com/security | 2026-12-29 |
| Ellipal Titan 2.0 | Funding | 🔴 Unknown | unchanged: no public funding disclosure on the official site | https://www.ellipal.com/ | 2026-12-29 |
| SecuX V20 | Funding | 🔴 Unknown | unchanged: no public funding disclosure on the official site | https://secuxtech.com/ | 2026-12-29 |
| GridPlus Lattice1 | Funding | 🔴 Unknown | unchanged: no public funding disclosure on the official site | https://gridplus.io/ | 2026-12-29 |
| BC Vault | Funding | 🔴 Unknown | unchanged: no public funding disclosure on the official site | https://bc-vault.com/ | 2026-12-29 |
| BitBox incident note (details) | Verdict cell | UNVERIFIED | unchanged: news-only detail, BitBox blog not re-read | https://github.com/BitBoxSwiss/bitbox02-firmware/releases/tag/firmware%2Fv9.26.5 | 2026-12-29 |
| SecuX incident note (details) | Verdict cell | UNVERIFIED | unchanged: news-only detail, no SecuX confirmation | https://coinpaper.com/37473/ripples-david-schwartz-flags-secux-wallet-phishing-alert-as-emergency-maintenance-raises-questions | 2026-12-29 |
| BitBox incident note (details) | Verdict cell | UNVERIFIED | unchanged: news-only detail, BitBox blog returned 403 on 2026-12-24 | https://panews.io/articles/01a298fa-4f3a-7647-8d32-2b1fc9e01696 | 2026-12-29 |

## Notes

- `node scripts/sync_table_scores.js --write` recomputed OneKey Pro 2 from 60 to 63 (Activity Private scores 3), Firefly from 55 to 57 (Funding Community scores as sustainable), and BitBox02 Nova from 71 to 69 (price band). The sync also regenerated the derived article `articles/trezor-safe-5-vs-onekey-pro-2.md`; that generated edit is included to keep values consistent.
- BitBox USD prices came from the page's `priceLocalCurrency` JSON (`$158.00` and `$186.00`); the schema.org offer itself is EUR.
- ColdCard Mk4 remains the only ‡ cell and the footnote now records the 2026-12-29 re-check.
- `tests/wallet-filtering.test.ts` was updated because Bitkey moved from a euro row to a USD row ($250) and BitBox02 moved from $152 to $158; the old expectations failed after the data change.
