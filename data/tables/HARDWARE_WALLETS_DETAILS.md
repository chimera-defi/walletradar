# Hardware Wallet Comparison (Cold Storage Alternatives to Ledger) - Full Documentation

> 📊 **View the comparison table:** [See all wallets at a glance →](./HARDWARE_WALLETS.md)

> **Source of truth note:** `Score` and `Rec` come from the visible columns in [HARDWARE_WALLETS.md](./HARDWARE_WALLETS.md); if a long-form section below mentions older numeric scores, trust the main comparison table.

> **TL;DR:** The generated snapshot below mirrors the main table's order and scores. Use it for the latest rankings. The sections after it explain security architecture, firmware transparency and tradeoffs.

<!-- GENERATED_HARDWARE_SNAPSHOT_START -->
> **Current generated snapshot:** Keystone 3 Pro (92, ✅ Active, 🟢), ColdCard Mk4 (86, ✅ Active, 🟢), ColdCard Mk5 (85, ✅ Active, 🟢), and Keycard Shell (84, ✅ Active, 🟢). Regenerated from [HARDWARE_WALLETS.md](./HARDWARE_WALLETS.md) by `scripts/sync_table_scores.js` using methodology `2026-04-visible-columns-v3`.

### Current Top Rows (generated)
| Rank | Wallet | Score | Activity | Rec |
| ---- | ------ | ----- | -------- | --- |
| 1 | **Keystone 3 Pro** | 92 | ✅ Active | 🟢 |
| 2 | **ColdCard Mk4** | 86 | ✅ Active | 🟢 |
| 3 | **ColdCard Mk5** | 85 | ✅ Active | 🟢 |
| 4 | **Keycard Shell** | 84 | ✅ Active | 🟢 |
| 5 | **ColdCard Q** | 82 | ✅ Active | 🟢 |
<!-- GENERATED_HARDWARE_SNAPSHOT_END -->

**Last Updated:** December 27, 2026 | [Scoring Methodology](#scoring-methodology) | [GitHub Activity Data](#github-metrics-firmware-repositories) | [Company Aggregates](#company-aggregates-derived)

**Related:** See [Software Wallet Comparison](./SOFTWARE_WALLETS.md) for EVM wallet recommendations and integration details.
**Companies:** See [Company Aggregates](#company-aggregates-derived) for aggregated scores and wallet counts by manufacturer.

---

## Table of Contents

- [Complete Hardware Wallet Comparison](./HARDWARE_WALLETS.md#complete-hardware-wallet-comparison) (Table View)
- [Quick Recommendations](#quick-recommendations)
- [GitHub Metrics](#github-metrics-firmware-repositories)
- [Security Deep Dive](#security-deep-dive)
- [Scoring Methodology](#scoring-methodology)
- [Wallets to Avoid or Use with Caution](#wallets-to-avoid-or-use-with-caution)
- [Why Look Beyond Ledger?](#why-look-beyond-ledger)
- [Ledger Migration](#ledger-migration)
- [Resources](#resources)
- [Company Aggregates](#company-aggregates-derived)

---

## Column Definitions

Complete explanations for all table columns:

| Column | Values | Meaning |
|--------|--------|---------|
| **Score** | 0-100 | Weighted score prioritizing security, transparency, activity, company track record, and UX. See [Scoring Methodology](#scoring-methodology) |
| **GitHub** | Link or "Private" | Firmware repository link | "Private" = closed source firmware |
| **Air-Gap** | ✅ Full / ❌ | ✅ Full = QR/MicroSD only (never connects to computer during signing) | ❌ = USB/BT connection required |
| **Open Source** | ✅ Full / ⚠️ Partial / ❌ Closed | ✅ Full = Firmware + bootloader open source | ⚠️ Partial = App open, firmware closed | ❌ Closed = No open source code |
| **Secure Elem** | ✅ Type / ❌ None | ✅ = Has Secure Element chip (Optiga, ATECC, STM32, etc.) | ❌ = MCU only (no hardware security chip) |
| **Display** | Type | Screen type: Touch Color, Mono OLED, Color LCD, LCD, E-Ink Touch, None (NFC card) |
| **Price** | ~$XXX | Approximate USD price (verify on official site). *DIY wallets = component cost varies |
| **Conn** | USB, BT, QR, NFC, MicroSD, WiFi | Connection methods: USB-C, USB, Bluetooth (BT), QR codes, NFC, MicroSD card, WiFi |
| **Activity** | ✅ / ⚠️ / ❌ / 🔒 | ✅ = Active (≤30 days since last commit) | ⚠️ = Slow (1-4 months) | ❌ = Inactive (4+ months) | 🔒 = Private repo |
| **Rec** | 🟢 / 🟡 / 🔴 | 🟢 = Top half of active rows | 🟡 = Middle quartile | 🔴 = Bottom quartile or inactive |

**Special Notes:**
- ~~Strikethrough~~ = Abandoned/inactive wallet
- *DIY wallets = Requires self-assembly, price varies based on components

---

### GitHub Metrics (Firmware Repositories)

**Source:** GitHub API, refreshed weekly (default-branch last commit, stars, open issues plus pull requests); dates are in the Last Commit column

| Wallet | Repository | Last Commit | Stars | Issues | Ratio | Status |
|--------|------------|-------------|-------|--------|-------|--------|
| **Trezor** | [trezor/trezor-firmware](https://github.com/trezor/trezor-firmware) | Dec 26, 2026 | 1,903 | 860 | 45.2% | ✅ Active |
| **Blockstream Jade** | [Blockstream/Jade](https://github.com/Blockstream/Jade) | Dec 28, 2026 | 523 | 126 | 24.1% | ✅ Active |
| **SeedSigner** | [SeedSigner/seedsigner](https://github.com/SeedSigner/seedsigner) | Dec 16, 2026 | 1,354 | 332 | 24.5% | ✅ Active |
| **Specter DIY** | [cryptoadvance/specter-diy](https://github.com/cryptoadvance/specter-diy) | Dec 6, 2026 | 607 | 126 | 20.8% | ✅ Active |
| **Krux** | [selfcustody/krux](https://github.com/selfcustody/krux) | Dec 19, 2026 | 395 | 88 | 22.3% | ✅ Active |
| **Keystone** | [KeystoneHQ/keystone3-firmware](https://github.com/KeystoneHQ/keystone3-firmware) | Dec 25, 2026 | 233 | 172 | 73.8% | ✅ Active |
| **BitBox02** | [BitBoxSwiss/bitbox02-firmware](https://github.com/BitBoxSwiss/bitbox02-firmware) | Dec 22, 2026 | 400 | 83 | 20.8% | ✅ Active |
| **ColdCard** | [Coldcard/firmware](https://github.com/Coldcard/firmware) | Dec 16, 2026 | 780 | 29 | 3.7% | ✅ Active |
| **Foundation Passport (Core)** | [Foundation-Devices/passport2](https://github.com/Foundation-Devices/passport2) | Nov 26, 2026 | 86 | 18 | 20.9% | ⚠️ Slow repo, device discontinued |
| **Foundation Passport Prime** | [Foundation-Devices/KeyOS](https://github.com/Foundation-Devices/KeyOS) | Nov 13, 2026 | 38 | 18 | 47.4% | ⚠️ Slow |
| **OneKey Pro** | [OneKeyHQ/firmware-pro](https://github.com/OneKeyHQ/firmware-pro) | Nov 12, 2026 | 33 | 24 | 72.7% | ⚠️ Slow |
| **OneKey Classic 1S** | [OneKeyHQ/firmware](https://github.com/OneKeyHQ/firmware) | May 12, 2026 | 89 | 37 | 41.6% | ❌ Inactive |
| **KeepKey** | [keepkey/keepkey-firmware](https://github.com/keepkey/keepkey-firmware) | Oct 16, 2026 | 168 | 26 | 15.5% | ⚠️ Slow |

**Code Quality Notes:**
- ✅ **ColdCard (3.7%):** Few open issues relative to community size. This does not offset the July 2026 seed-generation advisory (see Security Incidents below).
- ✅ **BitBox02 (18.1%), Blockstream Jade (23.4%), Specter DIY (20.8%), Krux (20.6%):** Moderate ratios.
- ⚠️ **SeedSigner (23.9%):** Moderate. Large community with many feature requests.
- ⚠️ **Trezor (45.0%):** Higher ratio reflects a large feature set and user base.
- ⚠️ **Keystone (72.0%):** High. Many open issues relative to stars.
- 🔴 **OneKey Pro (72.7%):** High ratio, and the default branch is slow (see Last Commit in the table).
- ⚠️ **KeepKey:** Activity follows the default branch (`master`), like every other row. Some work also lands on `develop`, which the refresh does not read. Firmware v7.14.1 was released Jun 5, 2026. The device is on sale at keepkey.com. It is not abandoned.

**No public firmware repo (GitHub: Private):** Ledger, NGRAVE, Ellipal, SecuX, Tangem, BC Vault, GridPlus, Arculus (checked for a firmware repo on GitHub, 2026-10-15; Bitkey and Cypherock repos are public and listed in the main table). In the Open Source column, Ledger, NGRAVE, Tangem and GridPlus read ⚠️ Partial or ⚠️ SDK only; Ellipal, SecuX, BC Vault and Arculus read ❌ Closed. SafePal publishes firmware app code under GPL-3.0 (see below).

**Partial firmware, not refresh-tracked (SafePal):** SafePal publishes firmware app code under GPL-3.0 ([safepal-s1](https://github.com/SafePalWallet/safepal-s1), [safepal-x1](https://github.com/SafePalWallet/safepal-x1); last commits 2026-10-12); no bootloader source was found in either repo (checked 2026-12-24).

**Partial firmware, not refresh-tracked:** ERA Wallet ([ERAWLT/ERA-firmware-p](https://github.com/ERAWLT/ERA-firmware-p) and the related repos ERA-bootloader-p, ERA-bootstrapper-p, ERA-apps-p, ERA-crypto-p; last commits Nov 30 to Dec 1, 2025; checked 2026-11-19). The code is source-available (Business Source License 1.1), and the README says it cannot be built independently.

**Firmware Release Patterns:**
Frequent updates can indicate instability in a software wallet. Hardware wallet firmware updates are infrequent on purpose, for security. Most manufacturers release 2-4 firmware updates per year. Each update requires extensive security review and user action to install.

| Wallet | GitHub releases, Oct 15 2025 to Oct 15 2026 | Pattern |
|--------|------------------------|---------|
| Keystone | 21 releases | Frequent (active development) |
| Keycard Shell | 13 releases | Frequent |
| BitBox02 | 11 releases | About monthly |
| OneKey Pro (firmware-pro) | 10 releases | About monthly to bimonthly |
| Foundation Passport Prime (KeyOS) | 8 releases | Regular |
| Krux | 6 releases | About every two months |
| KeepKey | 3 releases | A few per year |
| Specter DIY | 2 releases | Infrequent |
| Foundation Passport (Core) | 2 releases | Infrequent (device discontinued) |
| OneKey Classic 1S (firmware) | 2 releases | Infrequent |
| SeedSigner | 1 release | Infrequent |
| Blockstream Jade, Trezor, ColdCard | 0 GitHub releases in this window | No GitHub Releases published in the window |

---

## Quick Recommendations

**Quick Answers (current scores from the main table):** Highest score? **Keystone 3 Pro** (92) at ~$149. Bitcoin-only? **ColdCard Mk5** (85) at ~$219 or **Mk4** (86, replaced by the Mk5 per coldcard.com/mk4 and no longer sold), after reading the July 2026 advisory below. Best value? **Trezor Safe 3** (77) at ~$39 (holiday sale, list $59). Budget QR-capable option? **Blockstream Jade** (74) at ~$53 (sale, list $79). See [full comparison table](./HARDWARE_WALLETS.md#complete-hardware-wallet-comparison) for all hardware wallets.

**Jump to:** [Comparison Table](./HARDWARE_WALLETS.md#complete-hardware-wallet-comparison) | [Scoring Methodology](#scoring-methodology) | [Security Deep Dive](#security-deep-dive) | [Why Look Beyond Ledger?](#why-look-beyond-ledger)

### Top Picks by Use Case

| Use Case | Top Pick | Score | Runner-Up | Budget Option |
|----------|----------|-------|-----------|---------------|
| **Highest Score** | Keystone 3 Pro | 92 | ColdCard Mk5 (85) | Trezor Safe 3 (~$39 sale, list $59) |
| **Bitcoin Only** | ColdCard Mk5 | 85 | Blockstream Jade Plus (72) | Blockstream Jade (~$53 sale, list $79) |
| **Air-Gapped** | Keystone 3 Pro | 92 | ColdCard Q (82) | SafePal S1 (~$50) |
| **Best Value** | Trezor Safe 3 | 77 | Blockstream Jade (74) | SafePal S1 (~$50) |
| **Beginners** | Trezor Safe 5 | 82 | BitBox02 (73, ~$158) | Blockstream Jade (~$53 sale, list $79) |
| **DIY/Self-Build** | SeedSigner | 70 | Specter DIY (68) | Krux (~$30-100, DIY parts cost varies) |

### DIY Signing Devices

For technically-inclined users who want maximum transparency and control:

| Device | What You Need | Difficulty | Best For |
|--------|---------------|------------|----------|
| **Specter DIY** | STM32F469I-DISCO board (has touchscreen) + QR scanner module | Medium | Bitcoin (multisig) and Liquid, experienced users |
| **SeedSigner** | Raspberry Pi Zero + camera + display | Easy-Medium | Bitcoin maximalists, popular community |
| **Krux** | M5StickV or similar | Easy | Beginners to DIY, cheapest option |

**DIY Trade-offs:**
- ✅ **Pros:** Fully open source, air-gapped, no supply chain trust, educational, cheap
- ❌ **Cons:** No Secure Element (lower physical security), requires assembly, no manufacturer warranty

### Wallets to Avoid or Use with Caution

| Wallet | Score | Issue |
|--------|-------|-------|
| **Ledger** (all models) | 51-59 | ⚠️ Ledger Recover capability — use with passphrase only |
| **Ellipal Titan** | 48 | Closed source, no Secure Element |
| **SecuX V20** | 48 | Closed source, unknown funding |
| **Arculus** | 39 | Closed source, NFC-only, no passphrase |
| **KeepKey** | 58 | No secure element (MCU only). Firmware is maintained (v7.14.1 released Jun 2026), so it is no longer listed as abandoned |
| **BC Vault** | 30 | Closed source, no SE, unconventional backup |
| **ColdCard (seeds made on affected firmware)** | see main table | Weak seed-generation RNG, funds stolen, seeds must be migrated (see Security Incidents) |

**See also:** [Why Look Beyond Ledger?](#why-look-beyond-ledger) for details on Ledger Recover concerns.

---

## Security Deep Dive

Secure element, firmware openness, reproducible builds and anti-tamper features for each device.

### Security Features Comparison

| Wallet | Secure Element | Air-Gap | Open Firmware | Reproducible | Passphrase | Multisig | Duress PIN | Anti-Tamper |
|--------|---------------|---------|---------------|--------------|------------|----------|------------|-------------|
| **Trezor Safe 5** | ✅ Optiga Trust M (EAL6+) | ❌ | ✅ | ✅ | ✅ | ✅ | ❌ | ✅ |
| **Keystone 3 Pro** | ✅ 3× SE (ATECC608B, DS28S60, MAX32520) | ✅ QR | ✅ | ✅ | ✅ | ✅ | ❌ | ✅ |
| **BitBox02** | ✅ ATECC608 | ❌ | ✅ | ✅ | ✅ | ✅ | ❌ | ✅ |
| **ColdCard Mk4** | ✅ Dual SE | ✅ MicroSD | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| **Blockstream Jade** | ❌ Virtual SE (blind oracle, no physical chip) | ✅ QR | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| **Foundation Passport (Core, discontinued)** | ✅ SE | ✅ MicroSD/QR | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| **Trezor Safe 3** | ✅ Optiga Trust M (EAL6+) | ❌ | ✅ | ✅ | ✅ | ✅ | ❌ | ✅ |
| **NGRAVE ZERO** | ✅ STM32 + SE (EAL7) | ✅ QR | ⚠️ | ❌ | ✅ | ❌ | ❌ | ✅ |
| **Specter DIY** | ❌ MCU only | ✅ QR | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ DIY |
| **Krux** | ❌ MCU only | ✅ QR | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ DIY |
| **SeedSigner** | ❌ MCU only | ✅ QR | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ DIY |
| **GridPlus Lattice1** | ✅ SE | ❌ WiFi | ⚠️ SDK | ❌ | ✅ | ✅ | ❌ | ✅ |
| **OneKey Pro (discontinued)** | ✅ SE | ✅ QR | ✅ | ⚠️ | ✅ | ❌ | ❌ | ✅ |
| **Ellipal Titan** | ❌ MCU only | ✅ QR | ❌ | ❌ | ✅ | ❌ | ❌ | ✅ |
| **SafePal S1** | ✅ SE | ✅ QR | ⚠️ | ❌ | ✅ | ❌ | ❌ | ✅ |
| **SecuX V20** | ✅ SE (Infineon) | ❌ | ❌ | ❌ | ✅ | ❌ | ❌ | ⚠️ |
| **Tangem** | ✅ SE (EAL6+ NFC) | ❌ NFC | ⚠️ | ❌ | ❌ | ❌ | ❌ | ✅ |
| **Ledger Nano X** | ✅ ST33J2M0 EAL5+ | ❌ | ⚠️ | ❌ | ✅ | ⚠️ | ❌ | ✅ |
| **Ledger Nano S+** | ✅ ST33K1M5 CC EAL6+ | ❌ | ⚠️ | ❌ | ✅ | ⚠️ | ❌ | ✅ |
| ~~**Ledger Nano S**~~ | ✅ SE (CC EAL5+) | ❌ | ⚠️ | ❌ | ✅ | ⚠️ | ❌ | ✅ |
| **Ledger Stax** | ✅ ST33K1M5 CC EAL6+ | ❌ | ⚠️ | ❌ | ✅ | ⚠️ | ❌ | ✅ |
| **KeepKey** | ❌ MCU only | ❌ | ✅ | ❌ | ✅ | ❌ | ❌ | ❌ |
| **Arculus** | ✅ SE (CC EAL6+) | ❌ NFC | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ |
| **BC Vault** | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ⚠️ |
| **ERA Wallet** | ✅ ATECC608C | ✅ QR | ⚠️ | ❌ | ✅ | ✅ | ❌ | ✅ |

**Security Feature Definitions:**
- **Secure Element:** Dedicated security chip to protect private keys (vs general-purpose MCU)
- **Air-Gap:** Device never connects physically to computer during transaction signing
- **Open Firmware:** Publicly auditable source code for device firmware
- **Reproducible:** Firmware can be compiled from source and verified against shipped binary
- **Passphrase:** Optional 25th word for hidden wallet functionality
- **Multisig:** Native support for multi-signature setups
- **Duress PIN:** Decoy wallet that appears when entered under duress
- **Anti-Tamper:** Physical tamper-evident features (seals, mesh, self-destruct)

---

## Scoring Methodology

**Quick Reference:** Score = Security Architecture (34) + Transparency & Maintenance (28) + Usability & Value (32) + Company Track Record (6) = 100 total

Hardware wallet scores are generated from the visible columns in [HARDWARE_WALLETS.md](./HARDWARE_WALLETS.md). This is the same "visible columns only" model used across software, cards and ramps:

| Category | Weight | Description | Data Sources |
|----------|--------|-------------|--------------|
| **Security Architecture** | 34 pts | Secure element profile + air-gap posture | Table columns |
| **Transparency & Maintenance** | 28 pts | Public firmware depth + open source + activity signal | Table columns |
| **Usability & Value** | 32 pts | Display ergonomics + price + connectivity tradeoffs | Table columns |
| **Company Track Record** | 6 pts | Founded year + funding durability signal | `Founded` + `Funding` columns |

Scores are generated from the visible columns in the [HARDWARE_WALLETS.md](./HARDWARE_WALLETS.md) table; the formula for new rows is in [CONTRIBUTING.md](../../CONTRIBUTING.md).

*DIY/self-build devices (Specter DIY, SeedSigner, Krux) have no Secure Element but are fully air-gapped via QR codes.*

---

## 2026 Security Incidents

| Date | Vendor | What happened | Source |
|------|--------|---------------|--------|
| 2026-01-05 | Ledger | E-commerce partner Global-e was breached. Names, contact details and order details (products and prices) of Ledger buyers exposed; number of customers not confirmed. Payment data, passwords and recovery phrases not affected, per Ledger and Global-e. News report quoting both companies; Ledger's own notice was not read. | [The Register](https://www.theregister.com/security/2026/01/06/ledger-confirms-customer-data-lifted-after-global-e-snafu/2443622) (news) |
| 2026-04-01 (fix), disclosed July 2026 | Keystone 3 Pro | Per OneKey Anzen (a competitor; joint disclosure), firmware 2.4.0 fixed an out-of-bounds flaw in the chip vendor's USB SDK, found in a joint audit with OneKey Anzen in March 2026, that could allow seed extraction. An attacker needs the device, the correct PIN, user approval of the USB connection and a computer they control. It reports no known use against Keystone users. Anyone below 2.4.0 should update; QR signing avoids this USB path. | [OneKey Anzen](https://onekey.so/blog/learn/usb-sdk-vulnerability-hardware-wallet-seed-extraction/), [Keystone 2.4.0 release](https://github.com/KeystoneHQ/keystone3-firmware/releases/tag/2.4.0) |
| 2026-06-03 | Trezor Safe 7 (Tropic Square TROPIC01 chip) | Ledger Donjon found a laser fault-injection attack in late January 2026; Tropic Square then extracted one more secret tied to PIN protection. Trezor says funds, PIN and backups are not exposed, no user action is needed, and the issue cannot be fixed by firmware. | [Trezor blog](https://trezor.io/blog/news/Trezor-response-TROPIC01-chip-disclosure-no-impact-to-your-funds) |
| 2026-07-09 | Tangem | Ledger Donjon (part of competitor Ledger) showed a laser fault-injection attack that lets someone with physical access to one card reset its password and take the funds. It affects all cards in circulation and cannot be patched, because the cards have no firmware update. It needs lab equipment (about $250,000) and specialist skills. Disclosed to Tangem 2026-02-10. Tangem calls the risk to everyday users "virtually non-existent" (reported by The Block). | [Ledger Donjon](https://donjon.ledger.com/blog/bypassing-tangem-card-security-with-laser-attack/), [The Block](https://www.theblock.co/news/ecosystems/2026-07-10-ledger-researchers-disclose-tangem-card-flaw-tangem-says-risk-to-everyday-users-is-virtually-non-existent-407871) |
| 2026-07-30 | Coinkite ColdCard | A build error in the 2021 library migration made seed generation use a software PRNG instead of the hardware TRNG. Attackers regenerated seeds offline and stole funds. Affected: Mk2/Mk3 firmware 4.0.1-4.1.9, Mk4/Mk5 before 5.6.0 (Edge before 6.6.0X), Q before 1.5.0Q (Edge before 6.6.0QX). Updating does not repair an existing seed; it must be migrated. Losses: Bitcoin Optech states above 1,000 BTC; TRM Labs (secondary) reports about 1,816 BTC. | [Coinkite advisory](https://coinkite.com/historical-disclosures), [Bitcoin Optech](https://bitcoinops.org/en/newsletters/2026/07/31/) |
| 2026-08-13 and 2026-09-04 | Trezor | Shipping provider ShipMonk was breached. 13,689 customers affected in the first notice, about 67,000 more US customers added on Sep 4 (80,689 total per Trezor). Names, emails, phone numbers and addresses exposed. Devices, keys and backups not affected. | [Trezor blog](https://trezor.io/blog/news/recent-customer-data-exposed-in-shipping-provider-incident) |
| 2026-08-16 and 2026-11-28 | SafePal | Per SafePal, an authorization flaw in an order-tracking plug-in exposed order data of about 39,798 customers (orders 2025-03-02 to 2026-04-11): names, emails, shipping addresses, phone numbers and purchases. On Nov 28 SafePal added 37,542 payment records (not unique customers) from 2022-09-06 to 2025-03-01: names, emails, countries, order IDs, products and payment IDs. Phishing emails and letters followed. Recovery phrases and private keys not affected. | [SafePal notice](https://www.safepal.com/en/blog/security-update) |
| 2026-08-17 | BitBox | Dixence update (firmware 9.26.5) fixed two severe firmware flaws found in internal audits; no exploitation reported. BitBox's GitHub release firmware/v9.26.5 (2026-08-17) confirms the release and lists "Security improvements"; the "two severe flaws" detail is from news reports only (UNVERIFIED against BitBox, whose blog was not found on 2026-10-17). | [BitBox release](https://github.com/BitBoxSwiss/bitbox02-firmware/releases/tag/firmware%2Fv9.26.5), [Cointelegraph](https://cointelegraph.com/news/bitbox-patches-severe-wallet-firmware-flaws) |
| 2026-09-09 | Trezor | Per Trezor, email provider Brevo was breached. 347,149 newsletter email addresses were exported, and a phishing email was sent from Trezor's account linking to an app that asked for the wallet backup. Trezor devices, wallets and account systems not affected. Trezor advises anyone who entered a backup to move funds to a new wallet. | [Trezor blog](https://trezor.io/blog/news/security-incident-at-brevo-our-third-party-email-provider) |
| 2026-10-15 | Ledger (devices from resellers in South East Asia) | Per Ledger, attackers bought genuine Ledger devices, fitted hidden implants that capture the recovery phrase during setup, and put them back on sale through resellers in South East Asia. Wallets were drained. Ledger says there was no flaw in its chip, operating system or servers, and asked authorized resellers and distributors to suspend sales in Southeast Asia and Hong Kong. | [Ledger blog](https://www.ledger.com/blog-response-hardware-implant-attack) |
| 2026-10-16 | SecuX (wallet app) | News-reported: a notification associated with the SecuX Android app linked to a phishing page asking for recovery words, around the time of emergency app maintenance on 2026-10-16. Users still reported access problems on 2026-10-17. The cause is UNVERIFIED against SecuX; Coinpaper (2026-10-18) found no confirmed evidence of an infrastructure breach. | [Coinpaper](https://coinpaper.com/37473/ripples-david-schwartz-flags-secux-wallet-phishing-alert-as-emergency-maintenance-raises-questions) |
| 2026-10-17 | NGRAVE (LIQUID app) | Per NGRAVE, attackers hijacked a third-party push notification provider and sent LIQUID users a fake security alert. It led to a copy of the NGRAVE site that asked for the recovery phrase or Perfect Key, and wallets of people who entered one were emptied. NGRAVE had traced about $2.56M from about 70 addresses as of 2026-10-19 and calls that a minimum. NGRAVE says the LIQUID app code and ZERO secrets were not breached. | [NGRAVE incident report](https://www.ngrave.io/en/blog/incident-report-fake-liquid-security-alert-17-october) |
| 2026-10-20 (disclosed 2026-10-24 and 2026-10-26) | Keystone 3 Pro | Per Keystone and news reports, a breach of Keystone's website exposed 25,964 buyer records (names, contact details, shipping addresses, orders) and the key used to check that a device is genuine. Keystone said it would destroy 18,835 unsold devices with the old key. Keystone warns that a device received after October 20 with the old key could be counterfeit even if it passes the check, and says not to use it until its support confirms it. Shipping resumed on 2026-11-23 with a new batch, and Keystone is sending replacements for devices received on or after October 20. Recovery phrases and wallet private keys not involved. | [Keystone statement](https://x.com/KeystoneWallet/status/2114719318722404578), [shipping update](https://x.com/KeystoneWallet/status/2124850461425680665), [The Hacker News](https://thehackernews.com/2026/10/keystone-to-destroy-18835-hardware.html) |
| 2026-10-30, updated 2026-11-12 | Trezor Safe 5 (sold by CryptoBilis) | Per Trezor, hardware implants that copy recovery words shown on the screen were found in three Safe 5 units bought from the reseller CryptoBilis between August and September 2026. Trezor reports no lost funds and no implants in other models or from other resellers. Trezor says firmware 2.13.1 (2026-11-11) stops the implants found, but cannot protect a backup captured earlier. Trezor advises anyone who bought any Trezor from CryptoBilis from March 2026 onwards to move funds to a new wallet with a new seed. | [Trezor update](https://trezor.io/blog/news/our-cryptobilis-investigation-what-we-found-and-what-weve-changed), [first notice](https://trezor.io/blog/news/implant-reported-in-a-trezor-sold-by-cryptobilis) |
| 2026-11-16, updated 2026-12-14 | Trezor | Per Trezor, shipping partner Skladon was breached. The first notice covered about 27,000 orders placed between 9 Aug and 7 Nov 2026. The December update reports 114,133 customers across two further datasets (orders from 8 Nov to 4 Dec 2026, and older orders mostly from 2021). Names, phone numbers, delivery addresses, emails and order details exposed; less for Anonymous Pickup orders. Devices and wallet backups not affected. | [Trezor blog](https://trezor.io/blog/news/data-breach-at-trezor-shipping-partner-skladon) |
| 2026-12-09 | SeedSigner | Per the SeedSigner release notes, 0.8.8 fixed six transaction-review flaws in v0.8.7 (one High, five Medium by the project's own rating): a malicious coordinator could misrepresent change, the fee or burned sats (worst cases include theft or loss of funds). Each needed the user's approval on the device; no use against users reported. No seed-generation vulnerabilities found. The project advises upgrading to 0.8.8 before signing. | [SeedSigner release](https://github.com/SeedSigner/seedsigner/releases/tag/0.8.8) |
| 2026-12-15 | Ledger (all devices) | Per Ledger: a Ledger OS random-number bias affected apps that sign with Schnorr signatures in random-nonce mode: Bitcoin Taproot, Kaspa, Qtum, Acre, Babylon Vault, Core, Hashi and Solar. With enough public signatures from one address, an attacker could recover its private key. Ledger released the OS and app fix on 2026-12-11. Recovery phrases are not affected. Per Ledger, updating does not protect addresses that already signed, and it advises anyone who sent from a Taproot (bc1p) account with a Bitcoin app older than 2.6.0 (Nano S: older than 2.2.10), or used the other listed apps, to update the app and Ledger OS, then move funds. | [Ledger technical report](https://www.ledger.com/blog-os-randomness-signatures-technical-report) |
| 2026-12-21 | BitBox | News-reported: BitBox said it is investigating a possible data breach at its third-party fiat payment provider, after customers got phishing emails at addresses used only for BitBox orders (reports since late November). Not confirmed. Emails and payment dates appear to be in the attackers' hands; payment methods, phone numbers and billing addresses could be affected. No evidence that the online store or internal systems were compromised. No device flaw reported. From news reports only (UNVERIFIED against BitBox, whose blog returned HTTP 403 on 2026-12-24). | [PANews](https://panews.io/articles/01a298fa-4f3a-7647-8d32-2b1fc9e01696), [TokenPost](https://www.tokenpost.com/news/technology/79697) |

No 2026 vulnerability reports were found for OneKey or Jade; this is an absence of search results, not an audit.

---

## Why Look Beyond Ledger?

**Ledger Recover (May 2023):** Firmware can extract and transmit seed phrase fragments to third-party custodians. Even if "optional," this capability violates the core principle that **private keys should NEVER leave the device**.

- 🔴 Firmware CAN extract seed, so the attack surface exists
- 🔴 Requires KYC, which links identity to wallet
- 🔴 2020 data breach exposed 272K users to phishing/physical threats

**If you must use Ledger:** Always enable passphrase (25th word). Recover cannot extract it.

---

## Ledger Migration

| From | To | Why |
|------|-----|-----|
| Nano S/S+ | Trezor Safe 3 | Lower price (~$39 sale, list $59 vs ~$69 for the S+), fully open source |
| Nano X | Trezor Safe 5 or Keystone 3 Pro | Better transparency or air-gapped |
| BTC holdings | ColdCard Mk5 or Q | Bitcoin-only focus. Generate the seed on firmware 5.6.0 or later (Q: 1.5.0Q or later) |

**Best practice:** Generate fresh seed on new device, then transfer assets (don't import Ledger seed).

---

## Sources

- ColdCard Mk4: not sold and replaced by Mk5 ([Mk4 notice](https://coldcard.com/mk4)); USB-C and NFC ([Mk4 docs](https://coldcard.com/docs/coldcard-mk4/)).
- ColdCard Mk5: ~$219, USB-C and NFC ([product page](https://coldcard.com/mk5)).
- ColdCard Q: ~$319, USB-C and NFC ([product page](https://coldcard.com/q)).
- OneKey Pro: discontinued, replaced by Pro 2 ([OneKey help](https://help.onekey.so/en/articles/17673493-onekey-product-lineup-what-s-currently-available)); QR air-gap signing, USB-C and Bluetooth ([product page](https://onekey.so/products/onekey-pro/)).
- OneKey Classic 1S and 1S Pure: USB-C and Bluetooth ([Classic 1S](https://onekey.so/products/onekey-classic-1s/), [buying guide](https://onekey.so/blog/learn/hardware-wallet-buying-guide/)).
- OneKey Pro 2: camera QR air-gap signing and ~$299 ([product page](https://onekey.so/products/onekey-pro-2/)); safeOS 2 source not currently public ([buying guide](https://onekey.so/blog/learn/hardware-wallet-buying-guide/)).
- BitBox02 Nova: Bluetooth ([firmware changelog](https://github.com/BitBoxSwiss/bitbox02-firmware/blob/master/CHANGELOG.md)); Optiga Trust M secure element (secondary source: [getbitcoin.guide](https://getbitcoin.guide/articles/bitbox02-review/)).
- Specter DIY: STM32F469I-DISCO board ([shopping list](https://github.com/cryptoadvance/specter-diy/blob/master/docs/shopping.md)).
- Ledger Nano S: end of life June 2022 ([Ledger policy](https://shop.ledger.com/pages/ledger-os-and-device-apps-policy)).
- Prices: Arculus $99 ([product page](https://www.getarculus.com/products/arculus-cold-storage-wallet.html)); Tangem 2-card set $59.90 ([pricing](https://tangem.com/en/pricing/)); Bitkey ~€230 ([site](https://bitkey.world/)); ERA Wallet $226 ([products](https://era-wallet.com/products)); KeepKey ~$60 ([store](https://keepkey.com/store)); imKey Pro $109.99 ([shop](https://shop.imkey.im/)); SafePal S1 and X1 ([store](https://www.safepal.com/en/store)); Ledger Nano S+, Nano X, Gen5, Flex and Stax ([Ledger shop](https://shop.ledger.com/products/ledger-nano-s-plus)).

---

## Resources

### Manufactured Wallets
- [Trezor](https://trezor.io/): [GitHub](https://github.com/trezor)
- [Keystone](https://keyst.one/): [GitHub](https://github.com/KeystoneHQ)
- [BitBox02](https://bitbox.swiss/): [GitHub](https://github.com/BitBoxSwiss)
- [Blockstream Jade](https://blockstream.com/jade/): [GitHub](https://github.com/Blockstream/Jade)
- [ColdCard](https://coldcard.com/): [GitHub](https://github.com/Coldcard)
- [Foundation Passport](https://foundation.xyz/): [GitHub](https://github.com/Foundation-Devices)
- [ERA Wallet](https://era-wallet.com/): [GitHub](https://github.com/ERAWLT)

### DIY Signing Devices
- [SeedSigner](https://seedsigner.com/): [GitHub](https://github.com/SeedSigner/seedsigner), Raspberry Pi-based
- [Specter DIY](https://specter.solutions/hardware/): [GitHub](https://github.com/cryptoadvance/specter-diy), STM32-based
- [Krux](https://selfcustody.github.io/krux/): [GitHub](https://github.com/selfcustody/krux), M5StickV/similar

### Verification & Research
- [WalletScrutiny](https://walletscrutiny.com/): Open source verification
- [Bitcoin Wiki - Hardware Wallets](https://en.bitcoin.it/wiki/Hardware_wallet)

---

## Company Aggregates (derived)

<!-- GENERATED_HARDWARE_COMPANIES_START -->
Derived from [HARDWARE_WALLETS.md](./HARDWARE_WALLETS.md) by `scripts/sync_table_scores.js`: the aggregated score is the mean of the company's row scores, grouped by the same rules as the [companies page](/companies/). Do not edit by hand.

| Company | Aggregated Score | Wallet Count | Wallets |
|---------|------------------|--------------|---------|
| **Keystone** | 92.0 | 1 | Keystone 3 Pro |
| **Coldcard** | 84.3 | 3 | ColdCard Mk4, ColdCard Mk5, ColdCard Q |
| **Trezor** | 79.7 | 3 | Trezor Safe 5, Trezor Safe 7, Trezor Safe 3 |
| **Keycard** | 74.5 | 2 | Keycard Shell, Keycard |
| **Foundation** | 72.0 | 2 | Foundation Passport (Core), Foundation Passport Prime |
| **BitBox** | 71.0 | 2 | BitBox02, BitBox02 Nova |
| **SafePal** | 70.5 | 2 | SafePal S1, SafePal X1 |
| **Cypherock** | 70.0 | 1 | Cypherock X1 Standard |
| **ERA** | 70.0 | 1 | ERA Wallet |
| **Krux** | 70.0 | 1 | Krux |
| **SeedSigner** | 70.0 | 1 | SeedSigner |
| **Blockstream** | 68.7 | 3 | Blockstream Jade, Blockstream Jade Plus, Blockstream Jade Core |
| **Specter** | 68.0 | 1 | Specter DIY |
| **OneKey** | 66.3 | 4 | OneKey Pro, OneKey Pro 2, OneKey Classic 1S, OneKey Classic 1S Pure |
| **NGRAVE** | 65.0 | 1 | NGRAVE ZERO |
| **KeepKey** | 58.0 | 1 | KeepKey |
| **Firefly** | 57.0 | 1 | Firefly |
| **Ledger** | 54.5 | 6 | Ledger Nano S+, Ledger Nano Gen5, Ledger Flex, Ledger Nano S, Ledger Nano X, Ledger Stax |
| **Bitkey** | 53.0 | 1 | Bitkey |
| **imKey** | 53.0 | 1 | imKey Pro |
| **Ellipal** | 48.0 | 1 | Ellipal Titan 2.0 |
| **SecuX** | 48.0 | 1 | SecuX V20 |
| **Tangem** | 46.0 | 1 | Tangem Wallet |
| **GridPlus** | 43.0 | 1 | GridPlus Lattice1 |
| **Arculus** | 39.0 | 1 | Arculus |
| **BC Vault** | 30.0 | 1 | BC Vault |
<!-- GENERATED_HARDWARE_COMPANIES_END -->

For the change history see [CHANGELOG.md](../../CHANGELOG.md).

---

*Last updated: December 25, 2026. Always verify current specifications on official sites before purchase.*
