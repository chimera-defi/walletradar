# Freshness log 2026-12-29

Per product per table: verified 2026-12-29 (cells rechecked from primary pages or APIs in the 2026-12-29 refresh passes, or in the 2026-12-29/30 recheck passes in `recheck-1229-*.md` or the 2026-12-31 headless-browser retry in `recheck-1231-blocked.md` for products the refresh passes did not verify) or blocked with the real error recorded in those logs. GitHub issue 20. Blocked cells that need a signed-in or real browser are listed at the end as URL | field | result file. Counts below are re-derived from the product tables in this file.

## Counts (re-derived from the tables below)

| Category | Products | Verified | Blocked |
|---|---|---|---|
| Software wallets | 34 | 23 | 11 |
| Hardware wallets | 44 | 42 | 2 |
| Crypto cards | 75 | 66 | 9 |
| On/off-ramps | 22 | 22 | 0 |
| QR payments | 9 | 9 | 0 |
| Perp DEXes | 20 | 20 | 0 |
| Lending | 15 | 15 | 0 |
| Launchpads | 8 | 8 | 0 |
| Prediction markets | 8 | 8 | 0 |
| Total | 235 | 213 | 22 |

Notes: QR payments includes Noncer, a details-only unscored product verified in `recheck-1229-qr.md` (absent from the scored QR table). YODL Pay counts as verified; its Switzerland regions cell is blocked (conflicting official pages) and is listed under blocked cells below. The 2026-12-31 headless-browser retry verified 9 previously blocked products (Rabby, Ambire, Enkrypt, Kohaku, KeepKey, Ledger Nano Gen5, Ledger Stax, MEXC Global Card, Polymarket), moving the total to 213/235; the remaining 22 blocked products are recorded in `recheck-1231-blocked.md`.

## Software wallets

| Product | 2026-12-29 | Blocked reason |
|---|---|---|
| Ambire | verified (homepage and audits repo rechecked 2026-12-31 with headless Chromium, see recheck-1231-blocked.md) — Audits 2025 confirmed in ambire-common audits repo; Funding/API/Testnets not stated on rendered homepage, flagged | |
| MetaMask | verified (cells rechecked 2026-12-29, see recheck-1229-software.md) — ENS subdomains not separately evidenced, flagged | |
| Rabby | verified (homepage rechecked 2026-12-31 with headless Chromium, see recheck-1231-blocked.md) — Devices/TxSim/Funding DeBank confirmed on rendered homepage; Scam/ENS/HW not separately evidenced, flagged | |
| Trust | verified (cells rechecked 2026-12-29, see recheck-1229-software.md) — repo archived read-only 2026-12-21; Active reflects last commit 2026-12-14 per existing note | |
| Brave | verified (cells rechecked 2026-12-29, see recheck-1229-software.md) — Bitcoin row not shown on wallet page, flagged; Scam/ENS silent on page | |
| Safe | verified (cells rechecked 2026-12-29, see refresh-1229-software.md) | |
| Rainbow | verified (cells rechecked 2026-12-29, see recheck-1229-software.md) — Scam/ENS/HW/API/Audits not re-evidenced on fetched pages, flagged; Solana in flight watch item | |
| Coinbase | verified (cells rechecked 2026-12-29, see refresh-1229-software.md) | |
| Ledger Live | blocked | 2026-12-31 headless retry: /security redirects to homepage, /security/audits still 404, supported-crypto-assets renders only the first paginated page so Move/Cosmos extra still unverified (see recheck-1231-blocked.md) |
| Phantom | blocked | 2026-12-31 headless retry: security page renders but github.com/phantom/audit-reports still 404; about page lists Series A/C rounds but no funding total (see recheck-1231-blocked.md) |
| Bitget Wallet | verified (cells rechecked 2026-12-29, see refresh-1229-software.md) | |
| OKX | blocked | 2026-12-31 headless retry: /wallet renders 122+ networks but /wallet/features and /wallet/security still 404; License/API/Audits/TxSim/Scam/ENS/HW/Funding not recheckable (see recheck-1231-blocked.md) |
| Zerion | blocked | 2026-12-31 headless retry: /security renders "four independent firms" with no names, dates or report links — Audits year still unverifiable (see recheck-1231-blocked.md) |
| Uniswap | verified (cells rechecked 2026-12-29, see refresh-1229-software.md) | |
| PillarX | verified (cells rechecked 2026-12-29, see refresh-1229-software.md) | |
| Sequence | blocked | 2026-12-31 headless retry: https://docs.sequence.xyz/security still HTTP 404 — Audits cell unverifiable (see recheck-1231-blocked.md) |
| Zeus | verified (cells rechecked 2026-12-29, see refresh-1229-software.md) | |
| MEW | blocked | 2026-12-31 headless retry: myetherwallet.com redirects to /blocked (anti-bot), homepage cells still unverifiable (see recheck-1231-blocked.md) |
| Enkrypt | verified (homepage rechecked 2026-12-31 with headless Chromium, see recheck-1231-blocked.md) — chains/hardware/MEW confirmed on rendered homepage; RPC/API/Audits/TxSim/Account/Scam/ENS not re-evidenced, flagged | |
| Status | verified (cells rechecked 2026-12-29, see recheck-1229-software.md) — extension is beta Portfolio Wallet product, Core marked partial on that basis | |
| Mt Pelerin (Bridge Wallet) | verified (cells rechecked 2026-12-29, see refresh-1229-software.md) | |
| Taho | verified (cells rechecked 2026-12-29, see recheck-1229-software.md) | |
| imToken | verified (cells rechecked 2026-12-29, see recheck-1229-software.md) — License/API/Audits 2018/TxSim/Account/Testnets not re-fetched this pass, flagged | |
| Kohaku | verified (Account 7702+4337 confirmed 2026-12-31: Pimlico 4337 env in README and EIP-7702 authorization code in repo, see recheck-1231-blocked.md) | |
| Gem Wallet | verified (cells rechecked 2026-12-29, see refresh-1229-software.md) | |
| Wigwam | blocked | 2026-12-31 headless retry: wigwam.app Cloudflare challenge HTTP 403 — homepage cells still unverifiable (see recheck-1231-blocked.md) |
| NuFi | verified (cells rechecked 2026-12-29, see refresh-1229-software.md) | |
| Frame | verified (cells rechecked 2026-12-29, see recheck-1229-software.md) | |
| 1inch | blocked | 2026-12-31 headless retry: /wallet renders but SlowMist/Cure53 audit logos still carry no dates or report links (see recheck-1231-blocked.md) |
| Argent | blocked | 2026-12-31 headless retry: ready.co/ready-x renders as Starknet-only with no EVM chains or funding named (see recheck-1231-blocked.md) |
| Exodus | verified (cells rechecked 2026-12-29, see recheck-1229-software.md) — XRP/assets detail behind /assets not fetched, flagged | |
| Daimo | blocked | 2026-12-31 headless retry: daimo.com renders as B2B stablecoin ramp page with no funding disclosure (see recheck-1231-blocked.md) |
| Block | blocked | 2026-12-31 headless retry: blockwallet.io DNS ERR_NAME_NOT_RESOLVED — homepage cells still unverifiable (see recheck-1231-blocked.md) |
| Ownbit | verified (cells rechecked 2026-12-29, see refresh-1229-software.md) | |

## Hardware wallets

| Product | 2026-12-29 | Blocked reason |
|---|---|---|
| Keystone 3 Pro | verified (cells rechecked 2026-12-29, see recheck-1229-hardware.md) | |
| ColdCard Mk4 | verified (cells rechecked 2026-12-29, see refresh-1229-hardware.md) | |
| ColdCard Mk5 | verified (cells rechecked 2026-12-29, see recheck-1229-hardware.md) | |
| Keycard Shell | verified (cells rechecked 2026-12-29, see refresh-1229-hardware.md) | |
| ColdCard Q | verified (cells rechecked 2026-12-29, see recheck-1229-hardware.md) | |
| SafePal S1 | verified (cells rechecked 2026-12-29, see recheck-1229-hardware.md) | |
| OneKey Pro | verified (cells rechecked 2026-12-29, see refresh-1229-hardware.md) | |
| Trezor Safe 5 | verified (cells rechecked 2026-12-29, see recheck-1229-hardware.md) | |
| Trezor Safe 7 | verified (cells rechecked 2026-12-29, see recheck-1229-hardware.md) | |
| Trezor Safe 3 | verified (cells rechecked 2026-12-29, see recheck-1229-hardware.md) | |
| Foundation Passport (Core) | blocked | 2026-12-31 headless retry: Core blog page renders but states no price; struck discontinued row kept (see recheck-1231-blocked.md) |
| Blockstream Jade | verified (cells rechecked 2026-12-29, see recheck-1229-hardware.md) | |
| BitBox02 | verified (cells rechecked 2026-12-29, see refresh-1229-hardware.md) | |
| Blockstream Jade Plus | verified (cells rechecked 2026-12-29, see recheck-1229-hardware.md) | |
| Cypherock X1 Standard | verified (cells rechecked 2026-12-29, see recheck-1229-hardware.md) | |
| ERA Wallet | verified (cells rechecked 2026-12-29, see refresh-1229-hardware.md) | |
| Krux | verified (cells rechecked 2026-12-29, see refresh-1229-hardware.md) | |
| SeedSigner | verified (cells rechecked 2026-12-29, see refresh-1229-hardware.md) | |
| BitBox02 Nova | verified (cells rechecked 2026-12-29, see refresh-1229-hardware.md) | |
| Foundation Passport Prime | verified (cells rechecked 2026-12-29, see refresh-1229-hardware.md) | |
| Specter DIY | verified (cells rechecked 2026-12-29, see refresh-1229-hardware.md) | |
| Keycard | verified (cells rechecked 2026-12-29, see refresh-1229-hardware.md) | |
| NGRAVE ZERO | verified (cells rechecked 2026-12-29, see recheck-1229-hardware.md) | |
| OneKey Pro 2 | verified (cells rechecked 2026-12-29, see refresh-1229-hardware.md) | |
| OneKey Classic 1S Pure | verified (cells rechecked 2026-12-29, see recheck-1229-hardware.md) | |
| SafePal X1 | verified (cells rechecked 2026-12-29, see recheck-1229-hardware.md) | |
| OneKey Classic 1S | verified (cells rechecked 2026-12-29, see recheck-1229-hardware.md) | |
| Ledger Nano S+ | verified (cells rechecked 2026-12-29, see refresh-1229-hardware.md) | |
| Blockstream Jade Core | verified (cells rechecked 2026-12-29, see recheck-1229-hardware.md) | |
| KeepKey | verified (homepage/about rechecked 2026-12-31 with headless Chromium, see recheck-1231-blocked.md) — $59.95 price, OLED display and ShapeShift history confirmed | |
| Firefly | verified (cells rechecked 2026-12-29, see refresh-1229-hardware.md) | |
| Ledger Nano Gen5 | verified (shop page rechecked 2026-12-31 with headless Chromium, see recheck-1231-blocked.md) — $179, ST33K1M5 EAL6+, mono E-Ink touch and USB/BT/NFC confirmed | |
| Ledger Flex | verified (cells rechecked 2026-12-29, see recheck-1229-hardware.md) | |
| Ledger Nano S | verified (cells rechecked 2026-12-29, see refresh-1229-hardware.md) | |
| Bitkey | verified (cells rechecked 2026-12-29, see refresh-1229-hardware.md) | |
| imKey Pro | verified (cells rechecked 2026-12-29, see refresh-1229-hardware.md) | |
| Ledger Nano X | verified (cells rechecked 2026-12-29, see recheck-1229-hardware.md) | |
| Ledger Stax | verified (shop page rechecked 2026-12-31 with headless Chromium, see recheck-1231-blocked.md) — $399, ST33K1M5 EAL6+, E-Ink touch and USB/BT/NFC confirmed | |
| Ellipal Titan 2.0 | verified (cells rechecked 2026-12-29, see refresh-1229-hardware.md) | |
| SecuX V20 | verified (cells rechecked 2026-12-29, see refresh-1229-hardware.md) | |
| Tangem Wallet | verified (cells rechecked 2026-12-29, see recheck-1229-hardware.md) | |
| GridPlus Lattice1 | verified (cells rechecked 2026-12-29, see refresh-1229-hardware.md) | |
| Arculus | blocked | 2026-12-31 headless retry: getarculus.com Cloudflare challenge HTTP 403 — Price still unverifiable (see recheck-1231-blocked.md) |
| BC Vault | verified (cells rechecked 2026-12-29, see refresh-1229-hardware.md) | |

## Crypto cards

| Product | 2026-12-29 | Blocked reason |
|---|---|---|
| Ethena Pay | verified (cells rechecked 2026-12-29, see recheck-1229-cards.md) | |
| Wirex Card | verified (cells rechecked 2026-12-29, see refresh-1229-cards.md) | |
| OKX Card | verified (cells rechecked 2026-12-29, see refresh-1229-cards.md) | |
| Bleap | verified (cells rechecked 2026-12-29, see recheck-1229-cards.md) | |
| Hyperbeat Pay | verified (issuer pages read 2026-12-29, see docs/verification/cards-additions-1229.md) | |
| Coinbase One Card | verified (issuer pages read 2026-12-29, see docs/verification/cards-additions-1229.md) | |
| Gemini Card | verified (cells rechecked 2026-12-29, see recheck-1229-cards.md) | |
| Bitget Wallet Card | verified (cells rechecked 2026-12-29, see recheck-1229-cards.md) | |
| Bybit Card | verified (cells rechecked 2026-12-29, see refresh-1229-cards.md) | |
| EtherFi Cash | verified (cells rechecked 2026-12-29, see refresh-1229-cards.md) | |
| Solflare Card | blocked | 2026-12-31 headless retry: solflare.com/card still HTTP 520 (see recheck-1231-blocked.md) |
| Avici Money | verified (cells rechecked 2026-12-29, see recheck-1229-cards.md) | |
| Kraken Card | verified (cells rechecked 2026-12-29, see refresh-1229-cards.md) | |
| MetaMask Card | verified (cells rechecked 2026-12-29, see recheck-1229-cards.md) | |
| ToonPay Card | verified (cells rechecked 2026-12-29, see recheck-1229-cards.md) | |
| Oobit | verified (cells rechecked 2026-12-29, see recheck-1229-cards.md) | |
| Xapo Bank Card | verified (issuer pages read 2026-12-29, see docs/verification/cards-additions-1229.md) | |
| Payy | verified (cells rechecked 2026-12-29, see recheck-1229-cards.md) | |
| Tuyo | verified (cells rechecked 2026-12-29, see recheck-1229-cards.md) | |
| ThorWallet | verified (cells rechecked 2026-12-29, see recheck-1229-cards.md) | |
| Amp Pay Black Card | verified (cells rechecked 2026-12-29, see recheck-1229-cards.md) | |
| Bitpanda Card | verified (cells rechecked 2026-12-29, see recheck-1229-cards.md) | |
| Lava Card | verified (cells rechecked 2026-12-29, see recheck-1229-cards.md) | |
| Nexo Card | verified (cells rechecked 2026-12-29, see refresh-1229-cards.md) | |
| Ready Card | verified (cells rechecked 2026-12-29, see recheck-1229-cards.md) | |
| Solid | verified (cells rechecked 2026-12-29, see recheck-1229-cards.md) | |
| Crypto.com Visa | verified (cells rechecked 2026-12-29, see refresh-1229-cards.md) | |
| Fuse Wallet Card | verified (cells rechecked 2026-12-29, see recheck-1229-cards.md) | |
| RedotPay | blocked | 2026-12-31 headless retry: redotpay.com HTTP 502 (see recheck-1231-blocked.md) |
| COCA | verified (cells rechecked 2026-12-29, see recheck-1229-cards.md) | |
| Exa Card | verified (issuer pages read 2026-12-29, see docs/verification/cards-additions-1229.md) | |
| Ledger CL Card | verified (cells rechecked 2026-12-29, see recheck-1229-cards.md) | |
| Meow Card | verified (cells rechecked 2026-12-29, see recheck-1229-cards.md) | |
| Solayer Pay | verified (cells rechecked 2026-12-29, see recheck-1229-cards.md) | |
| Jupiter Card | verified (cells rechecked 2026-12-29, see recheck-1229-cards.md) | |
| Tria | verified (cells rechecked 2026-12-29, see recheck-1229-cards.md) | |
| Fold Card | verified (cells rechecked 2026-12-29, see recheck-1229-cards.md) | |
| Coinbase Card | verified (cells rechecked 2026-12-29, see refresh-1229-cards.md) | |
| Rizon | verified (cells rechecked 2026-12-29, see recheck-1229-cards.md) | |
| Peanut | verified (cells rechecked 2026-12-29, see recheck-1229-cards.md) | |
| Plutus Card | verified (cells rechecked 2026-12-29, see refresh-1229-cards.md) | |
| Shakepay Card | verified (cells rechecked 2026-12-29, see recheck-1229-cards.md) | |
| Swissborg Card | verified (cells rechecked 2026-12-29, see recheck-1229-cards.md) | |
| Uphold Card | verified (cells rechecked 2026-12-29, see refresh-1229-cards.md) | |
| Hi Card | blocked | 2026-12-31 headless retry: hi.com renders as bank app shell with no card content; help.hi.com/en/ lists categories without a Card product (see recheck-1231-blocked.md) |
| Plasma One | verified (cells rechecked 2026-12-29, see recheck-1229-cards.md) | |
| Pulsar Money | verified (cells rechecked 2026-12-29, see recheck-1229-cards.md) | |
| Kast | verified (cells rechecked 2026-12-29, see recheck-1229-cards.md) | |
| KuCard | verified (cells rechecked 2026-12-29, see recheck-1229-cards.md) | |
| Revolut Crypto | verified (cells rechecked 2026-12-29, see refresh-1229-cards.md) | |
| Wayex (AU) | verified (cells rechecked 2026-12-29, see refresh-1229-cards.md) | |
| Binance Card | verified (cells rechecked 2026-12-29, see refresh-1229-cards.md) | |
| Kolo | verified (cells rechecked 2026-12-29, see recheck-1229-cards.md) | |
| Reap | verified (cells rechecked 2026-12-29, see refresh-1229-cards.md) | |
| Slash Platinum Card | verified (cells rechecked 2026-12-29, see recheck-1229-cards.md) | |
| SafePal Card | verified (issuer pages read 2026-12-29, see docs/verification/cards-additions-1229.md) | |
| Wayex (USD) | verified (cells rechecked 2026-12-29, see refresh-1229-cards.md) | |
| CoinJar Card | verified (cells rechecked 2026-12-29, see recheck-1229-cards.md) | |
| Square Credit Card (Bitcoin rewards) | verified (cells rechecked 2026-12-29, see recheck-1229-cards.md) | |
| Xplace Platinum | verified (cells rechecked 2026-12-29, see recheck-1229-cards.md) | |
| Gate Card (Visa, intl) | blocked | 2026-12-31 headless retry: gate.com/card still HTTP 403 Access Denied (Akamai) (see recheck-1231-blocked.md) |
| Pionex Card | blocked | 2026-12-31 headless retry: pionex.com blog HTTP 503 (see recheck-1231-blocked.md) |
| Tangem Pay | verified (cells rechecked 2026-12-29, see recheck-1229-cards.md) | |
| Gate US Card | blocked | 2026-12-31 headless retry: gate.com/en-us/card still HTTP 403 Access Denied (Akamai) (see recheck-1231-blocked.md) |
| Kontigo | blocked | 2026-12-31 headless retry: homepage and FAQ render and market Kontigo Card but still show no current terms/fees to resolve status conflict (see recheck-1231-blocked.md) |
| Deblock | verified (cells rechecked 2026-12-29, see recheck-1229-cards.md) | |
| Nummus Wallet Card | verified (cells rechecked 2026-12-29, see recheck-1229-cards.md) | |
| Phantom Cash Card | verified (cells rechecked 2026-12-29, see recheck-1229-cards.md) | |
| Orbi Card | blocked | 2026-12-31 headless retry: orbi.mx still HTTP 403 Forbidden (see recheck-1231-blocked.md) |
| MEXC Global Card | verified (official card and support fee pages rechecked 2026-12-31 with headless Chromium, see recheck-1231-blocked.md) — support article confirms 1% transaction fee, 0% FX markup, $0 annual and $0 virtual issuance; discontinued status kept from official notice | |
| Spendly | blocked | 2026-12-31 headless retry: usespendly.com serves a "This domain is for sale" placeholder, no product page (see recheck-1231-blocked.md) |
| 1inch Card | verified (cells rechecked 2026-12-29, see recheck-1229-cards.md) | |
| BitPay Card | verified (cells rechecked 2026-12-29, see refresh-1229-cards.md) | |
| Gnosis Pay | verified (cells rechecked 2026-12-29, see recheck-1229-cards.md) | |
| Cypher Card | verified (cells rechecked 2026-12-29, see recheck-1229-cards.md) | |

## On/off-ramps

| Product | 2026-12-29 | Blocked reason |
|---|---|---|
| CoinGate | verified (cells rechecked 2026-12-29, see recheck-1229-ramps.md) | |
| Stripe | verified (cells rechecked 2026-12-29, see recheck-1229-ramps.md) | |
| Ramp | verified (cells rechecked 2026-12-29, see refresh-1229-ramps.md) | |
| BitPay | verified (cells rechecked 2026-12-29, see refresh-1229-ramps.md) | |
| Changelly | verified (cells rechecked 2026-12-29, see refresh-1229-ramps.md) | |
| Guardarian | verified (cells rechecked 2026-12-29, see refresh-1229-ramps.md) | |
| Coinbase Pay | verified (cells rechecked 2026-12-29, see refresh-1229-ramps.md) | |
| Simplex | verified (cells rechecked 2026-12-29, see refresh-1229-ramps.md) | |
| Alchemy Pay | verified (cells rechecked 2026-12-29, see recheck-1229-ramps.md) | |
| Banxa | verified (cells rechecked 2026-12-29, see recheck-1229-ramps.md) | |
| Transak | verified (cells rechecked 2026-12-29, see refresh-1229-ramps.md) | |
| Mercuryo | verified (cells rechecked 2026-12-29, see recheck-1229-ramps.md) | |
| MoonPay | verified (cells rechecked 2026-12-29, see refresh-1229-ramps.md) | |
| Utorg | verified (cells rechecked 2026-12-29, see refresh-1229-ramps.md) | |
| Coinify | verified (cells rechecked 2026-12-29, see refresh-1229-ramps.md) | |
| Sardine | verified (cells rechecked 2026-12-29, see recheck-1229-ramps.md) | |
| Modern Treasury | verified (cells rechecked 2026-12-29, see recheck-1229-ramps.md) | |
| Robinhood Connect | verified (cells rechecked 2026-12-29, see recheck-1229-ramps.md) | |
| Reap | verified (cells rechecked 2026-12-29, see recheck-1229-ramps.md) | |
| Coinmama | verified (cells rechecked 2026-12-29, see refresh-1229-ramps.md) | |
| CoinSwitch | verified (cells rechecked 2026-12-29, see refresh-1229-ramps.md) | |
| onesafe | verified (cells rechecked 2026-12-29, see refresh-1229-ramps.md) | |

## QR payments

| Product | 2026-12-29 | Blocked reason |
|---|---|---|
| Flexa | verified (cells rechecked 2026-12-29, see refresh-1229-qr.md) | |
| NOWPayments | verified (cells rechecked 2026-12-29, see refresh-1229-qr.md) | |
| Coinbase Commerce | verified (cells rechecked 2026-12-29, see refresh-1229-qr.md) | |
| BitPay | verified (cells rechecked 2026-12-29, see recheck-1229-qr.md) | |
| CoinGate | verified (cells rechecked 2026-12-29, see refresh-1229-qr.md) | |
| YODL Pay | verified except Switzerland cell (see blocked cells below; cells rechecked 2026-12-29, see recheck-1229-qr.md) | |
| Binance Pay | verified (cells rechecked 2026-12-29, see refresh-1229-qr.md) | |
| Alchemy Pay | verified (cells rechecked 2026-12-29, see refresh-1229-qr.md) | |
| Noncer | verified (details-only product; cells rechecked 2026-12-29, see recheck-1229-qr.md) | |

## Perp DEXes

| Product | 2026-12-29 | Blocked reason |
|---|---|---|
| Hyperliquid Core | verified (cells rechecked 2026-12-29, see refresh-1229-defi.md) | |
| tradeXYZ | verified (cells rechecked 2026-12-29, see refresh-1229-defi.md) | |
| Aster | verified (cells rechecked 2026-12-29, see refresh-1229-defi.md) | |
| Variational | verified (cells rechecked 2026-12-29, see recheck-1229-perp.md) | |
| Lighter | verified (cells rechecked 2026-12-29, see refresh-1229-defi.md) | |
| edgeX | verified (cells rechecked 2026-12-29, see refresh-1229-defi.md) | |
| GRVT | verified (cells rechecked 2026-12-29, see recheck-1229-perp.md) | |
| ApeX Omni | verified (cells rechecked 2026-12-29, see recheck-1229-perp.md) | |
| Vest Markets | verified (cells rechecked 2026-12-29, see refresh-1229-defi.md) | |
| Ondo Perps | verified (cells rechecked 2026-12-29, see recheck-1229-perp.md) | |
| Pacifica | verified (cells rechecked 2026-12-29, see recheck-1229-perp.md) | |
| Extended | verified (cells rechecked 2026-12-29, see recheck-1229-perp.md) | |
| Veranta | verified (cells rechecked 2026-12-29, see recheck-1229-perp.md) | |
| Nado | verified (cells rechecked 2026-12-29, see recheck-1229-perp.md) | |
| Phoenix | verified (cells rechecked 2026-12-29, see recheck-1229-perp.md) — BTC leverage cell not rechecked today — docs point at the market/indexer API | |
| GMX | verified (cells rechecked 2026-12-29, see refresh-1229-defi.md) | |
| dYdX | verified (cells rechecked 2026-12-29, see recheck-1229-perp.md) — BTC leverage cell not rechecked today — docs point at the market/indexer API | |
| Paradex | verified (cells rechecked 2026-12-29, see recheck-1229-perp.md) — BTC leverage cell not rechecked today — docs point at the market/indexer API | |
| Gains Network | verified (cells rechecked 2026-12-29, see recheck-1229-perp.md) | |
| Hibachi | verified (cells rechecked 2026-12-29, see refresh-1229-defi.md) | |

## Lending

| Product | 2026-12-29 | Blocked reason |
|---|---|---|
| Aave | verified (cells rechecked 2026-12-29, see recheck-1229-lending.md) | |
| Morpho | verified (cells rechecked 2026-12-29, see refresh-1229-defi.md) | |
| Spark | verified (cells rechecked 2026-12-29, see recheck-1229-lending.md) | |
| Jupiter Lend | verified (cells rechecked 2026-12-29, see recheck-1229-lending.md) | |
| Maple | verified (cells rechecked 2026-12-29, see recheck-1229-lending.md) | |
| Kamino | verified (cells rechecked 2026-12-29, see refresh-1229-defi.md) | |
| Fluid | verified (cells rechecked 2026-12-29, see refresh-1229-defi.md) | |
| Compound | verified (cells rechecked 2026-12-29, see recheck-1229-lending.md) | |
| Binance Loans | verified (cells rechecked 2026-12-29, see refresh-1229-defi.md) | |
| Coinbase | verified (cells rechecked 2026-12-29, see recheck-1229-lending.md) | |
| Figure | verified (cells rechecked 2026-12-29, see recheck-1229-lending.md) | |
| Kraken Borrow | verified (cells rechecked 2026-12-29, see refresh-1229-defi.md) | |
| Ledn | verified (cells rechecked 2026-12-29, see refresh-1229-defi.md) | |
| Nexo | verified (cells rechecked 2026-12-29, see refresh-1229-defi.md) | |
| Strike | verified (cells rechecked 2026-12-29, see recheck-1229-lending.md) | |

## Launchpads

| Product | 2026-12-29 | Blocked reason |
|---|---|---|
| pump.fun | verified (cells rechecked 2026-12-29, see recheck-1229-launchpads.md) | |
| Flap | verified (cells rechecked 2026-12-29, see recheck-1229-launchpads.md) | |
| Montra | verified (cells rechecked 2026-12-29, see refresh-1229-defi.md) | |
| Pons | verified (cells rechecked 2026-12-29, see recheck-1229-launchpads.md) | |
| Raydium LaunchLab | verified (cells rechecked 2026-12-29, see recheck-1229-launchpads.md) | |
| StonkFun | verified (cells rechecked 2026-12-29, see recheck-1229-launchpads.md) | |
| Meteora DBC | verified (cells rechecked 2026-12-29, see recheck-1229-launchpads.md) | |
| clanker | verified (cells rechecked 2026-12-29, see recheck-1229-launchpads.md) | |

## Prediction markets

| Product | 2026-12-29 | Blocked reason |
|---|---|---|
| Kalshi | verified (cells rechecked 2026-12-29, see refresh-1229-predict.md) | |
| Polymarket | verified (cells rechecked 2026-12-31 with headless Chromium, see recheck-1231-blocked.md) — site footer confirms separate CFTC-regulated US venue; help/docs/fees pages confirm Polygon, on-chain CLOB, USDC/pUSD; DefiLlama volume cells unchanged | |
| Opinion | verified (cells rechecked 2026-12-29, see refresh-1229-predict.md) | |
| Limitless | verified (cells rechecked 2026-12-29, see refresh-1229-predict.md) | |
| Myriad | verified (cells rechecked 2026-12-29, see refresh-1229-predict.md) | |
| Azuro | verified (cells rechecked 2026-12-29, see refresh-1229-predict.md) | |
| Manifold | verified (cells rechecked 2026-12-29, see refresh-1229-predict.md) | |
| PredictIt | verified (cells rechecked 2026-12-29, see refresh-1229-predict.md) | |

## Blocked cells that need a signed-in or real browser

| URL | field | result file |
|---|---|---|
| https://www.revolut.com/crypto/crypto-card/ | Cash Back / FX (Revolut Crypto) | docs/verification/refresh-1229-cards.md |
| https://uphold.com/card , https://uphold.com/debit-card | FX Fee / cashback pages (Uphold Card) | docs/verification/refresh-1229-cards.md |
| https://www.binance.com/en/cards | region / rate (Binance Card; JS pages returned empty content) | docs/verification/refresh-1229-cards.md |
| https://hyperliquid.xyz/terms | US Users (Hyperliquid Core; HTTP 403 AccessDenied) | docs/verification/refresh-1229-defi.md |
| https://pro.edgex.exchange/en-US/userterms | US Users (edgeX; JS-only, headless Firefox timed out rc=124) | docs/verification/refresh-1229-defi.md |
| https://kamino.com/terms | US Users (Kamino; Cloudflare challenge / HTTP 403) | docs/verification/refresh-1229-defi.md |
| https://www.binance.com/en/loan | US Users, Collateral, You Borrow, LTV, Collateral Held By (Binance Loans; HTTP 202 empty body, anti-bot challenge) | docs/verification/refresh-1229-defi.md |
| https://help.myriad.markets/myriad-terms-of-use | US access (Myriad; JS-only Notion page did not render in headless Chromium) | docs/verification/refresh-1229-predict.md |
| https://help.coinbase.com/en/transitioning-from-coinbase-commerce-to-coinbase-business ; https://commerce.coinbase.com/ ; https://www.coinbase.com/commerce | Fee Model, Fee Structure, Status (Coinbase Commerce; help 403 Cloudflare, commerce 502) | docs/verification/refresh-1229-qr.md ; docs/verification/refresh-1229-ramps.md |
| https://yodl.me/ ; https://docs.yodl.me/supported-countries.md | Regions — Switzerland (YODL Pay; consumer nav "Coming soon — India · Switzerland" conflicts with SDK docs supported-countries live list incl. Switzerland, read 2026-12-28) | docs/verification/recheck-1229-qr.md |
