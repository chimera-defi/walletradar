---
title: "Hyperliquid vs Lighter vs Aster vs dYdX: Perp DEX Fees Compared"
description: "Hyperliquid has the most open interest (~$5.40B), Lighter charges 0% on regular orders, Aster 0.04% taker, dYdX 0.05%. Fees, leverage, chains and US access, read 2026-12-05."
category: comparison
lastUpdated: "2026-12-05"
author: "Wallet Radar"
tags: ["comparison", "perp-dexes", "hyperliquid", "lighter", "aster", "dydx"]
---

# Hyperliquid vs Lighter vs Aster vs dYdX

## Quick Answer

**Pick Hyperliquid for liquidity, Lighter for the lowest fees.** Hyperliquid had ~$5.40B of open interest on December 5, 2026, the most of any perp DEX. Lighter charges 0% on regular orders from its standard account. Aster sits between them. dYdX is the oldest of the four but now has the least open interest (~$16M).

| | Hyperliquid | Lighter | Aster | dYdX |
|---|---|---|---|---|
| **Taker / maker fee** | 0.045% / 0.015% | 0% / 0% (standard account, regular orders) | 0.04% / 0% | 0.05% / 0.01% |
| **Fee on a $10,000 market order** | $4.50 | $0 | $4.00 | $5.00 |
| **Max leverage (BTC)** | 40x | 50x | not stated | 50x |
| **Chain** | Own L1 | Ethereum ZK rollup | Aster Chain; BNB, Ethereum, Solana, Arbitrum | Cosmos appchain |
| **Open interest** | ~$5.40B | ~$651M | ~$1.66B | ~$16M |
| **US users** | not confirmed | barred | not confirmed | barred |

Fees are the base tier for low-volume accounts and exclude funding, gas and spread. Open interest is from [PerpDexList](https://perpdexlist.com/exchanges) on December 5, 2026. All 20 venues are in the [Perp DEX comparison](/docs/perp-dexes/).

---

## Fees: what a trade costs

A market order pays the taker fee. Open and close a $10,000 position with market orders and you pay the fee twice:

| Venue | Open + close, $10,000, taker both ways |
|---|---|
| Lighter (standard) | $0 |
| Aster | $8.00 |
| Hyperliquid | $9.00 |
| dYdX | $10.00 |

- **Lighter** standard accounts pay nothing on regular orders and 0.01% on TWAP, advanced orders and RFQ. Its premium account charges 0.028% taker and 0.004% maker for lower latency, aimed at high-frequency traders.
- **Aster** charges 0% to makers, so a limit order that rests on the book costs nothing.
- **Hyperliquid** and **dYdX** lower fees as your 30-day volume grows.
- Funding payments usually cost more than fees on a position held for days. They change hourly and are not in these numbers.

## Liquidity: where the size is

Open interest is the value of all open positions. More of it usually means tighter spreads and less slippage on a large order.

| Venue | Open interest (Dec 5, 2026) | Share of the $14.70B PerpDexList tracks |
|---|---|---|
| Hyperliquid | ~$5.40B | ~37% |
| Aster | ~$1.66B | ~11% |
| Lighter | ~$651M | ~4% |
| dYdX | ~$16M | ~0.1% |

tradeXYZ, second overall at ~$3.88B, runs on Hyperliquid and lists stock and index perps, not BTC.

## Leverage and collateral

- **Lighter and dYdX:** up to 50x on BTC, USDC collateral.
- **Hyperliquid:** up to 40x on BTC, USDC collateral.
- **Aster:** its fee and spec page did not state a BTC maximum on December 5, 2026.

## Who can use them

- **dYdX** terms bar the US, Canada and the UK.
- **Lighter** terms bar the US, Canada, the UK and other places.
- **Hyperliquid** and **Aster:** we could not confirm US access either way from the pages we read.

Check the terms for where you live before you deposit.

## Which to choose

- **Large orders or the most markets:** Hyperliquid.
- **Lowest cost on small, frequent market orders:** Lighter's standard account.
- **Free limit orders and multi-chain deposits:** Aster.
- **A Cosmos appchain with its own validator set:** dYdX.

Other ways to sort: lowest fees overall (Variational, Paradex Retail), Solana venues (Pacifica, Phoenix) and pool-based venues (GMX, Gains Network) are covered in the [Perp DEX comparison](/docs/perp-dexes/).

## Frequently Asked Questions

**Is Lighter really free?**
On regular orders, yes: its standard account charges 0% maker and taker per its docs on December 5, 2026. TWAP, advanced orders and RFQ pay 0.01%, and you still pay funding and the spread. The premium account charges fees.

**Is Hyperliquid cheaper than dYdX?**
For market orders, yes: 0.045% taker against 0.05% at base tier. For limit orders dYdX is cheaper: 0.01% maker against 0.015%.

**Can US users trade on these?**
dYdX and Lighter bar US persons. For Hyperliquid and Aster we could not confirm either way.

**What does a perp DEX need from me?**
A self-custody wallet and USDC or another accepted collateral. See the [software wallet comparison](/docs/software-wallets/) to pick a wallet and the [on/off-ramp comparison](/docs/ramps/) to buy USDC.

## Sources

Read December 5, 2026.

- Open interest: [PerpDexList](https://perpdexlist.com/exchanges).
- Hyperliquid: [fees](https://hyperliquid.gitbook.io/hyperliquid-docs/trading/fees); leverage from the public info API.
- Lighter: [trading fees](https://docs.lighter.xyz/trading/trading-fees), [terms](https://lighter.xyz/terms).
- Aster: [fees and specs](https://docs.asterdexcorp.com/trading/perpetuals/fees-and-specs).
- dYdX: [docs](https://docs.dydx.xyz/), [v4 terms](https://dydx.exchange/v4-terms); leverage from the indexer API.
