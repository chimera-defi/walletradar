# Prediction Markets Details

Sources below were read December 10, 2026. Unknown means the value is not verified from an official source. Fees and access can change.

## Kalshi

CFTC oversight is stated by Kalshi. State-level availability is Unknown. Fees apply to expected earnings; makers pay on some markets. Fee coefficients are in Kalshi's [fee schedule](https://kalshi.com/docs/kalshi-fee-schedule.pdf). Resolution follows contract terms and settlement sources. Balances sit in a centralized Kalshi account (USD); Kalshi Klear, its CFTC-regulated clearinghouse, clears trades. The exchange platform is proprietary; Kalshi's public GitHub organisation publishes API starter code and analysis tools, not exchange source. REST, WebSocket and FIX APIs are available.

Sources: [fees](https://help.kalshi.com/en/articles/13823805-fees), [rounding](https://docs.kalshi.com/getting_started/fee_rounding.md), [series](https://api.elections.kalshi.com/trade-api/v2/series?limit=2), [API](https://docs.kalshi.com/welcome), [trading from outside the US](https://help.kalshi.com/en/articles/14026044-can-i-trade-on-kalshi-from-outside-the-united-states) (read 2026-12-24).

## Polymarket

The international site bars US persons; polymarket.us is a separate US venue. Prediction markets resolve through UMA Optimistic Oracle; up-down markets use Chainlink TWAP. The company says it does not custody users' cryptoassets. The contracts docs name pUSD as collateral; the fee page says USDC. Some code is open source; the linked `ctf-exchange` repository is the exchange contracts. REST and WebSocket APIs are available. Taker fees depend on market and price; the fee page says there is no Polymarket deposit or withdrawal fee.

Sources: [contracts](https://docs.polymarket.com/resources/contracts.md), [fees](https://docs.polymarket.com/polymarket-learn/trading/fees), [terms](https://polymarket.com/tos), [resolution](https://docs.polymarket.com/concepts/resolution.md), [code](https://github.com/Polymarket/ctf-exchange), [API](https://docs.polymarket.com/getting-started/api.md).

## Opinion

Taker fees range from 0% to 1%, with a $5 minimum order and $0.25 minimum fee. Most markets resolve through Opinion AI, with the method listed per market. Trades settle on-chain from a connected Web3 wallet; the docs do not state an operator custody role. The docs link no source repository and no official GitHub organisation is stated. REST and WebSocket APIs and SDKs are available.

Sources: [API](https://docs.opinion.trade/developer-guide/opinion-open-api/overview), [fees](https://docs.opinion.trade/trade-on-opinion.trade/fees), [terms](https://docs.opinion.trade/legal/terms-of-use), [resolution](https://docs.opinion.trade/trade-on-opinion.trade/resolution).

## Limitless

Fees vary by venue and market; on the order book takers pay and makers pay nothing; AMM markets charge a flat 0.40% (2% on custom markets). Resolution can use Pyth, Chainlink TWAP, other data providers, a creator wallet or the Limitless team. The [security docs](https://docs.limitless.exchange/user-guide/security.md) say there is no protocol-level custody of user funds (read 2026-12-25). An SDK and REST and WebSocket APIs are available. Limitless publishes an MIT-licensed fork of the CTF Exchange at `limitless-labs-group/limitless-ctf-exchange`; the docs say its Limitless changes are not covered by the upstream ChainSecurity audit.

Sources: [docs](https://docs.limitless.exchange/), [fees](https://docs.limitless.exchange/user-guide/fees.md), [terms](https://docs.limitless.exchange/user-guide/terms-of-service.md), [resolution](https://docs.limitless.exchange/user-guide/market-resolution.md), [security](https://docs.limitless.exchange/user-guide/security.md) (read 2026-12-25), [SDK](https://github.com/limitless-labs-group/limitless-exchange-ts-sdk), [API](https://docs.limitless.exchange/llms.txt).

## Myriad

The order book matches off-chain and settles on-chain. AMM buy fees range from 0% to 2% by market; order book taker fees vary with price. Myriad says funds remain in the user's wallet or a smart contract. Resolution is managed by the Myriad team based on each market's Rules. Official docs link no source repository or licence; an API is available.

Sources: [order book](https://docs.myriad.markets/trading/order-book), [AMM](https://docs.myriad.markets/trading/amm), [builders](https://docs.myriad.markets/builders), [docs](https://docs.myriad.markets).

## Azuro

Protocol services are in an operational pause as of December 10, 2026. Resolution uses AzuroDAO and data providers; subgraphs provide API access. Collateral is chain-dependent (USDT, WETH, WXDAI per deployment addresses). Azuro publishes no flat bettor fee schedule; protocol revenue is split 70% apps, 20% LP, 10% data providers. The DAO terms state it has no possession, custody or control over user funds. Azuro calls the protocol open source; public repositories carry mixed licences (GPL-3.0, GPL-2.0, MIT) and many have no licence file.

Sources: [docs](https://gem.azuro.org/), [repositories](https://github.com/azuro-protocol), [terms](https://gem.azuro.org/terms-of-use), [deployment addresses](https://gem.azuro.org/hub/blockchains/deployment-addresses), [general FAQ](https://gem.azuro.org/knowledge-hub/faqs/general).

## Manifold

Mana is play money with no cash conversion. Users create questions; creators resolve them and moderators can overturn a resolution. The FAQ describes a creation fee that seeds market liquidity; it lists no trading fee. Custody is not applicable. The code is MIT licensed and an API is available.

Sources: [FAQ](https://docs.manifold.markets/faq), [code](https://github.com/manifoldmarkets/manifold), [API](https://api.manifold.markets/v0/markets?limit=1).

## PredictIt

PredictIt is not regulated by the CFTC or another regulator; it operates under a CFTC Division of Market Oversight no-action letter for political markets, while the CFTC's industry filings list a designated contract market application from PredictIT Exchange DCM, Inc. as Pending, dated October 5, 2026 (read 2026-12-24). Fees are 10% of profit on winning trades, 3% on credit-card deposits, and none on standard withdrawals. Aristotle International acts as clearing house and holds funds on trust in a clearing account with a separate user ledger. The software is proprietary: the terms grant no right to copy, reproduce or reverse compile it. Provider PMRC judges outcomes under each market's Rules; the Rules override the terms, and the Provider resolves ties and ambiguities. The public API supplies market data. Political and event contracts are listed.

Sources: [market data API](https://www.predictit.org/api/marketdata/all/), [terms](https://www.predictit.org/terms-and-conditions), [FAQ](https://www.predictit.org/api/about/faqs), [CFTC filings](https://www.cftc.gov/IndustryOversight/IndustryFilings/TradingOrganizations) (read 2026-12-24).
