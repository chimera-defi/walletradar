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
| Myriad | US access (table) | Unknown | blocked: JS-only Notion terms page did not render in headless Chromium (timeout); kept Unknown | https://help.myriad.markets/myriad-terms-of-use | 2026-12-29 |
| Myriad | Resolution (details) | Unknown | Managed by the Myriad team based on each market's Rules | https://docs.myriad.markets/trading | 2026-12-29 |
| Myriad | Open source status (details) | Unknown | Official docs link no source repository or licence | https://docs.myriad.markets/trading and https://docs.myriad.markets/builders/contract-addresses | 2026-12-29 |
| Azuro | US access (table) | Unknown | Barred (United States listed as restricted) | https://gem.azuro.org/terms-of-use | 2026-12-29 |
| Azuro | Collateral (table and details) | Unknown | USDT; WETH; WXDAI (chain-dependent, per deployment addresses) | https://gem.azuro.org/hub/blockchains/deployment-addresses | 2026-12-29 |
| Azuro | Fees (details) | Unknown | No flat bettor fee schedule published; protocol revenue split 70% apps, 20% LP, 10% data providers | https://gem.azuro.org/knowledge-hub/faqs/contracts | 2026-12-29 |
| Azuro | Custody (details) | Unknown | Non-custodial; DAO terms state no possession, custody or control over user funds | https://gem.azuro.org/terms-of-use and https://gem.azuro.org/knowledge-hub/how-to-use-azuro | 2026-12-29 |
| Azuro | Licences (details) | Unknown | Azuro calls the protocol open source; public repos are mixed (GPL-3.0, GPL-2.0, MIT) and many have no licence file | https://api.github.com/orgs/azuro-protocol/repos?per_page=100 | 2026-12-29 |
| Manifold | US access (table) | Unknown | Yes; open globally (play money; US-registered company, no geographic restriction in terms) | https://manifold.markets/terms | 2026-12-29 |
| Manifold | Trading fees (details) | Unknown | FAQ describes a creation fee that seeds market liquidity and lists no trading fee | https://docs.manifold.markets/faq | 2026-12-29 |
| PredictIt | US access (table) | Unknown | Yes; US persons only | https://www.predictit.org/terms-and-conditions | 2026-12-29 |
| PredictIt | Regulatory status (details) | Unknown | Not CFTC-regulated; operates under CFTC no-action letter for political markets; DCM application listed Pending (read 2026-12-24) | https://www.predictit.org/terms-and-conditions and https://www.cftc.gov/IndustryOversight/IndustryFilings/TradingOrganizations | 2026-12-29 |
| PredictIt | Fees (details) | Unknown | 10% of profit on winning trades; 3% credit-card deposit fee; no standard withdrawal fee | https://www.predictit.org/api/about/faqs | 2026-12-29 |
| PredictIt | Custody (details) | Unknown | Aristotle International clearing house holds funds on trust in a clearing account with a separate user ledger | https://www.predictit.org/terms-and-conditions | 2026-12-29 |
| PredictIt | Open source status (details) | Unknown | Proprietary; terms grant no right to copy, reproduce or reverse compile the software | https://www.predictit.org/terms-and-conditions | 2026-12-29 |
| PredictIt | Resolution (details) | Unknown | Provider PMRC judges outcomes under each market's Rules; Rules override terms; Provider resolves ties and ambiguities | https://www.predictit.org/terms-and-conditions | 2026-12-29 |
| Limitless | Contract source status (details) | Unknown | Public MIT-licensed CTF Exchange fork at limitless-labs-group/limitless-ctf-exchange; Limitless changes not covered by upstream audit | https://docs.limitless.exchange/user-guide/security.md and https://api.github.com/orgs/limitless-labs-group/repos?per_page=100 | 2026-12-29 |
