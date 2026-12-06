# Crypto Perp List: Perp DEX Comparison

A perp DEX lets you trade perpetual futures from your own wallet, without a centralised exchange holding your funds. **Hyperliquid has the most open interest**: about $5.40B of open interest out of $14.70B across the 47 venues [PerpDexList](https://perpdexlist.com/) tracked on December 5, 2026. **Lighter, Variational and Paradex (Retail)** charge 0% on regular orders on their standard accounts. **Ondo Perps and tradeXYZ** list stock and index perps.

> **Credit:** The venue list and the open-interest figures come from [PerpDexList](https://perpdexlist.com/exchanges), which tracks volume, open interest, funding and execution cost across 47 perpetual venues. Fees, chains, leverage and access rules were read from each venue's own docs on December 5, 2026 (links under [Sources](#sources)).

## Complete Perp DEX Comparison (20 venues)

| Venue | Chain | Model | Taker | Maker | Max Leverage (BTC) | Collateral | US Users | Token | Open Interest |
|-------|-------|-------|-------|-------|--------------------|------------|----------|-------|---------------|
| [**Hyperliquid**](https://hyperliquid.xyz/) | Own L1 | Order book | 0.045% | 0.015% | 40x | USDC | ? | HYPE | ~$5.40B |
| [**tradeXYZ**](https://trade.xyz/) | Hyperliquid (HIP-3) | Order book | 0.09% † | 0.03% † | No BTC market | ? | ? | ? | ~$3.88B |
| [**Aster**](https://www.asterdex.com/en) | Aster Chain; BNB, Ethereum, Solana, Arbitrum | Hybrid | 0.04% | 0% | ? | ? | ? | ASTER | ~$1.66B |
| [**Variational**](https://variational.io/) | Arbitrum | RFQ | 0% | 0% | 50x | USDC | ❌ | VAR (announced) | ~$1.01B |
| [**Lighter**](https://lighter.xyz/) | Ethereum ZK rollup | Order book | 0% ‡ | 0% ‡ | 50x | USDC | ❌ | LIT | ~$651M |
| [**edgeX**](https://edgex.exchange/) | StarkEx (Ethereum) | Order book | ? | ? | ? | ? | ? | EDGE | ~$269M |
| [**GRVT**](https://grvt.io/) | Deposits: Ethereum, Arbitrum, BNB Chain | Order book + RFQ | 0.045% | −0.0001% (rebate) | ? | USDT | ❌ | GRVT | ~$240M |
| [**ApeX Omni**](https://www.apex.exchange/) | ? | ? | ? | ? | 100x | USDT; USDC, ETH, WBTC as cross-collateral | ? | APEX | ~$75M |
| [**Vest Markets**](https://www.vestmarkets.com/) | Deposits: Base, Arbitrum | ? | 0.01% | 0% | ? | USDC | ? | ? | ~$72M |
| [**Ondo Perps**](https://ondoperps.xyz/) | Off-chain matching; deposits Ethereum, Arbitrum | Order book | 0.05% | 0.02% | 40x | USDC, tokenized stocks | ❌ | None | ~$72M |
| [**Pacifica**](https://pacifica.fi/) | Solana | Order book | 0.04% | 0.015% | 50x | USDC | ❌ | Points | ~$61M |
| [**Extended**](https://extended.exchange/) | Arc (moved from Starknet) | Order book + RFQ | 0.035% | 0% | 50x | USDC + other assets | ? | XTEN | ~$56M |
| [**Veranta**](https://www.veranta.xyz/) (formerly Avantis) | Base | Pool | 0.045% § | ? § | 50x | USDC | ? | AVNT | ~$56M |
| [**Nado**](https://nado.xyz/) | Ink | Order book + vault | 0.035% | 0.01% | 20x | USDT0 + other assets | ❌ (view only) | Points | ~$48M |
| [**Phoenix**](https://www.phoenix.trade/) | Solana | Order book | 0.035% | 0.005% | 40x | USDC (SOL, cbBTC count) | ❌ | None | ~$45M |
| [**GMX**](https://gmx.io/) | Arbitrum, Avalanche, MegaETH | Pool | 0.04–0.06% | 0.04–0.06% | Up to 100x | Multi-asset | ? | GMX | ~$23M |
| [**dYdX**](https://dydx.exchange/) | Cosmos appchain | Order book | 0.05% | 0.01% | 50x | USDC | ❌ | DYDX | ~$16M |
| [**Paradex**](https://paradex.trade/) | Starknet appchain | Order book + RFQ | 0% (Retail) | 0% (Retail) | 50x | ? | ? | DIME | ~$14M |
| [**Gains Network**](https://gains.trade/) (gTrade) | Arbitrum, Base, Polygon, MegaETH | Pool | 0.035% + spread | 0.035% + spread | 200x | USDC + other assets | ❌ | GNS | ~$2.1M |
| [**Hibachi**](https://hibachi.xyz/) | Deposits: Arbitrum, Base, Arc | Order book | 0.045% | 0% | ? ¶ | USDT, USDC | ? | Points | ~$0.6M |

### Legend

| Column | Meaning |
|--------|---------|
| **Chain** | Where the venue settles, or where it takes deposits when settlement is not documented |
| **Model** | Order book: a central limit order book. Pool: trades against a liquidity vault at an oracle price. RFQ: quotes from market makers |
| **Taker / Maker** | Base-tier perp fee for the lowest volume tier. A negative maker fee is a rebate |
| **Max Leverage (BTC)** | Highest leverage on the BTC perp in the venue's docs or market API |
| **US Users** | ❌ The venue's terms bar US persons. ? We could not confirm either way |
| **Open Interest** | Total open positions on December 5, 2026, from [PerpDexList](https://perpdexlist.com/exchanges). It moves daily. |
| **?** | Not stated on the official pages we could read on December 5, 2026 |

**Notes:**
- † tradeXYZ is a market deployer on Hyperliquid (HIP-3) and lists stocks, indices and commodities, not BTC. Markets in "growth mode" charge a tenth of these fees (0.009% taker, 0.003% maker).
- ‡ Lighter's standard account is free for regular orders; TWAP and other advanced orders and RFQ trades pay 0.01%. Its premium account charges 0.028% taker and 0.004% maker for lower latency.
- § Veranta (renamed from Avantis) charges the side that adds to the open-interest imbalance 0.045% and the side that reduces it 0.001%. Its fee-schedule page swaps the maker and taker labels, so we leave Maker open.
- ¶ Hibachi's docs give 7x to 20x leverage tiers; its market API returns 30x for BTC.
- Fees exclude funding payments, gas and spread. Fee tiers drop with 30-day volume on most venues.

## How to Choose

- **Deepest liquidity:** Hyperliquid, with about 37% of the open interest PerpDexList tracks. tradeXYZ, second at ~$3.88B, runs on Hyperliquid too.
- **Lowest fees:** Variational (0% on both sides), Lighter (0% on regular orders on the standard account) and Paradex (0% for Retail). Among venues that charge fees, Vest Markets lists the lowest standard taker fee at 0.01%; tradeXYZ markets in growth mode charge 0.009%.
- **Stocks and indices:** tradeXYZ and Ondo Perps.
- **On Solana:** Pacifica and Phoenix. **On Base:** Veranta, and Gains Network among others. **On Arbitrum:** Variational, GMX, Gains Network.
- **Pool-based (no order book):** GMX, Gains Network and Veranta trade against a vault at an oracle price, so there is no spread from an order book; fees are charged on open and close.
- **US users:** 9 of the 20 bar US persons in their terms, and none of the rest confirmed US access on the pages we read.

Perpetual futures use leverage: a position is closed automatically (liquidated) when its margin runs out.

## Sources

Read December 5, 2026. Open interest: [PerpDexList exchange board](https://perpdexlist.com/exchanges) and each venue page there.

- **Hyperliquid:** [fees](https://hyperliquid.gitbook.io/hyperliquid-docs/trading/fees), [referrals](https://hyperliquid.gitbook.io/hyperliquid-docs/referrals); leverage from the public info API (`meta`).
- **tradeXYZ:** [fees](https://docs.trade.xyz/perpetuals/mechanics/fees); markets from the Hyperliquid info API (`meta`, dex `xyz`).
- **Aster:** [fees and specs](https://docs.asterdexcorp.com/trading/perpetuals/fees-and-specs).
- **Variational:** [fees](https://docs.variational.io/omni/trading/fees), [leverage](https://docs.variational.io/omni/trading/leverage), [restricted persons](https://docs.variational.io/legal/restricted-persons).
- **Lighter:** [trading fees](https://docs.lighter.xyz/trading/trading-fees), [terms](https://lighter.xyz/terms).
- **edgeX:** [docs](https://edgex-1.gitbook.io/edgeX-documentation); fee table not readable on December 5, 2026.
- **GRVT:** [fee model](https://help.grvt.io/en/articles/9614699-how-does-grvt-s-fee-model-work), [restricted jurisdictions](https://help.grvt.io/en/articles/9711621-restricted-jurisdictions).
- **ApeX Omni:** leverage and collateral from the [symbols API](https://omni.apex.exchange/api/v3/symbols).
- **Vest Markets:** [docs](https://docs.vestmarkets.com/).
- **Ondo Perps:** [fees](https://docs.ondoperps.xyz/fees), [leverage](https://docs.ondoperps.xyz/leverage).
- **Pacifica:** [trading fees](https://docs.pacifica.fi/trading-on-pacifica/trading-fees).
- **Extended:** [fees and rebates](https://docs.extended.exchange/extended-resources/trading/trading-fees-and-rebates).
- **Veranta:** [maker and taker fees](https://docs.veranta.xyz/trading/fees/maker-and-taker).
- **Nado:** [restricted territories](https://docs.nado.xyz/legal/legal/restricted-territories), [docs](https://docs.nado.xyz/).
- **Phoenix:** [fees](https://docs.phoenix.trade/phoenix/matching-engine/fees); leverage from the Phoenix market API.
- **GMX:** [fees](https://docs.gmx.io/docs/trading/fees).
- **dYdX:** [docs](https://docs.dydx.xyz/), [v4 terms](https://dydx.exchange/v4-terms); leverage from the indexer API.
- **Paradex:** [trading fees](https://docs.paradex.trade/trading/trading-fees); leverage from the markets API.
- **Gains Network:** [fees and spread](https://docs.gains.trade/gtrade-leveraged-trading/fees-and-spread), [restricted regions](https://docs.gains.trade/help/eligibility-and-restricted-regions).
- **Hibachi:** [fees](https://docs.hibachi.xyz/hibachi-docs/trading/fees); leverage from the exchange-info API.

Thanks to [PerpDexList](https://perpdexlist.com/) for the venue list and live market data. For points and airdrop programs, see [Perp DEX List](https://perpdexlist.xyz/).

**Last Updated:** December 5, 2026

**Related:** See [Crypto On/Off-Ramp Comparison](./RAMPS.md) and [Software Wallet Comparison](./SOFTWARE_WALLETS.md) for funding a wallet before you trade.
