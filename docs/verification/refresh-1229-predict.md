# Prediction markets refresh 2026-12-29

Scope: every cell in `data/tables/PREDICTION_MARKETS.md` and `data/tables/PREDICTION_MARKETS_DETAILS.md` marked ‡, TBD, ?, Unknown, Unverified, Verify or "partial data". Sources were read live on 2026-12-29, one request at a time, about 2 s apart. No earlier prediction-market verification report existed in `docs/verification/`.

## Cells

| Product | Field | Old | New / unchanged / blocked | Source URL | Date checked |
|---------|-------|-----|---------------------------|------------|--------------|
| Kalshi | US access (table) | Unknown | Yes; open to many other countries | https://help.kalshi.com/en/articles/14026044-can-i-trade-on-kalshi-from-outside-the-united-states | 2026-12-29 |
| Kalshi | State-level availability (details) | Unknown | blocked: HTTP 429 on Member Agreement PDF; kept Unknown | https://kalshi.com/docs/kalshi-member-agreement.pdf | 2026-12-29 |
| Kalshi | Custody (details) | Unknown | Centralized Kalshi account balances (USD); Kalshi Klear, its CFTC-regulated clearinghouse, clears trades | https://help.kalshi.com/en/articles/13823845-cash and https://help.kalshi.com/en/articles/13823771-what-is-kalshi-klear | 2026-12-29 |
| Kalshi | Open source status (details) | Unknown | Exchange platform proprietary; GitHub org publishes API starter code and analysis tools, not exchange source | https://api.github.com/orgs/kalshi/repos | 2026-12-29 |
| Opinion | Collateral (table) | Unknown | USDT | https://openapi.opinion.trade/openapi/quoteToken?page=1&limit=20 | 2026-12-29 |
| Opinion | Custody (details) | Unknown | Trades settle on-chain from a connected Web3 wallet; docs do not state an operator custody role | https://docs.opinion.trade/legal/terms-of-use | 2026-12-29 |
| Opinion | Open source status (details) | Unknown | unchanged: docs link no source repository and state no official GitHub organisation | https://docs.opinion.trade/llms.txt | 2026-12-29 |
