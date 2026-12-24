# Merchant Center Feed (Hardware Wallets)

Last updated: 2026-10-18

## Scope

- **Included:** hardware wallets with a verified USD or EUR price.
- **Excluded:** software wallets, ramps, and most cards (free or fee-based; not suitable for Merchant Center pricing).
- **Currency:** USD, or EUR when the store sells only in euros (Bitkey, since 2026-12-16).

## Pricing sources

| Item | Price (USD unless noted) | Source |
| --- | --- | --- |
| Ledger Nano X | 99 | https://shop.ledger.com/products/ledger-nano-x |
| Ledger Nano S+ | 69 | https://shop.ledger.com/products/ledger-nano-s-plus |
| Ledger Nano Gen5 | 179 | https://shop.ledger.com/products/ledger-nano-gen5 |
| Ledger Flex | 249 | https://shop.ledger.com/products/ledger-flex |
| Trezor Safe 3 | 59 | https://trezor.io/trezor-safe-3 |
| OneKey Classic 1S | 99 | https://onekey.so/products/onekey-classic-1s-hardware-wallet/ |
| OneKey Classic 1S Pure | 79 | https://onekey.so/products/onekey-classic-1s-hardware-wallet/#pure |
| Blockstream Jade | 67 | https://store.blockstream.com/product/blockstream-jade/ |
| Arculus | 99 | https://www.getarculus.com/products/arculus-cold-storage-wallet.html |
| Bitkey | 230 EUR | https://bitkey.world/ |

## Price checks on 2026-10-15

- Re-fetched and unchanged: Ledger Flex 249 (shop.ledger.com via r.jina.ai), Trezor Safe 3 59, OneKey Classic 1S 99, OneKey Classic 1S Pure 79, OneKey Pro 278.

## Price checks on 2026-10-16

- Re-fetched with curl (page JSON-LD offers): Ledger Nano X 99 USD (in stock), Ledger Nano Gen5 179 USD (in stock), Ledger Flex 249 USD (in stock).
- Ledger Nano S+: 69 USD in stock (previous 59 was a single out-of-stock variant offer). Feed now 69.
- Blockstream Jade: 67 USD on the store page (previous 79 was the list price before the sale). Three colour variants in stock, two sold out, so the product is listed as in stock.
- Bitkey: bitkey.world shows EUR 230 only; no USD price confirmed. Moved to the excluded list (feed is USD only). The old product URL returned 404.
- Not re-fetched this run: Trezor Safe 3, OneKey (checked 2026-10-15; OneKey Classic 1S 99 and Pure 79 re-seen in page JSON today).
- `availability` is now read from an optional `availability` field in `data/merchant_pricing.json` (in stock, out of stock, preorder, backorder; default in stock).

## Price checks on 2026-10-17

- Re-fetched from page JSON-LD (all unchanged): Ledger Nano X 99, Nano S+ 69, Nano Gen5 179, Flex 249, Trezor Safe 3 59 (USD), OneKey Pro 278, OneKey Classic 1S 99 and Pure 79, Blockstream Jade 67.
- BitBox02 (EUR 149) and BitBox02 Nova (EUR 175) are priced in euros on shop.bitbox.swiss, so they stay out of the USD feed. Arculus returns HTTP 403 to plain fetches but its product page serves in a headless browser (see below).
- Rows tagged "(partial data)" in the table (imKey Pro, OneKey Pro 2) do not match the feed's name lookup and are not in the feed.

## Price checks on 2026-10-18

- Arculus Cold Storage Wallet added on 2026-10-18: `product:price:amount` 59.76 (sale; list price 99) read from the product page in headless Chromium.

## Price checks on 2026-12-24

- Arculus back to its list price of 99 USD (the 59.76 sale price is no longer used).
- OneKey Pro removed: the table marks it discontinued, so it has no feed entry.

## Excluded from feed (no entry in `data/merchant_pricing.json`)

- BitBox02 (sold in EUR; not added yet)
- BitBox02 Nova (sold in EUR; not added yet)
- ColdCard Mk4 (replaced by the Mk5 per coldcard.com/mk4; no current price)
- Ellipal Titan 2.0 (no product page found)
- Foundation Passport (no price on marketing page)
- GridPlus Lattice1 (store hostname not resolvable)
- Keystone 3 Pro (no price in page HTML)
- Keycard (sold in EUR; not added yet)
- Keycard Shell (sold in EUR; not added yet)
- Krux (DIY, no fixed retail price)
- Ledger Stax (bundle pricing only; base device price not verified)
- NGRAVE ZERO (no structured price in HTML)
- SafePal S1 (no structured price found)
- SecuX V20 (no structured price found)
- SeedSigner (DIY, no fixed retail price)
- Specter DIY (DIY, no fixed retail price)
- Tangem Wallet (no structured price found)
- Trezor Safe 5 (excluded per feed scope)
- Trezor Safe 7 (excluded per feed scope)

## Maintenance notes

- Update `data/merchant_pricing.json` when vendor pricing changes.
- Regenerate the feed with:
  - `./scripts/generate_merchant_feed.py`
- Public feed output: `frontend/public/merchant-center.xml`.
- `.github/workflows/generate-merchant-feed.yml` regenerates the feed every Monday 10:00 UTC (and on manual dispatch), validates it with `scripts/validate_merchant_feed.py`, and opens an automated PR when `frontend/public/merchant-center.xml` changes. Still review the feed in the same PR as manual pricing updates.

## FAQ

**Why are software wallets excluded?**  
They are free to download and not appropriate for Merchant Center product pricing.

**Why are ramps excluded?**  
Ramps are fee-based services (not a fixed-price product).

**Why are some hardware wallets excluded?**  
We only include items with a verifiable USD or EUR price and a direct product page.

**How do I add a new priced item?**  
Add a price ending in `USD` or `EUR`, a source URL, and `last_checked` date (plus `availability` if not in stock) in `data/merchant_pricing.json`, then rerun the feed generator.

## Playwright verification (crypto card checks)

On Ubuntu 25.10, Playwright required the Ubuntu 24.04 `libicu74` package:

```
sudo wget -O /tmp/libicu74_74.2-1ubuntu3_amd64.deb \
  http://archive.ubuntu.com/ubuntu/pool/main/i/icu/libicu74_74.2-1ubuntu3_amd64.deb
sudo dpkg -i /tmp/libicu74_74.2-1ubuntu3_amd64.deb
bunx playwright install-deps
```

Then run:

```
bun scripts/verify-crypto-cards.js > artifacts/crypto_cards_validation.txt
```

Artifacts are gitignored; keep validation output locally.
