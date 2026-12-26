---
title: "Hyperliquid vs Lighter vs Aster vs dYdX: Perp DEX Fees Compared"
description: "Taker fees: Lighter 0% (standard account, regular orders), Aster 0.04% (crypto general markets), Hyperliquid 0.045%, dYdX 0.05%. Hyperliquid has the most open interest. Read 2026-12-05."
category: comparison
lastUpdated: "2026-12-05"
author: "Wallet Radar"
tags: ["comparison", "perp-dexes", "hyperliquid", "lighter", "aster", "dydx"]
---

# Hyperliquid vs Lighter vs Aster vs dYdX

## Quick Answer

**Pick Hyperliquid for the most open interest, Lighter for no trading fee.** Hyperliquid Core (the default dex, without HIP-3 deployers such as tradeXYZ) had ~$6.46B of open interest on December 26, 2026, the most of any perp DEX. Lighter charges 0% on regular orders from its standard account. dYdX has the least open interest of the four (~$38M).

| | Hyperliquid | Lighter | Aster | dYdX |
|---|---|---|---|---|
| **Taker / maker fee** | 0.045% / 0.015% | 0% / 0% (standard account, regular orders) | 0.04% / 0% (crypto general markets, BTC included) | 0.05% / 0.01% |
| **Fee on a $10,000 market order** | $4.50 | $0 | $4.00 | $5.00 |
| **Max leverage (BTC)** | 40x | 50x | not stated | 50x |
| **Chain** | Own L1 | Ethereum ZK rollup | Aster Chain; BNB, Ethereum, Solana, Arbitrum | Cosmos appchain |
| **Open interest** | ~$6.46B | ~$742M | ~$1.65B | ~$38M |
| **US users** | not confirmed | barred | barred | barred |

- Fees: base tier, low volume. Funding, gas and spread are not included.
- Aster: 0.04% is for crypto general markets. Group B pairs take 0.1%, RWA pairs 0.0125% (taker).
- Open interest: [PerpDexList](https://perpdexlist.com/exchanges), December 26, 2026.
- All 20 venues: [Perp DEX comparison](/docs/perp-dexes/).

**Contents:** [Fees](#fees-what-a-trade-costs) · [Open interest](#open-interest-where-the-positions-are) · [Leverage](#leverage-and-collateral) · [Who can use them](#who-can-use-them) · [Which to choose](#which-to-choose) · [FAQ](#faq) · [Sources](#sources)

---

## Fees: what a trade costs

A market order pays the taker fee. Open and close a $10,000 position with market orders and you pay the fee twice:

| Venue | Open + close, $10,000, taker both ways |
|---|---|
| Lighter (standard) | $0 |
| Aster | $8.00 |
| Hyperliquid | $9.00 |
| dYdX | $10.00 |

- **Lighter** standard accounts pay nothing on regular orders and 0.01% on TWAP, advanced orders and RFQ. Its Advanced account (formerly Premium) charges 0.028% taker and 0.004% maker for lower latency; its Plus account charges 0.01% taker and 0.004% maker (read 2026-12-24).
- **Aster** charges 0% to makers, so an order that rests on the book and fills as maker costs nothing. A limit order that crosses the spread fills as taker and pays the taker fee. A post-only order never does.
- **Hyperliquid** lowers fees as your rolling 14-day volume grows, and **dYdX** as your 30-day volume grows.
- Funding is not in these numbers. Depending on your side and the rate, it can add to your cost or pay you, and on a position held for days it can outweigh the trading fee. Each venue sets how often it settles.

## Open interest: where the positions are

Open interest is the value of all open positions. It is a rough guide to how much a venue is used. It does not measure order-book depth or the slippage on your order.

| Venue | Open interest (Dec 26, 2026) | Share of the $17.20B PerpDexList tracks |
|---|---|---|
| Hyperliquid | ~$6.46B | ~38% |
| Aster | ~$1.65B | ~10% |
| Lighter | ~$742M | ~4% |
| dYdX | ~$38M | ~0.2% |

tradeXYZ, second overall at ~$4.59B, runs on Hyperliquid and lists stock and index perps, not BTC.

## Leverage and collateral

- **Lighter and dYdX:** up to 50x on BTC, USDC collateral.
- **Hyperliquid:** up to 40x on BTC, USDC collateral.
- **Aster:** its fee and spec page did not state a BTC maximum on December 5, 2026.

## Who can use them

- **dYdX** terms bar the US, Canada and the UK.
- **Lighter** terms bar the US, Canada, the UK and other places.
- **Aster** [terms](https://docs.asterdexcorp.com/resources/terms-and-conditions.md) bar the US, Canada, the UK and other places (read 2026-12-24).
- **Hyperliquid:** we could not confirm US access either way from the pages we read.

Check the terms for where you live before you deposit.

## Which to choose

- **The most open interest:** Hyperliquid.
- **No trading fee on regular orders:** Lighter's standard account.
- **Free maker fills and multi-chain deposits:** Aster.
- **A Cosmos appchain with its own validator set:** dYdX.

More in the [Perp DEX comparison](/docs/perp-dexes/):

- **Also 0% fees:** Variational, Paradex (Retail).
- **Solana:** Pacifica, Phoenix, GMX.
- **Pool-based:** GMX, Gains Network.

## FAQ

**Is Lighter really free?**
On regular orders, yes: its standard account charges 0% maker and taker per its docs on December 5, 2026. TWAP, advanced orders and RFQ pay 0.01%, and funding and the spread still apply. The Plus and Advanced (formerly Premium) accounts charge fees.

**Is Hyperliquid cheaper than dYdX?**
On taker fills (market orders), yes: 0.045% against 0.05% at base tier. On maker fills (orders that rest on the book) dYdX is cheaper: 0.01% against 0.015%.

**Can US users trade on these?**
dYdX, Lighter and Aster bar US persons. For Hyperliquid we could not confirm either way.

**What does a perp DEX need from me?**
A self-custody wallet and USDC or another accepted collateral. See the [software wallet comparison](/docs/software-wallets/) to pick a wallet and the [on/off-ramp comparison](/docs/ramps/) to buy USDC.

## Sources

Read December 5, 2026; open interest December 26, 2026.

- Open interest: [PerpDexList](https://perpdexlist.com/exchanges).
- Hyperliquid: [fees](https://hyperliquid.gitbook.io/hyperliquid-docs/trading/fees); leverage from the public info API.
- Lighter: [trading fees](https://docs.lighter.xyz/trading/trading-fees), [terms](https://lighter.xyz/terms).
- Aster: [fees](https://docs.asterdexcorp.com/trading/perpetuals/fees-and-specs/fees).
- dYdX: [docs](https://docs.dydx.xyz/), [v4 terms](https://dydx.exchange/v4-terms); leverage from the indexer API.
