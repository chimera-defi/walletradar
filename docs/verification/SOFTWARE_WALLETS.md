# Software wallets verification log

Work log moved from `data/tables/SOFTWARE_WALLETS_DETAILS.md`. Not published on the site.

_Vendor re-check 2026-12-25: ENS sends confirmed for Rabby ([send-screen code](https://github.com/RabbyHub/Rabby/blob/develop/src/ui/views/SelectToAddress/components/EnterAddress.tsx)), Ledger Live ([Ledger post, 2023](https://www.ledger.com/blog/ledger-now-supports-ens-domain-adresses)), 1inch ([blog](https://1inch.com/blog/post/ens-domains)), Block ([code](https://github.com/block-wallet/extension/blob/master/packages/ui/src/util/searchEns.ts)) and Ownbit ([Ownbit's own answers](https://github.com/ethereum/ethereum-org-website/issues/16404)). Chains: Brave added Polkadot ([post](https://x.com/brave/status/2097371045602709890)); MEW Mobile added [Bitcoin](https://www.mewtopia.com/how-to-import-btc-from-coinbase-wallet-to-mew-mobile/) and [Solana](https://www.mewtopia.com/how-to-import-sol-from-phantom-to-mew-mobile/); Phantom's list is from its [supported-networks page](https://help.phantom.com/hc/en-us/articles/41372840389651-Supported-networks-chains-in-Phantom). Safe's backend code committed since 2026-02-17 is [FSL-1.1](https://github.com/safe-global/safe-transaction-service/blob/main/LICENSE), so API is ⚠️ Partial. Zerion has a [keyed public API](https://developers.zerion.io/) and [Tron on iOS](https://help.zerion.io/en/articles/8186606-supported-networks-on-zerion). Hardware: [Mt Pelerin](https://beta.walletbeat.eth.limo/mtpelerin/) and [PillarX](https://walletbeat.eth.limo/pillarx/) none; Bitget Wallet [Keystone only (2023 post)](https://web3.bitget.com/en/academy/bitget-wallet-adds-support-for-hardware-wallet-keystone-newbie-import-tutorial). Also [Kohaku README](https://github.com/ethereum/kohaku-extension) (Sepolia only) and [Ownbit chains](https://ownbit.io/en/docs/reference/supported-chains/)._

Activity Status Details (re-checked October 15, 2026; statuses matched to the main table December 25, 2026)

## Re-check 2026-12-05

Research recorded 10 checks across 10 software-wallet rows. Two checks were blocked: Rainbow (empty JS blog and HTTP 404 on its learning site) and PillarX (empty JS app and HTTP 403 on Pillar's site).

- **Phantom** deprecated Sui and Monad. Both were removed from its chain footnote. [Phantom updates](https://docs.phantom.com/updates), read 2026-12-05.
- **Frame** says the wallet is deprecated, and its repository is archived and read-only. The row stays inactive. [Frame](https://frame.sh/) and [floating/frame](https://github.com/floating/frame), read 2026-12-05.
- **Gem Wallet** reports support for 100+ blockchains. The cell now reads Multi-chain and retains the partial-data label. [Gem Wallet](https://gemwallet.com/), read 2026-12-05.
- **Lead not applied:** The [Mt Pelerin](https://www.mtpelerin.com/) site check returned HTTP 404. No Bridge Wallet change was verified.

## Fact check 2026-12-24

Changes to the tables in this pass, each with its source (read 2026-12-24 unless noted).

- **Ambire:** mobile app for iOS and Android ([blog](https://blog.ambire.com/ambire-turns-5/), [app post](https://blog.ambire.com/ambire-mobile-app-v2/)); Safe accounts ([help](https://help.ambire.com/en/articles/13714187-what-is-ambire-wallet)); Keystone by QR ([help](https://help.ambire.com/en/articles/14612715-how-to-connect-ambire-wallet-to-keystone)).
- **MetaMask:** MetaMask says simulations and security alerts are on by default ([simulations](https://support.metamask.com/manage-crypto/transactions/simulations/), [alerts](https://support.metamask.com/configure/wallet/security-alerts/), read 2026-12-25). This replaces the 2026-10-17 "unverified" note on MetaMask Tx Sim.
- **Trust:** the homepage says 80+ blockchains ([trustwallet.com](https://trustwallet.com/)); wallet-core was archived on Dec 21, 2026 ([repo](https://github.com/trustwallet/wallet-core)).
- **Brave:** ENS resolution ([wiki](https://github.com/brave/brave-browser/wiki/ENS-offchain-lookup)); Cardano on desktop, Zcash and Filecoin ([blog](https://brave.com/blog/cardano-in-brave-wallet/)).
- **Phantom:** testnet mode ([help](https://help.phantom.com/articles/5997313271699)).
- **Uniswap:** iOS, Android and Chrome ([wallet.uniswap.org](https://wallet.uniswap.org/)); ENS ([ENS case study](https://ens.domains/ecosystem/uniswap)).
- **Taho:** ENS names in the send page ([source](https://raw.githubusercontent.com/tahowallet/extension/main/ui/pages/Send.tsx)); swap fees go to the community ([blog](https://blog.taho.xyz/introducing-tally-swaps/)).
- **Zerion:** pre-signing simulation, not on every network ([help](https://help.zerion.io/en/articles/8245364-transaction-simulation)); Blockaid phishing checks ([help](https://help.zerion.io/en/articles/8361035-phishing-protection)).
- **Status:** desktop downloads ([status.app](https://status.app/)).
- **Exodus:** support for the Web3 Wallet browser extension ended on 1 October 2026 ([Exodus support](https://www.exodus.com/support/en/articles/8598807-support-for-exodus-web3-wallet-browser-extension-has-ended)).
- **Sequence:** part of Polygon's Open Money Stack ([sequence.xyz](https://sequence.xyz/), [acquisition announcement](https://polygon.technology/blog/polygon-labs-to-acquire-coinme-and-sequence-to-offer-regulated-stablecoin-payments-in-the-u-s)).
- **imToken:** app release on 2026-12-23, naming TRON and TON ([App Store data](https://itunes.apple.com/lookup?id=1384798940)); universal link domain connect.token.im ([docs](https://imtoken.gitbook.io/developers/products/universal-links)).
- **PillarX:** the vendor says the wallet remains available until February 8, 2027, at 12:00 UTC; move assets out before then ([announcement](https://blog.pillarx.app/pillarx-wallet-closes-on-8-february-2027-what-you-need-to-know/), 2026-12-08).
- **NuFi:** Bitcoin, Solana, Cardano and Flow ([store listing](https://chromewebstore.google.com/detail/nufi/gpnihlnnodeiiaakbikldcihojploeca)).
- **Bitget Wallet:** Bitcoin and 130+ blockchains ([store listing](https://chromewebstore.google.com/detail/bitget-wallet-formerly-bi/jiidiaalihmmhddjgbnbgdfflelocpak)); phishing alerts, per the vendor ([security page](https://web3.bitget.com/en/about/security-technology)).
- **1inch:** Ledger, Solana and scam protection, per the vendor ([wallet page](https://1inch.com/wallet/), [App Store](https://apps.apple.com/us/app/1inch-defi-crypto-wallet/id1546049391)).
- **Mt Pelerin:** Bitcoin, Lightning, Tezos, ENS and a preview before approval ([App Store](https://apps.apple.com/us/app/bridge-wallet-bitcoin-crypto/id1481859680)).
- **Gem Wallet:** scam checks before transactions ([post](https://gemwallet.com/learn/gem-wallet-integrates-hashdit-and-goplus-scam-protection-before-every-transaction/)); Cure53 audit October 2026, hardware wallets "coming soon" ([security page](https://gemwallet.com/security/)).
- **Argent:** link moved to the Ready X page ([ready.co/ready-x](https://www.ready.co/ready-x)); extension updated Dec 9, 2026 ([store](https://chromewebstore.google.com/detail/ready-x-starknet-wallet/dlcobpjiigpikoobohmabehhmhfoodbb)).
- **Daimo:** the old app is shutting down ([README](https://github.com/daimo-eth/daimo#readme)); the company sells a stablecoin ramp ([daimo.com](https://daimo.com/)).
- **Frame:** no longer maintained ([frame.sh](https://frame.sh/)), so it left the privacy "Best" list.
- **Zeus:** local simulation per its [README](https://github.com/greekfetacheese/zeus#readme).
- **Block:** ethereum.org reports that it has shut down ([pull request](https://github.com/ethereum/ethereum-org-website/pull/19495), 2026-10-15).

## Recheck log (2026-10-17)

Primary sources fetched in this pass. Anything not listed here keeps its 2026-10-15 value.

| Item | Result | Source |
|------|--------|--------|
| Coinbase Wallet / Base App | Name unchanged. Base App was renamed back to Coinbase Wallet on 2026-09-10; wallet.coinbase.com and base.app both show "Coinbase Wallet". Row kept, URL now wallet.coinbase.com (coinbase.com/wallet returns 403 to bots). The rename is reported by The Block (Sep 10, 2026) and Crowdfund Insider (Sep 11, 2026), which embeds the official @coinbasewallet post "Base App is now Coinbase Wallet". | https://wallet.coinbase.com/, https://base.app/, https://theblock.co/news/defi/2026-09-10-coinbase-rebrands-base-app-back-to-coinbase-wallet-after-just-over-a-year-as-social-experiment-falls-short-414115 |
| Trust Tx Sim / Scam | Tx Sim ❌ -> ⚠️ (built-in simulation, supported networks only, list not published); Scam ⚠️ -> ✅ (destination screening against scam and drainer databases). Published Aug 13, 2026. | https://trustwallet.com/blog/security/how-trust-wallet-security-scanner-works |
| Ledger Live Tx Sim | ❌ -> ⚠️: Transaction Check simulates EVM transactions, opt-in, needs a Ledger device. App is now branded Ledger Wallet (ex. Ledger Live). | https://www.ledger.com/academy/glossary/transaction-check, https://shop.ledger.com/pages/ledger-wallet |
| Rabby audits | Newest reports Oct 9, 2026 (Least Authority) and Aug 24, 2026 (SlowMist) for extension and mobile; unresolved/partial counts read from the PDFs. | https://github.com/RabbyHub/Rabby/tree/develop/audits/2026, https://github.com/RabbyHub/rabby-mobile/tree/develop/audits/2026 |
| MetaMask audits | Delegation framework has Cyfrin reports dated 10-26, 5-26, 4-26 and Diligence 4-25. Table cell year 2025 -> 2026. | https://github.com/MetaMask/delegation-framework/tree/main/audits |
| Gem Wallet audit | CertiK April 2026 confirmed. | https://github.com/gemwalletcom/wallet (README), https://gemwallet.com/ |
| Phantom funding | Series A $9M (Jul 2021) + Series B $109M (Jan 2022) + Series C $150M at $3B (Jan 16, 2025); cell shows ~$268M. | https://www.theblock.co/post/335305/phantom-wallet-raises-150-million-at-3-billion-valuation |
| Argent -> Ready | argent.xyz redirects to www.ready.co; the page does not state the rebrand, which is reported by secondary sources. Row kept as Argent (now Ready). | https://www.ready.co/ |
| Link fixes | 1inch.io/wallet -> 1inch.com/wallet; phantom.app -> phantom.com; okx.com/web3 -> web3.okx.com; ledger.com/ledger-live -> shop.ledger.com/pages/ledger-wallet; explorer.walletconnect.com -> walletguide.walletconnect.com; viem.sh/experimental/eip7702 -> viem.sh/docs/eip7702; consensys.io/privacy-policy -> metamask.io/privacy-notice; Rabby, OKX and Zerion privacy pages replaced. Enkrypt has no findable privacy page (404 on enkrypt.com/privacy-policy and /privacy), so the hyperlink was removed. | all HTTP 200 on 2026-10-17 except Enkrypt |

Pass 3 (2026-10-17, UNVERIFIED sweep):

| Item | Result | Source |
|------|--------|--------|
| Rainbow Tx Sim | ❌ -> ⚠️ (score 64 -> 69). The mobile app source calls the backend `simulateTransactions` / `simulateMessage` for dapp requests and shows simulated events and a scan result in `SignTransactionSheet`. Marked ⚠️, not ✅: supported networks are not published and the extension was not checked. Scam stays ⚠️ (the scan result is returned but its scope is undocumented). | https://github.com/rainbow-me/rainbow/blob/master/src/resources/transactions/transactionSimulation.ts, https://github.com/rainbow-me/rainbow/tree/master/src/features/dapp-request/screens |
| Brave Tx Sim | Confirmed ❌, no change. `kBraveWalletTransactionSimulationsFeature` is `FEATURE_DISABLED_BY_DEFAULT` in brave-core; the opt-in setting exists but the feature ships off. | https://github.com/brave/brave-core/blob/master/components/brave_wallet/common/features.cc |
| Sequence audit year | 2024 -> 2026. The v3 wallet contracts repo holds Certora (audit window 2026-04-29 to 2026-05-27), Code4rena (2025-10-07 to 2025-10-22), Consensys (April-May 2025) and Quantstamp (2025-07-08 to 2025-08-13); dates read from the PDFs. | https://github.com/0xsequence/wallet-contracts-v3/tree/master/audits |

**Unverified after this pass (old value kept):**
- MetaMask Tx Sim: support page says Ethereum mainnet only (search snippet, page not fetched in full); cell unchanged at ⚠️.
- Coinbase audits: the app has no public report; the separate smart-wallet contracts have public Cantina, Certora and Code4rena reports. Cell left at ❓ Priv for an owner decision.
- imToken privacy link (token.im/privacy): HTTP 403 Cloudflare challenge on 2026-10-17; returned 404 on 2026-12-25 and was replaced with the Privacy Policy section of imToken's official terms page ([tos-en.html#privacy-policy](https://token.im/tos-en.html#privacy-policy)).
- Private-repo wallets (OKX, Phantom, Zerion, Exodus, 1inch, Bitget, Mt Pelerin) and Rel/Mo for bursty or multi-product repos (Brave, Ambire, Ledger, Gem, Uniswap, Sequence, Trust, Rainbow, Safe, MEW, imToken, Enkrypt): unchanged. Release counts from the GitHub API over 90 days (Ambire 50, Ledger 34, Gem 84, Brave 100+) are not comparable with the table's Rel/Mo.
- HW, API, ENS columns and chain lists for all rows: not re-fetched.

**Link recheck (2026-12-25):** token.im/privacy returned 404 and now points to https://token.im/tos-en.html#privacy-policy; both support.metamask.io links redirected to their official support.metamask.com URLs and were updated; CoinGecko /en/wallets still returns 404 and was left unchanged pending an official replacement.

---

*Last updated: October 17, 2026 (Trust and Ledger Live security columns, Rabby and MetaMask audit dates, Phantom funding, GitHub metrics and external links re-checked; see the Recheck log). Earlier: October 15, 2026 (GitHub metrics, licences, activity and Rel/Mo re-checked against the GitHub API; Daimo archived Feb 18, 2026; Status moved to status-im/status-app, legacy repo archived Jul 22, 2026). Earlier note, December 16, 2025. Full wallet validation: Wigwam and Taho resumed active development; GitHub metrics refreshed for all 25 wallets. Kohaku (ethereum/kohaku-extension) added as an Ethereum-maintained Ambire-derived experimental wallet marked with ∆. Data from [WalletBeat](https://walletbeat.fyi), [awesome-eip-7702](https://github.com/fireblocks-labs/awesome-eip-7702), [7702 Beat](https://7702beat.eth.sh/), and GitHub API.*
