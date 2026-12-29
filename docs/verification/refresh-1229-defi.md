# Perp DEX, lending and launchpad refresh 2026-12-29

Scope: every cell in `data/tables/PERP_DEXES.md`, `data/tables/LENDING.md` and `data/tables/LAUNCHPADS.md` marked ‡, TBD, ?, Unknown, Unverified, Verify or "partial data". Sources were read live on 2026-12-29, one request at a time. Headless Firefox on this host hangs on every URL (rc=124), so JS-only pages were read from their official API/bundle where possible or recorded blocked.

| Product | Field | Old | New / unchanged / blocked | Source URL | Date checked |
|---------|-------|-----|---------------------------|------------|--------------|
| Hyperliquid Core | US Users | ? | blocked: official terms page returned HTTP 403 (AccessDenied) | https://hyperliquid.xyz/terms | 2026-12-29 |
| tradeXYZ | Token | ? | None (no token or tokenomics in official docs index or overview) | https://docs.trade.xyz/llms.txt | 2026-12-29 |
| Aster | Max Leverage (BTC) | ? | 1001x ("BTC/USD's maximum leverage is 1001x") | https://docs.asterdexcorp.com/trading/1001x/leverage | 2026-12-29 |
| Lighter | Taker | 0% ‡ | unchanged: standard accounts pay 0 maker / 0 taker on regular perps and spot; 1 bp on TWAP/advanced/RFQ | https://docs.lighter.xyz/trading/trading-fees | 2026-12-29 |
| Lighter | Maker | 0% ‡ | unchanged: standard accounts pay 0 maker / 0 taker on regular perps and spot | https://docs.lighter.xyz/trading/trading-fees | 2026-12-29 |
| edgeX | US Users | ? | blocked: terms page is JS-only and headless Firefox timed out (rc=124); terms bundle not readable via HTTP | https://pro.edgex.exchange/en-US/userterms | 2026-12-29 |
| Vest Markets | US Users | ? | ❌ (terms bar citizens and residents of the United States) | https://next.vestmarkets.com/terms-of-service | 2026-12-29 |
| Vest Markets | Token | ? | None (no token mentioned on official site or docs; points page says rewards distributed later, no token) | https://next.vestmarkets.com/terms-of-service | 2026-12-29 |
| Vest Markets | Airdrop | ? | Points ended (official points page: accrual paused; rewards for points earned on previous platform distributed later; no token) | https://next.vestmarkets.com/points | 2026-12-29 |
| GMX | US Users | ? | ❌ (terms: "You are not a U.S. Person"; no U.S. Person may enter into Perpetual Contracts using the Interface) | https://gmx.io/terms-and-conditions | 2026-12-29 |
| Hibachi | Max Leverage (BTC) | ? ¶ | blocked: market-data API `GET /market/exchange-info` returned HTTP 502 and V2 endpoint 404; docs only give 7x–20x crypto range, no BTC-specific max | https://data-api.hibachi.xyz/market/exchange-info | 2026-12-29 |
| Morpho | Rate | Variable ‡ | unchanged: Morpho Blue markets are variable-rate; Midnight offers fixed-rate markets (note ‡ stands) | https://docs.morpho.org/learn/concepts/market | 2026-12-29 |
| Kamino | US Users | ? | blocked: Cloudflare challenge / HTTP 403 on terms page | https://kamino.com/terms | 2026-12-29 |
| Fluid | US Users | ? | Not named * (terms bar sanctioned jurisdictions, do not name the US; added to note *) | https://fluid.io/terms | 2026-12-29 |
| Fluid | Rate | ? | Variable (borrow rate adjusts with utilization/kinks and wstETH lending rate) | https://fluid.guides.instadapp.io/vault-protocol/miscellaneous/eth-borrow-rate-management.md | 2026-12-29 |
| Fluid | Token | ? | FLUID ($FLUID shown in official governance proposals) | https://gov.fluid.io/ | 2026-12-29 |
| Binance Loans | US Users | ? | blocked: loan page returned HTTP 202 with an empty body (anti-bot challenge) | https://www.binance.com/en/loan | 2026-12-29 |
| Binance Loans | Collateral | ? | blocked: loan page returned HTTP 202 with an empty body (anti-bot challenge) | https://www.binance.com/en/loan | 2026-12-29 |
| Binance Loans | You Borrow | ? | blocked: loan page returned HTTP 202 with an empty body (anti-bot challenge) | https://www.binance.com/en/loan | 2026-12-29 |
| Binance Loans | LTV | ? | blocked: loan page returned HTTP 202 with an empty body (anti-bot challenge) | https://www.binance.com/en/loan | 2026-12-29 |
| Binance Loans | Collateral Held By | ? | blocked: loan page returned HTTP 202 with an empty body (anti-bot challenge) | https://www.binance.com/en/loan | 2026-12-29 |
| Kraken Borrow | Rate | ? | Variable (no fixed term; global terms: open-ended loan interest rate is variable) | https://www.kraken.com/legal/global-terms | 2026-12-29 |
| Kraken Borrow | LTV | ? | Up to 3× eligible collateral value; asset-specific weightings (page example: $10,000 at 5% haircut gives $28,500 buying power) | https://www.kraken.com/app/borrow | 2026-12-29 |
| Ledn | Rate | ? | Fixed for the loan term (12-month term; rate held until maturity, then renewal uses current tiered rate) | https://help.ledn.io/hc/en-us/articles/38694140344727-Understanding-Ledn-s-Tiered-Loan-Rates | 2026-12-29 |
| Nexo | US Users | ? | ✅ (US page "Crypto Loans USA", offered in partnership with Bakkt) | https://nexo.com/en-us/borrow | 2026-12-29 |
| Nexo | Rate | ? | Variable (rates subject to change and vary by region, loyalty tier and other factors; interest charged daily and compounds) | https://nexo.com/borrow | 2026-12-29 |
| Montra | Creator Gets | On the 2% tier, 1.6% per trade below the LP line, 1.3% past it ‡ | unchanged: 2% tier pays creator side 1.6% below LP line and 1.3% past it, with 0.4% to Montra; note ‡ stands | https://montramarkets.xyz/docs/fees | 2026-12-29 |
