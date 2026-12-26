# Contributing to Wallet Radar

Keep the tables accurate and sourced. Tables are the source of truth.

Agents and maintainers: the commit, attribution and PR rules live in [AGENTS.md](./AGENTS.md) ("Git and attribution").

## Outside contributors

Fixing a row, adding a product or correcting a source? You can open a PR from a fork without following our agent rules:

- No agent commit format and no `Co-authored-by` trailer.
- No agent PR template. Any clear description works (see [Pull Request Description](#pull-request-description)).
- Fork PRs skip the **Check Commit Messages** and **Check PR Attribution** jobs; **Build & Lint** and **Vitest** still run. A maintainer approves the workflow runs before they start.
- Maintainers may push fix-up commits to your branch (a score re-sync, for example). Keep "Allow edits by maintainers" on.
- Vendors submitting their own product: say so in the PR. Every claim is checked against primary sources, and there is no pay-to-rank (see [Trust and transparency](./README.md#trust-and-transparency)).

Run the [checks](#before-you-open-a-pr) before you open the PR.

## Ground rules

These apply to everyone, people and agents.

- **No pay-to-rank.** Nobody can pay for a rank, an inclusion or a change to the method. Commercial links, if any, are labelled.
- **Sources.** Every claim links a source. Use official docs and sites first, then GitHub, then trusted structured sources such as WalletBeat. No shortened or redirect links.
- **Conservative values.** Prefer `Multi-chain` or `Unknown` to a number you cannot source. Use `~` for values that move. Chains are networks, not token counts.
- **Licences.** Tell open source, source-available and proprietary apart, and check the licence file in the repo, not just a badge.
- **No data loss.** Keep existing rows and columns. Removing one needs a maintainer's approval in the PR.
- **One source of truth.** The tables in `data/tables/` are the data. A value that appears in several docs must match everywhere. Scores come from the sync script; do not hand-edit them (see [Score Sync Workflow](#score-sync-workflow)). QR Payments is the exception: no script covers it, so its scores are set by hand.
- **Changelog.** Every data change gets a [CHANGELOG.md](./CHANGELOG.md) entry.
- **One change per PR.** A row fix and a code refactor go in separate PRs.

## Before you open a PR

Data changes (see [Score Sync Workflow](#score-sync-workflow)):

```bash
bun scripts/sync_table_scores.js --write
cd frontend && bun run test
```

Code or docs changes, from `frontend/`:

```bash
bun install
bun run lint && bun run type-check && bun run test && bun run build
```

Then from the repo root: `bun install && bunx vitest run tests/`. CI runs the same jobs. For UI changes, also check the page in light and dark mode. Code gotchas (theme classes, `next/image`, OG images, renames) are in [AGENTS.md](./AGENTS.md).

## Licence of contributions

Wallet Radar is licensed under the [Business Source License 1.1](https://github.com/chimera-defi/walletradar/blob/main/LICENSE). By opening a PR you agree that:

- Your contribution is licensed under the same terms.
- The licensor (Chimera) may also license it under other terms, including commercial licences and the Change License.
- You have the right to submit it. Do not paste text, data or code you cannot share; link the source instead.

## Quick Links

- **Software Wallets (EVM):** [SOFTWARE_WALLETS.md](./data/tables/SOFTWARE_WALLETS.md) | [Details](./data/tables/SOFTWARE_WALLETS_DETAILS.md) | refresh script: [scripts/refresh-github-data.sh](./scripts/refresh-github-data.sh)
- **Hardware Wallets (Cold Storage):** [HARDWARE_WALLETS.md](./data/tables/HARDWARE_WALLETS.md) | [Details](./data/tables/HARDWARE_WALLETS_DETAILS.md) | refresh script: [scripts/refresh-hardware-wallet-data.sh](./scripts/refresh-hardware-wallet-data.sh)
- **Crypto Cards:** [CRYPTO_CARDS.md](./data/tables/CRYPTO_CARDS.md) | [Details](./data/tables/CRYPTO_CARDS_DETAILS.md)
- **Ramps (On/Off-Ramp Providers):** [RAMPS.md](./data/tables/RAMPS.md) | [Details](./data/tables/RAMPS_DETAILS.md)
- **QR Payments:** [QR_PAYMENTS.md](./data/tables/QR_PAYMENTS.md) | [Details](./data/tables/QR_PAYMENTS_DETAILS.md). No sync script covers this table, so its Score column is maintained by hand (method: Scoring Methodology in the details file).
- **Perp DEXes:** [PERP_DEXES.md](./data/tables/PERP_DEXES.md). Unscored; the venue list, open interest and 24h volume come from [PerpDexList](https://perpdexlist.com/exchanges). Fees, leverage and access come from each venue's docs; `?` means not stated there.
- **Lending:** [LENDING.md](./data/tables/LENDING.md). Unscored. DeFi rows are the largest lending protocols by amount borrowed in DefiLlama's lending category, used only to pick venues (DefiLlama's terms bar republishing its data, so no DefiLlama figures go on the page). Centralised rows come from Google search suggestions. Every cell comes from the lender's own site, docs, terms, address registry or on-chain settings (Coinbase's from its help text as shown in search results, as the page notes); `?` means not stated there. LTV figures name their market.
- **Prediction Markets:** [PREDICTION_MARKETS.md](./data/tables/PREDICTION_MARKETS.md) | [Details](./data/tables/PREDICTION_MARKETS_DETAILS.md). Unscored; use official sources and preserve Unknown where a fact cannot be verified.
- **Launchpads:** [LAUNCHPADS.md](./data/tables/LAUNCHPADS.md). Unscored. Rows are the largest launchpads by 30-day fees in DefiLlama's Launchpad category, used only to pick venues (no DefiLlama figures go on the page); launchpads with no readable official docs or terms are left out. Every cell, chains included, comes from the launchpad's own docs, site or terms; `?` means not stated there.

---

## Score Sync Workflow

Scores and recommendation cells are generated from the visible table columns. Do not hand-edit the score cells unless you are also changing the underlying data.

After any change to the comparison tables, run:

```bash
bun scripts/sync_table_scores.js --write
cd frontend
bun run test
```

What this does:

1. Recomputes `Score` and recommendation cells for software wallets, hardware wallets, cards, and ramps (`scripts/sync_table_scores.js` does not cover QR payments).
2. Sorts rows by computed score.
3. Refreshes the generated snapshot blocks near the top of the matching `*_DETAILS.md` files.
4. Fails the frontend smoke test if the markdown tables drift from the generated output.

Current methodology version: `2026-04-visible-columns-v3` (`SCORING_METHODOLOGY_VERSION` in `frontend/src/lib/scoring.js`).

### How the Rec mark is set

The Rec mark is a rank band, not a fixed score cutoff. `assignRecommendationBands` in `frontend/src/lib/scoring.js` sets it per table every time the sync script or the site build runs:

1. Inactive rows are 🔴 Avoid, whatever their score. So are cards permanently closed to new signups.
2. Software wallets only: a row with Core not full, or Developer Safety & Control of 10 or less, is ⚪ Not for dev.
3. The remaining rows (N of them) are sorted by score, lowest first. The bottom `floor(N × 0.25)` are 🔴 Avoid, the rows up to `floor(N × 0.5)` are 🟡 Situational, and the rest are 🟢 Recommended. Rows with equal scores keep their table order, so the cutoffs are rounded down and ties are not split by any other rule.
4. A row with status "launching" cannot be 🟢. It is capped at 🟡.

So the same score can land in different bands in different tables, and in the same table after other rows change. Never write a Rec by hand.

### Scoring weights and thresholds

`frontend/src/lib/scoring.js` is the only implementation. The rules below mirror it; if you change the formula, update the code first, then rerun the sync script.

#### Software wallet scoring (100 points)

| Category | Max | How it scores |
|---|---:|---|
| Core Readiness | 20 | Core ✅ with mobile and browser device icons: 20. Core ⚠️: 10. Otherwise mobile or browser icon: 4. |
| Release Discipline | 15 | Inactive row: 4. Releases/month unknown: 9. ≤2: 15; ≤4: 13; ≤6: 11; ≤8: 8; >8: 5. |
| Developer Safety & Control | 24 | Tx Sim ✅ 10 / ⚠️ 5. RPC ✅ 4 / ⚠️ 2. Scam ✅ 4 / ⚠️ 2. Testnets ✅ 4. Hardware support ✅ 2 / ⚠️ 1. |
| Ecosystem & Accounts | 15 | Chain families 6+: 5; 4-5: 4; 2-3: 3; 0-1: 1. Account types (Safe, 4337, 7702): 2+ of 3 scores 5, 1 scores 3, 0 scores 1. ENS/Naming full: 2; basic or import: 1. Device extras: desktop + web 3; desktop or web 2; mobile + browser 1. |
| Transparency & Access | 14 | GitHub link 3. License ✅ open 4 / ⚠️ partial 2. API open 4 / public 3 / partial 2. Funding 🟢 3 / 🟡 2. |
| Maintenance & Assurance | 12 | Activity ✅ active 7 / ⚠️ slow 4 / 🔒 private 3 / inactive 0. Audits ✅ recent 5 / 🐛 bounty 3 / ⚠️ old 2 / none 0. |

Chain families count the eth, btc, sol, move, cosmos, polkadot and starknet chain icons, plus one for any of ton, tron, xrp, cardano, stellar, tezos or kadena named in the cell. A footnote mark alone does not count. Status parsing treats ✅/active as active, ⚠️/slow as slow, 🔒/private as private, `TBD` as unknown and ❌/inactive as inactive.

#### Hardware wallet scoring (100 points)

| Category | Max | How it scores |
|---|---:|---|
| Security Architecture | 34 | Air-gap ✅: 10. Secure element: Tropic01 24; dual/triple 22; Optiga/ATECC/EAL6/EAL7 20; generic SE 18; none 4. |
| Transparency & Maintenance | 28 | GitHub: public link 8; "SDK only" 4. Open source: ✅ full 12 / ⚠️ partial 7 / SDK only 4. Activity ✅ active 8 / ⚠️ slow 5 / 🔒 private 3 / inactive 0. |
| Usability & Value | 32 | Display: touch color 12; e-ink 10; color LCD 9; touch 8; mono OLED 7; LCD 6; none 1. Price average: ≤$80 10; ≤$120 8; ≤$180 6; ≤$260 4; ≤$350 2; higher 1; unknown 4. Connectivity: offline-only QR/MicroSD 10; QR/MicroSD with other 8; USB only 6; USB + BT 4; NFC 3; WiFi 2; unclear 3. |
| Company Track Record | 6 | Founded year: ≤2014 4; ≤2018 3; ≤2021 2; later or unknown 1. Funding 🟢 2 / 🟡 1. |

Range prices use all amounts in the cell, averaged, in USD or EUR face value. Activity uses the same status parsing as software.

#### Card scoring (100 points)

Raw points total 90; the final score is `raw / 90 × 100`, clamped to 0–100. An inactive card subtracts 28 raw points.

| Category | Max (raw) | How it scores |
|---|---:|---|
| Product Model | 10 | Card type: credit 6; debit 5; business 4; other 3. Business support ✅ 4 / ⚠️ 2. |
| Custody & Coverage | 25 | Custody 🔐 14 / 🏦 6 / other 8. Region: 🌍 11; US + EU or 10+ countries 10; US/EU/UK/CA/AU 8; other 5. |
| Rewards Value | 25 | Cashback rate: ≥8% 15; ≥5% 13; ≥3% 10; ≥1% 6; lower 1 ("up to" takes 80% of the maximum rate). Rewards: multi/stables 10; BTC/ETH/USDC/USDT/crypto 7; none 0; other 4. |
| Fee Friction | 20 | Annual fee: unknown 3; none 12; ≤$20 10; ≤$100 7; ≤$300 4; higher 1; unparseable 8. Monthly fees are annualised. FX fee: weekday rate 4; 0% 8; ≤1% 6; ≤2% 4; ≤3% 2; higher 1; unknown 2. |
| Delivery Confidence | 10 | Status ✅ active 10 / verify 6 / 🔄 launching 4 / ❌ inactive 0. |

Card status reads ❌/inactive/discontinued as inactive, ✅ as active, 🔄 as launching, and anything else as verify.

#### Ramp scoring (100 points)

| Category | Max | How it scores |
|---|---:|---|
| Coverage | 25 | Global 25; ≥150 countries 23; ≥100 20; ≥50 16; ≥20 12; lower 8; "US + select" or "select global" 12. |
| Product Breadth | 15 | Type "both" with both flow ✅: 15; both flows ✅: 13; one flow ✅: 8; neither 4. |
| Developer UX | 18 | Excellent 18; advanced 16; great 15; good 11; basic 7; other 10. |
| Pricing Shape | 25 | Fee model: low 15; medium 11; usage-based/custom/variable 8; high 5. Minimum fee: ≤$1 10; ≤$3 8; ≤$5 6; ≤$10 4; higher 2; unknown 7; custom 5. |
| Operational Confidence | 15 | Status ✅ active 15 / verify 9 / 🔄 launching 5 / ❌ inactive 0. |
| Company Track Record | 2 | Founded ≤2015: 1. Funding 🟢: 1. |

The Rec mark follows the [rank bands](#how-the-rec-mark-is-set) for all four scored tables.

## Adding a New Software Wallet

### Prerequisites

1. ✅ It's an EVM-compatible wallet (Ethereum, Polygon, Arbitrum, etc.)
2. ✅ It has been publicly released (not alpha/private beta)
3. ✅ It has a GitHub repo OR is a well-known proprietary wallet

### Step 1: Gather Required Data

The table header in `data/tables/SOFTWARE_WALLETS.md` (21 columns) is the contract; the smoke test (`frontend/scripts/smoke-test-wallet-data.js`) fails if it changes. Value meanings are in "Column Definitions" in `SOFTWARE_WALLETS_DETAILS.md`.

| Column | How to Verify |
|--------|---------------|
| **Wallet** | `[**Name**](official-site-url)` |
| **Score** | Generated from the visible columns after sync |
| **Core** | ✅ only if it has both a mobile app and a browser extension |
| **Rel/Mo** | Count releases per month on the repo's releases page (`?` if private) |
| **RPC** | Check if custom RPC can be added |
| **GitHub** | Find the main wallet repo (not SDK/packages) |
| **Active** | Check last commit date on default branch |
| **Chains** | Chain icons from official docs or registry files. Footnote marks do not score: a named non-EVM family without its own column icon (TON, TRON, XRP, Cardano, Stellar, Tezos, Kadena) must also appear in the cell |
| **Devices** | Check app stores + Chrome Web Store |
| **Testnets** | Check if custom RPC/chains can be added |
| **License** | Read LICENSE file in repo root |
| **API** | Is the backend open, public, partial or closed (separate from the client licence) |
| **Audits** | Search repo for `/audits` folder or security page |
| **Funding** | Research company backing, funding rounds |
| **Tx Sim** | Test wallet or check WalletBeat |
| **Scam** | Test wallet or check WalletBeat |
| **Account** | EOA, Safe, EIP-4337, or EIP-7702 |
| **ENS/Naming** | Test sending to a `.eth` name |
| **HW** | Check settings for Ledger/Trezor support |
| **Best For** | Your assessment of ideal use case |
| **Rec** | Generated from the computed score and activity status |

### Step 2: Add to Main Table

Add your row to `data/tables/SOFTWARE_WALLETS.md`. Put `0` and `🔴` in Score and Rec; the sync script replaces them and sorts the rows.

```markdown
| [**WalletName**](https://example.com/) | 0 | ✅ | ~2 | ✅ | [repo](https://github.com/org/repo) | ✅ | <img src="/chains/eth.svg" width="16" title="EVM"> | 📱🌐 | ✅ | ✅ MIT | 🌐 Public | ✅ 2024 | 🟢 Company | ✅ | ✅ | EOA | ✅ Basic | ✅ | Use Case | 🔴 |
```

### Step 3: Update Other Sections

If applicable, also update in `data/tables/SOFTWARE_WALLETS_DETAILS.md`:

- [ ] **GitHub Metrics**
- [ ] **Security Audits** (if audited)
- [ ] **Account Type Support**
- [ ] **Hardware Wallet Support**
- [ ] **ENS & Address Resolution**
- [ ] **Browser Integration**
- [ ] **Monetization & Business Model**
- [ ] **Security Features (Tx Simulation & Scam Protection)**
- [ ] **Privacy & Data Collection**

The "Current Top Rows" block is generated by the sync script; do not edit it.

### Step 4: Add to Changelog

Add an entry to [CHANGELOG.md](./CHANGELOG.md). It has three kinds of entry:

- **Per-item changes** (a row added, a status, score or rating change): one table row in the matching category table (Software Wallets (EVM), Hardware Wallets (Cold Storage), Crypto Cards), newest first.
- **Cross-cutting passes** (a data recheck, a refactor, a UI change): a bullet under the newest `## YYYY-MM-DD` heading at the top; add a new heading for a new date.
- **Scripts and tooling:** a row in the Tooling table.

```markdown
| Dec 2025 | **WalletName** | Added | New wallet with score XX |
```

---

## Adding a New Hardware Wallet

### Prerequisites

1. ✅ It's an actual hardware device (not software/mobile wallet)
2. ✅ It's commercially available (not crowdfunding/prototype)
3. ✅ It stores private keys on device (true cold storage)

### Step 1: Gather Required Data

The header in `data/tables/HARDWARE_WALLETS.md` is the contract (13 columns); value meanings are in "Column Definitions" in `HARDWARE_WALLETS_DETAILS.md`.

| Column | How to Verify |
|--------|---------------|
| **Wallet** | `[**Name**](official-site-url)` |
| **Score** | Generated from the visible columns after sync (see [hardware wallet scoring](#hardware-wallet-scoring-100-points)) |
| **GitHub** | Firmware repo link, or "Private" if closed |
| **Air-Gap** | Check if device requires USB/BT connection during signing |
| **Open Source** | Find firmware repo on GitHub; verify it's actual firmware, not just SDK |
| **Secure Element** | Check official specs for SE chip (e.g., ATECC608, Optiga) |
| **Display** | Screen type, size, touch capability |
| **Price** | Check official store (not Amazon/resellers) |
| **Conn** | USB, Bluetooth, QR, NFC, MicroSD, WiFi |
| **Activity** | Check last commit date on the firmware repo |
| **Founded** | Year the company was founded (official site, press) |
| **Funding** | Research company funding and background |
| **Rec** | Generated after sync |

Founded and Funding feed Company Track Record; Price feeds Usability & Value. See [Hardware wallet scoring](#hardware-wallet-scoring-100-points).

### Step 2: Add to Main Table

Add your row to `data/tables/HARDWARE_WALLETS.md`:

```markdown
| [**WalletName**](https://example.com/) | 0 | [firmware](https://github.com/org/repo) | ✅ Full | ✅ Full | ✅ Dual SE | Touch Color | ~$XXX | USB | ✅ Active | YYYY | 🟡 VC | 🔴 |
```

Keep placeholder score/recommendation (`0` / `🔴`) and run `bun scripts/sync_table_scores.js --write`.

### Step 3: Update Other Sections

If applicable, also update in `data/tables/HARDWARE_WALLETS_DETAILS.md`:

- [ ] **GitHub Metrics (Firmware Repositories)** (if open source)
- [ ] **Security Features Comparison**
- [ ] **Quick Recommendations** and **Wallets to Avoid or Use with Caution**, if the wallet belongs there
- [ ] **Changelog**: Add entry to [CHANGELOG.md](./CHANGELOG.md)

### Step 4: Run Verification

```bash
cd scripts
./refresh-hardware-wallet-data.sh --markdown
```

---

## Adding a New Ramp Provider

### Prerequisites

1. ✅ It's a legitimate on-ramp and/or off-ramp service (not just a wallet feature)
2. ✅ It's publicly available (not private/enterprise-only without public docs)
3. ✅ It has developer documentation or API/SDK available

### Step 1: Gather Required Data

| Column | How to Verify |
|--------|---------------|
| **Score** | Generated from the visible columns after sync (see [ramp scoring](#ramp-scoring-100-points)) |
| **Provider** | `[**Name**](official-site-url)`; the link is the only URL, there is no URL column |
| **Type** | Both, On-Ramp only, or Off-Ramp only |
| **On-Ramp** | ✅ if supports fiat → crypto, ❌ otherwise |
| **Off-Ramp** | ✅ if supports crypto → fiat, ❌ otherwise |
| **Coverage** | Check official docs for supported countries/regions |
| **Fee Model** | Check pricing page or API docs |
| **Min Fee** | Check pricing page (use ~ prefix if approximate) |
| **Dev UX** | Check developer docs (SDK, Widget, API) |
| **Status** | ✅ Active, ⚠️ Verify (needs verification), 🔄 Launching, ❌ Inactive |
| **Founded** | Year the company was founded |
| **Funding** | Research company funding and background (🟢 / 🟡 / 🔴 label) |
| **Best For** | Your assessment of ideal use case |
| **Rec** | Generated by the rank bands (see [How the Rec mark is set](#how-the-rec-mark-is-set)) |

### Step 2: Add to Main Table

Add your row to `data/tables/RAMPS.md` (header: 14 columns). Use `0` and `🔴` for Score and Rec; the sync script fills them in and sorts the rows (highest first):

```markdown
| [**ProviderName**](https://provider.com/) | 0 | Both | ✅ | ✅ | ~160+ Countries | Medium | ~$5.00 | Excellent (React SDK) | ✅ | 2017 | 🟡 VC | Developers | 🔴 |
```

Use markdown link format `[**Name**](url)` for provider name to enable clickable links.

### Step 3: Update Other Sections

If applicable, also update in `data/tables/RAMPS_DETAILS.md`:

- [ ] **Fee Structure Analysis**
- [ ] **Developer Experience (DX)**
- [ ] **Integration Guides**
- [ ] **Provider-Specific Notes**
- [ ] **Verification status by provider**
- [ ] **Changelog**: Add entry to [CHANGELOG.md](./CHANGELOG.md)

Adding a whole new comparison type, including its parser, pages, navigation and OG images, has its own checklist in [docs/ADDING_A_CATEGORY.md](docs/ADDING_A_CATEGORY.md).

---

## Adding a New Crypto Card

See existing `data/tables/CRYPTO_CARDS.md` for card-specific guidelines. Follow similar pattern to software/hardware wallets. The header there is the contract. A new row also needs an entry in `data/card-verification.json` (`tests/card-freshness.test.ts` fails otherwise). Re-verification passes: [docs/CARD_RESWEEP_RUNBOOK.md](docs/CARD_RESWEEP_RUNBOOK.md).

---

## Updating Existing Data

### Activity Status Updates

**For Software Wallets:**

```bash
cd scripts
./refresh-github-data.sh --markdown
```

**For Hardware Wallets:**

```bash
cd scripts
./refresh-hardware-wallet-data.sh --markdown
```

If a wallet's status changes, update the main table `Active` column (or strikethrough if abandoned), the GitHub Metrics table, rerun the sync script, and add a changelog entry to [CHANGELOG.md](./CHANGELOG.md).

### Audit Updates

When a wallet publishes a new audit: update the `Audits` column in the main table and the Security Audits section, rerun the sync script, and add a changelog entry to [CHANGELOG.md](./CHANGELOG.md).

---

## Verification Standards

### What Requires Verification

| Claim | Verification Method |
|-------|---------------------|
| License | Read LICENSE file in repo |
| Activity | Check last commit via GitHub API |
| Chain count | Official docs or registry file |
| Audit | Link to audit report |
| Funding | Press releases, Crunchbase, etc. |
| Ramp coverage | Official docs or API documentation |
| Ramp fees | Pricing page or API docs |

### What Doesn't Require Verification

- Feature claims from official docs (trust but verify when possible)
- WalletBeat data (already verified)
- GitHub stars/issues (automated)

---

## Pull Request Description

Agents and maintainers: follow [.github/pull_request_template.md](./.github/pull_request_template.md). It requires **Agent** (actual model), **Co-authored-by**, **Summary**, **Original Request**, **Changes Made** and **Testing & Verification**. For non-fork PRs, CI (`.github/workflows/pr-attribution-check.yml`) fails if any are missing. The rules are in [AGENTS.md](./AGENTS.md).

Outside contributors: the template is optional. Any clear description works. For a new or changed row, include:

- The sources: official docs or site first, then GitHub; WalletBeat link if available.
- What you verified (repo, last commit date, licence, chain count, as they apply).
- If you are the vendor of the product, say so.

---

## Renaming Files or Changing URLs

Comparison pages follow this pattern:

- **Table view:** `CATEGORY.md` → `/docs/category` (e.g., `data/tables/SOFTWARE_WALLETS.md` → `/docs/software-wallets`)
- **Details view:** `CATEGORY_DETAILS.md` renders inside the category page at `/docs/category/#details` (e.g., `data/tables/SOFTWARE_WALLETS_DETAILS.md` → `/docs/software-wallets/#details`)

Slug generation: `filename.replace('.md', '').toLowerCase().replace(/_/g, '-')`.

To rename a data file or route, follow the checklist in [AGENTS.md](./AGENTS.md) ("Gotchas") and search for leftovers with `rg -n "old-name" .`. For public URLs, add redirects as described in [docs/REDIRECTS.md](docs/REDIRECTS.md). Social networks cache OG images: bump `ogImageVersion` in `frontend/src/lib/brand.ts` (default `'v5'`, or `NEXT_PUBLIC_OG_IMAGE_VERSION`) when regenerating them. Run the [checks](#before-you-open-a-pr) after the rename.

---

## Adding a New Comparison Type

See [docs/ADDING_A_CATEGORY.md](docs/ADDING_A_CATEGORY.md) for the checklist. For card re-verification passes see [docs/CARD_RESWEEP_RUNBOOK.md](docs/CARD_RESWEEP_RUNBOOK.md).

---

## Questions?

Open an issue if you're unsure about how to classify a wallet's license, what activity status to assign, how to score a particular feature, or how to add a new comparison type. We're happy to help!
