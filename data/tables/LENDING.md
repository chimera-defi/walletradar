# Crypto Lending Comparison

Borrow against your crypto without selling it. **DeFi protocols** (Aave, Morpho, Spark and others) lend from smart contracts: you keep control of your wallet, rates float, and nobody checks your ID in the app. **Centralised lenders** (Coinbase, Ledn, Strike, Nexo and others) take your bitcoin as collateral and pay out cash or stablecoins, after an identity check. In both, a loan is closed automatically (liquidated) if the collateral falls too far in value.

> **How we chose these lenders:** the DeFi rows are the largest lending protocols by amount borrowed in [DefiLlama](https://defillama.com/protocols/lending)'s lending category on December 5, 2026, with versions of one brand merged. Of that top 10, Figure is listed with the centralised lenders below, since its loan is a consumer product, and Fira is left out because its site did not state its collateral or terms. The centralised rows are lenders whose names appear in Google search suggestions for "crypto loans", "borrow against bitcoin" and "bitcoin backed loan" on the same day. Every fact below was read from the lender's own site, docs, terms or on-chain settings on December 5, 2026 (links under [Sources](#sources)). This page has no scores and no paid placement.

## Complete Lending Comparison (15 lenders)

| Lender | Type | Chains / Where | Collateral | You Borrow | Rate | LTV (named market) | Collateral Held By | US Users | Token |
|--------|------|----------------|------------|------------|------|--------------------|--------------------|----------|-------|
| [**Aave**](https://aave.com/) | DeFi pool | Ethereum, Arbitrum, Base, Optimism, Polygon, Avalanche, BNB Chain and 16 more | Listed assets, per market | USDC, GHO and other listed assets | Variable | ETH, Ethereum core market: 81% max, liquidation at 84% | Smart contract | Not named * | AAVE |
| [**Compound**](https://www.compound.xyz/) | DeFi pool | Ethereum, Base, Arbitrum, Optimism, Polygon and 5 more | Listed crypto assets, per market | USDC and other base assets, per market | ? | Varies by market | Smart contract | ? | COMP |
| [**Fluid**](https://fluid.io/) | DeFi pool | Ethereum, Arbitrum, Base, Plasma, Polygon, Sui | ? | ? | ? | Varies by market | Smart contract | ? | FLUID |
| [**Jupiter Lend**](https://jup.ag/lend) | DeFi pool | Solana | Listed assets, per market | ? | ? | Varies by market | Smart contract | ❌ | JUP |
| [**Kamino**](https://kamino.com/) | DeFi pool | Solana | ? | ? | ? | Varies by market | Smart contract | ? | KMNO |
| [**Maple**](https://maple.finance/) | Institutional lender † | Ethereum, Solana and others | ? | ? | Fixed | Varies by loan | ? | ? | SYRUP |
| [**Morpho**](https://morpho.org/) | DeFi isolated markets | 40+ chains | One collateral asset per market | One loan asset per market | Variable ‡ | WBTC/USDC on Ethereum: liquidation at 86% | Smart contract | ? | MORPHO |
| [**Spark**](https://spark.finance/) | DeFi pool | Ethereum, Gnosis | ETH, WBTC and other listed assets | Stablecoins supplied by Sky | ? | ETH, SparkLend Ethereum: 85% max, liquidation at 86% | Smart contract | Not named * | SPK |
| [**Binance Loans**](https://www.binance.com/en/loan) | Exchange loan | Binance | Crypto in your Binance account | ? | Flexible (floating) or fixed term | ? | Binance | ? | BNB |
| [**Coinbase**](https://www.coinbase.com/loans) | Exchange loan, runs on Morpho (Base) § | US (not New York) | BTC (held as cbBTC) | USDC | Variable | Liquidation at 86% | Morpho smart contract | ✅ (not NY) | None |
| [**Figure**](https://www.figure.com/crypto-backed-loan/) | Lender | US | BTC, ETH, SOL | Cash or crypto | Fixed | Up to 75% at start | Qualified custodian, not rehypothecated | ✅ (most states) | None |
| [**Kraken Borrow**](https://www.kraken.com/features/borrow) | Exchange loan | Kraken | BTC, ETH and other assets held on Kraken | ? | ? | ? | Kraken | ❌ | None |
| [**Ledn**](https://ledn.io/bitcoin-backed-loans) | Lender | Depends on country, state or province | BTC | USD, USDC, USDT or local currency | ? | 50% at start, liquidation at 80% | Ledn or partners ¶ | Varies by state | None |
| [**Nexo**](https://nexo.com/borrow) | Lender | Not in some jurisdictions | 100+ assets | ? | ? | BTC and ETH 50% max; USDT and USDC 90% | ? | ? | NEXO |
| [**Strike**](https://strike.me/) | Lender | US (some states), EEA | BTC | Cash | Fixed | 50% at start, margin call at 70% | The lender | ✅ (some states) | None |

### Legend

| Column | Meaning |
|--------|---------|
| **Type** | DeFi pool: you supply and borrow from a shared smart-contract pool. DeFi isolated markets: each market pairs one collateral asset with one loan asset. Exchange loan: an exchange lends against crypto in your account. Lender: a company lends against crypto you deposit with it |
| **Rate** | Fixed or variable as the lender describes it. Live rates are left out because they change by the minute |
| **LTV** | Loan-to-value: the loan as a share of the collateral's value. "Max" is the most you can borrow; liquidation is where the collateral is sold. Each figure is for the named market only |
| **Collateral Held By** | Where your collateral sits while the loan is open |
| **US Users** | ✅ Offered to US residents (where noted). ❌ The terms or loan page bar US residents. Not named: the terms bar only sanctioned places, and the US is not one of them. ? We could not confirm either way |
| **?** | Not stated on the official pages we could read on December 5, 2026 |

**Notes:**
- \* Aave's and Spark's terms bar users in sanctioned or restricted jurisdictions and do not name the US. Check the app's own notices for where you live.
- † Maple makes fixed-rate, overcollateralised loans to vetted institutional borrowers. Individuals use it to lend (supply), not to borrow.
- ‡ Morpho markets use a variable rate. Morpho Midnight markets offer fixed-rate lending and borrowing.
- § Coinbase converts your BTC to cbBTC and posts it to a Morpho market on Base. Coinbase's help pages could not be fetched directly on December 5, 2026; these values come from Coinbase's help text as shown in search results.
- ¶ Ledn says collateral is never lent out but may be re-posted to an institutional USD funding partner or a Ledn-sponsored financing vehicle.
- Ledn's minimum loan is $500. Strike's minimum in the EEA is €5,000.
- Kraken's borrow page (served in German to our reader) says it is not available in the US, the UK, Canada, Australia and some other regions.

## How to Choose

- **Keep your keys:** a DeFi protocol (Aave, Morpho, Spark, Compound, Fluid, or Jupiter Lend and Kamino on Solana). You need a [self-custody wallet](/docs/software-wallets/), and you manage the loan yourself.
- **Borrow against bitcoin for cash:** Ledn, Strike or Figure pay out cash; Coinbase pays out USDC. Each checks your identity and sets its own country and state rules.
- **A fixed rate:** Figure and Strike, or Morpho Midnight in DeFi.
- **The lowest liquidation risk:** borrow well under the maximum. A loan at 50% LTV can absorb a larger price drop than one at 80%.

Every loan here is liquidated if the collateral falls far enough. On a DeFi protocol nobody calls you first: the position is closed by the smart contract.

## Sources

Read December 5, 2026.

- **Selection:** [DefiLlama lending category](https://defillama.com/protocols/lending) (ranked by amount borrowed; no DefiLlama figures are reproduced here); Google search suggestions (US, English).
- **Aave:** [V3 overview](https://aave.com/docs/aave-v3/overview), [terms](https://aave.com/terms-of-service); ETH market settings from the Aave V3 Ethereum data provider contract ([address book](https://github.com/bgd-labs/aave-address-book)).
- **Compound:** [docs](https://docs.compound.xyz/).
- **Fluid:** [docs](https://docs.fluid.io/).
- **Jupiter Lend:** [docs](https://developers.jup.ag/docs/lend), [terms](https://developers.jup.ag/docs/legal/terms-of-service).
- **Kamino:** [docs](https://docs.kamino.com/).
- **Maple:** [docs](https://docs.maple.finance/).
- **Morpho:** [markets](https://docs.morpho.org/learn/concepts/market); WBTC/USDC market from the Morpho API.
- **Spark:** [docs](https://docs.spark.finance/), [terms](https://spark.finance/terms-of-use); ETH market settings from the SparkLend data provider contract ([registry](https://github.com/sparkdotfi/spark-address-registry)).
- **Binance:** [loans](https://www.binance.com/en/loan).
- **Coinbase:** [loans](https://www.coinbase.com/loans), [collateral help](https://help.coinbase.com/en/coinbase/trading-and-funding/loan/collateral).
- **Figure:** [crypto-backed loan](https://www.figure.com/crypto-backed-loan/).
- **Kraken:** [borrow](https://www.kraken.com/features/borrow).
- **Ledn:** [bitcoin-backed loans](https://ledn.io/bitcoin-backed-loans).
- **Nexo:** [borrow](https://nexo.com/borrow).
- **Strike:** [bitcoin-backed loans FAQ](https://strike.me/faq/what-are-bitcoin-backed-loans-wr/), [where loans are available](https://strike.me/faq/where-are-bitcoin-backed-loans-available).

**Last Updated:** December 5, 2026

**Related:** See [Software Wallet Comparison](./SOFTWARE_WALLETS.md) for a wallet to use DeFi lending, and [Crypto On/Off-Ramp Comparison](./RAMPS.md) to turn a stablecoin loan into cash.
