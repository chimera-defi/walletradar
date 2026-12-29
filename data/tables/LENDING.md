# Crypto Lending Comparison

Borrow against your crypto without selling it. **DeFi protocols** (Aave, Morpho, Spark and others) lend from smart contracts. You borrow from your own wallet. Your collateral sits in the contract rather than with a company. **Centralised lenders** (Coinbase, Ledn, Strike, Nexo and others) take your crypto as collateral and pay out cash or stablecoins. Either way, the loan can be liquidated and its collateral sold if the collateral falls too far in value. Each lender sets its own rules.

<details>
<summary>How we chose these lenders (no scores, no paid placement)</summary>

The DeFi rows are the largest lending protocols by amount borrowed in [DefiLlama](https://defillama.com/protocols/lending)'s lending category on December 5, 2026, with versions of one brand merged. Of that top 10, Figure is listed with the centralised lenders below, since its loan is a consumer product. Fira is left out because its site did not state its collateral or terms. The centralised rows are lenders whose names appear in Google search suggestions for "crypto loans", "borrow against bitcoin" and "bitcoin backed loan" on the same day. Unless a note says otherwise, every fact below was read on December 5, 2026. Sources were the lender's own site, docs, terms, address registry or on-chain settings (links under [Sources](#sources)). This page has no scores and no paid placement. Row order: the DeFi rows come first, by amount borrowed on DefiLlama as read on December 21, 2026; the centralised lenders follow in alphabetical order.

</details>

## Lending comparison (15 lenders)

| Lender | US Users | Type | Chains / Where | Collateral | You Borrow | Rate | LTV (named market) | Collateral Held By | Token |
| -------- | ---------- | ------ | ---------------- | ------------ | ------------ | ------ | -------------------- | -------------------- | ------- |
| [**Aave**](https://aave.com/) | Not named * | DeFi pool | Ethereum, Base, OP Mainnet, Polygon, Avalanche and others | Listed assets, per market | USDC, GHO and other listed assets | Variable | ETH, Ethereum core market: 81% max, liquidation at 84% | Smart contract | AAVE |
| [**Morpho**](https://morpho.org/) | Not named * | DeFi isolated markets | Ethereum, Base, Arbitrum, OP Mainnet, Unichain and others | One collateral asset per market | One loan asset per market | Variable ‡ | WBTC/USDC on Ethereum: liquidation at 86% | Smart contract | MORPHO |
| [**Spark**](https://spark.finance/) | Not named * | DeFi pool | Ethereum | ETH, WBTC and other listed assets | Listed assets, including stablecoins (USDS, DAI, USDC) and WETH, WBTC and others | Variable | ETH, SparkLend Ethereum: 85% max, liquidation at 86% | Smart contract | SPK |
| [**Jupiter Lend**](https://jup.ag/lend) | ❌ | DeFi pool | Solana | SOL, liquid staking tokens, JLP, tokenized stocks, Bitcoin | Stablecoins and other assets | Variable | Varies by market | Smart contract | JUP |
| [**Maple**](https://maple.finance/) | ❌ (syrup terms bar US residents; institutional borrowing eligibility not stated) | Institutional lender † | Ethereum, Solana and others | Select digital assets per pool (Blue Chip Secured accepts BTC and ETH only) | The loan's fundsAsset, an ERC-20 token (typically a stablecoin such as USDC or USDT) | Fixed | Varies by loan | Qualified custody (Blue Chip Secured); High Yield Secured reinvests collateral | SYRUP |
| [**Kamino**](https://kamino.com/) | ? | DeFi pool | Solana | Per market: SOL, wETH, tBTC, LSTs and stablecoins (SOL/BTC market); JLP; altcoins; RWA (Prime) | Reserve assets per market (e.g. USDC) | Variable, or fixed for a set term | Varies by market | Smart contract | KMNO |
| [**Fluid**](https://fluid.io/) | Not named * | DeFi pool | Ethereum, Arbitrum, Base, Polygon, Sui | One collateral asset per vault (BTC, ETH, USD-pegged and others) | One debt asset per vault (2-token vaults such as ETH/USDC) | Variable | Varies by market | Smart contract | FLUID |
| [**Compound**](https://www.compound.xyz/) | Not named * | DeFi pool | Ethereum, Base, Arbitrum, OP Mainnet, Polygon and 5 more | Listed crypto assets, per market | One base asset per market (USDC on the first Ethereum market) | Variable | Institutional market: 81–87% max, liquidation at 86–93% | Smart contract | COMP |
| [**Binance Loans**](https://www.binance.com/en/loan) | ? | Exchange loan | Binance | ? | ? | Flexible (floating) or fixed term | ? | ? | BNB |
| [**Coinbase**](https://www.coinbase.com/loans) | ✅ (all 50 states; fewer options in New York) | Exchange loan, runs on Morpho (Base) § | US (all 50 states) | BTC (held as cbBTC), ETH, SOL and others (New York: BTC, ETH, SOL) | USDC | Variable, or fixed for a set term (fixed not yet in New York) | BTC market: liquidation at 86% | Morpho smart contract | None |
| [**Figure**](https://www.figure.com/crypto-backed-loan/) | ✅ (most states) | Lender | US | BTC, ETH, SOL | Cash or crypto | Fixed | Up to 75% at start | Qualified custodian, not rehypothecated | None |
| [**Kraken Borrow**](https://www.kraken.com/app/borrow) | ✅ (48 states; not New York or Maine) | Exchange loan | Kraken | BTC, ETH and other assets held on Kraken | USD buying power to buy crypto | Variable | Up to 3× eligible collateral value; asset-specific weightings | Kraken | None |
| [**Ledn**](https://ledn.io/bitcoin-backed-loans) | ✅ (some states) | Lender | Depends on country, state or province | BTC | USD, USDC, USDT or local currency | Fixed for the loan term | Typically 50% at start, liquidation at 80% | Ledn or partners ¶ | None |
| [**Nexo**](https://nexo.com/borrow) | ✅ (US page; Bakkt partnership) | Lender | Not in some jurisdictions | 100+ assets | Cash in several currencies to a bank account, or USDT/USDC | Variable | BTC and ETH 50% max; USDT and USDC 90% | Nexo (your Nexo account) | NEXO |
| [**Strike**](https://strike.me/) | ✅ (some states) | Lender | US (some states), EEA | BTC | Cash | Fixed for the loan term; variable on the line of credit | 50% at start, margin call at 70% (Strike's example) | The lender | None |

### Legend

| Column | Meaning |
|--------|---------|
| **Type** | DeFi pool: you supply and borrow from a shared smart-contract pool. DeFi isolated markets: each market pairs one collateral asset with one loan asset. Exchange loan: an exchange lends against crypto in your account. Lender: a company lends against crypto you deposit with it. Institutional lender: a lender that serves businesses and institutions |
| **Rate** | Fixed or variable as the lender describes it. Live rates are left out because they change by the minute |
| **LTV** | Loan-to-value: the loan as a share of the collateral's value. "Max" is the most you can borrow; liquidation is where the collateral is sold. Each figure is for the named market only |
| **Collateral Held By** | Where your collateral sits while the loan is open |
| **US Users** | ✅ Offered to US residents (where noted). ❌ The terms or loan page bar US residents. Not named: the terms do not name the US as barred; eligibility not confirmed. ? We could not confirm either way |
| **?** | Not stated on the official pages we could read on December 5, 2026 |

**Notes:**
- \* Aave's, Morpho's, Compound's and Fluid's terms bar sanctioned jurisdictions (Compound's interface is for business or professional users); Spark's bar any place where using it is illegal or prohibited. None names the US. Check the app's own notices for where you live.
- † Maple makes fixed-rate, overcollateralised loans to vetted institutional borrowers. Individuals use it to lend (supply), not to borrow.
- ‡ Morpho markets use a variable rate. Morpho Midnight markets offer fixed-rate lending and borrowing.
- § Coinbase converts your BTC to cbBTC and posts it to a Morpho market on Base. Read 2026-12-25, Coinbase's own [loans page](https://www.coinbase.com/loans) and [loan help](https://help.coinbase.com/en/coinbase/trading-and-funding/loan/loan-intro) confirm the cbBTC conversion into a Morpho smart contract on Base, USDC as the loan asset and liquidation once the loan reaches 86% of the collateral's market value; New York customers can borrow variable-rate loans only, against BTC, ETH and SOL, while fixed-rate loans and other collateral are not yet available there. State coverage and collateral elsewhere remain from [The Block](https://www.theblock.co/news/business/2026-11-17-coinbase-borrow-new-york-morpho-442842) (2026-11-17) and the fixed-rate option from [Morpho](https://morpho.org/blog/coinbase-launches-fixed-rate-crypto-backed-loans-powered-by-morpho-midnight), read 2026-12-24.
- ¶ Ledn says collateral is never lent out but may be re-posted to an institutional USD funding partner or a Ledn-sponsored financing vehicle.
- Ledn's minimum loan is $500. Strike's minimum in the EEA is €5,000.
- Kraken's borrow page read in English on 2026-12-25; Kraken Borrow US is available to US residents in 48 states excluding New York and Maine, while Kraken Borrow, Kraken Borrow US and Kraken Flexline are separate products with their own geo restrictions.

## How to Choose

- **Keep your keys:** a DeFi protocol (Aave, Morpho, Spark, Compound, Fluid, or Jupiter Lend and Kamino on Solana). You need a [self-custody wallet](./SOFTWARE_WALLETS.md), and you manage the loan yourself.
- **Borrow against bitcoin for cash:** Ledn, Strike or Figure pay out cash; Coinbase pays out USDC. Each sets its own country and state rules.
- **A fixed rate:** Figure, Strike term loans or Coinbase (not yet in New York); Kamino or Morpho Midnight in DeFi.
- **More room before liquidation:** borrow well under the maximum.

The LTV column shows each lender's liquidation level where we could read it. On Aave, Morpho and Spark, a position past its liquidation threshold can be liquidated through the smart contract.

## Frequently Asked Questions

### What is the difference between DeFi and centralised crypto lending?

A DeFi protocol lends from smart contracts, and you borrow from your own wallet with collateral in the contract. A centralised lender takes your crypto as collateral and pays out cash or stablecoins.

### Which lenders hold collateral in a smart contract?

The table lists a smart contract for **Aave**, **Morpho**, **Spark**, **Jupiter Lend**, **Compound**, **Kamino** and **Fluid**. **Coinbase** runs its loan on a Morpho smart contract on Base.

### Which crypto lenders are open to US users?

**Coinbase** is offered in all 50 states, with fewer options in New York. **Figure** is offered in most states, and **Ledn** and **Strike** in some states. **Kraken** Borrow US is available in 48 states, excluding New York and Maine. **Jupiter Lend** bars US users, and **Maple**'s syrup products are unavailable to US residents.

### Which lenders offer a fixed rate?

**Maple** and **Figure** list a fixed rate. **Kamino**, **Binance Loans** and **Coinbase** list a fixed term option, though Coinbase's fixed option is not yet in New York. **Strike** term loans are fixed, while its line of credit is variable. **Morpho Midnight** markets offer fixed-rate lending and borrowing.

### Which lenders accept BTC as collateral?

**Coinbase** (held as cbBTC), **Figure**, **Kraken**, **Ledn**, **Nexo** and **Strike** list BTC. In DeFi, **Jupiter Lend** lists Bitcoin, **Spark** lists WBTC and **Morpho** has a WBTC/USDC market.

### What are the loan-to-value (LTV) limits for Aave, Morpho and Spark?

On Aave's ETH Ethereum core market, the maximum is **81%** and liquidation is at **84%**. On Morpho's WBTC/USDC Ethereum market, liquidation is at **86%**. On Spark's ETH SparkLend Ethereum market, the maximum is **85%** and liquidation is at **86%**.

## Sources

Read December 5, 2026.

**Fact check 2026-12-24** (read that day): [SparkLend Gnosis deprecation](https://docs.spark.finance/products/sparklend/gnosis-deprecation); [The Block on Coinbase in New York](https://www.theblock.co/news/business/2026-11-17-coinbase-borrow-new-york-morpho-442842); [Morpho on Coinbase fixed rates](https://morpho.org/blog/coinbase-launches-fixed-rate-crypto-backed-loans-powered-by-morpho-midnight); [Jupiter Lend](https://jup.ag/lend); Kamino [rates](https://docs.kamino.com/products/borrow/concepts.md) and [KMNO](https://docs.kamino.com/kmno.md); [Nexo borrow](https://nexo.com/borrow); [Strike loan terms](https://strike.me/faq/what-are-the-loan-rates-fees-and-terms/).

**Fact check 2026-12-25** (read that day): [SparkLend](https://docs.spark.finance/products/sparklend) and [borrowing FAQ](https://docs.spark.finance/products/sparklend/guides/borrowing-assets) (variable rates); [Jupiter Lend FAQ](https://jup.ag/lend/faq) (variable interest rate); [Compound homepage](https://compound.xyz/) (institutional market LTV 81–87%, liquidation 86–93%), [interest rates](https://docs.compound.xyz/interest-rates/) and [terms §8](https://www.compound.xyz/terms-of-service); [Morpho terms Art. 21](https://morpho.org/terms-of-use); [Maple lender guide](https://docs.maple.finance/maple-institutional-for-lenders/introduction.md), [open-term loans](https://docs.maple.finance/technical-resources/strategies/open-term-loans.md), [borrower guide](https://docs.maple.finance/maple-for-borrowers/introduction.md) and [syrup jurisdictions](https://docs.maple.finance/legal/syrupusdc-and-syrupusdt-available-jurisdictions.md); [Kamino borrow concepts](https://docs.kamino.com/products/borrow/concepts.md) and [markets](https://docs.kamino.com/products/borrow/markets.md); [Fluid borrow](https://fluid.io/1/borrowing), [vault docs](https://fluid.guides.instadapp.io/vault-protocol/protocol-details.md) and [site](https://fluid.io/); [Kraken borrow](https://www.kraken.com/app/borrow); [Ledn bitcoin-backed loans](https://ledn.io/bitcoin-backed-loans); [Nexo borrow](https://nexo.com/borrow); [Coinbase loans](https://www.coinbase.com/loans) and [loan help](https://help.coinbase.com/en/coinbase/trading-and-funding/loan/loan-intro); [Figure crypto-backed loan](https://www.figure.com/crypto-backed-loan/); [Strike rates](https://strike.me/support/what-are-the-interest-rates-for-borrowing-against-bitcoin/) and [loans explainer](https://strike.me/learn/what-are-bitcoin-backed-loans/).

- **Selection:** [DefiLlama lending category](https://defillama.com/protocols/lending) (ranked by amount borrowed; no DefiLlama figures are reproduced here); Google search suggestions (US, English).
- **Aave:** [V3 overview](https://aave.com/docs/aave-v3/overview), [deployed addresses](https://aave.com/docs/resources/addresses), [terms](https://aave.com/terms-of-service); ETH market settings from the Aave V3 Ethereum data provider contract ([address book](https://github.com/bgd-labs/aave-address-book)).
- **Compound:** [docs](https://docs.compound.xyz/) (markets and chains).
- **Fluid:** [docs](https://docs.fluid.io/), [guides](https://fluid.guides.instadapp.io/), [terms](https://fluid.io/terms), [governance](https://gov.fluid.io/).
- **Jupiter Lend:** [docs](https://developers.jup.ag/docs/lend), [terms](https://developers.jup.ag/docs/legal/terms-of-service).
- **Kamino:** [docs](https://docs.kamino.com/).
- **Maple:** [docs](https://docs.maple.finance/) (loans and chains).
- **Morpho:** [markets](https://docs.morpho.org/learn/concepts/market), [deployed addresses](https://docs.morpho.org/get-started/resources/addresses); WBTC/USDC market from the Morpho API.
- **Spark:** [docs](https://docs.spark.finance/), [terms](https://spark.finance/terms-of-use); chains and ETH market settings from the SparkLend contracts in Spark's [address registry](https://github.com/sparkdotfi/spark-address-registry).
- **Binance:** [loans](https://www.binance.com/en/loan).
- **Coinbase:** [loans](https://www.coinbase.com/loans), [collateral help](https://help.coinbase.com/en/coinbase/trading-and-funding/loan/collateral).
- **Figure:** [crypto-backed loan](https://www.figure.com/crypto-backed-loan/).
- **Kraken:** [borrow](https://www.kraken.com/app/borrow).
- **Ledn:** [bitcoin-backed loans](https://ledn.io/bitcoin-backed-loans).
- **Nexo:** [borrow](https://nexo.com/borrow).
- **Strike:** [bitcoin-backed loans FAQ](https://strike.me/faq/what-are-bitcoin-backed-loans-wr/), [where loans are available](https://strike.me/faq/where-are-bitcoin-backed-loans-available).

**Last Updated:** December 29, 2026

**Related:** See [Software Wallet Comparison](./SOFTWARE_WALLETS.md) for a wallet to use DeFi lending, and [Crypto On/Off-Ramp Comparison](./RAMPS.md) to turn a stablecoin loan into cash.
