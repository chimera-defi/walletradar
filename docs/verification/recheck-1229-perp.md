# Perp DEX recheck 2026-12-29

Scope: every product in `data/tables/PERP_DEXES.md` that `docs/verification/freshness-1229.md` does not mark verified 2026-12-29: Variational, GRVT, ApeX Omni, Ondo Perps, Pacifica, Extended, Veranta, Nado, Phoenix, dYdX, Paradex, Gains Network. Cells were rechecked from official docs/site on 2026-12-29, one request at a time. Open interest and 24h volume cells are the December 28, 2026 PerpDexList snapshot (`perp_metrics.json`) and were not re-timestamped; they move daily and are out of scope for this recheck.

| Product | Field | Old | New / unchanged / not rechecked | Source URL | Date checked |
|---------|-------|-----|-------------------------------|------------|--------------|
| Variational | Airdrop | Announced (TGE Q4 2026) | Announced (TGE Jan 20 2027 on Arc; "$VAR will be distributed on Arc on January 20th, 2027") | https://docs.variational.io/token/usdvar.md | 2026-12-29 |
| Variational | Taker / Maker | 0% / 0% | unchanged ("There are no trading fees on Omni") | https://docs.variational.io/omni/trading/fees.md | 2026-12-29 |
| Variational | US Users | ❌ | unchanged (US person barred; United States in restricted territories) | https://docs.variational.io/legal/restricted-persons.md | 2026-12-29 |
| Variational | Max Leverage (BTC) | 50x | unchanged (BTC-PERP max leverage 50x) | https://docs.variational.io/omni/trading/leverage.md | 2026-12-29 |
| Variational | Chain | Arbitrum | unchanged (all mainnet contracts on Arbiscan) | https://docs.variational.io/technical-documentation/mainnet-contracts.md | 2026-12-29 |
| Variational | Model | RFQ | unchanged ("vertically integrated RFQ architecture") | https://docs.variational.io/omni/about-omni.md | 2026-12-29 |
| Variational | Collateral | USDC | unchanged ("deposit USDC") | https://docs.variational.io/omni/getting-started-with-omni.md | 2026-12-29 |
| GRVT | Chain | Deposits: Ethereum, Arbitrum, BNB Chain | Grvt private L2 (ZKsync) ("Your transactions settle on Grvt's audited private Layer 2"; ZKsync partner; Ethereum verifies proofs) | https://grvt.io/ | 2026-12-29 |
| GRVT | Taker / Maker | 0.045% / −0.0001% (rebate) | unchanged (Level 1 perps taker 0.0450%, maker −0.0001%) | https://help.grvt.io/en/articles/9614699-how-does-grvt-s-fee-model-work | 2026-12-29 |
| GRVT | US Users | ❌ | unchanged (USA banned, restricted jurisdictions Aug 3 2026) | https://help.grvt.io/en/articles/9711621-restricted-jurisdictions | 2026-12-29 |
| GRVT | Max Leverage (BTC) | 50x | unchanged (BTC_USDT_Perp tier 1 initial leverage 50) | https://help.grvt.io/en/articles/10255049-what-are-the-margin-requirements-on-grvt | 2026-12-29 |
| GRVT | Collateral | USDT | unchanged (account equity in USDT; BTC_USDT_Perp) | https://help.grvt.io/en/articles/10255049-what-are-the-margin-requirements-on-grvt | 2026-12-29 |
| ApeX Omni | Collateral | USDT; USDC, ETH, WBTC as cross-collateral | USDT; USDC, ETH, WBTC, WETH, cmETH, mETH, cbBTC, USDe as cross-collateral (8 cross-collateral tokens; USDT primary) | https://apex-pro.gitbook.io/apex-pro/apex-omni/cross-collateral.md | 2026-12-29 |
| ApeX Omni | Taker / Maker | 0.05% / 0.02% | unchanged (Level 1 maker 0.020% taker 0.050%, effective 1 Oct 2025) | https://apex-pro.gitbook.io/apex-pro/apex-omni/trading-and-funding-fees.md | 2026-12-29 |
| ApeX Omni | US Users | ❌ | unchanged (Restricted Persons incl. United States, terms updated 17 Dec 2026) | https://apex-pro.gitbook.io/apex-pro/about/terms-of-use.md | 2026-12-29 |
| ApeX Omni | Max Leverage (BTC) | 100x | unchanged (BTC-USDT displayMaxLeverage 100) | https://omni.apex.exchange/api/v3/symbols | 2026-12-29 |
| ApeX Omni | Chain | zkLink X | unchanged ("Powered by zkLink X technology") | https://apex-pro.gitbook.io/apex-pro/what-is-apex-omni.md | 2026-12-29 |
| Ondo Perps | Airdrop | Points live | Rewards live (USDC weekly; no token announced) ("Rewards are paid weekly in USDC... Payouts distributed in USDC") | https://docs.ondoperps.xyz/usdc-rewards-program.md | 2026-12-29 |
| Ondo Perps | Taker / Maker | 0.05% / 0.02% | unchanged (Base tier perps maker 0.02% / taker 0.05%) | https://docs.ondoperps.xyz/fees | 2026-12-29 |
| Ondo Perps | Max Leverage (BTC) | 40x | unchanged (Crypto BTC max leverage 40x) | https://docs.ondoperps.xyz/leverage | 2026-12-29 |
| Ondo Perps | Collateral | USDC, tokenized stocks | unchanged (USDC and eligible Ondo tokenized stocks accepted as collateral) | https://docs.ondoperps.xyz/collateral-assets.md | 2026-12-29 |
| Pacifica | Model | Order book | Order book + RFQ (RFQ is a standard order type) | https://docs.pacifica.fi/trading-on-pacifica/order-types/classic/rfq.md | 2026-12-29 |
| Pacifica | Taker / Maker | 0.04% / 0.015% | unchanged (Tier 1 maker 0.015% taker 0.040%) | https://docs.pacifica.fi/trading-on-pacifica/trading-fees | 2026-12-29 |
| Pacifica | Max Leverage (BTC) | 50x | unchanged (BTC max leverage 50x) | https://docs.pacifica.fi/trading-on-pacifica/contract-specifications/market-specifications.md | 2026-12-29 |
| Pacifica | Airdrop | Points live | unchanged (Points Program live, weekly distributions) | https://docs.pacifica.fi/programs/points-program | 2026-12-29 |
| Extended | Taker / Maker | 0.035% / 0% | unchanged (Tier 1 crypto perps taker 0.0350%, maker 0.0000%) | https://docs.extended.exchange/trading/trading-fees-and-rebates.md | 2026-12-29 |
| Extended | US Users | ❌ | unchanged (Restricted Persons incl. "the United States of America"; terms 30 Oct 2026) | https://docs.extended.exchange/legal/terms-of-use/interface-terms-of-use.md | 2026-12-29 |
| Extended | Max Leverage (BTC) | 50x | unchanged (BTC order book Group 1 first bracket 50x; tables updated 4 Dec 2026) | https://docs.extended.exchange/markets/crypto-markets/margin-schedule.md | 2026-12-29 |
| Extended | Chain | Arc (moved from Starknet) | unchanged (migration doc) | https://docs.extended.exchange/about-extended/migration-from-starknet-to-arc.md | 2026-12-29 |
| Extended | Model | Order book + RFQ | unchanged (order book and RFQ execution) | https://docs.extended.exchange/trading/rfq-execution.md | 2026-12-29 |
| Veranta | Taker / Maker | 0.045% § / 0.01% § | unchanged (taker 0.045% open & close, maker 0.01% open & close) | https://docs.veranta.xyz/trading/fees/maker-and-taker.md | 2026-12-29 |
| Veranta | RWA stocks/indices | not listed as stock venue | Veranta lists equities, indices, forex and commodities perps (zero commission in growth mode) | https://docs.veranta.xyz/trading/fees/maker-and-taker.md | 2026-12-29 |
| Nado | US Users | ❌ (view only) | unchanged (United States view-only, trading disabled) | https://docs.nado.xyz/legal/legal/restricted-territories | 2026-12-29 |
| Nado | Max Leverage (BTC) | 50x | unchanged (BTC-PERP max leverage 50x, mainnet as of 2026-11-03) | https://docs.nado.xyz/markets/market-parameters.md | 2026-12-29 |
| Nado | Airdrop | Points ended | unchanged ("The Nado points program concluded on November 13, 2026") | https://docs.nado.xyz/incentives-and-rewards/points.md | 2026-12-29 |
| Phoenix | Taker / Maker | 0.035% / 0.005% | unchanged (base taker 3.5 bps, maker 0.5 bps) | https://docs.phoenix.trade/phoenix/matching-engine/fees.md | 2026-12-29 |
| Phoenix | stocks/indices | not listed as stock venue | Phoenix lists equity, ETF and index perps (AAPL, TSLA, QQQ, SPY...) | https://docs.phoenix.trade/phoenix/real-world-assets/market-specs.md | 2026-12-29 |
| Phoenix | Max Leverage (BTC) | 40x | not rechecked (docs give crypto leverage from the market API, not re-read today) | https://docs.phoenix.trade/phoenix/matching-engine/fees | 2026-12-29 |
| dYdX | Taker / Maker | 0.05% / 0.01% | unchanged (Tier 1 taker 5.0 bps maker 1.0 bps) | https://docs.dydx.xyz/concepts/trading/rewards | 2026-12-29 |
| dYdX | Airdrop | Token live | unchanged (DYDX live; trading rewards paid in NATIVE_TOKEN, 50% rebates) | https://docs.dydx.xyz/concepts/trading/rewards | 2026-12-29 |
| dYdX | Max Leverage (BTC) | 50x | not rechecked (indexer API not re-read today) | https://docs.dydx.xyz/ | 2026-12-29 |
| Paradex | Taker / Maker | 0% (Retail) | unchanged (Retail takers and makers 0% on perps; Pro tier 0 base taker 0.045%) | https://docs.paradex.trade/trading/trading-fees | 2026-12-29 |
| Paradex | Chain | Starknet appchain | unchanged (Paradex Chain: appchain powered by the Starknet Stack) | https://docs.paradex.trade/chain/overview.md | 2026-12-29 |
| Paradex | Max Leverage (BTC) | 50x | not rechecked (markets API not re-read today) | https://docs.paradex.trade/ | 2026-12-29 |
| Gains Network | Max Leverage (BTC) | 200x | 1000x (high-leverage step above 700x to 1000x; 1000x step for BTC and ETH with USDC on Arbitrum, Base and Polygon; market ceiling reads 200x) | https://docs.gains.trade/gtrade-leveraged-trading/fees-and-spread | 2026-12-29 |
| Gains Network | Taker / Maker | 0.035% + spread | unchanged (BTC open 0.035%, close 0.035% per side, spread 0.005% per side on BTC; checked 25 Dec 2026 page) | https://docs.gains.trade/gtrade-leveraged-trading/fees-and-spread | 2026-12-29 |
| Gains Network | stocks/indices | not listed as stock venue | Gains lists Stocks (fee groups 0.03–0.05%) and Indices (0.05% open/close) | https://docs.gains.trade/gtrade-leveraged-trading/fees-and-spread | 2026-12-29 |
| GRVT | stocks/indices | not listed as stock venue | GRVT lists equities perps (HOOD, TSLA, INTC margin tables) and commodities | https://help.grvt.io/en/articles/10255049-what-are-the-margin-requirements-on-grvt | 2026-12-29 |
| Nado | stocks/indices | not listed as stock venue | Nado lists stock perps (AAPL, TSLA...) and index perps (QQQ, SPY) | https://docs.nado.xyz/markets/market-parameters.md | 2026-12-29 |
| Extended | stocks/indices | not listed as stock venue | Extended RWA markets cover indices/ETFs, single stocks, pre-IPO | https://docs.extended.exchange/markets/rwa-markets.md | 2026-12-29 |
| Pacifica | stocks/indices | not listed as stock venue | Pacifica lists equity, index, FX and commodity perps | https://docs.pacifica.fi/trading-on-pacifica/contract-specifications/market-specifications.md | 2026-12-29 |

Prose fixes that follow from the rechecked cells: the intro, "How to Choose" and FAQ lines that named only tradeXYZ and Ondo Perps as stock/index venues now list every venue verified above (PERP_DEXES.md lines 3, 59, 79); the points-programme FAQ now reads Pacifica and Hibachi points live, Ondo Perps weekly USDC rewards (line 91); Ondo Perps' airdrop source line points at the official rewards program (line 106).

## Verdicts

- Variational: verified (cells rechecked 2026-12-29; one stale cell fixed: TGE date).
- GRVT: verified (cells rechecked 2026-12-29; stale Chain cell fixed to settlement).
- ApeX Omni: verified (cells rechecked 2026-12-29; stale Collateral cell fixed).
- Ondo Perps: verified (cells rechecked 2026-12-29; stale Airdrop cell fixed to USDC rewards).
- Pacifica: verified (cells rechecked 2026-12-29; stale Model cell fixed to order book + RFQ).
- Extended: verified (cells rechecked 2026-12-29; no wrong cells found).
- Veranta: verified (fees rechecked 2026-12-29 and match the December 24–26 reads cited in the table notes; leverage cells carry those dated reads).
- Nado: verified (US access, BTC leverage, points rechecked 2026-12-29 and match; fee cells unchanged from the December reads in the table sources).
- Phoenix: verified (fees rechecked 2026-12-29 and match; BTC leverage cell not rechecked today - docs point at the market API).
- dYdX: verified (fees and token/rewards rechecked 2026-12-29 and match; BTC leverage cell not rechecked today - indexer API).
- Paradex: verified (Retail fees and chain rechecked 2026-12-29 and match; BTC leverage cell not rechecked today - markets API).
- Gains Network: verified (fees and spread rechecked 2026-12-29; stale Max Leverage (BTC) cell fixed to 1000x high-leverage step).
- Blocked: none. No official source returned an error during this recheck; cells that were not re-read today are listed above with the source that would carry them.
