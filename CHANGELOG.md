# Changelog

Status changes, recommendation changes, data corrections and docs changes. Newest first within each section.

## 2027-01-01

- **Tied scores share a recommendation band.** A cutoff that falls inside a tie now moves past it. Fuse Wallet Card moves 🟢 -> 🟡 and Robinhood Connect 🟡 -> 🔴.

## 2026-12-29

- **Table refreshes 2026-12-29.** Flagged cells re-fetched per table from primary pages or APIs, or blocked with the reason; per-cell logs in `docs/verification/refresh-1229-*.md` (software, hardware, cards, ramps, QR, defi, predict). Scores regenerated with `bun scripts/sync_table_scores.js --write`.
- **Five new crypto card rows** from issuer pages read 2026-12-29: SafePal Card (59), Exa Card (68), Coinbase One Card (79), Hyperbeat Pay (82) and Xapo Bank Card (73), each with a detailed review and custody row in `CRYPTO_CARDS_DETAILS.md`. Holyheld and Mercuryo were checked and not added: Holyheld publishes no current consumer card product page, and Mercuryo's `/card` redirects to a B2B branded-card platform.
- **Card band pool grew 63 -> 68** with the additions; Jupiter Card and Tria move 🟢 -> 🟡, Slash Platinum Card 🟡 -> 🔴. README counts re-counted from the tables: 75 cards, 175 products.
- **Freshness log 2026-12-29** per product per table in `docs/verification/freshness-1229.md`; cells that need a signed-in or real browser are listed there as URL | field | result file (GitHub issue 20).
- **Launchpads recheck 2026-12-29.** Seven launchpads rechecked from official docs, sites and terms read that day (Montra was already verified in the defi pass); per-cell log in `docs/verification/recheck-1229-launchpads.md`. Stale cells fixed: Raydium LaunchLab Trading Fee and Creator Gets to the GlobalConfig/Platform setting with the SOL docs example (1.05% total split 0.25% protocol / 0.75% platform / 0.05% creator; creator 0.05% of the curve fee), clanker Chains adds Ink and Cost to Create is no launch fee in v5 (`nativeLaunchFee()` is 0), Meteora DBC Token is MET.

## 2026-12-26

- **Software wallet details: six columns became sentences.** MPC, L2 ENS, Custom Domains, EIP-712, EIP-2612 and Typed Data said the same thing for every wallet (Coinbase's cb.id is the one exception). No wallet value or score changed.
- **Affiliate disclosure on card comparison pages.** A paid link in a comparison page's Sources line now shows the commission notice under it. No paid link is on yet.

## 2026-12-25

- **Vendor re-verification, hardware wallets.** No table value changed. Holiday sale prices were not applied; re-check date added to the price footnote and details.
- **Ramps re-check.** MoonPay coverage ~160+ (unverified) -> ~170, from MoonPay's countries API (170 buy, 101 sell). BitPay minimum fee and Transak country count kept: the BitPay figure found is a merchant invoice fee, and transak.com returned 403. No score changes.
- **Prose synced to the tables.** EtherFi Cash score (80 -> 78), Meow cashback, the MEXC card closure and the discontinued-card count (6 -> 7), perp DEX US-bar count (15 -> 16), Kraken Borrow among US lenders, and the Coinbase SDK activity label.
- **Vendor re-verification, cards.** MEXC Global Card marked discontinued (ended 2026-11-18), 72 -> 30. Hi Card rewards shown as suspended; Binance Card rewards BNB -> BRL. Amp Pay Black Card status, fees and issuer link filled from getamppay.com, 56 -> 70 (cashback stays TBD). Ledger CL annual fee filled as $0, 58 -> 68 (FX stays TBD). EtherFi Core FX now 1-1.5% non-USD, 80 -> 78. ThorWallet 74 -> 71, Nexo and Solid 67 -> 70, Tangem Pay 50 -> 53; Tuyo, Meow and Solayer cells updated. Bands moved for Fold and Kolo.
- **Vendor re-verification, software wallets.** ENS sends now Basic for Rabby, Ledger Live, 1inch, Block and Ownbit. Safe API Open -> Partial (FSL-1.1 backend code), 77 -> 75. Chains added for Brave, MEW, Zerion, Phantom and Ownbit; Zerion API Partial; hardware support filled for Mt Pelerin, PillarX and Bitget Wallet.
- **Chain breadth scoring.** Footnote marks no longer count as a chain family; rows whose footnote names a further non-EVM family now show one in the cell. Phantom 64 -> 63 (its footnote names only EVM networks).
- **QR payments re-check.** CoinGate settlement time changed from "Same day" to weekly automatic on Standard (coingate.com/pricing, read 2026-12-25); Binance Pay and Alchemy Pay pages were not readable; scores unchanged.
- **MetaMask Card** Rewards changed from Multi to mUSD after reading metamask.com/card on 2026-12-25; score 81 to 74, stays 🟢.
- **onesafe** fee cell now includes the 0.25% fee on FX deposits (onesafe.io/pricing, read 2026-12-25); score unchanged at 66.
- **Lending table re-check against lender docs (2026-12-25).** Spark, Jupiter Lend and Compound rates filled as variable (SparkLend FAQ, Jupiter Lend FAQ, Compound interest-rate docs); Morpho and Compound US availability marked "Not named" (sanctions-only terms, US not barred) and Kraken Borrow US ✅ in 48 states excluding New York and Maine; Maple collateral, loan asset, custody and US bar filled from Maple docs (syrup jurisdictions bar US residents); Kamino collateral, loan assets and smart-contract custody filled; Fluid chains (Ethereum, Arbitrum, Base, Polygon, Sui), collateral, loan asset and smart-contract custody filled; Nexo custody filled; Coinbase's cbBTC conversion, USDC loan asset and 86% liquidation now verified from Coinbase's own loans page and loan help read that day; notes, FAQ answers and sources updated.
- **Perp DEX re-check (2026-12-25):** ApeX Omni now marked ❌ for US users (terms of use); Aster collateral USDT/USD1 in single-asset mode, plus multi-asset mode (docs); edgeX BTC max leverage 100x (metadata API docs); tradeXYZ collateral USDC (deposits docs); Vest order-book model (order types docs); counts and sources updated.
- **Prediction market re-check (2026-12-25):** Limitless custody is no longer Unknown; its security docs state there is no protocol-level custody of user funds (docs.limitless.exchange/user-guide/security.md).
- **Outbound link recheck (2026-12-25):** imToken privacy link moved from the 404 token.im/privacy to https://token.im/tos-en.html#privacy-policy; MetaMask support links updated from support.metamask.io to their support.metamask.com redirect targets; CoinGecko /en/wallets remains 404 with no official replacement found.
- **Launchpad fact-check pass.** Flap also launches on Base (mainnet bonding-curve Portal, docs read 2026-12-25); Montra's "Graduation" is a line at 16.8× the opening price in its own pool with nothing migrating, not none; Pons v3 buys in the first three seconds after launch pay an extra snipe tax, 99% at most, falling to zero; pump.fun's Packs are not named US-barred in its Terms or Packs Terms read 2026-12-25 (perps and prediction markets are), its Block0 fee is 1% as at 7 December 2026 with coins created before the 27 November 2026 upgrade exempt, and its PumpSwap USDC bands run 59,000 USDC to 20,000,000 USDC and up.

## 2026-12-24

- **Scoring fixes.** Card cashback ranges score on the maximum rate; ETHFI no longer matches ETH rewards; hardware price ranges are averaged; TBD hardware activity stays in the band pool instead of forcing 🔴; ToonPay and Oobit fee cells show the total first; GridPlus Lattice1 scores its touch display and lists GitHub as Private. Scores: Wirex 80 -> 86, EtherFi Cash 83 -> 80, ToonPay 78 -> 74, Oobit 76 -> 73, MEXC 70 -> 72, Specter DIY 70 -> 68, Bitkey 55 -> 56, GridPlus Lattice1 40 -> 43; OneKey Pro 2 and Foundation Passport Prime move to 🟡/🟢; hardware bands now 19 🟢 / 9 🟡 / 16 🔴.
- **Second fact and scoring pass.** Ledger rows now say "Private" for firmware (the linked ledger-live repo is the app, not firmware), so they score 51-59 instead of 59-67 and Flex, Nano X and Stax move to 🔴. onesafe 79 to 66 ("Select Global" was scored as worldwide). Wigwam Core ✅ to ❌ (extension only). ThorWallet 66 to 74 (its charge is one-off, not yearly). Square, Gate Card (intl) and Orbi marked launching soon. Coinbase Wallet app release rate shown as unknown. Articles and table notes updated to match, with the 2026 security notices added to the hardware articles.
- **Collapsible sections.** Long sections on the comparison pages are now closed by default and open on click or from a contents link; long table cells show three lines with a Show more button. The hardware company table stacks on phones, score colours pass contrast in the light theme, and card and ramp tables search "cards" and "providers".
- **Contents lists.** Docs pages have a collapsed "On this page" list on phones, and the four wide-table pages at every width; data sources no longer scrolls sideways; running text is capped at 80 characters.
- **New article: four newer comparisons.** Introduces the Perp DEX, Lending, Launchpad and Prediction Market tables. Added to `llms.txt`.

## 2026-12-23

- Chain icons in the notes and legend tables show at their set size (14 or 20 px) instead of filling the column, and the TON, Sui and Aptos icons load again; the same-origin rule for `<source srcset>` now also covers comparison-table cells.
- 1inch Card and Kraken lending links now go to the pages their old addresses permanently redirect to; the Extended airdrop note uses the past tense for its 2026-11-29 date. README counts re-counted from the tables: 34 software wallets, 44 hardware wallets, 70 cards, 22 ramps (170 products).

## 2026-12-22

- Rizon and Peanut marked US-available in the card table and US filter (getrizon.com/card: residents of the US or Latin America; peanut.me publishes US card terms).
- Security hardening: markdown `<source srcset>` limited to same-origin images, `frontend/public//host` links treated as external, merchant-feed temp file made unique, DefiLlama reads time-limited and size-capped.
- Fact-check re-fetch of the card rows above (2026-12-22): Solayer Pay annual fee TBD to $0 (zero annual fees, solayer.org/solayer-travel), Kolo FX TBD to no-extra-conversion-fee-at-payment with 1% base swap fee (kolo.xyz FAQ 8, Terms 12.2), Kolo region 160+/170+, Rizon annual $0 inference to TBD (no annual-fee line on getrizon.com/fees-and-limits), Peanut region notes US terms/Nigeria marketing; bands re-run, Shakepay and BitPay band moves reverted to baseline.
- Added Kolo, Solid, Pulsar Money and Peanut crypto-card rows from their official pages and terms read 2026-12-22, with TBD for unstated fees, limits and availability; scores regenerated by the sync script.
- Added Rizon and Solayer Pay crypto-card rows from official pages read 2026-12-22; scores regenerated by the sync script.
- Settled Wirex Card versus Wirex One from wirex.one and status.wirexapp.com on 2026-12-22: one current product (Wirex One), card inside it; status active, $0 annual, 0.5%-8% USD cashback by tier, 0% FX, legacy app discontinued 2026-10-29 in most markets.
- Added Ownbit as a partial-data software-wallet row (mobile only, no browser extension): proprietary paid app (7-day trial, membership plans), with only the iOS key-handling core and shared JavaScript signing bundles MIT; no paid third-party audit. Sources: [product and pricing](https://ownbit.io/en/), [audits and code](https://ownbit.io/en/security/audits-and-code/).

## 2026-12-21

- **Click counts from GA4.** Product and sponsor clicks send a GA4 `product_click` event with `link_domain` and `link_place` instead of requesting `/click.txt` for the Amplify access log; the site runs on GitHub Pages, which has no access logs. Removed `scripts/count_clicks.js`, its test and the now-unused `frontend/public/click.txt`, and updated `docs/AFFILIATE_LINKS.md` and About.

## 2026-12-12

- Recorded ZePay and ZePay AI as candidates in the crypto card market sweep, with provider fee sources and open questions about issuer, card type, geographic eligibility and FX fees.

## 2026-12-11

- **Crypto card audit.** Corrected EtherFi, Wayex AU, Reap, Wayex USD and Gnosis Pay scores to 83/61/60/59/58; Gnosis scores 20 at the 2026-12-20 23:59 UTC cutoff. Split the Wayex programs and excluded Reap’s one-time offer from recurring rankings.

- Prediction markets: added 24h, 30d and all-time volume, listing date and latest raise (DefiLlama), refreshed by `scripts/refresh_prediction_metrics.js`.

## 2026-12-10

- Added an unscored prediction markets comparison with source links.

## 2026-12-06

- **Perp DEX volume: Vest withheld, Hyperliquid split, checks added.** Vest Markets' 24h volume ($8.15B, 113x its open interest, 0 markets tracked) is now N/A; independent trackers show about $35–53M a day. The Hyperliquid row is now "Hyperliquid Core" and tradeXYZ (HIP-3 dex `xyz`) is listed as its child, so the two are not added together. `data/tables/perp_metrics.json` records the time, window and scope of each figure, and `scripts/validate_perp_metrics.js` (with tests) fails a figure that has 0 tracked markets, an implausible volume/OI ratio, a conflicting second source, stale data or a jump above 5x. Open interest (Dec 5) and volume (Dec 6) were read on different days, so there is no turnover ratio or volume ranking.

## 2026-12-05

- **New section: Launchpads.** `/docs/launchpads/` compares 8 token launchpads (clanker, Flap, Meteora DBC, Montra, Pons, pump.fun, Raydium LaunchLab, StonkFun) by chain, launch model, cost to create, trading fee, creator share, graduation, US access and token, read from each launchpad's own docs on 2026-12-05. Picked from the largest by fees in DefiLlama's Launchpad category (selection only). No scores. Each launchpad has an empty affiliate slot in `outbound-links.json`. Added to the footer, sitemap, `llms.txt` and the freshness check; not to the top nav, which is full at 1280 wide.
- **New section: Lending.** `/docs/lending/` compares 15 crypto lenders: 8 DeFi protocols (the largest by amount borrowed in DefiLlama's lending category, used for selection only) and 7 centralised lenders from Google search suggestions. Columns: type, chains, collateral, what you borrow, rate type, LTV for a named market, who holds the collateral, US access and token, read from each lender's own pages on 2026-12-05 (Coinbase's from its help text in search results). No scores. Each lender has an empty affiliate slot in `outbound-links.json`. Added to the nav, footer, sitemap, `llms.txt` and the freshness check.
- **Software wallet articles matched to search demand.** From the 12-05 keyword research (Google Suggest: "how to set up crypto wallet", "metamask vs coinbase", "best self custody wallet"): the setup guide is now "How to Set Up a Crypto Wallet", with a quick answer and an FAQ on exchange and app accounts; Coinbase Wallet vs MetaMask adds how MetaMask differs from a Coinbase exchange account; Best Ethereum Wallet is titled as self-custody picks. `llms.txt` entries resynced.
- **Category page titles match search terms.** The titles and meta descriptions of the software wallet, hardware wallet, card, ramp and perp DEX pages now name the brands and phrases people search for (12-05 keyword research: MetaMask vs Rabby/Phantom/Trust, Trezor vs Ledger vs Tangem, crypto debit/credit/business cards, cash out crypto, Hyperliquid/Lighter/Aster/dYdX). The card page title is now "Crypto Card Comparison", since the table lists debit cards as well as credit cards. `llms.txt` titles resynced.
- **New article: Hyperliquid vs Lighter vs Aster vs dYdX.** Compares four perp DEXes by fee, the cost of a $10,000 market order, open interest, leverage, chain and US access, from the Perp DEX table (read 2026-12-05). Linked to `/docs/perp-dexes/`.
- **Articles matched to search demand.** From the 12-05 keyword research (Google Suggest, Google Trends): the on-ramp article adds an off-ramp section and a "how do I cash out crypto to my bank" answer; the crypto card article adds business cards (Meow, Reap, Slash); hardware vs software wallets now uses the cold and hot wallet terms people search for; Trezor vs Ledger adds Trezor vs Tangem. `llms.txt` entries resynced.
- **New section: Perp DEXes.** `/docs/perp-dexes/` compares 20 perpetual futures DEXes by chain, model, taker and maker fee, BTC max leverage, collateral, US access, token and open interest. The venue list and open interest come from PerpDexList (credited and linked on the page); fees, leverage and access rules come from each venue's docs, read 2026-12-05. Venue links are plain, and each venue has an empty affiliate slot in `outbound-links.json`. Added to the nav, footer, sitemap, `llms.txt` and the freshness check.
- **An affiliate slot for every product row.** `outbound-links.json` now has an entry, link off, for each product in the comparison tables (89 added, 140 total; discontinued rows and GitHub-hosted projects included, GitHub ones keyed by repo path). The product link in the first column of the comparison tables on `/docs/<category>` pages now uses the same link component as Explore, so a tracking link added later reaches those rows too; links without one keep their UTM tag and GA outbound event. A test fails if a table row has no entry.
- **Data refresh.** Rechecked card, ramp, QR and wallet data. Marked 1inch Card discontinued, updated issuer-backed terms and card freshness, and regenerated scores. Hardware prices were unchanged.
- **New article: Trezor Safe 5 vs OneKey Pro 2.** Compares the two devices by score, table price, connectivity and verifiable firmware. It is linked from Trezor vs Ledger and Most Secure Hardware Wallet.
- **Link and article cleanup.** Updated links to `metamask.com` and `7702beat.eth.sh`. Aligned article feature labels, recommendations, comparison counts and score references with the tables.

## 2026-12-04

- **Affiliate links, switched off.** `frontend/src/lib/outbound-links.json` lists the vendors whose links could earn a commission. Every link is still the plain official one. When a tracking link is added, the product link is labelled "paid link", gets `rel="sponsored noopener"`, and a disclosure line appears. Scores and ranks never read the file. Product clicks are counted from the site's own access log, without cookies or identifiers. How it works: `docs/AFFILIATE_LINKS.md`. About and the home page no longer say "no tracking": the site uses Google Analytics.
- **Sponsor slots, empty.** Product pages, Explore and articles each have one slot for a text link labelled "Sponsor". An unsold slot shows nothing. No ad scripts.

## 2026-11-21

- **Licence.** Wallet Radar is now licensed under the Business Source License 1.1 (`LICENSE`): source available, not open source. No Additional Use Grant; each version changes to Apache License 2.0 on 2030-11-21 or four years after it is first publicly distributed under BUSL-1.1, whichever comes first. README, frontend README and About updated. CONTRIBUTING has ground rules, the pre-PR checks and the licence of contributions.

## 2026-11-20

- **Licence.** Wallet Radar is source available, not MIT: all rights reserved, not open source. README, frontend README, About, Data Sources and the site footer now say so. No licence file yet.

## 2026-10-18

- **Refactors and fixes.** Weekly refresh no longer writes `*ACTIVITY_STATUS.md` reports to the repo root (step summary only; JSON files still committed). One shared markdown-table parser (`frontend/src/lib/table-parse.js`) for `sync_table_scores.js`, the smoke test and the OG generator. Fonts are self-hosted (`frontend/src/app/fonts/`), so the build no longer depends on Google Fonts; †, ₹ and Δ now use the fallback font. Arculus added to the merchant feed (59.76 USD) and its stale 403 note fixed.

## 2026-10-17

- **UNVERIFIED pass 3.** Rainbow Tx Simulation ❌ -> ⚠️ (mobile app calls backend simulation for dapp requests), score 64 -> 69, Rec ⚪ -> 🟢 (software: 17 ⚪, 9 ranked, 5 🟢). Arculus price ~$100 -> ~$60 (sale; list $99), score 39 -> 41, still 🔴. Sequence audit year 2024 -> 2026. Brave Tx Sim confirmed ❌. Unresolved items stay in `docs/VERIFICATION.md`.
- **Card watchlist fold-in.** 6 rows added (Gate US, Gate intl, MEXC, Pionex, Square, Orbi) from the 2026-10-17 verification; unverified fields left TBD or marked secondary. Cards now 63 (29 🟢 / 16 🟡 / 18 🔴); Jupiter and Gnosis Pay 🟡 -> 🟢, Binance, Fold and Ledger CL 🔴 -> 🟡 from the score sync. Sweep log in `CRYPTO_CARDS_DETAILS.md`.
- **Repo cleanup.** Built pages: 206 -> 209 (196 real pages plus 13 redirect stubs) (every removed URL still resolves); the sitemap went 198 -> 195 and gained the 8 QR pages. DETAILS docs now render inside `/docs/<category>/#details`; `/docs/glossary/` redirects to `/glossary/`; 6 thin articles became 2 (`best-ethereum-wallet` sections, `wallet-setup-guide`). Root `*.md` 20 -> 5: tables and DETAILS moved to `data/tables/`, site pages to `docs/site/`. Hand-copied score tables removed from DETAILS (the main tables are the single source); `HARDWARE_WALLET_COMPANIES.md` became a generated section. Tests 20 files/271 cases -> 17/127, with an internal link check in CI. Dead code, `sharp`, `recompute_scores.py` and the Twitter-card validator removed. Redirect mechanism: `docs/REDIRECTS.md`; `out/amplify-redirects.json` is for the Amplify console after the repoint. GitHub deep links to the old root file paths moved (GitHub has no file redirects).
- **Table freshness check.** `scripts/check_freshness.js` reports each table's age against the "Last Updated" line.

- **Cards compare earnings estimate.** The cards comparison has monthly-spend and % spent-abroad inputs and an "Est. net per year" range (best case vs conservative) from the headline Cashback, Annual Fee and FX cells; headline rates only, no caps, tiers or staking, none for discontinued cards, "Not computable" when a cell is TBD. Cards can also be sorted and filtered by last-verified age, and the comparison shows and exports the last-verified date. Max cashback now parses decimals (1-1.5% is 1.5).
- **Second data-integrity pass (software, hardware, ramps/QR).** Software: Trust 75 -> 82 (Tx Sim and Scam re-read), Ledger Live 61 -> 66, Rabby/MetaMask audit lists, Phantom ~$268M, Gem CertiK; Coinbase Wallet row kept (renamed back from Base App 2026-09-10). Hardware: BitBox02 EUR 149, Nova EUR 175, Cypherock $179, imKey $109.99, Keycard link; Jade Core and OneKey Pro 2 added (43 rows). Ramps/QR: Stripe and Coinbase onramp doc links, Alchemy Pay mark removed, Flexa "112 payment currencies across 19 network labels", MERCHANT_FEED workflow claim corrected. Details in `SOFTWARE_WALLETS_DETAILS.md` (Recheck log) and `docs/VERIFICATION.md`.
- **External link auditor.** `scripts/check_external_links.js` (ok / moved / blocked / broken) plus a monthly read-only workflow, `.github/workflows/external-links.yml`.
- **Amplify diagnosis.** `docs/AMPLIFY_DIAGNOSIS.md`: the app still builds the old monorepo; repointing it is a console step.
- **Crypto cards market sweep.** 5 rows added with unstated fields left TBD: Ledger CL Card, Xplace Platinum, COCA, Oobit, Deblock. Wirex (legacy app discontinued for EEA 2026-09-30), Gnosis Pay (cashback ended 2026-09-30, secondary) and Plutus (status to Verify) updated. Payy, Amp Pay, CryptoSpend and Wirex links fixed. Sources and watchlist: `CRYPTO_CARDS_DETAILS.md` (Market sweep) and `docs/MARKET_SWEEP_2026-10-17.md`.
- **Cards UI.** Each card shows a last-verified date (`data/card-verification.json`) with a stale badge after 60 days; the Region filter matches multi-region cards; new Discontinued preset. Lava Card added. Weekly re-sweep runbook in `docs/CARD_RESWEEP_RUNBOOK.md`.

## 2026-10-15

- **Data recheck, all categories.** Software wallets, hardware wallets, crypto cards, ramps and QR providers were re-fetched from primary sources. Scores were regenerated by script. Per-change table with sources and the UNVERIFIED list: [docs/VERIFICATION.md](https://github.com/chimera-defi/walletradar/blob/main/docs/VERIFICATION.md).
- **Software wallets.** Daimo marked discontinued (repo archived 2026-02-18). imToken and Block Wallet marked inactive. Argent and Block Wallet licences changed to source-available. Status moved to `status-app`.
- **Hardware wallets.** 6 rows added: ColdCard Mk5, ColdCard Q, Jade Plus, Passport Core (discontinued), Passport Prime, SafePal X1. Prices rechecked against official stores.
- **Crypto cards.** 3 cards added: Bleap, Tangem Pay, Phantom Cash Card. Ready, Cypher and Solflare marked discontinued or paused. Gnosis Pay marked winding down.
- **Ramps and QR.** Coinbase Pay coverage and fee corrected. BitPay and NOWPayments fees corrected. Ramp URL updated.
- **Docs consolidated.** `SEO_IMPLEMENTATION`, `VERIFICATION_NOTES`, `COMPETITORS_AND_SOURCES` and `MALWARE_ALERT_HANDOFF` moved or merged into `docs/` (`SEO_IMPLEMENTATION.md`, `VERIFICATION.md`, `SECURITY_INCIDENT_PORKBUN.md`). Legacy score narratives removed from `SOFTWARE_WALLETS_DETAILS.md` and `HARDWARE_WALLETS_DETAILS.md`. Article scores now match the tables.
- **Open items closed.** `IMPROVEMENTS_RECOMMENDED.md` and `EXTRACT_STUB_PLAN.md` items were resolved or marked won't-do per the parity review; remaining won't-do items are listed in `docs/VERIFICATION.md`.
- **UI pass and new article** "How Wallet Radar works" (separate PR).
- **Tooling.** `__pycache__/` is ignored; the tracked `.pyc` was removed.

---

## Tooling

| Date | Area | Change | Details |
|------|------|--------|---------|
| Oct 10, 2026 | **data** | Sidecar attributes (schema + sourced values) | `data/attributes.schema.json` and `data/attributes.json` add bug bounty, reproducible build, chain verification (wallets) and card network, KYC requirement (cards) as unscored, per-value-sourced data; no table columns or scores changed. `tests/attributes.test.ts` validates them. |
| Oct 10, 2026 | **scripts** | MiCA CASP check; GitHub token/tag/licence support | `verify-ramps.py` reports ESMA MiCA CASP register status per ramp (report-only, degrades gracefully offline). `refresh-github-data.sh` uses `GITHUB_TOKEN`/`GH_TOKEN`, falls back to `/tags` when `/releases/latest` is 404, and adds licence/archived/pushed/last-release fields. |

---

## Crypto Cards

### Custody Recheck (June 14, 2026)

Verified crypto-card custody labels against official provider sources with delegate-agent research plus local source checks.

| Date | Card | Change | Details |
|------|------|--------|---------|
| Oct 10, 2026 | **Bitpanda Card, Cypher Card** | Added (Cypher inactive) | Issuer pages only: Bitpanda (Exch, euro area, 1%), Cypher acquired by Nium, cards closed 2026-08-08. Bleap (funding path/custody unconfirmed), Tangem Pay, Ledger CL, Oobit, SafePal, Exa, Holyheld not added (custody/region unconfirmed). Coinbase One Card unverified (403). |
| Oct 10, 2026 | **Cards (48 rows)** | Issuer-source verification | See Verification Log in CRYPTO_CARDS_DETAILS.md. Custody: 1inch, CoinJar → 📋 CeFi (Fuse stays Self, unverified); OKX → 🏦 Exch; KAST CeFi re-confirmed (ToS 2026-07-07). Ethena Pay added (live beta); Ready (reported shutdown) and Spendly marked inactive; Amp Pay status unverified; KAST cashback 1.5-3% (12% is the Reserve balance rate). |
| Jun 14, 2026 | **KAST** | Custody 🔐→📋, Score 82→76 | **MAJOR FIX:** Official KAST terms say transferred virtual assets are sold to KAST and managed through a custodian for KAST, not held self-custodially for the user. |
| Jun 14, 2026 | **CryptoSpend / Wayex** | Custody 🔐→📋, Score 79→72 | Wayex materials describe the default app wallet as custodial; optional self-custody does not make the card/app spending model self-custodial. |
| Jun 14, 2026 | **Spendly** | Custody 🔐→📋, Score 78→71 | Official Spendly terms describe crypto top-ups and prepaid card loading without self-custody or user-key control. Conservative label changed to CeFi/prepaid custody. |
| Jun 14, 2026 | **Jupiter Card** | Custody 🔐→📋, Score 80→73 | Official Jupiter docs say wallet funds remain non-custodial, but Spend/card balances are managed by regulated financial partners. |
| Jun 14, 2026 | **Bitget Wallet Card** | Custody 🔐→📋, Score 62→56 | Official card terms authorize program access/liquidation of wallet assets for card transactions; DCS prepayment terms are not user-custody. |
| Jun 14, 2026 | **OKX Card** | Custody 🏦→🔐, Score 56→64 | Official OKX Card / OKX Pay docs say stablecoins remain in the user's wallet until purchase. |
| Jun 14, 2026 | **Nummus Wallet Card** | Kept 📋, Score 44 | Second-pass review found non-custodial wallet integration, but card issuance and spend are governed by external financial service providers. |
| Jun 14, 2026 | **Wirex Card** | No change | Self-custody evidence maps to Wirex One / Wirex BaaS rather than the existing legacy Wirex Card row, so the table keeps Wirex as CeFi pending a product split/migration. |
| Jun 16, 2026 | **Custody taxonomy** | Terminology refinement | Kept the three existing custody buckets but clarified that they classify the card spend path: self-custody until authorization, exchange account custody, or CeFi/card-platform custody. |

### Regional Availability Updates (January 7, 2026)

Major regional availability changes discovered through browser automation verification:

| Date | Card | Change | Details |
|------|------|--------|---------|
| Jan 7, 2026 | **Gnosis Pay** | Region 🇪🇺→🌍 | **MAJOR UPDATE:** Expanded from EU/UK to Global. Now supports: EEA, UK, Brazil, Argentina, Mexico, Colombia, Philippines, Thailand, Japan, Singapore. Verified via gnosispay.com. |
| Jan 7, 2026 | **Binance Card** | Region 🌍→🇧🇷 | **MAJOR UPDATE:** Now Brazil-only (was listed as "Global*"). Website explicitly states "Currently we support: Brazil." FX fee is 1-2%. |
| Jan 7, 2026 | **Hi Card** | Status ⚠️ | Website shows 2021-2022 copyright, card product status uncertain. Needs manual verification. |
| Jan 7, 2026 | **Wirex Card** | URL Fix | Main domain (wirexapp.com) works, /card URL returns 404. Up to 8% Cryptoback™ confirmed. |
| Jan 7, 2026 | **Crypto.com US** | NEW Product | Now has Visa Signature® Credit Card with different tier structure (1.5% free → 6% with $500k stake). Monthly fee options available. |
| Jan 7, 2026 | **Plutus Card** | URL Note | Main domain (plutus.it) works, /card URL returns 404. 3% base, up to 9% confirmed. |
| Jan 7, 2026 | **Ready Card** | Verified | 3% cashback, self-custody, zero FX fees confirmed. Previously Argent brand. |
| Jan 7, 2026 | **1inch Card** | Verified | Prepaid Mastercard powered by Crypto Life (CL), issued by Monavate, FCA-authorized. |
| Jan 7, 2026 | **Mode Card** | Status ❌ | **LIKELY DEFUNCT**: modeapp.com unreachable (timeout). Note: mode.com is different company. Marked as strikethrough. |
| Jan 7, 2026 | **Gemini Card** | Status ✅ | Verified working: up to 4% crypto back, no annual fee, issued by WebBank. |
| Jan 7, 2026 | **Bybit Card** | Status ⚠️ | HTTP2 errors on all URLs - may be geo-restricted. Cannot verify from current location. |
| Jan 7, 2026 | **Swissborg Card** | Status ⚠️ | Website navigation issues, /card page returns 404. Card product may be discontinued. |

**Verification Method:** Playwright browser automation with Chromium. All data verified from official websites January 7, 2026.

### Early 2026 summary

- Jan 2026: all 27 cards rescored from website data. Cashback rates corrected for Ready Card (3%, not 10%), Binance Card (3%, not 8%) and Nexo Card (2% max). Crypto.com Visa dropped to 41 (base tier has 0% cashback). Per-card score deltas of that pass are superseded by later rechecks; see git history.
- Jan 2026: added the Custody column (🔐 Self, 🏦 Exch, 📋 CeFi) and a +3 non-custodial scoring bonus. EtherFi Cash verified (2-3% cashback, $0 annual fee, 1% FX fee, non-custodial).

---

## Software Wallets (EVM)

| Date | Wallet | Change | Details |
|------|--------|--------|---------|
| Oct 10, 2026 | **Bitget Wallet, Gem Wallet, Mt Pelerin (Bridge Wallet), NuFi, PillarX, Zeus** | ADDED (partial data) | Listed in WalletBeat but missing here. Only fields sourced from WalletBeat (pinned commit in DATA_SOURCES.md), official repos or official sites are filled; the rest is `TBD`/`?`. Scores are computed by `sync_table_scores.js` and treat `TBD` as the lowest-signal value, so they are lower bounds. Skipped: Base App (same product as the Coinbase row, formerly Coinbase Wallet), Elytro (official site returns 402 DEPLOYMENT_DISABLED on 2026-10-10). Sources: docs/VERIFICATION.md. |
| Dec 2025 | **API Column** | NEW | Added "API" column to track backend/API openness (separate from client code license). Categories: ✅ Open (self-hostable, e.g., Safe has 8+ open services), 🌐 Public (no auth, e.g., Rabby/DeBank API), ⚠️ Partial (uses providers like Infura/Alchemy), ❌ Closed (proprietary). Safe leads with fully open backend; Rabby has public API but proprietary code. Updated types, parser, and all tables. |
| Dec 2025 | **Devices** | Verified & corrected | Added ⚡ emoji for browser proxy (Frame-style). Fixed Wigwam (📱🌐→🌐, no mobile app), Block Wallet (📱🌐→🌐, no mobile app), Safe (🔗→📱🔗, has mobile). Updated Core column accordingly: Wigwam ✅→❌ (score 62→58), Block ✅→❌ (score 25→10). Added "Desktop App Wallets (Frame-like Architecture)" section |
| Dec 2025 | **Ambire** | Status ⚠️→✅, Score 55→62 | Activity verified Dec 10, 2025 (v5.32.2 release); GitHub metrics: 60 stars, 1 issue, 1.7% ratio. Still browser-only (Core: ❌) - mobile apps planned but not released |
| Dec 2025 | **Kohaku** | ADDED (Score 45, 🔴 Avoid) | ethereum/kohaku-extension is a stale fork of Ambire v5.18.0 under Ethereum Foundation (last commit Aug 2025); marked with ∆ to indicate fork status. Note: ethereum/kohaku (main repo) is privacy tooling (privacy-pools, railgun), not a wallet |
| Dec 2025 | **Wigwam** | Status ⚠️→✅, Score 52→62 | Resumed development Dec 11, 2025; Activity score 5→15 |
| Dec 2025 | **Taho** | Status ⚠️→✅, Score 40→50 | Resumed development Dec 5, 2025; Activity score 5→15 |
| Dec 2025 | **All Wallets** | GitHub metrics refresh | Updated stars, issues, ratios for all 25 wallets (Dec 15-16, 2025 data) |
| Dec 2025 | **Documentation** | Structure cleanup | Removed artifact files (walletconnect-wallet-research.md, HARDWARE_WALLET_RESEARCH_TASKS.md, PR_INFO.md); consolidated into unified docs |
| Dec 2025 | **Documentation** | Developer guidance added | Added EIP-7730 (Clear Signing) documentation, Integration Best Practices (12 practices), Stability Maintenance section |
| Dec 2025 | **Documentation** | Developer guidance added | Added Desktop-Mobile Sync note, Clear Signing & Safety Features section |
| Dec 2025 | **All** | Major scoring revision | Added Core, Rel/Mo, RPC columns; prioritize mobile+extension |
| Dec 2025 | **MetaMask** | Score 78→68 | ~8 rel/mo penalized in stability scoring |
| Dec 2025 | **Trust** | Score 73→85 | Promoted for stability (~3 rel/mo) + core criteria |
| Dec 2025 | **Rainbow** | Score 70→82 | Promoted for code quality + core criteria |
| Dec 2025 | **Safe** | Score 65→58 | Penalized: no browser extension (core criteria) |
| Dec 2025 | **Enkrypt** | Score 65→55 | Penalized: no mobile app (core criteria) |
| Dec 2025 | **Safe** | Score 100→65, Rec 🟢→🟡 | Web app only, not for daily dev testing |
| Dec 2025 | **MetaMask** | Score 81→78, Rec 🟡→🟢 | Most compatible for testing |
| Dec 2025 | **imToken** | Status ✅→❌ | No commits for 180 days |
| Dec 2025 | **Scoring** | Revised methodology | Added "Usability" weight for browser extensions |
| Dec 2025 | **All** | Added EIP Support Matrix | EIP-712, EIP-2612, EIP-4337, EIP-5792, EIP-7702 |
| Dec 2025 | **All** | Added Gas Estimation section | Transaction preview quality comparison |
| Dec 2025 | **All** | Added Mobile Deep-linking | Universal links, custom schemes |
| Dec 2025 | **All** | Added WC v2 column | WalletConnect v2 support (v1 deprecated) |
| Dec 2025 | **All** | Added Developer Experience | Docs, SDKs, error messages quality |
| Dec 2025 | **Ledger Live** | Added | Hardware wallet companion (score 68) |
| Dec 2025 | **Sequence** | Added | Smart contract wallet for gaming (score 62) |
| Dec 2025 | **Uniswap** | Added | DeFi-focused mobile wallet (score 55) |
| Dec 2025 | **All** | Added Score column | 0-100 weighted scoring system |
| Dec 2025 | **All** | Added Funding column | Business model sustainability ratings |
| Dec 2025 | **All** | Added Tx Sim, Scam columns | Security feature tracking |
| Dec 2025 | **Trust** | Updated Audits | Confirmed Sep 2023 audit in GitHub repo |
| Nov 2025 | **Coinbase SDK** | Status → ⚠️ Slow | No commits since Jul 2025 |
| Dec 2025 | **Trust** | EIP-7702 support added | Account: EOA → EOA+7702 ([source](https://beincrypto.com/trust-wallet-ethereum-eip7702-support/)) |
| Dec 2025 | **OKX** | EIP-7702 verified | Account: EOA → EOA+7702, added to EIP matrix ([source](https://web3.okx.com/help/okx-wallet-to-support-eip-7702)) |
| Dec 2025 | **All** | EIP-7702 section added | Dedicated section with Pectra upgrade info and dev resources |
| Nov 2025 | **Taho** | Status → ⚠️ Slow | No commits since Oct 2025 |
| Nov 2025 | **Block Wallet** | Status → ❌ Inactive | No commits since Nov 2024 (1 year) |
| Nov 2025 | **Frame** | Status → ❌ Inactive | No commits since Feb 2025 |
| Nov 2025 | **Argent-X** | Status → ❌ Inactive | No commits since Mar 2025 |
| Nov 2024 | **Initial** | Document created | Original 18-wallet comparison |

---

## Hardware Wallets (Cold Storage)

| Date | Wallet | Change | Details |
|------|--------|--------|---------|
| Nov 19, 2026 | **ERA Wallet** | ADDED (vendor-submitted) | Submitted by the vendor (PR #168), checked by maintainers against the official site, GitHub org and Keylabs audit. Funding set to the sourced 1inch DAO grant (terminated Oct 2024, settled by DAO vote Mar 2026) instead of VC; firmware noted as source-available (BUSL-1.1); score 70 🔴 (Inactive) |
| Oct 10, 2026 | **Firefly, imKey Pro** | ADDED (partial data) | Listed in WalletBeat but missing here. Only sourced fields filled (official sites, official repos, WalletBeat pinned commit); unknown fields are `TBD`. Scores are generated and are lower bounds. Sources: docs/VERIFICATION.md. |
| Oct 10, 2026 | **Ledger Stax, Tria, Bybit Card** | RATING SHIFT (percentile) | Recommendation bands are percentile-based over all rows, so adding low-scoring partial-data rows moved Ledger Stax 🔴→🟡 (hardware), Tria 🟢→🟡 and Bybit Card 🟡→🔴 (cards) with no change to their own data. Partial-data rows are NOT excluded from the percentile base (simplest honest option; excluding them would diverge the generator and frontend); they carry a visible "partial data" flag. Firefly Founded set to TBD (repo-date proxy), score 57→55. |
| Dec 2025 | **Keycard Shell** | Added | Modular air-gapped hardware wallet with secure element, duress PIN, water/dust resistant, fully open source (score 91 🟢) |
| Dec 2025 | **Documentation** | Structure cleanup | Consolidated hardware wallet comparison into single unified document |
| Dec 2025 | **Blockstream Jade** | Added | Open source Bitcoin hardware wallet (score 81) |
| Dec 2025 | **SeedSigner** | Added | DIY Raspberry Pi-based signing device (score 65) |
| Dec 2025 | **Specter DIY** | Added | DIY ESP32-based air-gapped signing device (score 72) |
| Dec 2025 | **Krux** | Added | DIY M5StickV-based signing device (score 67) |
| Dec 2025 | **Foundation Passport** | Status → ⚠️ Slow | Reduced activity (last commit Oct 2025) |
| Dec 2025 | **KeepKey** | Status → ❌ Inactive | No commits for 10 months (effectively abandoned) |
| Dec 2025 | **All** | Added Activity column | GitHub development status tracking |
| Dec 2025 | **All** | Added DIY wallet category | Self-build signing devices (SeedSigner, Specter DIY, Krux) |
| Dec 2025 | **All** | Scoring methodology | Security (25), Transparency (20), Privacy (15), Activity (15), Company (15), UX (10) |
| Dec 2025 | **Ledger** | Penalized | Ledger Recover capability violates cold storage principles (scores 55-57) |
| Dec 2025 | **Trezor Safe 5** | Added | New flagship model with touch color screen (score 94) |
| Dec 2025 | **Trezor Safe 3** | Added | Budget-friendly model with Secure Element (score 91) |
| Dec 2025 | **Keystone 3 Pro** | Added | Air-gapped wallet with triple Secure Element (score 91) |
| Dec 2025 | **Initial** | Document created | Hardware wallet comparison for Ledger alternatives |

---

## Crypto Credit Cards

| Date | Item | Change | Details |
|------|------|--------|---------|
| Dec 2025 | **Card set** | 17 to 27 cards | Added Ready (Argent), Bybit, OKX, KuCard, Kraken, Gnosis Pay, RedotPay, Hi Card, 1inch Card, Revolut. Monolith Card marked discontinued. |
| Dec 2025 | **Scoring** | Handicaps | -3 for exchange-custody cards; Human Suggestions adjustments of -20 to +5 for UX, verification and business support. |
| Dec 2025 | **Docs** | Consolidated | Deleted SCORING.md, RESEARCH_NOTES.md and BUSINESS_CARDS_SUMMARY.md; content merged into the main card files. |

---

## Documentation Structure

| Date | Change | Details |
|------|--------|---------|
| Dec 2025 | **Centralized changelog** | Moved changelog from individual files to central CHANGELOG.md |
| Dec 2025 | **Structure cleanup** | Removed artifact files, consolidated into two main pages + ancillaries |
| Dec 2025 | **Developer guidance** | Added Integration Best Practices and Stability Maintenance sections |

---

*For the latest wallet status updates, see [SOFTWARE_WALLETS.md](./data/tables/SOFTWARE_WALLETS.md) (Software), [HARDWARE_WALLETS.md](./data/tables/HARDWARE_WALLETS.md) (Hardware), and [CRYPTO_CARDS.md](./data/tables/CRYPTO_CARDS.md) (Credit Cards).*
