# Software wallets recheck 2026-12-29 (unverified products)

Scope: every product in `data/tables/SOFTWARE_WALLETS.md` (and `SOFTWARE_WALLETS_DETAILS.md`) that `docs/verification/freshness-1229.md` does not mark verified 2026-12-29. Sources read 2026-12-29 in source order: official docs/site, then GitHub repo pages / releases & commits atom feeds. `unchanged` = old value confirmed against the source. Blocked cells carry the real error.

Changed cells (Product | Field | Old | New | Source | Date):

| Product | Field | Old | New | Source | Date checked |
|---|---|---|---|---|---|
| Ambire | Rel/Mo | ~2 | ~20 (10 releases Dec 9-23 visible in feed; high churn) | https://github.com/AmbireTech/extension/releases.atom | 2026-12-29 |
| MetaMask | Audits | ✅ 2026 | ✅ 2025 (latest public: Diligence Aug 2025 mUSD; nothing newer on security-program page; HackerOne temporarily paused) | https://metamask.io/security/metamask-security-program/ | 2026-12-29 |
| Rabby | Audits | ⚠️ Mob | ✅ 2026 (SlowMist browser-extension audit 20260824, Least Authority wallet-extension final 20261009 in repo audits/2026) | https://github.com/RabbyHub/Rabby/tree/develop/audits/2026 | 2026-12-29 |
| Brave | HW | ✅ | ⚠️ (Ledger & Trezor support \* desktop only, mobile "coming soon") | https://brave.com/wallet/ | 2026-12-29 |
| Ledger Live | Rel/Mo | ~4 | ~6 (16 unique release dates Oct 2-Dec 15 2026) | https://github.com/LedgerHQ/ledger-live/releases | 2026-12-29 |
| Zerion | Active | 🔒 (private repo) | ✅ (public extension repo zeriontech/zerion-wallet-extension last commit Dec 26 2026) | https://github.com/zeriontech/zerion-wallet-extension/commits/main | 2026-12-29 |
| Zerion | License | ❌ Prop | ⚠️ (browser extension GPL-3.0 open source; app closed) | https://github.com/zeriontech/zerion-wallet-extension | 2026-12-29 |
| Zerion | Rel/Mo | ? | ~3 (extension releases v1.43.3 Sep 15 -> v1.47.1 Dec 26, 10 releases) | https://github.com/zeriontech/zerion-wallet-extension/releases | 2026-12-29 |
| Zerion | Chains footnote 14 | Tron in the iOS app only | Tron across mobile, extension and web (page: iOS or Android + extension; JSON-LD Android & web) | https://zerion.io/tron-wallet | 2026-12-29 |
| Sequence | Best For | Gaming/Embed | Polygon Open Money Stack (sequence.xyz banner: wallets, payments and data now live inside Polygon's Open Money Stack; new builders should start on Polygon) | https://sequence.xyz/ | 2026-12-29 |
| Sequence | Rel/Mo | ~3 | ~1 (publish batches Nov 16 and Dec 16 2026 only, SDK packages versioned together) | https://github.com/0xsequence/sequence.js/releases | 2026-12-29 |
| Enkrypt | Rel/Mo | ~2 | ~0.3 (1 release in 90 d: v2.20.0 Nov 20 2026) | https://github.com/enkryptcom/enKrypt/releases.atom | 2026-12-29 |
| Enkrypt | Chains footnote 3 | Kadena, Massa | Kadena (Massa no longer in the repo chain list; removed with v2.19.0) | https://github.com/enkryptcom/enKrypt README | 2026-12-29 |
| Status | Core | ❌ | ⚠️ Partial (mobile app + beta Portfolio Wallet Chrome extension) | https://status.app/ | 2026-12-29 |
| Status | Rel/Mo | ~1 | ~2 (6 releases/90 d: 2.39.0 Oct 8 -> 2.40.0 Dec 25) | https://github.com/status-im/status-app/releases.atom | 2026-12-29 |
| Taho | Tx Sim | ❌ | ✅ (v0.70.0 Dec 23 2026: signing prompts show expected balance changes, fail warnings, Safe auto-detect) | https://github.com/tahowallet/extension/releases/tag/v0.70.0 | 2026-12-29 |
| Taho | Rel/Mo | 0 | ~0.3 (v0.70.0 released Dec 23 2026, only release in window) | https://github.com/tahowallet/extension/releases.atom | 2026-12-29 |
| imToken | Rel/Mo | ~1 | ~2 (6 core-lib releases/90 d) | https://github.com/consenlabs/token-core-monorepo/releases.atom | 2026-12-29 |
| Wigwam | Rel/Mo | ~2 | ~0.3 (1 release/90 d: 2.11.4 Nov 20 2026) | https://github.com/jettertech/wigwam/releases.atom | 2026-12-29 |
| Frame | Rel/Mo | ~1 | 0 (no releases in 90 d; last v0.6.11 2025-02-03) | https://github.com/floating/frame/releases.atom | 2026-12-29 |
| Argent | Rel/Mo | ~1 | 0 (no release commits in 90 d; last repo release 6.23.0 2025-03-14) | https://github.com/argentlabs/argent-x/commits/main.atom | 2026-12-29 |
| Daimo | Rel/Mo | ~2 | 0 (repo releases.atom only tag audit-1 2023-09-12; app shut down) | https://github.com/daimo-eth/daimo/releases.atom | 2026-12-29 |
| Block | Rel/Mo | ~2 | 0 (no releases in 90 d; last automated v1.2.15 2024-10-31) | https://github.com/block-wallet/extension | 2026-12-29 |
| Exodus | Audits | ❓ Priv | 🐛 (HackerOne bug bounty program live: https://hackerone.com/exodus HTTP 200; no public audit reports) | https://hackerone.com/exodus | 2026-12-29 |
| FAQ line (Tx Sim list) | Taho missing from built-in list | list without Taho | list now includes Taho (kept consistent with the row change) | data/tables/SOFTWARE_WALLETS.md line 191 | 2026-12-29 |

Confirmed-unchanged cells per product (source = homepage/docs/repo read 2026-12-29): Ambire Active/License/Devices/Core/RPC/Chains/TxSim/Scam/HW/Account/ENS unchanged (ambire.com, repo); MetaMask Active/License Src-Avail/TxSim/Scam/HW/RelMo ~5 unchanged (metamask.com/security, commits atom; ENS Full partially confirmed - subdomains not separately evidenced); Rabby Active Dec 25/License MIT/RelMo ~4 unchanged (repo); Trust wallet-core archived Dec 21 2026 read-only, last commit Dec 14 2026, License Apache, Devices, TxSim ⚠️ Security Scanner unchanged (trustwallet.com, repo banner); Brave Active Dec 29/License MPL-2/Audits H1 unchanged (repo, brave.com/wallet); Rainbow Active Dec 28/License GPL-3/TxSim ⚠️ v2.0.51 local simulation engine chain-limited/Funding VC unchanged; Solana integration in flight - EVM-only cell correct today, recheck soon (rainbow.me, releases.atom); Ledger Live brand ex-Ledger Live/TxSim opt-in EVM Transaction Check/ENS Basic/HW unchanged (shop.ledger.com, DETAILS); Phantom Scam/HW ⚠️ Ledger only/TxSim/ENS None unchanged (phantom.com/security); OKX chains 122+ networks/Testnets Sepolia+Signet unchanged (web3.okx.com/en/wallet); Sequence Active Dec 25/License Apache/ENS None/Devices unchanged (repo, docs); MEW Active Dec 1/License MIT/RelMo ~3 (8 dates Oct 1-Dec 17)/ENS Full unchanged (repo); Enkrypt Active Nov 20 Slow/License MIT/HW Ledger+Trezor/Testnets unchanged (repo README); Status Active Dec 29/License MPL-2/HW Keycard/ENS Basic/Funding unchanged (status.app); Taho Active Dec 23/License GPL-3/RPC/HW Ledger/Funding Grants unchanged (release notes); imToken Active Nov 26 Slow/Chains/Devices/HW imKey/Funding unchanged (token.im); Kohaku Active Jul 3 2026 ❌/RelMo 0 confirmed empty feed/Chains Sepolia only/RPC/License GPL-3/Audits Fork unchanged (repo README); Wigwam Active Nov 20 Slow/Scam ⚠️ basic/ENS None unchanged (repo); Frame Active ❌ archived Oct 22 2026/last commit Feb 1 2025/BestFor deprecated/Devices/Core/RPC/API None/License GPL-3/TxSim/Account EOA/Testnets Sepolia/HW unchanged (frame.sh, repo); 1inch BestFor/Chains EVM+Solana/Devices/Core/RPC ⚠️/API ⚠️ DEX API/Account EOA/Scam/HW Ledger/Funding Token unchanged (1inch.com/wallet); Argent BestFor Starknet #1 wallet published Dec 24 2026/Devices/Core ⚠️/License Src-Avail non-commercial/API Closed/Account 4337 gas-paid/HW Ledger Starknet unchanged (ready.co/ready-x, repo License.md); Exodus BestFor/Devices desktop+mobile/Core ❌ extension ended/RPC ❌/License Prop/API Closed/TxSim ❌/Account EOA/Funding PublicCo NYSE EXOD unchanged (exodus.com, /download); Daimo BestFor discontinued/README shut down withdraw funds/Chains Base EVM/License GPL-3/Account 4337 ERC-4337/Audits Veridise 2023 unchanged; repo archived Nov 2 2026 last push Feb 18 2026 (repo README, banner); Block shut down site unreachable/Chains EVM/License Src-Avail non-commercial unchanged (repo).

## Verdicts (verified / blocked with the real error)

| Product | Verdict | Error / note |
|---|---|---|
| Ambire | blocked | https://www.ambire.com/security HTTP 404 -> Audits year unverified this pass; homepage silent on Funding investors, API, Testnets |
| MetaMask | verified | cells rechecked 2026-12-29 (ENS subdomains not separately evidenced, flagged) |
| Rabby | blocked | https://rabby.io/ returns "You need to enable JavaScript to run this app." (JS-only empty content) -> homepage-derived cells (Devices, Best For copy, TxSim/Scam/HW/ENS/Funding) unverified this pass |
| Trust | verified | cells rechecked 2026-12-29 (repo archived read-only Dec 21 2026; Active reflects last commit Dec 14 2026 per existing note) |
| Brave | verified | cells rechecked 2026-12-29 (Bitcoin row not shown on wallet page, flagged; Scam/ENS silent on page) |
| Rainbow | verified | cells rechecked 2026-12-29 (Scam/ENS/HW/API/Audits not re-evidenced on fetched pages, flagged; Solana in flight watch item) |
| Ledger Live | blocked | https://ledger.com/security audit list not rendered (JS), /security/audits 404; https://www.ledger.com/supported-crypto-assets JS-only -> chains Move/Cosmos extra unverifiable statically |
| Phantom | blocked | https://github.com/phantom/audit-reports linked from security page returns HTTP 404 publicly -> Audits firms/years unverifiable; Funding total not stated on official about page |
| OKX | blocked | https://web3.okx.com/en/wallet/features HTTP 404, feature/security pages JS-only -> License/API/Audits/TxSim/Scam/ENS/HW/Funding cells not recheckable statically |
| Zerion | blocked | audit firms public (Cure53, SlowMist, Zokyo, Secfault) but dates/reports not public on https://zerion.io/security -> Audits ❓ Priv year unverifiable; TxSim ⚠️ vs security-page preview claim left unchanged to stay consistent with FAQ line 191 |
| Sequence | blocked | https://docs.sequence.xyz/security HTTP 404 -> Audits ✅ 2026 cell unverifiable this pass |
| MEW | blocked | https://www.myetherwallet.com/ HTTP 403 Cloudflare -> homepage-sourced cells unverifiable statically |
| Enkrypt | blocked | https://www.enkrypt.com/ returned only frontmatter (JS-only) -> homepage cells (BestFor/RPC/API/Audits/TxSim/Account/Scam/ENS) unverifiable statically |
| Status | verified | cells rechecked 2026-12-29 (extension is beta Portfolio Wallet product, Core marked ⚠️ Partial on that basis) |
| Taho | verified | cells rechecked 2026-12-29 from release v0.70.0 notes and repo |
| imToken | verified | cells rechecked 2026-12-29 (License/API/Audits 2018/TxSim/Account/Testnets not re-fetched this pass, flagged) |
| Kohaku | blocked | Account cell 7702+4337: 4337 confirmed (Pimlico paymaster env) but 7702 not visible in repo README this pass -> unverified |
| Wigwam | blocked | https://wigwam.app/ HTTP 403 -> homepage cells unverifiable; repo cells rechecked |
| Frame | verified | cells rechecked 2026-12-29 (repo archived banner, homepage deprecated text) |
| 1inch | blocked | audit logos (SlowMist + Cure53) on https://1inch.com/wallet/ carry no dates or report links -> Audits ❓ Priv unverifiable; store-page cells need signed-in/JS |
| Argent | blocked | EVM chain icon not confirmed on https://www.ready.co/ready-x (Starknet wallet; no EVM chains listed) -> Chains cell partially unverifiable; Funding silent on homepage |
| Exodus | verified | cells rechecked 2026-12-29 (XRP/assets detail behind /assets not fetched, flagged) |
| Daimo | blocked | current company funding not published on https://daimo.com/ (repo funding.json shows Optimism RetroPGF grant) -> Funding 🟡 VC left unchanged, unverifiable |
| Block | blocked | blockwallet.io and www.blockwallet.io unreachable (transport error, not HTTP) -> homepage cells unverifiable; repo cells rechecked |

Counts: 9 verified (MetaMask, Trust, Brave, Rainbow, Status, Taho, imToken, Frame, Exodus), 15 blocked. Scores and Rec regenerated with `node scripts/sync_table_scores.js --write` after the cell edits (Rabby 86->89, Ambire 88->78 via Rel/Mo churn, Zerion 61->71, Taho 50->60, Ledger Live 67->65, Sequence 58->60, Status 53->59, Exodus 30->33, Brave 77->76); derived article score mentions updated by the same script.
