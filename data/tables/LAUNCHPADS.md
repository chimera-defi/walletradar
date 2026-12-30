# Token Launchpad Comparison

Token launchpads provide tools to create and trade tokens. A **bonding curve** launchpad (pump.fun, Raydium LaunchLab, Flap) sells the token along a price curve. Once enough is sold it moves the liquidity to a DEX pool, which is called graduation. Newer launchpads (Pons v3, Montra, clanker) skip the curve and put the token in its own pool from the first block. All eight below can pay the creator a share of trading fees or a creator tax.

<details>
<summary>How we chose these launchpads (no scores, no paid placement)</summary>

We started from the 12 largest protocols by fees earned over 30 days in [DefiLlama](https://defillama.com/protocols/launchpad)'s Launchpad category on December 5, 2026, with versions of one brand merged. Four are left out. For Ascend and Graphite we found no official site or docs we could read. BONK.fun's site and terms could not be read on December 5, 2026. We could not read Binance Alpha's official pages. Every fact below, chains included, was read from the launchpad's own docs, site or terms on December 5, 2026 (links under [Sources](#sources)). This page has no scores and no paid placement. Row order: 30-day fees on DefiLlama, highest first, as read on December 21, 2026.

</details>

## Launchpad comparison (8 launchpads)

| Launchpad | US Users | Chains | How It Launches | Cost to Create | Trading Fee | Creator Gets | Graduation | Token |
| ----------- | ---------- | -------- | ----------------- | ---------------- | ------------- | -------------- | ------------ | ------- |
| [**pump.fun**](https://pump.fun/) | Not named ¶ | Solana | Bonding curve | No platform fee; you pay the Solana network fee and deposit | 1.25% on the curve, plus app and launch-block fees †† | 0.30% of each curve trade; on PumpSwap, 0.05-0.95% by market cap †† | Moves to PumpSwap (0.015 SOL migration fee) | PUMP |
| [**Flap**](https://flap.sh/board) | Not stated | BNB Chain, Robinhood Chain, Base, X Layer, Monad, Morph | Bonding curve, or straight to a pool | Not stated | 1% on the curve (2.5% on Morph); tax tokens add up to 0.3% | An optional tax the creator sets: 1%, 3%, 5% or 10% | When 80% of supply is sold; PancakeSwap on BNB Chain | Not stated |
| [**Montra**](https://montramarkets.xyz/) | Not stated | Elysium (reached from HyperEVM) | Own pool from the first block | A launch fee in HYPE, when set, shown before you sign | 1%, 2%, 3%, 5% or 10% per trade, chosen by the creator; Montra takes 0.4% | On the 2% tier, 1.6% per trade below the LP line, 1.3% past it ‡ | None that moves liquidity; a graduation line at 16.8× the opening price, changing no fee | MONTRA |
| [**Pons**](https://ponsfamily.com/launchpad) | Not named ¶ | Robinhood Chain | Own pool from the first block (v3) § | A launch fee, shown on the form | 1% per trade at launch; with a creator tax, 20% at most; buys in the first three seconds after launch pay an extra snipe tax, 99% at most, falling to zero | 70% of the 1% fee (59.5% with buyback), plus any creator tax | None in v3 | PONS |
| [**Raydium LaunchLab**](https://raydium.io/launchpad/) | Not stated | Solana | Bonding curve | ~0.0154 SOL to fund accounts (docs example), plus the network fee; no Raydium creation fee in that example | Set per launch site (GlobalConfig/Platform settings; SOL docs example: 1.05% total, split 0.25% protocol / 0.75% platform / 0.05% creator) | A share set per launch site (SOL docs example: 0.05% of the curve fee) | Moves to Raydium CPMM; at 85 SOL raised in JustSendit mode | RAY |
| [**StonkFun**](https://stonkfun.xyz/) | Not stated | Solana | Bonding curve, built on Raydium LaunchLab | A launch fee, amount not stated | 1% on the standard curve; 1.30% or 2.25% on launches that pay holders from the trading fee | 0.5% of each trade on a standard launch, sent to your wallet; none on holder-reward launches | Moves to Raydium CPMM | STONK |
| [**Meteora DBC**](https://www.meteora.ag/) | Not stated | Solana | Bonding curve that partner sites configure † | Optional pool fee, 0.001-100 SOL, set by the partner | Set by the partner, 0.25% minimum; Meteora takes 20% of it | A share the partner sets | Moves to Meteora DAMM v2 at a set amount raised | MET |
| [**clanker**](https://www.clanker.world/) | Not stated | Base, BNB Chain, Monad, Robinhood Chain, X Layer, Arc, Elysium, Ink | Own pool from the first block (v5) | No launch fee in v5 (nativeLaunchFee() is 0) | Buy and sell tax set by the creator, 1-10% each * | The tax, minus clanker's cut * | None | Not stated |

### Legend

| Column | Meaning |
|--------|---------|
| **How It Launches** | Bonding curve: the token sells along a price curve until graduation. Own pool: the token trades in a DEX pool from its first block, with no curve |
| **Cost to Create** | Creation charges or estimates as each launchpad's docs state them. Network fees are included only where the docs give them |
| **Trading Fee** | What a buyer or seller pays per trade on the launchpad, as a share of the trade |
| **Creator Gets** | The part of each trade paid to the token's creator |
| **Graduation** | When and where the token moves from the curve to a DEX pool |
| **US Users** | Not named: the terms bar some countries but do not name the US; eligibility not confirmed. Not stated: we could not find terms that say either way |
| **Not stated** | Not stated on the official pages we could read on December 5, 2026 |

**Notes:**
- \* clanker's cut is the larger of 10% of the tax and 0.5% of the trade, and at most 1% of the trade. An optional anti-sniper fee starts at 99% for the first 20 seconds and goes to clanker.
- † Meteora's Dynamic Bonding Curve is infrastructure: a partner (a launch site or app) sets the curve, fees and graduation amount for its launches.
- ‡ On Montra's 2% tier, the creator side gets 1.6% per trade below the LP line and 1.3% past it (protocol 0.4%; [fees](https://montramarkets.xyz/docs/fees), read 2026-12-24), which the creator can keep, split or pay to holders. 70% of Montra's own share buys back and burns MONTRA.
- § Pons v2 used a bonding curve that graduated to a Uniswap v4 pool; v3, the current version, launches straight into a locked pool. In v3, Pons takes 30% of the 1% hook fee (40.5% when buyback is on) and the creator gets the rest; the creator's opening buy pays no hook fee, creator tax or snipe tax. 80% of Pons protocol fees buy back and burn PONS.
- ¶ pump.fun's terms bar the UK and sanctioned regions; its perps and prediction markets are not offered to US persons, and Packs availability is jurisdiction by jurisdiction, with the US not named in the Terms or Packs Terms read 2026-12-25 ([terms](https://pump.fun/docs/terms-and-conditions), [Packs Terms](https://pump.fun/docs/packs-terms)). Pons's terms bar the UK, every EU member state and sanctioned regions.
- †† pump.fun's 1.25% curve fee is 0.30% to the creator and 0.95% to pump.fun. Trades in the same block as the coin's creation pay an extra Block0 fee, except the creator's wallet and coins created before the 27 November 2026 program upgrade (1% of the trade as at 7 December 2026; [fees](https://pump.fun/docs/fees), read 2026-12-25). Trades placed in the pump.fun web or mobile app add a 0.45% platform fee (0.40% with a referral code); other front ends skip it but may charge their own. After graduation, the creator fee in a SOL-paired PumpSwap pool is 0.30% below a 420 SOL market cap, 0.95% from there, then steps down to 0.05% at 98,240 SOL and above. USDC pairs use a similar schedule set in USDC, bands 59,000 USDC to 20,000,000 USDC and up; custom pairs pay a flat 0.30% on the curve and 0.05% in the pool ([fees](https://pump.fun/docs/fees), read 2026-12-25).
- Trading fees here are the launchpad's own. Network fees, and any DEX fee after graduation, are extra.

## Launchpads by Chain

- **Solana:** Meteora DBC, pump.fun, Raydium LaunchLab, StonkFun.
- **Robinhood Chain:** clanker, Flap, Pons.
- **BNB Chain, Monad and X Layer:** clanker, Flap.
- **Elysium:** clanker, Montra.
- **Base:** clanker, Flap. **Arc:** clanker. **Ink:** clanker. **Morph:** Flap.

Launching needs a self-custody wallet on that chain (see the [software wallet comparison](/docs/software-wallets/)). The launch steps are in each launchpad's own guide: [Raydium LaunchLab](https://docs.raydium.io/user-flows/creating-a-launchlab-token), [Montra](https://montramarkets.xyz/docs/launching), [Meteora DBC](https://docs.meteora.ag/core-products/dbc/launch-configurations), and the docs linked under Sources for the rest.

## Frequently Asked Questions

### What is a bonding curve launchpad?

It sells the token along a price curve. At graduation, when the curve ends, liquidity moves to a DEX pool.

### Which launchpads run on Solana?

**Meteora DBC**, **pump.fun**, **Raydium LaunchLab** and **StonkFun** run on Solana.

### Which launchpads put the token in its own pool from the first block?

**Pons** in v3, **Montra** and **clanker** launch straight into their own pool from the first block. **Flap** offers a bonding curve or a straight-to-pool launch.

### What is pump.fun's trading fee?

pump.fun charges **1.25%** on the curve, plus app and launch-block fees. The creator gets **0.30%** of each curve trade.

### Which launchpads have no graduation step?

**Pons** in v3 and **clanker** list no graduation step. **Montra** has a graduation line at 16.8× the opening price in its own pool, with nothing migrating.

### How much does it cost to create a token on pump.fun?

pump.fun charges no platform fee. You pay the Solana network fee and the deposit.

## Sources

Read December 5, 2026.

**Fact check 2026-12-24** (read that day): [Montra fees](https://montramarkets.xyz/docs/fees); [Raydium token creation](https://docs.raydium.io/user-flows/creating-a-launchlab-token); [StonkFun developers](https://stonkfun.xyz/developers).

**Fact check 2026-12-29** (read that day): [clanker v5 contracts](https://docs.clanker.world/references/core-contracts/v5); [clanker introduction](https://docs.clanker.world/); [clanker deployments](https://docs.clanker.world/references/deployed-contracts); [Meteora DBC migration](https://docs.meteora.ag/core-products/dbc/migration-and-liquidity); [Meteora DBC launch configuration](https://docs.meteora.ag/core-products/dbc/launch-configurations); [Flap protocol economics](https://docs.flap.sh/en/flap/v2/developers/protocol-economics); [Pons v3 fees](https://docs.ponsfamily.com/v3/fees); [Pons terms](https://ponsfamily.com/terms); [pump.fun fees](https://pump.fun/docs/fees); [pump.fun terms](https://pump.fun/docs/terms-and-conditions); [Raydium creation](https://docs.raydium.io/user-flows/creating-a-launchlab-token); [Raydium fee comparison](https://docs.raydium.io/reference/fee-comparison.md); [Raydium LaunchLab overview](https://docs.raydium.io/products/launchlab/overview.md); [StonkFun launch](https://stonkfun.xyz/launch); [StonkFun developers](https://stonkfun.xyz/developers).

**Fact check 2026-12-25** (read that day): [Flap deployed contracts](https://docs.flap.sh/en/flap/v2/developers/deployed-contract-addresses); [Montra trading](https://montramarkets.xyz/docs/trading); [Pons v3 snipe tax](https://pons-labs-llc.mintlify.app/v3/opening-window.md); [pump.fun fees](https://pump.fun/docs/fees); [pump.fun terms](https://pump.fun/docs/terms-and-conditions); [pump.fun Packs Terms](https://pump.fun/docs/packs-terms).

- **Selection:** [DefiLlama Launchpad category](https://defillama.com/protocols/launchpad) (ranked by 30-day fees; no DefiLlama figures are reproduced here).
- **clanker:** [docs](https://docs.clanker.world/), [creator rewards and fees](https://docs.clanker.world/general/creator-rewards-and-fees).
- **Flap:** [docs](https://docs.flap.sh/en/flap/v2), [protocol economics](https://docs.flap.sh/en/flap/v2/developers/protocol-economics), [bonding curve](https://docs.flap.sh/en/flap/v2/developers/bonding-curve/basic-and-mechanism), [deployed contracts](https://docs.flap.sh/en/flap/v2/developers/deployed-contract-addresses).
- **Meteora DBC:** [getting started](https://docs.meteora.ag/get-started) (Solana), [launch configurations](https://docs.meteora.ag/core-products/dbc/launch-configurations), [fees](https://docs.meteora.ag/core-products/dbc/fees/overview).
- **Montra:** [launching](https://montramarkets.xyz/docs/launching), [fees](https://montramarkets.xyz/docs/fees), [Elysium](https://montramarkets.xyz/docs/elysium), [MONTRA](https://montramarkets.xyz/docs/montra).
- **Pons:** [docs](https://docs.ponsfamily.com/introduction), [v3 overview](https://docs.ponsfamily.com/v3/overview), [v3 fees](https://docs.ponsfamily.com/v3/fees), [terms](https://ponsfamily.com/terms).
- **pump.fun:** [fees](https://pump.fun/docs/fees), [custom pairs](https://pump.fun/docs/custom-pairs), [bonding curve](https://pump.fun/docs/bonding-curve), [terms](https://pump.fun/docs/terms-and-conditions).
- **Raydium LaunchLab:** [what is Raydium](https://docs.raydium.io/introduction/what-is-raydium) (Solana), [overview](https://docs.raydium.io/user-flows/launchlab-overview), [creating a token](https://docs.raydium.io/user-flows/creating-a-launchlab-token), [bonding curve](https://docs.raydium.io/products/launchlab/bonding-curve).
- **StonkFun:** [developers](https://stonkfun.xyz/developers), [revenue](https://stonkfun.xyz/revenue).

**Last Updated:** December 29, 2026

**Related:** See [Software Wallet Comparison](./SOFTWARE_WALLETS.md) for a wallet to launch from, and [Perp DEX Comparison](./PERP_DEXES.md) for trading venues.
