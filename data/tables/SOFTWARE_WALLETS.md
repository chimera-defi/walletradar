# Crypto Wallet Comparison for Developers

## Complete Wallet Comparison

| Wallet | Score | Core | Rel/Mo | RPC | GitHub | Active | Chains | Devices | Testnets | License | API | Audits | Funding | Tx Sim | Scam | Account | ENS/Naming | HW | Best For | Rec |
|--------|-------|------|--------|-----|--------|--------|--------|---------|----------|---------|-----|--------|---------|--------|------|---------|------------|-----|----------|-----|
| [**Rabby**](https://rabby.io/) | 86 | ✅ | ~4 | ✅ | [Rabby](https://github.com/RabbyHub/Rabby) | ✅ | <img src="/chains/eth.svg" width="16" title="EVM"> | 📱🌐💻 | ✅ | ✅ MIT | 🌐 Public | ⚠️ Mob | 🟢 DeBank | ✅ | ✅ | EOA+Safe | ⚠️ Import only | ✅ | Development | 🟢 |
| [**Trust**](https://trustwallet.com/) | 82 | ✅ | ~3 | ✅ | [wallet-core](https://github.com/trustwallet/wallet-core) | ✅ | <img src="/chains/eth.svg" width="16" title="EVM"><img src="/chains/btc.svg" width="16" title="Bitcoin"><img src="/chains/sol.svg" width="16" title="Solana"><img src="/chains/move.svg" width="16" title="Move"><img src="/chains/cosmos.svg" width="16" title="Cosmos"><img src="/chains/polkadot.svg" width="16" title="Polkadot">¹ | 📱🌐 | ✅ | ⚠️ Apache | ❌ Closed | ✅ 2023 | 🟢 Binance | ⚠️ | ✅ | EOA+7702 | ✅ Basic | ✅ | Multi-chain | 🟢 |
| [**MetaMask**](https://metamask.com/) | 80 | ✅ | ~5 | ✅ | [metamask-extension](https://github.com/MetaMask/metamask-extension) | ✅ | <img src="/chains/eth.svg" width="16" title="EVM"><img src="/chains/btc.svg" width="16" title="Bitcoin"><img src="/chains/sol.svg" width="16" title="Solana">⁵ | 📱🌐 | ✅ | ⚠️ Src-Avail | ⚠️ Infura | ✅ 2026 | 🟢 Consensys | ⚠️ | ⚠️ | EOA+7702 | ✅ Full | ✅ | Compatibility | 🟢 |
| [**Safe**](https://safe.global/) | 77 | ❌ | ~3 | ✅ | [safe-wallet-monorepo](https://github.com/safe-global/safe-wallet-monorepo) | ✅ | <img src="/chains/eth.svg" width="16" title="EVM"> | 📱🔗† | ✅ | ✅ GPL-3 | ✅ Open | ✅ Certora | 🟢 Grants | ✅ | ✅ | Safe+4337 | ✅ Full | ✅ | Treasury/DAO | ⚪ |
| [**Brave**](https://brave.com/wallet/) | 75 | ✅ | ~2 | ✅ | [brave-browser](https://github.com/brave/brave-browser) | ✅ | <img src="/chains/eth.svg" width="16" title="EVM"><img src="/chains/btc.svg" width="16" title="Bitcoin"><img src="/chains/sol.svg" width="16" title="Solana"> | 📱🌐💻§ | ✅ | ✅ MPL-2 | ⚠️ Browser | 🐛 H1 | 🟢 Brave | ❌ | ⚠️ | EOA | ❌ None | ✅ | Brave users | 🟢 |
| [**Ambire**](https://www.ambire.com/) | 71 | ❌ | ~2 | ✅ | [extension](https://github.com/AmbireTech/extension) | ✅ | <img src="/chains/eth.svg" width="16" title="EVM"> | 🌐 | ✅ | ✅ GPL-3 | ❌ Closed | ✅ 2025 | 🟡 VC | ✅ | ✅ | 7702+4337 | ✅ Basic | ✅ | Smart wallet | ⚪ |
| [**Rainbow**](https://rainbow.me/) | 69 | ✅ | ~4 | ⚠️ | [rainbow](https://github.com/rainbow-me/rainbow) | ✅ | <img src="/chains/eth.svg" width="16" title="EVM"> | 📱🌐 | ✅ | ✅ GPL-3 | ❌ Closed | ❓ None | 🟡 VC | ⚠️ | ⚠️ | EOA | ✅ Full | ✅ | NFT/Ethereum | 🟢 |
| [**Coinbase**](https://wallet.coinbase.com/) | 67 | ✅ | ~2 | ✅ | [coinbase-wallet-sdk](https://github.com/coinbase/coinbase-wallet-sdk) | ❌ | <img src="/chains/eth.svg" width="16" title="EVM"><img src="/chains/btc.svg" width="16" title="Bitcoin"><img src="/chains/sol.svg" width="16" title="Solana"> | 📱🌐 | ✅ | ⚠️ Partial | ⚠️ Limited | ❓ Priv | 🟢 Coinbase | ✅ | ✅ | EOA+4337 | ✅ Full+cb.id | ✅ | AA/Production | 🔴 |
| [**Ledger Live**](https://shop.ledger.com/pages/ledger-wallet) | 66 | ❌ | ~4 | ✅ | [ledger-live](https://github.com/LedgerHQ/ledger-live) | ✅ | <img src="/chains/eth.svg" width="16" title="EVM"><img src="/chains/btc.svg" width="16" title="Bitcoin"><img src="/chains/sol.svg" width="16" title="Solana"><img src="/chains/move.svg" width="16" title="Move"><img src="/chains/cosmos.svg" width="16" title="Cosmos"><img src="/chains/polkadot.svg" width="16" title="Polkadot">⁴ | 📱💻 | ✅ | ✅ MIT | ⚠️ Limited | ✅ Ledger | 🟢 Ledger | ⚠️ | ⚠️ | EOA | ❌ None | ✅‡ | Hardware users | ⚪ |
| [**OKX**](https://web3.okx.com/) | 61 | ✅ | ? | ✅ | Private | 🔒 | <img src="/chains/eth.svg" width="16" title="EVM"><img src="/chains/btc.svg" width="16" title="Bitcoin"><img src="/chains/sol.svg" width="16" title="Solana"><img src="/chains/move.svg" width="16" title="Move"><img src="/chains/cosmos.svg" width="16" title="Cosmos">² | 📱🌐 | ✅ | ❌ Prop | ❌ Closed | ❓ Priv | 🟢 OKX | ⚠️ | ⚠️ | EOA+7702 | ❌ None | ✅ | EIP-7702 | 🟡 |
| [**Phantom**](https://phantom.com/) | 60 | ✅ | ? | ✅ | Private | 🔒 | <img src="/chains/eth.svg" width="16" title="EVM"><img src="/chains/btc.svg" width="16" title="Bitcoin"><img src="/chains/sol.svg" width="16" title="Solana">⁶ | 📱🌐 | ❌ | ❌ Prop | ❌ Closed | ❓ Priv | 🟢 VC ~$268M | ✅ | ✅ | EOA | ❌ None | ⚠️ | Solana-first | 🟡 |
| [**Sequence**](https://sequence.xyz/) | 57 | ❌ | ~3 | ✅ | [sequence.js](https://github.com/0xsequence/sequence.js) | ✅ | <img src="/chains/eth.svg" width="16" title="EVM"> | 🔗 | ✅ | ✅ Apache | ⚠️ Partial | ✅ 2026 | 🟡 VC | ⚠️ | ⚠️ | 4337 | ❌ None | ❌ | Gaming/Embed | ⚪ |
| [**Enkrypt**](https://www.enkrypt.com/) | 56 | ❌ | ~2 | ✅ | [enKrypt](https://github.com/enkryptcom/enKrypt) | ✅ | <img src="/chains/eth.svg" width="16" title="EVM"><img src="/chains/btc.svg" width="16" title="Bitcoin"><img src="/chains/sol.svg" width="16" title="Solana"><img src="/chains/polkadot.svg" width="16" title="Polkadot">³ | 🌐 | ✅ | ✅ MIT | ⚠️ Partial | ❓ None | 🟢 MEW | ❌ | ⚠️ | EOA | ✅ Basic | ✅ | Multi-chain ext | ⚪ |
| [**MEW**](https://www.myetherwallet.com/) | 54 | ❌ | ~3 | ✅ | [MyEtherWallet](https://github.com/MyEtherWallet/MyEtherWallet) | ✅ | <img src="/chains/eth.svg" width="16" title="EVM"> | 📱🔗 | ✅ | ✅ MIT | ⚠️ Partial | ❓ None | 🟢 Self | ❌ | ⚠️ | EOA | ✅ Full | ✅ | Ethereum | ⚪ |
| [**Zerion**](https://zerion.io/) | 52 | ✅ | ? | ✅ | Private | 🔒 | <img src="/chains/eth.svg" width="16" title="EVM"><img src="/chains/sol.svg" width="16" title="Solana"> | 📱🌐 | ✅ | ❌ Prop | ❌ Closed | ❓ Priv | 🟡 VC | ❌ | ⚠️ | EOA | ✅ Basic | ✅ | Portfolio | 🔴 |
| [**imToken**](https://token.im/) | 51 | ❌ | ~1 | ✅ | [token-core](https://github.com/consenlabs/token-core-monorepo) | ✅ | <img src="/chains/eth.svg" width="16" title="EVM"><img src="/chains/btc.svg" width="16" title="Bitcoin"><img src="/chains/cosmos.svg" width="16" title="Cosmos"> | 📱 | ✅ | ⚠️ Apache | ❌ Closed | ⚠️ 2018 | 🟡 VC | ❌ | ⚠️ | EOA | ✅ Basic | ⚠️ | Multi-chain | ⚪ |
| [**Status**](https://status.app/) | 51 | ❌ | ~1 | ⚠️ | [status-app](https://github.com/status-im/status-app) | ✅ | <img src="/chains/eth.svg" width="16" title="EVM"> | 📱 | ✅ | ✅ MPL-2 | ⚠️ Waku | ❓ None | 🟢 Status | ❌ | ⚠️ | EOA | ✅ Basic | ✅ | Privacy/Messaging | ⚪ |
| [**Taho**](https://taho.xyz/) | 49 | ❌ | 0 | ✅ | [extension](https://github.com/tahowallet/extension) | ✅ | <img src="/chains/eth.svg" width="16" title="EVM"> | 🌐 | ✅ | ✅ GPL-3 | ⚠️ Alchemy | ❓ None | 🔴 Grants | ❌ | ⚠️ | EOA | ❌ None | ✅ | Community | ⚪ |
| [**Kohaku**](https://github.com/ethereum/kohaku-extension)∆ | 48 | ❌ | 0 | ✅ | [kohaku-extension](https://github.com/ethereum/kohaku-extension) | ❌ | <img src="/chains/eth.svg" width="16" title="EVM"> | 🌐 | ✅ | ✅ GPL-3 | ❌ Closed | ❓ Fork | 🟡 EF | ✅ | ✅ | 7702+4337 | ✅ Basic | ✅ | Experimental | 🔴 |
| [**PillarX**](https://pillarx.app/) *(partial data)* | 48 | ✅ | ? | TBD | [x](https://github.com/pillarwallet/x) | ✅ | <img src="/chains/eth.svg" width="16" title="EVM"> | 📱🌐 | TBD | ✅ MIT | TBD | ❓ None | 🔴 Unknown | TBD | TBD | EOA+7702 | TBD | TBD | Unverified: WalletBeat-sourced fields only | ⚪ |
| [**Exodus**](https://www.exodus.com/) | 46 | ✅ | ? | ❌ | Private | 🔒 | <img src="/chains/eth.svg" width="16" title="EVM"><img src="/chains/btc.svg" width="16" title="Bitcoin"><img src="/chains/sol.svg" width="16" title="Solana">⁷ | 📱🌐💻 | ❌ | ❌ Prop | ❌ Closed | ❓ Priv | 🟢 PublicCo | ❌ | ⚠️ | EOA | ❌ None | ✅ | Multi-asset desktop | ⚪ |
| [**Uniswap**](https://wallet.uniswap.org/) | 46 | ❌ | ~5 | ⚠️ | [interface](https://github.com/Uniswap/interface) | ✅ | <img src="/chains/eth.svg" width="16" title="EVM"> | 📱🔗 | ✅ | ✅ GPL-3 | ⚠️ Limited | ❓ None | 🟢 Uniswap | ❌ | ⚠️ | EOA | ❌ None | ❌ | DeFi/Swaps | ⚪ |
| [**Gem Wallet**](https://gemwallet.com/) *(partial data)* | 45 | ❌ | ? | TBD | [wallet](https://github.com/gemwalletcom/wallet) | ✅ | Multi-chain | 📱 | TBD | ✅ GPL-3 | TBD | ✅ CertiK 2026 | 🟢 Self | ⚠️ | ⚠️ | EOA | ✅ Basic | TBD | Unverified: WalletBeat-sourced fields only | ⚪ |
| [**Wigwam**](https://wigwam.app/) | 44 | ✅ | ~2 | ✅ | [wigwam](https://github.com/jettertech/wigwam) | ⚠️ | <img src="/chains/eth.svg" width="16" title="EVM"> | 🌐 | ✅ | ✅ MPL-2 | ❌ Closed | ❓ None | 🔴 Unknown | ❌ | ⚠️ | EOA | ❌ None | ✅ | Stability | 🔴 |
| [**Zeus**](https://github.com/greekfetacheese/zeus) *(partial data)* | 42 | ❌ | ? | TBD | [zeus](https://github.com/greekfetacheese/zeus) | ✅ | <img src="/chains/eth.svg" width="16" title="EVM"> | 💻 | TBD | ✅ MIT | TBD | ❓ None | 🟢 Self | ✅ | ⚠️ | EOA | TBD | TBD | Unverified: WalletBeat-sourced fields only | ⚪ |
| [**Frame**](https://frame.sh/) | 41 | ❌ | ~1 | ✅ | [frame](https://github.com/floating/frame) | ❌ | <img src="/chains/eth.svg" width="16" title="EVM"> | 💻⚡ | ✅ | ✅ GPL-3 | ✅ None | ❓ None | 🔴 Donate | ✅ | ⚠️ | EOA | ❌ None | ✅ | ~~Desktop~~ | 🔴 |
| [**Mt Pelerin (Bridge Wallet)**](https://www.mtpelerin.com/) *(partial data)* | 41 | ✅ | ? | TBD | Private | 🔒 | <img src="/chains/eth.svg" width="16" title="EVM"> | 📱🌐 | TBD | ❌ Prop | TBD | 🐛 Immunefi | 🟢 Self | TBD | TBD | EOA | TBD | TBD | Unverified: WalletBeat-sourced fields only | ⚪ |
| [**Argent**](https://www.ready.co/) | 38 | ⚠️ | ~1 | ✅ | [argent-x](https://github.com/argentlabs/argent-x) | ❌ | <img src="/chains/eth.svg" width="16" title="EVM"><img src="/chains/starknet.svg" width="16" title="Starknet"> | 📱🌐⁂ | ✅ | ⚠️ Src-Avail | ❌ Closed | ❓ None | 🔴 VC | ❌ | ⚠️ | 4337 | ❌ None | ✅ | ~~Starknet~~ (now Ready) | 🔴 |
| [**Bitget Wallet**](https://web3.bitget.com/) *(partial data)* | 38 | ✅ | ? | TBD | Private | 🔒 | <img src="/chains/eth.svg" width="16" title="EVM"> | 📱🌐 | TBD | ❌ Prop | TBD | 🐛 Bugrap | 🔴 Unknown | TBD | ❌ | EOA | TBD | TBD | Unverified: WalletBeat-sourced fields only | ⚪ |
| [**1inch**](https://1inch.com/wallet/) | 31 | ❌ | ? | ⚠️ | Private | 🔒 | <img src="/chains/eth.svg" width="16" title="EVM"> | 📱 | ✅ | ❌ Prop | ⚠️ DEX API | ❓ Priv | 🟢 Token | ❌ | ⚠️ | EOA | ❌ None | ❌ | DeFi | ⚪ |
| [**Daimo**](https://daimo.com/) | 29 | ❌ | ~2 | ❌ | [daimo](https://github.com/daimo-eth/daimo) | ❌ | <img src="/chains/eth.svg" width="16" title="EVM"> | 📱 | ❌ | ✅ GPL-3 | ❌ Closed | ✅ 2023 | 🟡 VC | ❌ | ⚠️ | 4337 | ✅ Basic | ❌ | ~~Payments~~ (discontinued) | 🔴 |
| [**Block**](https://github.com/block-wallet/extension) | 27 | ❌ | ~2 | ✅ | [extension](https://github.com/block-wallet/extension) | ❌ | <img src="/chains/eth.svg" width="16" title="EVM"> | 🌐 | ✅ | ⚠️ Src-Avail | ❌ Closed | ❓ None | 🔴 Unknown | ❌ | ⚠️ | EOA | ❌ None | ✅ | ~~Stability~~ | 🔴 |
| [**NuFi**](https://nu.fi/) *(partial data)* | 20 | ❌ | ? | TBD | [nufi](https://github.com/nufi-official/nufi) | ❌ | <img src="/chains/eth.svg" width="16" title="EVM"> | 🌐 | TBD | ❌ Prop | TBD | ❓ None | 🟢 Self | TBD | TBD | EOA+7702 | TBD | ✅ | Unverified: WalletBeat-sourced fields only | 🔴 |
| [**Ownbit**](https://ownbit.io/en/) *(partial data)* | 20 | ❌ | ? | TBD | Private | 🔒 | Multi-chain | 📱 | TBD | ❌ Prop | ❌ Closed | ❓ None | 🔴 Unknown | TBD | TBD | TBD | TBD | ✅ | Mobile cold storage / MultiSig | ⚪ |

> **Scoring note:** `Score` and `Rec` are generated from the visible columns above using `scripts/sync_table_scores.js` and methodology version `2026-04-visible-columns-v3`. They should not be hand-edited.
> **Coinbase Active is hand-set (❌):** the GitHub link is the `coinbase-wallet-sdk` repo, not the wallet app (closed source). Its last release was Jun 2025 and Coinbase now points integrators to `@base-org/account` ([base/account-sdk](https://github.com/base/account-sdk)) as the current SDK, so repo commits do not show the wallet is maintained. `scripts/apply_activity.js` skips this status cell (`KEEP_STATUS`); the other columns still refresh.
> **Ownbit licence/source (read 2026-12-22):** the paid iOS/Android app is proprietary (7-day trial; membership plans), not open source. Only the iOS key-handling core and shared JavaScript signing bundles are MIT at [bitbill/ownbit-app-50](https://github.com/bitbill/ownbit-app-50); the Android core is not yet published and the UI/server code stays closed. Ownbit reports no paid third-party audit; AI reviews of the MultiSig contracts are published on its trust page. Sources: [product and pricing](https://ownbit.io/en/), [audits and code](https://ownbit.io/en/security/audits-and-code/).

## Pros & Cons (Top Picks)

**Rabby (86)**
- ✅ Transaction simulation + scam detection
- ✅ Best overall developer safety/control score in the table
- ⚠️ EVM-focused
- ⚠️ ENS import only (no direct .eth send)

**MetaMask (80)**
- ✅ Broadest compatibility across production dApps
- ✅ Strong audits and expanding non-EVM support
- ⚠️ Higher release churn than peers
- ⚠️ Partial source / provider dependence

**Safe (77)**
- ✅ Best fit for treasury, DAO, and multi-sig flows
- ✅ Open services and strong account-abstraction support
- ❌ No browser extension, so it misses the mobile + extension core requirement

**Trust (82)**
- ✅ Broad multi-chain coverage
- ✅ Stable release cadence
- ⚠️ Tx simulation only on supported networks (security scanner, Aug 2026)
- ⚠️ Partial open source

### Additional Chains by Wallet

| # | Wallet | Additional Chains |
|---|--------|-------------------|
| ¹ | Trust | <img src="/chains/ton.png" width="14"> TON, <img src="/chains/xrp.svg" width="14"> XRP, <img src="/chains/tron.svg" width="14"> Tron, <img src="/chains/stellar.svg" width="14"> Stellar, <img src="/chains/tezos.svg" width="14"> Tezos, <img src="/chains/cardano.svg" width="14"> Cardano |
| ² | OKX | <img src="/chains/ton.png" width="14"> TON, <img src="/chains/tron.svg" width="14"> Tron |
| ³ | Enkrypt | <img src="/chains/kadena.svg" width="14"> Kadena, Massa |
| ⁴ | Ledger Live | <img src="/chains/xrp.svg" width="14"> XRP, <img src="/chains/stellar.svg" width="14"> Stellar, <img src="/chains/tezos.svg" width="14"> Tezos, <img src="/chains/cardano.svg" width="14"> Cardano |
| ⁵ | MetaMask | <img src="/chains/tron.svg" width="14"> TRON (Jan 2026), <img src="/chains/cosmos.svg" width="14"> Cosmos, <img src="/chains/cardano.svg" width="14"> Cardano, <img src="/chains/xrp.svg" width="14"> XRP, <img src="/chains/starknet.svg" width="14"> Starknet |
| ⁶ | Phantom | Limited EVM support (Ethereum, Base, Polygon only - not all EVM chains); also supports HyperEVM. Bitcoin support uses Native Segwit/Taproot. |
| ⁷ | Exodus | Supports many additional non-EVM assets (for example <img src="/chains/xrp.svg" width="14"> XRP and <img src="/chains/cardano.svg" width="14"> Cardano), but does not expose custom testnet/RPC workflows. |

### Legend

**Scoring & Recommendation:**
| Symbol | Meaning |
|--------|---------|
| **Score** | 0-100 weighted score ([methodology](../../CONTRIBUTING.md#score-sync-workflow)) |
| **Core** | ✅ Has mobile + browser ext | ⚠️ Partial | ❌ Missing one or both |
| **Rec** | 🟢 Top half of active developer-fit rows | 🟡 Middle quartile | 🔴 Bottom quartile / inactive | ⚪ Not for dev |

**Supported Chain Networks:**
| Logo | Network | Description |
|------|---------|-------------|
| <img src="/chains/eth.svg" width="20"> | **EVM** | Ethereum & all EVM-compatible chains (Polygon, Arbitrum, Base, Optimism, etc.) |
| <img src="/chains/btc.svg" width="20"> | **Bitcoin** | Bitcoin network (BTC, including SegWit, Taproot) |
| <img src="/chains/sol.svg" width="20"> | **Solana** | Solana network (SOL) |
| <img src="/chains/move.svg" width="20"> | **Move** | Move-based chains: <img src="/chains/sui.png" width="14"> Sui, <img src="/chains/aptos.png" width="14"> Aptos |
| <img src="/chains/cosmos.svg" width="20"> | **Cosmos** | Cosmos ecosystem (ATOM, Osmosis, Celestia, Sei, etc.) |
| <img src="/chains/polkadot.svg" width="20"> | **Polkadot** | Polkadot/Substrate chains (DOT, Kusama) |
| <img src="/chains/starknet.svg" width="20"> | **Starknet** | Starknet L2 (Cairo-based, not EVM) |

**Development & Activity:**
| Column | Values |
|--------|--------|
| **Rel/Mo** | Releases/month (lower = more stable; ~8 is high churn) |
| **RPC** | ✅ Custom RPC | ⚠️ Limited | ❌ None |
| **Active** | ✅ Active (≤30 days) | ⚠️ Slow (1-4 mo) | ❌ Inactive (4+ mo) | 🔒 Private repo |
| **Testnets** | ✅ Custom chains/testnets | ❌ No testnet support |
| **Devices** | 📱 Mobile | 🌐 Browser Ext | 💻 Desktop App | 🔗 Web App | ⚡ Browser Proxy (desktop app injects into browser, like Frame) |

**Security & Features:**
| Column | Values |
|--------|--------|
| **Tx Sim** | ✅ Built-in simulation | ⚠️ Plugin/limited | ❌ None |
| **Scam** | ✅ Built-in scam/phishing alerts | ⚠️ Basic protection | ❌ None |
| **HW** | ✅ Hardware wallet support | ⚠️ Limited | ❌ None |
| **Audits** | ✅ Recent (2023+) | ⚠️ Old/Issues | 🐛 Bug bounty | ❓ None/Private |
| **License** | ✅ FOSS (MIT, GPL, MPL) | ⚠️ Source-available | ❌ Proprietary |
| **Funding** | 🟢 Sustainable | 🟡 VC-dependent | 🔴 Risky/Unknown |

**API Openness (NEW):**
| Symbol | Meaning |
|--------|---------|
| ✅ Open | Backend services are open source AND self-hostable (e.g., Safe has 8+ open services) |
| 🌐 Public | APIs publicly accessible without auth, but code is proprietary (e.g., Rabby/DeBank API) |
| ⚠️ Partial/Provider | Uses third-party providers (Infura, Alchemy) or has partial open APIs |
| ❌ Closed | Proprietary backend APIs, no public access |

**Account Types & EIPs:** (grouped in "Account" column)
| Value | Meaning |
|-------|---------|
| **EOA** | Standard Externally Owned Account |
| **Safe** | Multi-sig smart contract wallet |
| **4337** | EIP-4337 Account Abstraction (smart wallets, paymasters) |
| **7702** | EIP-7702 upgraded EOA (batching, gas sponsorship, session keys) |
| Combinations (e.g., EOA+7702) indicate multiple account types supported |

**ENS/Naming:** ✅ Full = mainnet + subdomains | ✅ Basic = mainnet only | ⚠️ Import only = can't send to .eth | ❌ None

**Special Notes:** † Safe = mobile app (iOS/Android) + web app, no browser extension | § Brave = built into browser | ‡ Ledger Live = HW companion (app now branded Ledger Wallet) | ⁂ Argent = Starknet-only | ∆ Kohaku = Ethereum-maintained Ambire-derived experimental wallet

**⚠️ Core Criteria:** Wallets need BOTH mobile app AND browser extension. Wallets marked ❌ in "Core" don't meet this.

---

> 📖 **View full documentation:** [Recommendations, Methodology, Security Audits, EIP Support, and more →](./SOFTWARE_WALLETS_DETAILS.md)

---

## Quick Summary

> **TL;DR:** Use **Rabby** (86) as the default EVM development wallet. Use **MetaMask** (80) for compatibility coverage, **Safe** (77) for treasury, multi-sig and AA flows, and **Trust** (82) for the broadest chain reach. Only wallets with ✅ in the "Core" column cover both mobile and browser-extension testing.

**Data Sources:** GitHub/API refreshes (verified April 8, 2026), [WalletBeat](https://walletbeat.fyi), official wallet docs, and the generated table sync script.

**Related:** See [Hardware Wallet Comparison](./HARDWARE_WALLETS.md) for cold storage recommendations.

> 📖 **More detail:** [recommendations, methodology and security audits](./SOFTWARE_WALLETS_DETAILS.md).

---

## Frequently Asked Questions

### What is the best software wallet for developers?

**Rabby Wallet** (86/100) is the top all-round developer pick in this table. It covers mobile and extension, and it has transaction simulation, scam detection, hardware-wallet support and a steady release cadence. It is the best default daily wallet for EVM teams.

### Is Rabby Wallet better than MetaMask?

For daily development, yes. Rabby leads **86 vs 80**, mostly because it gives developers more built-in pre-signing safety and control. MetaMask is needed for compatibility testing, because no other wallet matches its install base and ecosystem support. Rabby is the better primary wallet.

### What wallets have transaction simulation?

In this table, **Rabby** is the only wallet with full built-in transaction simulation. **Trust**, **Rainbow** and **Ledger Live** have limited simulation. Trust simulates on supported networks only. Rainbow's mobile app simulates dapp transactions and messages through its backend, and its extension was not checked. Ledger Live has an opt-in EVM Transaction Check. The score comes directly from the visible columns, so simulation counts as a developer-safety input.

### Which software wallet is best for production apps?

No one wallet wins on compatibility, account model and chain breadth together. Use **MetaMask** for consumer apps that need wide compatibility, **Safe** for treasury, DAO and smart-account flows, and **Trust** for broad chain coverage.

### Do I need both mobile and browser extension?

Yes, if you want realistic end-user QA. The `Core` column shows which wallets cover both mobile and browser-extension flows. **Safe**, **Ledger Live** and **Sequence** are useful, but they do not replace a full cross-platform test matrix.

### Why does MetaMask have a lower score?

**MetaMask** scores well on compatibility, audits and platform coverage. It loses points for higher release churn and weaker built-in transaction safety than Rabby. The gap is smaller than before because the methodology scores visible columns only, not subjective penalties.

### What is the most actively developed software wallet?

**MetaMask** ships the fastest among the major public-wallet repos in this table, which also means the most churn. **Rabby**, **Trust** and **Brave** are easier daily wallets, with a better balance of activity and stability.

### Can I use a software wallet with a hardware wallet?

Yes. **Rabby**, **MetaMask**, **Trust** and several other wallets in the table support hardware-wallet signing. You keep the familiar software wallet and move production approvals onto dedicated hardware.

### What is the safest software wallet?

For organizations and treasury setups, **Safe** has the strongest security model because of its multi-sig and smart-account controls. For a single-user hot wallet, **Rabby** gives the best protection against bad contract interactions, through transaction simulation and scam alerts.

### Which wallets support the most blockchains?

**Trust Wallet** is the broadest multi-chain option in this table. **MetaMask** has widened its non-EVM support, and **OKX** covers many chains on a private stack. For focused Ethereum work, **Rabby** is the better choice.

**Last Updated:** December 5, 2026 | [Scoring Methodology](./SOFTWARE_WALLETS_DETAILS.md)
