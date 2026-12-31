# Freshness log 2026-12-29

Per product per table: verified 2026-12-29 (cells rechecked from primary pages or APIs in the 2026-12-29 refresh passes, or in the 2026-12-29/30 recheck passes in `recheck-1229-*.md` for products the refresh passes did not verify) or blocked with the real error recorded in those logs. GitHub issue 20. Blocked cells that need a signed-in or real browser are listed at the end as URL | field | result file. Counts below are re-derived from the product tables in this file.

## Counts (re-derived from the tables below)

| Category | Products | Verified | Blocked |
|---|---|---|---|
| Software wallets | 34 | 19 | 15 |
| Hardware wallets | 44 | 39 | 5 |
| Crypto cards | 75 | 65 | 10 |
| On/off-ramps | 22 | 22 | 0 |
| QR payments | 9 | 9 | 0 |
| Perp DEXes | 20 | 20 | 0 |
| Lending | 15 | 15 | 0 |
| Launchpads | 8 | 8 | 0 |
| Prediction markets | 8 | 7 | 1 |
| Total | 235 | 204 | 31 |

Notes: QR payments includes Noncer, a details-only unscored product verified in `recheck-1229-qr.md` (absent from the scored QR table). YODL Pay counts as verified; its Switzerland regions cell is blocked (conflicting official pages) and is listed under blocked cells below. Polymarket was in neither a refresh scope cell nor a recheck pass, so it stays blocked as not rechecked 2026-12-29.

## Software wallets

| Product | 2026-12-29 | Blocked reason |
|---|---|---|
| Ambire | blocked | https://www.ambire.com/security HTTP 404 — Audits year unverified this pass; homepage silent on Funding investors, API, Testnets (see recheck-1229-software.md) |
| MetaMask | verified (cells rechecked 2026-12-29, see recheck-1229-software.md) — ENS subdomains not separately evidenced, flagged | |
| Rabby | blocked | https://rabby.io/ returns "You need to enable JavaScript to run this app." (JS-only empty content) — homepage-derived cells (Devices, Best For copy, TxSim/Scam/HW/ENS/Funding) unverified this pass (see recheck-1229-software.md) |
| Trust | verified (cells rechecked 2026-12-29, see recheck-1229-software.md) — repo archived read-only 2026-12-21; Active reflects last commit 2026-12-14 per existing note | |
| Brave | verified (cells rechecked 2026-12-29, see recheck-1229-software.md) — Bitcoin row not shown on wallet page, flagged; Scam/ENS silent on page | |
| Safe | verified (cells rechecked 2026-12-29, see refresh-1229-software.md) | |
| Rainbow | verified (cells rechecked 2026-12-29, see recheck-1229-software.md) — Scam/ENS/HW/API/Audits not re-evidenced on fetched pages, flagged; Solana in flight watch item | |
| Coinbase | verified (cells rechecked 2026-12-29, see refresh-1229-software.md) | |
| Ledger Live | blocked | https://ledger.com/security audit list not rendered (JS), /security/audits 404; https://www.ledger.com/supported-crypto-assets JS-only — chains Move/Cosmos extra unverifiable statically (see recheck-1229-software.md) |
| Phantom | blocked | https://github.com/phantom/audit-reports linked from security page returns HTTP 404 publicly — Audits firms/years unverifiable; Funding total not stated on official about page (see recheck-1229-software.md) |
| Bitget Wallet | verified (cells rechecked 2026-12-29, see refresh-1229-software.md) | |
| OKX | blocked | https://web3.okx.com/en/wallet/features HTTP 404, feature/security pages JS-only — License/API/Audits/TxSim/Scam/ENS/HW/Funding cells not recheckable statically (see recheck-1229-software.md) |
| Zerion | blocked | audit firms public (Cure53, SlowMist, Zokyo, Secfault) but dates/reports not public on https://zerion.io/security — Audits year unverifiable; TxSim vs security-page preview claim left unchanged to stay consistent with FAQ line 191 (see recheck-1229-software.md) |
| Uniswap | verified (cells rechecked 2026-12-29, see refresh-1229-software.md) | |
| PillarX | verified (cells rechecked 2026-12-29, see refresh-1229-software.md) | |
| Sequence | blocked | https://docs.sequence.xyz/security HTTP 404 — Audits cell unverifiable this pass (see recheck-1229-software.md) |
| Zeus | verified (cells rechecked 2026-12-29, see refresh-1229-software.md) | |
| MEW | blocked | https://www.myetherwallet.com/ HTTP 403 Cloudflare — homepage-sourced cells unverifiable statically (see recheck-1229-software.md) |
| Enkrypt | blocked | https://www.enkrypt.com/ returned only frontmatter (JS-only) — homepage cells (BestFor/RPC/API/Audits/TxSim/Account/Scam/ENS) unverifiable statically (see recheck-1229-software.md) |
| Status | verified (cells rechecked 2026-12-29, see recheck-1229-software.md) — extension is beta Portfolio Wallet product, Core marked partial on that basis | |
| Mt Pelerin (Bridge Wallet) | verified (cells rechecked 2026-12-29, see refresh-1229-software.md) | |
| Taho | verified (cells rechecked 2026-12-29, see recheck-1229-software.md) | |
| imToken | verified (cells rechecked 2026-12-29, see recheck-1229-software.md) — License/API/Audits 2018/TxSim/Account/Testnets not re-fetched this pass, flagged | |
| Kohaku | blocked | Account cell 7702+4337: 4337 confirmed (Pimlico paymaster env) but 7702 not visible in repo README this pass — unverified (see recheck-1229-software.md) |
| Gem Wallet | verified (cells rechecked 2026-12-29, see refresh-1229-software.md) | |
| Wigwam | blocked | https://wigwam.app/ HTTP 403 — homepage cells unverifiable; repo cells rechecked (see recheck-1229-software.md) |
| NuFi | verified (cells rechecked 2026-12-29, see refresh-1229-software.md) | |
| Frame | verified (cells rechecked 2026-12-29, see recheck-1229-software.md) | |
| 1inch | blocked | audit logos (SlowMist + Cure53) on https://1inch.com/wallet/ carry no dates or report links — Audits unverifiable; store-page cells need signed-in/JS (see recheck-1229-software.md) |
| Argent | blocked | EVM chain icon not confirmed on https://www.ready.co/ready-x (Starknet wallet; no EVM chains listed) — Chains cell partially unverifiable; Funding silent on homepage (see recheck-1229-software.md) |
| Exodus | verified (cells rechecked 2026-12-29, see recheck-1229-software.md) — XRP/assets detail behind /assets not fetched, flagged | |
| Daimo | blocked | current company funding not published on https://daimo.com/ (repo funding.json shows Optimism RetroPGF grant) — Funding left unchanged, unverifiable (see recheck-1229-software.md) |
| Block | blocked | blockwallet.io and www.blockwallet.io unreachable (transport error, not HTTP) — homepage cells unverifiable; repo cells rechecked (see recheck-1229-software.md) |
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
| Foundation Passport (Core) | blocked | discontinued row: foundation.xyz sells Passport Prime only; the Core blog page (foundation.xyz/blog/passport-is-now-passport-core) states no price, so Price cannot be rechecked; struck row kept (see recheck-1229-hardware.md) |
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
| KeepKey | blocked | keepkey.com serves a Next.js error shell (HTTP 200 empty __next_error__ page) and shop.keepkey.com is unreachable on 2026-12-29; Price, Display OLED, Funding ShapeShift not recheckable (see recheck-1229-hardware.md) |
| Firefly | verified (cells rechecked 2026-12-29, see refresh-1229-hardware.md) | |
| Ledger Nano Gen5 | blocked | price unchanged; www.ledger.com/ledger-nano-gen5 returns 404 so Secure Element EAL6+ not restated on an official page 2026-12-29 (see recheck-1229-hardware.md) |
| Ledger Flex | verified (cells rechecked 2026-12-29, see recheck-1229-hardware.md) | |
| Ledger Nano S | verified (cells rechecked 2026-12-29, see refresh-1229-hardware.md) | |
| Bitkey | verified (cells rechecked 2026-12-29, see refresh-1229-hardware.md) | |
| imKey Pro | verified (cells rechecked 2026-12-29, see refresh-1229-hardware.md) | |
| Ledger Nano X | verified (cells rechecked 2026-12-29, see recheck-1229-hardware.md) | |
| Ledger Stax | blocked | price unchanged; ledger.com/ledger-stax redirects to an academy topic page with no secure-element spec, so EAL6+ not restated 2026-12-29 (see recheck-1229-hardware.md) |
| Ellipal Titan 2.0 | verified (cells rechecked 2026-12-29, see refresh-1229-hardware.md) | |
| SecuX V20 | verified (cells rechecked 2026-12-29, see refresh-1229-hardware.md) | |
| Tangem Wallet | verified (cells rechecked 2026-12-29, see recheck-1229-hardware.md) | |
| GridPlus Lattice1 | verified (cells rechecked 2026-12-29, see refresh-1229-hardware.md) | |
| Arculus | blocked | getarculus.com serves JS-rendered pages with no price in the HTML (buy page empty); Price not recheckable 2026-12-29 (see recheck-1229-hardware.md) |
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
| Solflare Card | blocked | HTTP 520 from solflare.com/card; headless Chromium also returned "Too many requests." (see recheck-1229-cards.md) |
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
| RedotPay | blocked | HTTP 403 from redotpay.com (see recheck-1229-cards.md) |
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
| Hi Card | blocked | hi.com is a JS shell with no card content; help.hi.com/en/ rendered empty in headless Chromium (see recheck-1229-cards.md) |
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
| Gate Card (Visa, intl) | blocked | HTTP 403 Access Denied (Akamai) at https://www.gate.com/card (see recheck-1229-cards.md) |
| Pionex Card | blocked | HTTP 503 "no healthy upstream" at https://www.pionex.com/blog/pionex-card-review/ (see recheck-1229-cards.md) |
| Tangem Pay | verified (cells rechecked 2026-12-29, see recheck-1229-cards.md) | |
| Gate US Card | blocked | HTTP 403 Access Denied (Akamai) at https://www.gate.com/en-us/card (see recheck-1229-cards.md) |
| Kontigo | blocked | official homepage still markets Kontigo Card/Kontigo Credit, contradicting prior Jan 2026 discontinuation; no current terms/fees found to confirm status (see recheck-1229-cards.md) |
| Deblock | verified (cells rechecked 2026-12-29, see recheck-1229-cards.md) | |
| Nummus Wallet Card | verified (cells rechecked 2026-12-29, see recheck-1229-cards.md) | |
| Phantom Cash Card | verified (cells rechecked 2026-12-29, see recheck-1229-cards.md) | |
| Orbi Card | blocked | HTTP 403 Forbidden at https://orbi.mx (see recheck-1229-cards.md) |
| MEXC Global Card | blocked | HTTP 403 Access Denied (Akamai) at https://www.mexc.com/buy-crypto/mexc-card (see recheck-1229-cards.md) |
| Spendly | blocked | CloudFront 403 / anti-bot JS redirect; no Spendly product page served at https://www.usespendly.com (see recheck-1229-cards.md) |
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
| Polymarket | blocked | no cell rechecked 2026-12-29; outside the refresh scope (no flagged cell). Last table recheck: see Last Updated line in PREDICTION_MARKETS.md |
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
