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
