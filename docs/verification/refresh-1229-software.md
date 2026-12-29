# Software wallets refresh 2026-12-29

Scope: `data/tables/SOFTWARE_WALLETS.md` and `SOFTWARE_WALLETS_DETAILS.md`. One row per checked cell. `unchanged` means the old value was confirmed or the cell is not a data gap by its column definition (for example `?` = private repo for Rel/Mo).

| Product | Field | Old | New / result | Source URL | Date checked |
|---|---|---|---|---|---|
| Mt Pelerin | partial-data label + Best For | `*(partial data)*`, Unverified: WalletBeat-sourced fields only | removed; Fiat on-ramp / Bridge wallet | https://www.mtpelerin.com/bridge-wallet | 2026-12-29 |
| Mt Pelerin | RPC | TBD | ❌ (fixed chains, no custom RPC documented) | https://www.mtpelerin.com/bridge-wallet | 2026-12-29 |
| Mt Pelerin | API | TBD | ❌ Closed (no wallet developer API published) | https://www.mtpelerin.com/bridge-wallet | 2026-12-29 |
| Mt Pelerin | Tx Sim | ⚠️ | unchanged (`⚠️`; preview only when using DeFi apps via WalletConnect) | https://www.mtpelerin.com/bridge-wallet | 2026-12-29 |
| Mt Pelerin | Testnets | TBD | ❌ (site states Bitcoin mainnet and mainnets only) | https://www.mtpelerin.com/bridge-wallet | 2026-12-29 |
| Mt Pelerin | Scam | TBD | ⚠️ (hides spam in history; no address alert claim) | https://www.mtpelerin.com/bridge-wallet | 2026-12-29 |
| Mt Pelerin | Rel/Mo | ? | unchanged (`?` = private app, no public release feed) | https://www.mtpelerin.com/bridge-wallet | 2026-12-29 |
| PillarX | partial-data label + Best For | `*(partial data)*`, unverified WalletBeat text | removed; Closing 8 Feb 2027 | https://blog.pillarx.app/pillarx-wallet-closes-on-8-february-2027-what-you-need-to-know/ | 2026-12-29 |
| PillarX | RPC | TBD | ❌ (no custom RPC setting in source) | https://github.com/pillarwallet/x | 2026-12-29 |
| PillarX | API | TBD | ❌ Closed (uses internal PillarX services, no public wallet API) | https://github.com/pillarwallet/x | 2026-12-29 |
| PillarX | Tx Sim | TBD | ❌ (no simulation code found) | https://github.com/pillarwallet/x | 2026-12-29 |
| PillarX | Rel/Mo | ? | 0 (no releases in public repo) | https://api.github.com/repos/pillarwallet/x/releases | 2026-12-29 |
| PillarX | Testnets | TBD | ✅ (VITE_USE_TESTNETS + Sepolia in source) | https://github.com/pillarwallet/x/blob/main/src/utils/blockchain.ts | 2026-12-29 |
| PillarX | Scam | TBD | ❌ (no phishing/address alert code or claim found) | https://github.com/pillarwallet/x | 2026-12-29 |
| PillarX | ENS | TBD | ❌ (no ENS resolution in source) | https://github.com/pillarwallet/x | 2026-12-29 |
| Gem Wallet | partial-data label + Best For | `*(partial data)*`, unverified WalletBeat text | removed; Multi-chain mobile | https://gemwallet.com/ | 2026-12-29 |
| Gem Wallet | RPC | TBD | ✅ (custom RPC guide) | https://docs.gemwallet.com/guides/custom-rpc/ | 2026-12-29 |
| Gem Wallet | API | TBD | ❌ Closed (no public wallet API) | https://docs.gemwallet.com/ | 2026-12-29 |
| Gem Wallet | Rel/Mo | ? | ~21 (61 releases in 90 days) | https://api.github.com/repos/gemwalletcom/wallet/releases | 2026-12-29 |
| Gem Wallet | Testnets | TBD | ❌ ("only works with mainnets") | https://docs.gemwallet.com/faq/testnet/ | 2026-12-29 |
| Bitget Wallet | partial-data label + Best For | `*(partial data)*`, unverified WalletBeat text | removed; Multi-chain | https://web3.bitget.com/ | 2026-12-29 |
| Bitget Wallet | RPC | TBD | ✅ (add mainnet with custom rpcUrls) | https://web3.bitget.com/en/docs/configuration/network-token | 2026-12-29 |
| Bitget Wallet | API | TBD | 🌐 Public (developer API portal/docs) | https://web3.bitget.com/en/docs | 2026-12-29 |
| Bitget Wallet | Tx Sim | TBD | ⚠️ (risk prompts before signing; no full simulation claim) | https://web3.bitget.com/en/about/security-technology | 2026-12-29 |
| Bitget Wallet | Testnets | TBD | ✅ (custom Sepolia network example) | https://web3.bitget.com/en/docs/configuration/network-token | 2026-12-29 |
| Bitget Wallet | Scam | TBD | ✅ (Go+ malicious address/DApp and phishing alerts) | https://web3.bitget.com/en/about/security-technology | 2026-12-29 |
| Bitget Wallet | ENS | TBD | unchanged (cited homepage does not show ENS naming) | https://web3.bitget.com/ | 2026-12-29 |
| Bitget Wallet | Rel/Mo | ? | unchanged (`?` = private repo) | https://web3.bitget.com/ | 2026-12-29 |
| Zeus | partial-data label + Best For | `*(partial data)*`, unverified WalletBeat text | removed; Self-custody desktop | https://github.com/greekfetacheese/zeus | 2026-12-29 |
| Zeus | RPC | TBD | ✅ (bring your own RPC) | https://github.com/greekfetacheese/zeus#readme | 2026-12-29 |
| Zeus | API | TBD | ❌ Closed (local RPC client, no hosted wallet API) | https://github.com/greekfetacheese/zeus#readme | 2026-12-29 |
| Zeus | Rel/Mo | ? | ~1 (2 releases in 90 days) | https://api.github.com/repos/greekfetacheese/zeus/releases | 2026-12-29 |
| Zeus | Testnets | TBD | ✅ (Ethereum Sepolia chain in source) | https://github.com/greekfetacheese/zeus/blob/master/crates/zeus-eth/src/types/chain.rs | 2026-12-29 |
| Zeus | ENS | TBD | ✅ Basic (mainnet ENS forward/reverse lookup in source) | https://github.com/greekfetacheese/zeus/blob/master/crates/zeus-eth/src/utils/ens.rs | 2026-12-29 |
| Zeus | HW | TBD | ❌ (no Ledger/Trezor support found) | https://github.com/greekfetacheese/zeus | 2026-12-29 |
| Ownbit | partial-data label | `*(partial data)*` | removed | https://ownbit.io/en/ | 2026-12-29 |
| Ownbit | RPC | TBD | ❌ (server-backed watch-only, no custom RPC) | https://ownbit.io/en/faq/ | 2026-12-29 |
| Ownbit | Tx Sim | TBD | ❌ (no simulation claim in docs) | https://ownbit.io/en/docs/ | 2026-12-29 |
| Ownbit | Account | TBD | EOA (personal wallets; own MultiSig not Safe/4337/7702) | https://ownbit.io/en/docs/reference/supported-chains/ | 2026-12-29 |
| Ownbit | Testnets | TBD | ❌ (supported-chains list is mainnet only) | https://ownbit.io/en/docs/reference/supported-chains/ | 2026-12-29 |
| Ownbit | Scam | TBD | unchanged (cited FAQ does not show address-poisoning or alert content) | https://ownbit.io/en/faq/ | 2026-12-29 |
| Ownbit | Rel/Mo | ? | unchanged (`?` = private app) | https://ownbit.io/en/ | 2026-12-29 |
| NuFi | partial-data label + Best For | `*(partial data)*`, unverified WalletBeat text | removed; Multi-chain web | https://nu.fi/ | 2026-12-29 |
| NuFi | RPC | TBD | ❌ (no custom RPC setting documented) | https://nu.fi/features/wallet | 2026-12-29 |
| NuFi | API | TBD | ⚠️ Limited (NUFI Connect SDK, no general wallet API) | https://nu.fi/features/connect | 2026-12-29 |
| NuFi | Tx Sim | TBD | ✅ (Blockaid transaction simulation) | https://nu.fi/features/security | 2026-12-29 |
| NuFi | Rel/Mo | ? | 0 (no releases in public repo) | https://api.github.com/repos/nufi-official/nufi/releases | 2026-12-29 |
| NuFi | Testnets | TBD | ✅ (testnet toggle on supported-chains page) | https://nu.fi/chains/support | 2026-12-29 |
| NuFi | Scam | TBD | ✅ (Blockaid phishing/spam and malicious DApp detection) | https://nu.fi/features/security | 2026-12-29 |
| NuFi | ENS | TBD | ❌ (no ENS support documented) | https://nu.fi/features/wallet | 2026-12-29 |
| Coinbase | Active / row decision | ❌ | unchanged; stays inactive unless a current app release is published | https://wallet.coinbase.com/ | 2026-12-29 |
| Coinbase | Rel/Mo | ? | unchanged (`?` = closed app, release rate not public) | https://github.com/coinbase/coinbase-wallet-sdk/releases | 2026-12-29 |
| Coinbase (details Top Picks) | Rel/Mo | ? | unchanged (`?`) | https://github.com/coinbase/coinbase-wallet-sdk/releases | 2026-12-29 |
| Uniswap (details EIP matrix) | EIP-1193 / EIP-2700 / EIP-6963 | TBD | unchanged; no primary source fetched this pass | https://docs.uniswap.org/ | 2026-12-29 |
| Safe (details deep-linking) | Universal Links / Custom Scheme / App Links | TBD | unchanged; no primary source fetched this pass | https://docs.safe.global/ | 2026-12-29 |
| Safe (details gas estimation) | Gas estimation columns | TBD | unchanged; no primary source fetched this pass | https://docs.safe.global/ | 2026-12-29 |

## Notes

- Mt Pelerin's homepage returned HTTP 429 on the first attempt; the official `/bridge-wallet` page answered, so the row was resolved without a blocked cell.
- `?` remains only where the column definition says `? = Unknown (private repo)` and no public release feed exists (Coinbase, Mt Pelerin, Bitget, Ownbit). The two public-repo private-ish wallets were resolved (PillarX 0, NuFi 0).
- `Unknown` Funding cells are the intended 🔴 Risky/Unknown value, not TBD placeholders, so they were left alone.
- Scores and Rec are regenerated by `scripts/sync_table_scores.js` after cell edits; Zerion's derived Rec band changes from 🔴 to 🟡 as a result.
- No edits were made to `CHANGELOG.md`, `docs/VERIFICATION.md`, or `docs/verification/SOFTWARE_WALLETS.md`.
