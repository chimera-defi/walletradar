---
title: "State of Crypto Wallet Security 2026"
description: "Counts from Wallet Radar's software and hardware wallet tables: open source, secure elements, audits, scam alerts and transaction simulation."
category: guide
lastUpdated: "2026-12-25"
author: "Wallet Radar"
tags: ["security", "hardware-wallet", "software-wallet", "open-source", "audits"]
---

# State of Crypto Wallet Security 2026

## Short Answer

The tables cover 34 software wallets and 44 hardware wallets. In the hardware table, 33 of 44 list a secure element and 26 of 44 are marked full open source. In the software table, 19 of 34 are marked open source (FOSS), 12 offer built-in scam or phishing alerts, and 9 offer built-in transaction simulation. Only 8 of 34 show a recent audit (2023 or later); 21 show none, private or fork-only audit information.

## Scope

These are counts of rows in two tables: `data/tables/SOFTWARE_WALLETS.md` (34 rows) and `data/tables/HARDWARE_WALLETS.md` (44 rows). Counts include every row, including inactive, discontinued and partial-data rows. Values follow the legends in each table. A count shows what a table records, not a security test.

## Open Source

| Table | Open source | Partial / source-available | Proprietary / closed | n | Source table |
|-------|-------------|----------------------------|----------------------|---|--------------|
| Software (License) | 19 FOSS | 6 | 9 | 34 | `data/tables/SOFTWARE_WALLETS.md` |
| Hardware (Open Source) | 26 full | 14 | 4 | 44 | `data/tables/HARDWARE_WALLETS.md` |

The hardware full count includes Bitkey, which the table footnote marks with a proprietary fingerprint library. The 14 partial rows include one SDK-only entry.

## Secure Element

| Result | Wallets | n | Source table |
|--------|---------|---|--------------|
| Lists a secure element | 33 | 44 | `data/tables/HARDWARE_WALLETS.md` |
| No secure element documented | 11 | 44 | `data/tables/HARDWARE_WALLETS.md` |

The 11 without a documented secure element are 10 marked None (including 3 virtual secure elements) and 1 marked Not documented.

## Audits

| Audit column value | Wallets | n | Source table |
|--------------------|---------|---|--------------|
| Recent (2023 or later) | 8 | 34 | `data/tables/SOFTWARE_WALLETS.md` |
| Old or issues | 2 | 34 | `data/tables/SOFTWARE_WALLETS.md` |
| Bug bounty only | 3 | 34 | `data/tables/SOFTWARE_WALLETS.md` |
| None, private or fork-only | 21 | 34 | `data/tables/SOFTWARE_WALLETS.md` |

The 21 are 14 marked None, 6 marked Private and 1 marked Fork. The hardware table has no audits column.

## Scam Alerts

| Scam column value | Wallets | n | Source table |
|-------------------|---------|---|--------------|
| Built-in scam or phishing alerts | 12 | 34 | `data/tables/SOFTWARE_WALLETS.md` |
| Basic protection | 18 | 34 | `data/tables/SOFTWARE_WALLETS.md` |
| None | 0 | 34 | `data/tables/SOFTWARE_WALLETS.md` |
| Unknown (TBD) | 4 | 34 | `data/tables/SOFTWARE_WALLETS.md` |

## Transaction Simulation

| Tx Sim column value | Wallets | n | Source table |
|---------------------|---------|---|--------------|
| Built-in simulation | 9 | 34 | `data/tables/SOFTWARE_WALLETS.md` |
| Plugin or limited | 8 | 34 | `data/tables/SOFTWARE_WALLETS.md` |
| None | 13 | 34 | `data/tables/SOFTWARE_WALLETS.md` |
| Unknown (TBD) | 4 | 34 | `data/tables/SOFTWARE_WALLETS.md` |

## Recompute the Counts

Run this from the repo root. It reads the first table in each file and prints the counts above.

```js
node - <<'JS'
const fs = require('fs');
const { isFirstTableHeader, parseTable } = require('./frontend/src/lib/table-parse.js');
const table = (file) => {
  const lines = fs.readFileSync(`data/tables/${file}`, 'utf8').split('\n');
  const i = lines.findIndex((l, n) => isFirstTableHeader(l, n, lines));
  const { header, rows } = parseTable(lines, i);
  return rows.map((r) => Object.fromEntries(header.map((h, j) => [h, r[j]])));
};
const software = table('SOFTWARE_WALLETS.md');
const hardware = table('HARDWARE_WALLETS.md');
const count = (rows, col, match) => rows.filter((r) => match(r[col])).length;
const by = (rows, col, starts) => Object.fromEntries(starts.map((p) => [p, count(rows, col, (v) => v.startsWith(p))]));
console.log('software rows', software.length);
console.log('License', by(software, 'License', ['✅', '⚠️', '❌']));
console.log('Audits', by(software, 'Audits', ['✅', '⚠️', '🐛', '❓']));
console.log('Tx Sim', by(software, 'Tx Sim', ['✅', '⚠️', '❌', 'TBD']));
console.log('Scam', by(software, 'Scam', ['✅', '⚠️', '❌', 'TBD']));
console.log('hardware rows', hardware.length);
console.log('Open Source', by(hardware, 'Open Source', ['✅', '⚠️', '❌']));
console.log('Secure Elem', by(hardware, 'Secure Elem', ['✅', '❌']));
JS
```

These are counts of table entries only. A missing audit entry is not proof that no audit exists. TBD means the table has no value yet.
