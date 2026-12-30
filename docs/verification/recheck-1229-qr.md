# QR payments recheck 2026-12-29

Scope: every product in `data/tables/QR_PAYMENTS.md` and `data/tables/QR_PAYMENTS_DETAILS.md` that `docs/verification/freshness-1229.md` does not mark verified 2026-12-29: BitPay and YODL Pay (blocked there, no cell rechecked) and Noncer (unscored product in the details file, absent from the freshness QR section). Sources read live on 2026-12-29.

## Cells

| Product | Field | Old | New / unchanged / blocked | Source URL | Date checked |
|---------|-------|-----|---------------------------|------------|--------------|
| BitPay | Fee Model (table) and tiered pricing (details, provider notes) | Medium (2% + 25¢, tiered); 2% + 25¢ under $500k/month, 1.5% + 25¢ to $1M, 1% + 25¢ above (bitpay.com/pricing, 2026-10-15) | unchanged: pricing page still shows < $500k 2% + 25¢, $500k–$999,999 1.5% + 25¢, ≥ $1M 1% + 25¢, higher fees for high-risk industries; citation dates refreshed to read 2026-12-29 | https://bitpay.com/pricing | 2026-12-29 |
| BitPay | Min Fee (table) | 25¢ | unchanged (25¢ in every tier) | https://bitpay.com/pricing | 2026-12-29 |
| BitPay | Settlement (details) | Daily (bitpay.com/pricing) | unchanged: "Daily fiat settlements, direct to your bank account"; date refreshed to read 2026-12-29 | https://bitpay.com/pricing | 2026-12-29 |
| BitPay | Chargeback protection (details) | ✅ Guaranteed | unchanged: pricing page "Eliminate fraud chargebacks" | https://bitpay.com/pricing | 2026-12-29 |
| BitPay | Settlement currency (details) | Crypto or Fiat | unchanged: settled in local currency, cryptocurrency or any combination (local currencies AUD CAD EUR GBP MXN NZD USD listed) | https://bitpay.com/pricing | 2026-12-29 |
| BitPay | Supported cryptocurrencies (QR_PAYMENTS.md bullet; details) | BTC, BCH, ETH, DOGE, LTC, XRP plus stablecoins and tokens (bitpay.com/pricing) | stale/wrong: legal supported-assets list adds SOL (coin) and stablecoins/tokens incl. USDC, USDT, PYUSD, WBTC, GUSD, USDP, EURC, DAI, SHIB, APE, POL; BUSD icon on pricing page not on legal list. Bullet updated | https://www.bitpay.com/legal/crypto-assets-supported ; https://bitpay.com/pricing | 2026-12-29 |
| BitPay | Regions (table) US/CA/EU/UK/APAC ✅ | ✅✅✅✅✅ | unchanged, supported by settlement local currencies USD CAD EUR GBP AUD NZD and licensed entities BitPay Inc./BitPay B.V. | https://bitpay.com/pricing ; https://bitpay.com/online-payments | 2026-12-29 |
| BitPay | Dev UX Good (API), Merchant Fiat ✅, Type Both, QR ✅, Status ✅, "since 2011" | as tabled | unchanged | https://bitpay.com/online-payments ; https://developer.bitpay.com/docs/getting-started | 2026-12-29 |
| YODL Pay | Min Fee (table) | None | stale/wrong: no static YODL minimum, but each processor can apply a minimum/fixed service fee inside the all-in quote (example $0.15); table cell changed to Varies by processor | https://docs.yodl.me/pricing.md | 2026-12-29 |
| YODL Pay | Fee Model (table) | None (FX spread only) | stale/wrong: no static fee table; all-in fee routed per payment = processor fee + minimum/fixed service fee + FX quote; Yodl protocol fee 0.10% currently waived; convenience fee customizable by wallet (30% cut to Yodl); gas sponsored except Ethereum (payer pays) and SOL. Table cell and details row updated | https://docs.yodl.me/pricing.md | 2026-12-29 |
| YODL Pay | Spread (details) | FX spread plus gas | stale: FX quote is part of all-in; gas sponsored except Ethereum/SOL. Row updated | https://docs.yodl.me/pricing.md | 2026-12-29 |
| YODL Pay | Wallet compatibility (details) | MetaMask, Ledger, Coinbase Wallet, Trust Wallet | stale/incomplete: SDK adds QR payments to any EIP-1193 or Solana wallet app. Cell updated | https://docs.yodl.me/ | 2026-12-29 |
| YODL Pay | Regions (details provider notes) | Live in AR BO BR CO ID PE PH TH VN (Indonesia and Thailand need in-app verification first); India and Switzerland "coming soon" (yodl.me, 2026-12-24) | updated: consumer app live in the nine countries AR BO BR CO ID PE PH TH VN (Indonesia KYC required per SDK docs; Thailand asks verify in-app before first payment, unlocking Pro Pay); India coming soon per SDK docs. Switzerland BLOCKED (conflict: consumer nav "Coming soon — India · Switzerland" vs SDK docs supported-countries listing Switzerland live, Swiss QR-bill CHF/EUR, KYC required, read 2026-12-28) | https://yodl.me/ ; https://yodl.me/thailand/ ; https://docs.yodl.me/supported-countries.md | 2026-12-29 |
| YODL Pay | Regions (table row) BR AR BO CO PE PH VN TH ID ✅ IN | as tabled | unchanged: nine live markets confirmed on consumer site; IN coming soon confirmed in SDK docs coming-soon list | https://yodl.me/ ; https://docs.yodl.me/supported-countries.md | 2026-12-29 |
| YODL Pay | Settlement Instant / Local Fiat / merchant fiat ✅ | as tabled | unchanged: licensed local partner pays merchant local currency ("They get local currency") | https://yodl.me/ | 2026-12-29 |
| YODL Pay | Supported cryptos bullet (QR_PAYMENTS.md) USDT and major stablecoins (expanding) | as written | unchanged (payer holds stablecoins; SDK lets payer spend Solana tokens) | https://yodl.me/ ; https://docs.yodl.me/ | 2026-12-29 |
| Noncer | Fee (details row) 1% per paid mainnet checkout billed monthly | as written | unchanged: "1% of the price of each paid mainnet checkout, billed monthly"; billed from $5 monthly statement, 14 days to pay USDT/USDC; > $50 overdue refuses new mainnet checkouts; testnet free | https://noncer.io/crypto-payment-gateway ; https://noncer.io/accept-usdt-payments | 2026-12-29 |
| Noncer | Spread (details row) None listed (USDT amount at market rate when customer picks) | as written | unchanged (already logged in refresh-1229-qr.md; re-confirmed: amount worked out at market rate when customer picks coin) | https://noncer.io/crypto-payment-gateway | 2026-12-29 |
| Noncer | Settlement (details row) Crypto to merchant wallet | as written | unchanged: non-custodial, payment lands at merchant's own wallet address | https://noncer.io/crypto-payment-gateway | 2026-12-29 |
| Noncer | Integration guide hosted checkout | as written | unchanged: POST /v1/checkouts, link open 24 h, customer 1 h to send, signed webhook X-SIGNATURE HMAC-SHA256, ship order on checkout.paid | https://noncer.io/crypto-payment-gateway ; https://noncer.io/docs | 2026-12-29 |
| Noncer | Integration guide PDF invoice generator | as written | unchanged: QR code holds only the wallet address; merchant chooses network and coin; nobody tells you when money arrives (manual reconciliation) | https://noncer.io/crypto-invoice-generator | 2026-12-29 |
| Noncer | Submission note date | checked 2026-12-26 | re-checked 2026-12-29 added to note | https://noncer.io/crypto-payment-gateway | 2026-12-29 |

## Verdict

- BitPay: verified (cells rechecked 2026-12-29 from bitpay.com pricing, online-payments and legal pages; tiers, 25¢, daily fiat settlement, chargebacks, regions unchanged; supported-crypto bullet corrected).
- YODL Pay: verified except one blocked cell — Switzerland region claim: consumer site nav "Coming soon — India · Switzerland" (read 2026-12-29) conflicts with SDK docs supported-countries live list including Switzerland (read 2026-12-28). Real error: conflicting official pages; left unresolved, logged in the regions note.
- Noncer: verified (cells rechecked 2026-12-29 from noncer.io gateway, accept-usdt-payments and invoice-generator pages; all claims confirmed unchanged).

Blocked cells needing a signed-in or real browser: none new.
