# Hardware wallet recheck 2026-12-29 (products not marked verified in freshness-1229.md)

Scope: every product in `data/tables/HARDWARE_WALLETS.md` that `docs/verification/freshness-1229.md` does not mark verified 2026-12-29 (all 23 "outside the refresh scope" rows). Sources read live on 2026-12-29. Firmware Activity cells rechecked from the linked repo default branch via the GitHub API on 2026-12-29. `node scripts/sync_table_scores.js --write` rerun after every score-table edit.

## Verdicts

| Product | Verdict | Error / note |
|---|---|---|
| Keystone 3 Pro | verified | all cells rechecked 2026-12-29; price $149.00 schema on shop.keyst.one/products/keystone-3-pro unchanged; repo master commit 2026-12-25 Active unchanged |
| ColdCard Mk5 | verified | dual SE (ATECC608 + DS28C36B) restated on coldcard.com/mk5; price $219 store.coinkite.com unchanged; repo master 2026-12-16 Active unchanged |
| ColdCard Q | verified | dual SE restated on coldcard.com/q; price $319 store.coinkite.com unchanged; LCD 320x240, QR scanner, dual MicroSD, NFC, USB-C restated; repo Active unchanged |
| SafePal S1 | verified | price $49.99 safepal.com/en/store/s1 unchanged (~$50); repo main last commit 2026-10-12 Slow unchanged (hand-set per footnote) |
| Trezor Safe 5 | verified | price fixed (sale $79, list $129); repo main 2026-12-26 Active unchanged; Optiga SE not restated on store page, EAL claim kept from vendor docs |
| Trezor Safe 7 | verified | price fixed (sale $179, list $249); Tropic01 auditable SE restated on trezor.io homepage; BT/USB-C restated |
| Trezor Safe 3 | verified | price fixed (sale $39, list $59); repo Active unchanged |
| Foundation Passport (Core) | blocked | discontinued row: foundation.xyz sells Passport Prime only; the Core blog page (foundation.xyz/blog/passport-is-now-passport-core) states no price, so Price ~$199* cannot be rechecked; struck row kept |
| Blockstream Jade | verified | price fixed (sale $52.93, list $79); repo master 2026-12-29 Active unchanged |
| Blockstream Jade Plus | verified | price fixed (plastic $117.71 / metal $133.51 sale, list $149/$169); links the Jade repo, Active unchanged |
| Blockstream Jade Core | verified | price fixed (sale $78.21, list $99); Air-Gap ❌ and no camera restated in footnote source store page; repo Active unchanged |
| Cypherock X1 Standard | verified | price $179 sale / list $209 present on cypherock.com/shop unchanged; repo main 2026-12-08 Active unchanged |
| NGRAVE ZERO | verified | price $398.00 shop.ngrave.io/products/zero unchanged; "fully air-gapped ... no Bluetooth" restated on ngrave.io; GitHub Private unchanged |
| OneKey Classic 1S Pure | verified | price fixed (sale $59.25, list $79, priceValidUntil 2027-01-05); repo firmware default branch touch last commit 2026-05-12 Inactive unchanged |
| SafePal X1 | verified | price $69.99 safepal.com/en/store/x1 unchanged (~$70); repo safepal-x1 main 2026-10-12 Slow unchanged |
| OneKey Classic 1S | verified | price fixed (sale $79.20, list $99 struck); repo firmware Inactive unchanged |
| KeepKey | blocked | keepkey.com serves a Next.js error shell (HTTP 200 empty `__next_error__` page) and shop.keepkey.com is unreachable on 2026-12-29; Price ~$60, Display OLED, Funding ShapeShift not recheckable |
| Ledger Nano Gen5 | blocked | price $179 shop.ledger.com/en/products/ledger-nano-gen5 unchanged; www.ledger.com/ledger-nano-gen5 returns 404 so Secure Elem ST33K1M5 EAL6+ not restated on an official page 2026-12-29 |
| Ledger Flex | verified | price $249 shop.ledger.com/en/products/ledger-flex unchanged; EAL6+ "Certified Secure Element" restated on ledger.com/ledger-flex (chip model ST33K1M5 not restated, kept) |
| Ledger Nano X | verified | price $99 unchanged; CC EAL5+ certified secure chip restated on ledger.com/ledger-nano-x (chip model ST33J2M0 not restated, kept) |
| Ledger Stax | blocked | price $399 shop.ledger.com/en/products/ledger-stax unchanged; ledger.com/ledger-stax redirects to an academy topic page with no secure-element spec, so ST33K1M5 EAL6+ not restated 2026-12-29 |
| Tangem Wallet | verified | 2-card set $59.90 restated on tangem.com/en/pricing unchanged (~$60); GitHub Private unchanged |
| Arculus | blocked | getarculus.com serves JS-rendered pages with no price in the HTML (buy page empty); Price ~$99 not recheckable 2026-12-29 |

## Changed cells

| Product | Field | Old | New | Source URL | Date checked |
|---|---|---|---|---|---|
| Trezor Safe 5 | Price | ~$129 | ~$79 (holiday sale, list $129) | https://trezor.io/trezor-safe-5-black-graphite | 2026-12-29 |
| Trezor Safe 7 | Price | ~$249 | ~$179 (holiday sale, list $249) | https://trezor.io/trezor-safe-7-charcoal-black | 2026-12-29 |
| Trezor Safe 3 | Price | ~$59 | ~$39 (holiday sale, list $59) | https://trezor.io/trezor-safe-3-cosmic-black | 2026-12-29 |
| Blockstream Jade | Price | ~$67 | ~$53 (sale $52.93, list $79) | https://store.blockstream.com/products/blockstream-jade-hardware-wallet | 2026-12-29 |
| Blockstream Jade Plus | Price | ~$149 | ~$118 (plastic $117.71 sale, list $149; metal $133.51 sale, list $169) | https://store.blockstream.com/products/jade-plus | 2026-12-29 |
| Blockstream Jade Core | Price | ~$99 | ~$78 (sale $78.21, list $99) | https://store.blockstream.com/products/blockstream-jade-core | 2026-12-29 |
| OneKey Classic 1S | Price | ~$99 | ~$79 (sale $79.20, list $99 struck) | https://onekey.so/products/onekey-classic-1s | 2026-12-29 |
| OneKey Classic 1S Pure | Price | ~$79 | ~$59 (sale $59.25, list $79 struck, valid until 2027-01-05) | https://onekey.so/products/onekey-classic-1s-pure | 2026-12-29 |

Score and Rec cells for Trezor Safe 5 (78→82), Trezor Safe 7 (78→80), Blockstream Jade Plus (70→72), Blockstream Jade Core (58→60) and OneKey Classic 1S (60→62) and the derived article snapshots were regenerated by `node scripts/sync_table_scores.js --write`. The sync script flags the remaining stale prose prices in articles/trezor-vs-ledger.md (lines 17, 81), articles/trezor-safe-5-vs-onekey-pro-2.md (lines 15, 21, 91, 158) and articles/most-secure-hardware-wallet.md (line 114) as review lines; they are left untouched because tests/sync-table-scores.test.ts pins the old prose strings. HARDWARE_WALLETS_DETAILS.md quick picks and footnotes were aligned by hand to the new sale prices.

## Unchanged cells rechecked 2026-12-29 (official pages, one request at a time)

Keystone 3 Pro: shop.keyst.one/products/keystone-3-pro price 149.00 USD schema; keyst.one homepage "100% open source air-gapped"; repo KeystoneHQ/keystone3-firmware master commit 2026-12-25. ColdCard Mk5/Q: coldcard.com/mk5 and /q dual SE ATECC608 + DS28C36B, store.coinkite.com 219 / 319 USD. SafePal S1/X1: safepal.com store prices 49.99 / 69.99; repos safepal-s1 and safepal-x1 main last commit 2026-10-12. Trezor: trezor-firmware main commit 2026-12-26 Active. Cypherock: cypherock.com/shop 179 sale / 209 list; x1_wallet_firmware main 2026-12-08 Active. NGRAVE: shop.ngrave.io/products/zero 398.00; ngrave.io/en/zero air-gap wording. OneKey: onekey.so product pages sale prices above; OneKeyHQ/firmware default branch touch commit 2026-05-12 Inactive. Ledger: shop.ledger.com schema prices 179 / 249 / 99 / 399 USD unchanged; EAL restatements noted per product. Tangem: tangem.com/en/pricing 59.90 2-card set.

Blocked cells that need a signed-in or real browser: keepkey.com store (JS error shell), getarculus.com price (JS store), ledger.com/ledger-nano-gen5 (404) and ledger.com/ledger-stax (redirect to academy topic).
