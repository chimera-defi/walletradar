# Blocked products retry 2026-12-31 (headless Chromium)

Retried all 31 products marked blocked in `freshness-1229.md` with a real headless Chromium browser (Playwright 1.49.1, JavaScript rendering, public pages only, no sign-in). 9 now verified and 22 stay blocked. Every existing table row and column is kept.

## Verified (9)

| Product | Sources read 2026-12-31 | Result |
|---|---|---|
| Rabby | https://rabby.io/ , https://github.com/RabbyHub/Rabby | Homepage renders; confirms extension/mobile/desktop downloads, transaction simulation, and DeBank funding/footer links; existing rows/cells unchanged. Scam/ENS/HW values not separately re-evidenced, flagged. |
| Ambire | https://www.ambire.com/ , https://github.com/AmbireTech/ambire-common/tree/v2/audits | Homepage renders; confirms EVM chains, mobile+extension, custom RPC, tx simulation, 7702 smart accounts, Safe support, hardware wallets, and audits; audits repo confirms 2025 report; Audits 2025 unchanged. Funding/API/Testnets not stated on rendered homepage, flagged. |
| Enkrypt | https://www.enkrypt.com/ | Homepage renders; confirms EVM/Bitcoin/Solana/Polkadot/Kadena chains, extension, Ledger+Trezor, MIT/open source, and MEW builder; existing rows/cells unchanged. RPC/API/Audits/TxSim/Account/Scam/ENS not re-evidenced, flagged. |
| Kohaku | https://github.com/ethereum/kohaku-extension (README and code) | Account cell 7702+4337 confirmed: README documents Pimlico 4337 env; repo code handles EIP-7702 authorization (`authorization7702.tsx`, `has7702`). Existing rows/cells unchanged. |
| KeepKey | https://keepkey.com/ , https://keepkey.com/about | Renders now; homepage confirms Buy Now $59.95 (~$60) and OLED display; about confirms 2014 founding and ShapeShift acquisition/DAO history. Existing rows/cells unchanged. |
| Ledger Nano Gen5 | https://shop.ledger.com/en/products/ledger-nano-gen5 | Shop page confirms $179, ST33K1M5 Secure Element CC EAL6+, monochrome E-Ink touchscreen, USB-C/Bluetooth/NFC. Existing rows/cells unchanged. |
| Ledger Stax | https://shop.ledger.com/en/products/ledger-stax | Shop page confirms $399, ST33K1M5 Secure Element CC EAL6+, curved E-Ink touchscreen, USB-C/Bluetooth/NFC. Existing rows/cells unchanged. |
| MEXC Global Card | https://www.mexc.com/buy-crypto/mexc-card , https://www.mexc.com/support/article/understanding-the-mexc-card-446453561133852672 | Pages render now; card page markets Apple/Google Pay and up to 10% cashback; support article (dated 2026-12-01) confirms MEXC Global Card 1% transaction fee, 0% crypto conversion, 0% FX markup, $0 annual and $0 virtual issuance. Discontinued status kept from official notice; existing rows/cells unchanged. |
| Polymarket | https://polymarket.com/ , https://polymarket.com/fees , https://help.polymarket.com/en/articles/13364060-what-is-polymarket , https://docs.polymarket.com/trading/quickstart | Footer confirms separate CFTC-regulated Polymarket US venue vs international platform; help/fees/docs confirm Polygon, on-chain CLOB, USDC/pUSD collateral. DefiLlama volume cells unchanged. |

Counts after these: 213 verified / 235 total (90.6%), 22 blocked (from 204/31).

## Still blocked (22)

| Product | Source | 2026-12-31 headless result |
|---|---|---|
| Ledger Live | https://www.ledger.com/security , https://www.ledger.com/security/audits , https://www.ledger.com/supported-crypto-assets | /security redirects to homepage; /security/audits 404; supported assets renders only first paginated page, so audit list and Move/Cosmos extra still unverified. |
| Phantom | https://phantom.com/security , https://phantom.com/about | Security page renders but linked https://github.com/phantom/audit-reports still HTTP 404; about page lists Series A/C but no funding total. |
| OKX | https://web3.okx.com/en/wallet | Wallet page renders 122+ networks, but /wallet/features and /wallet/security return 404; License/API/Audits/TxSim/Scam/ENS/HW/Funding not recheckable. |
| Zerion | https://zerion.io/security | Renders "four independent firms" but names no firms, dates or report links; Audits year unverifiable. |
| Sequence | https://docs.sequence.xyz/security | HTTP 404; Audits cell unverifiable. |
| MEW | https://www.myetherwallet.com/ | Redirects to /blocked anti-bot page; homepage cells unverifiable. |
| Wigwam | https://wigwam.app/ | Cloudflare challenge HTTP 403; homepage cells unverifiable. |
| 1inch | https://1inch.com/wallet/ | Renders, but SlowMist/Cure53 logos still carry no dates or report links; store-page cells need sign-in/JS. |
| Argent (Ready X) | https://www.ready.co/ready-x | Renders as Starknet-only page with no EVM chains listed and no funding named. |
| Daimo | https://daimo.com/ | Renders B2B stablecoin ramp page with no company funding disclosure. |
| Block | https://blockwallet.io/ | DNS ERR_NAME_NOT_RESOLVED; homepage cells unverifiable. |
| Foundation Passport (Core) | https://foundation.xyz/blog/passport-is-now-passport-core | Blog renders but states no price; struck discontinued row kept. |
| Arculus | https://www.getarculus.com/ | Cloudflare challenge HTTP 403; Price unverifiable. |
| Solflare Card | https://solflare.com/card | HTTP 520. |
| RedotPay | https://redotpay.com/ | HTTP 502 Bad Gateway. |
| Hi Card | https://hi.com/ , https://help.hi.com/en/ | hi.com renders bank app shell with no card content; help center lists no Card product. |
| Gate Card (Visa, intl) | https://www.gate.com/card | HTTP 403 Access Denied (Akamai). |
| Pionex Card | https://www.pionex.com/blog/pionex-card-review/ | HTTP 503. |
| Gate US Card | https://www.gate.com/en-us/card | HTTP 403 Access Denied (Akamai). |
| Kontigo | https://kontigo.com/ , https://kontigo.com/faq | Homepage/FAQ render and market Kontigo Card but still show no current terms/fees to resolve status conflict. |
| Orbi Card | https://orbi.mx/ | HTTP 403 Forbidden. |
| Spendly | https://www.usespendly.com/ | Serves "This domain is for sale" placeholder; no product page. |
