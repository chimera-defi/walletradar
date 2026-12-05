# Token Launchpad Comparison

Launch a token in a few clicks and let people trade it right away. A **bonding curve** launchpad (pump.fun, Raydium LaunchLab, Flap) sells the token along a price curve and moves the liquidity to a DEX pool once enough is sold, which is called graduation. Newer launchpads (Pons v3, Montra, clanker) skip the curve and put the token in its own pool from the first block. All eight below can pay the creator a share of trading fees or a creator tax.

> **How we chose these launchpads:** we started from the 12 largest protocols by fees earned over 30 days in [DefiLlama](https://defillama.com/protocols/launchpad)'s Launchpad category on December 5, 2026, with versions of one brand merged. Four are left out: Ascend and Graphite, because we found no official site or docs we could read; BONK.fun, because its site and terms did not load for our reader; and Binance Alpha, a curated section of the Binance exchange rather than a launchpad anyone can use. Every fact below, chains included, was read from the launchpad's own docs, site or terms on December 5, 2026 (links under [Sources](#sources)). This page has no scores and no paid placement.

## Complete Launchpad Comparison (8 launchpads)

| Launchpad | Chains | How It Launches | Cost to Create | Trading Fee | Creator Gets | Graduation | US Users | Token |
|-----------|--------|-----------------|----------------|-------------|--------------|------------|----------|-------|
| [**clanker**](https://www.clanker.world/) | Base, BNB Chain, Monad, Robinhood Chain, X Layer, Arc, Elysium | Own pool from the first block (v5) | ? | Buy and sell tax set by the creator, 1-10% each * | The tax, minus clanker's cut * | None | ? | ? |
| [**Flap**](https://flap.sh/) | BNB Chain, Robinhood Chain, X Layer, Monad, Morph | Bonding curve, or straight to a pool | ? | 1% on the curve (2.5% on Morph) | An optional tax the creator sets: 1%, 3%, 5% or 10% | When 80% of supply is sold; PancakeSwap on BNB Chain | ? | ? |
| [**Meteora DBC**](https://www.meteora.ag/) | Solana | Bonding curve that partner sites configure † | Optional pool fee, 0.001-100 SOL, set by the partner | Set by the partner, 0.25% minimum; Meteora takes 20% of it | A share the partner sets | Moves to Meteora DAMM v2 at a set amount raised | ? | ? |
| [**Montra**](https://montramarkets.xyz/) | Elysium (reached from HyperEVM) | Own pool from the first block | A launch fee in HYPE, when set, shown before you sign | 1%, 2%, 3%, 5% or 10% per trade, chosen by the creator; Montra takes 0.4% | 1.3% per trade on the 2% tier ‡ | None | ? | MONTRA |
| [**Pons**](https://ponsfamily.com/) | Robinhood Chain | Own pool from the first block (v3) § | A launch fee, shown on the form | 1% per trade at launch; with a creator tax, 20% at most | 70% of the 1% fee (v2 fee docs), plus any creator tax | None in v3 | Not named ¶ | PONS |
| [**pump.fun**](https://pump.fun/) | Solana | Bonding curve | No platform fee; you pay the Solana network fee and deposit | 1.25% on the curve | 0.30% of each curve trade; on PumpSwap, 0.30% falling to 0.05% as market cap grows | Moves to PumpSwap (0.015 SOL migration fee) | Not named ¶ | PUMP |
| [**Raydium LaunchLab**](https://raydium.io/launchpad/) | Solana | Bonding curve | ~0.05-0.5 SOL in network fees and rent; no platform fee stated | Set per launch site (docs example: 1% each way) | A share set per launch site (20% of the fee in the docs example) | Moves to Raydium CPMM; at 85 SOL raised in JustSendit mode | ? | RAY |
| [**StonkFun**](https://stonkfun.xyz/) | Solana | Bonding curve, built on Raydium LaunchLab | A launch fee, amount not stated | 1% on the curve | A creator share sent to your wallet; percent not stated | Moves to Raydium CPMM | ? | STONK |

### Legend

| Column | Meaning |
|--------|---------|
| **How It Launches** | Bonding curve: the token sells along a price curve until graduation. Own pool: the token trades in a DEX pool from its first block, with no curve |
| **Cost to Create** | What the launchpad charges to create a token, beyond network fees, as its docs state it |
| **Trading Fee** | What a buyer or seller pays per trade on the launchpad, as a share of the trade |
| **Creator Gets** | The part of each trade paid to the token's creator |
| **Graduation** | When and where the token moves from the curve to a DEX pool |
| **US Users** | Not named: the terms bar some countries but do not name the US; eligibility not confirmed. ? We could not find terms that say either way |
| **?** | Not stated on the official pages we could read on December 5, 2026 |

**Notes:**
- \* clanker's cut is the larger of 10% of the tax and 0.5% of the trade, and at most 1% of the trade. An optional anti-sniper fee starts at 99% for the first 20 seconds and goes to clanker.
- † Meteora's Dynamic Bonding Curve is infrastructure: a partner (a launch site or app) sets the curve, fees and graduation amount for its launches.
- ‡ On Montra's 2% tier, 1.3% goes to the creator side, which the creator can keep, split or pay to holders. 70% of Montra's own share buys back and burns MONTRA.
- § Pons v2 used a bonding curve that graduated to a Uniswap v4 pool; v3, the current version, launches straight into a locked pool. 80% of Pons protocol fees buy back and burn PONS.
- ¶ pump.fun's terms bar the UK and sanctioned regions; its perps, prediction markets and packs are not offered in the US. Pons's terms bar the UK, every EU member state and sanctioned regions.
- Fees here are the launchpad's own. Solana or EVM network fees and any DEX fee after graduation are extra.

## How to Launch a Token

1. **Pick the chain your buyers use.** Solana: pump.fun, Raydium LaunchLab, StonkFun or a Meteora-based site. Robinhood Chain: Pons, Flap or clanker. Base: clanker.
2. **Connect a self-custody wallet** with enough of the chain's coin for network fees and any launch fee. See the [software wallet comparison](/docs/software-wallets/).
3. **Fill in the name, ticker and image,** and on launchpads that let you, the creator tax or fee tier.
4. **Check the fee on your own first buy.** It pays the same trading fee as anyone else's.

## Sources

Read December 5, 2026.

- **Selection:** [DefiLlama Launchpad category](https://defillama.com/protocols/launchpad) (ranked by 30-day fees; no DefiLlama figures are reproduced here).
- **clanker:** [docs](https://docs.clanker.world/), [creator rewards and fees](https://docs.clanker.world/general/creator-rewards-and-fees).
- **Flap:** [docs](https://docs.flap.sh/en/flap/v2), [protocol economics](https://docs.flap.sh/en/flap/v2/developers/protocol-economics), [bonding curve](https://docs.flap.sh/en/flap/v2/developers/bonding-curve/basic-and-mechanism).
- **Meteora DBC:** [launch configurations](https://docs.meteora.ag/core-products/dbc/launch-configurations), [fees](https://docs.meteora.ag/core-products/dbc/fees/overview).
- **Montra:** [launching](https://montramarkets.xyz/docs/launching), [fees](https://montramarkets.xyz/docs/fees), [Elysium](https://montramarkets.xyz/docs/elysium), [MONTRA](https://montramarkets.xyz/docs/montra).
- **Pons:** [docs](https://docs.ponsfamily.com/introduction), [v3 overview](https://docs.ponsfamily.com/v3/overview), [terms](https://ponsfamily.com/terms).
- **pump.fun:** [fees](https://pump.fun/docs/fees), [bonding curve](https://pump.fun/docs/bonding-curve), [terms](https://pump.fun/docs/terms-and-conditions).
- **Raydium LaunchLab:** [overview](https://docs.raydium.io/user-flows/launchlab-overview), [creating a token](https://docs.raydium.io/user-flows/creating-a-launchlab-token), [bonding curve](https://docs.raydium.io/products/launchlab/bonding-curve).
- **StonkFun:** [developers](https://stonkfun.xyz/developers), [revenue](https://stonkfun.xyz/revenue).

**Last Updated:** December 5, 2026

**Related:** See [Software Wallet Comparison](./SOFTWARE_WALLETS.md) for a wallet to launch from, and [Perp DEX Comparison](./PERP_DEXES.md) for trading venues.
