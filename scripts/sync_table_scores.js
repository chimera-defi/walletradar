#!/usr/bin/env node
/* eslint-disable no-console */

const fs = require('fs');
const path = require('path');

const {
  SCORING_METHODOLOGY_VERSION,
  computeSoftwareScore,
  computeHardwareScore,
  computeCardScore,
  computeRampScore,
  assignRecommendationBands,
  recommendationEmoji,
} = require('../frontend/src/lib/scoring.js');

const { splitRow: parseRow, isSeparatorLine, isFirstTableHeader, tableEnd, parseTable, rowByHeader, cellsByHeader, stripMarkdown } = require('../frontend/src/lib/table-parse.js');

const { prepareCardRow, validateLifecycle } = require('../frontend/src/lib/card-lifecycle.js');

const ROOT = path.resolve(__dirname, '..');
const TABLES = path.join(ROOT, 'data', 'tables');

const TABLE_CONFIGS = [
  {
    label: 'software',
    file: path.join(TABLES, 'SOFTWARE_WALLETS.md'),
    nameHeader: 'Wallet',
    header: '| Wallet | Score | Rec | Best For | Active | Chains | Devices | Core | RPC | License | API | Audits | Tx Sim | Account | Rel/Mo | Testnets | Scam | ENS/Naming | HW | Funding | GitHub |',
    compute: computeSoftwareScore,
    updateCells: (row, scoreInfo) => {
      row['Score'] = String(scoreInfo.score);
      row['Rec'] = recommendationEmoji(scoreInfo.recommendation);
      return row;
    },
  },
  {
    label: 'hardware',
    file: path.join(TABLES, 'HARDWARE_WALLETS.md'),
    nameHeader: 'Wallet',
    header: '| Wallet | Score | Rec | Activity | Secure Elem | Air-Gap | Open Source | Display | Price | Conn | Founded | Funding | GitHub |',
    compute: computeHardwareScore,
    updateCells: (row, scoreInfo) => {
      row['Score'] = String(scoreInfo.score);
      row['Rec'] = recommendationEmoji(scoreInfo.recommendation);
      return row;
    },
  },
  {
    label: 'cards',
    file: path.join(TABLES, 'CRYPTO_CARDS.md'),
    nameHeader: 'Card',
    // Lifecycle (data/card-lifecycle.json): closed-signup cards leave the band pool; after the cutoff the row becomes discontinued.
    prepare: (row, { asOf }) => prepareCardRow(row, asOf, loadLifecycle()),
    header: '| Card | Score | Rec | Best For | Status | Region | Type | Custody | Cash Back | FX Fee | Rewards | Annual Fee | Biz |',
    separator: '| ---- | ----- | --- | -------- | ------ | ------ | ---- | ------- | --------- | ------ | ------- | ---------- | --- |',
    legacyHeaders: [
      '| Card | Score | Best For | Status | Region | Type | Custody | Cash Back | FX Fee | Rewards | Annual Fee | Biz |',
    ],
    compute: computeCardScore,
    updateCells: (row, scoreInfo) => {
      row['Score'] = String(scoreInfo.score);
      row['Rec'] = recommendationEmoji(scoreInfo.recommendation);
      return row;
    },
  },
  {
    label: 'ramps',
    file: path.join(TABLES, 'RAMPS.md'),
    nameHeader: 'Provider',
    header: '| Provider | Score | Rec | Best For | Coverage | Fee Model | Min Fee | Dev UX | Type | On-Ramp | Off-Ramp | Status | Founded | Funding |',
    separator: '| -------- | ----- | --- | -------- | -------- | --------- | ------- | ------ | ---- | ------- | -------- | ------ | ------- | ------- |',
    legacyHeaders: [
      '| Provider | Score | Best For | Coverage | Fee Model | Min Fee | Dev UX | Type | On-Ramp | Off-Ramp | Status | Founded | Funding |',
    ],
    compute: computeRampScore,
    updateCells: (row, scoreInfo) => {
      row['Score'] = String(scoreInfo.score);
      row['Rec'] = recommendationEmoji(scoreInfo.recommendation);
      return row;
    },
  },
];

const DETAIL_SNAPSHOT_CONFIGS = {
  software: {
    file: path.join(TABLES, 'SOFTWARE_WALLETS_DETAILS.md'),
    startMarker: '<!-- GENERATED_SOFTWARE_SNAPSHOT_START -->',
    endMarker: '<!-- GENERATED_SOFTWARE_SNAPSHOT_END -->',
    build(rows) {
      const topRows = rows.slice(0, 5);
      const summary = joinSummaryItems(
        topRows.slice(0, 4).map((row) => (
          `${row.name} (${row.score}, ${row.row['Best For']}, ${recommendationEmoji(row.scoreInfo.recommendation)})`
        ))
      );

      return [
        this.startMarker,
        `> **Current generated snapshot:** ${summary}. Regenerated from [SOFTWARE_WALLETS.md](./SOFTWARE_WALLETS.md) by \`scripts/sync_table_scores.js\` using methodology \`${SCORING_METHODOLOGY_VERSION}\`.`,
        '',
        '### Current Top Rows (generated)',
        '| Rank | Wallet | Score | Best For | Rec |',
        '| ---- | ------ | ----- | -------- | --- |',
        ...topRows.map((row, index) => (
          `| ${index + 1} | **${row.name}** | ${row.score} | ${row.row['Best For']} | ${recommendationEmoji(row.scoreInfo.recommendation)} |`
        )),
        this.endMarker,
      ].join('\n');
    },
  },
  hardware: {
    file: path.join(TABLES, 'HARDWARE_WALLETS_DETAILS.md'),
    startMarker: '<!-- GENERATED_HARDWARE_SNAPSHOT_START -->',
    endMarker: '<!-- GENERATED_HARDWARE_SNAPSHOT_END -->',
    build(rows) {
      const topRows = rows.slice(0, 5);
      const summary = joinSummaryItems(
        topRows.slice(0, 4).map((row) => (
          `${row.name} (${row.score}, ${row.row['Activity']}, ${recommendationEmoji(row.scoreInfo.recommendation)})`
        ))
      );

      return [
        this.startMarker,
        `> **Current generated snapshot:** ${summary}. Regenerated from [HARDWARE_WALLETS.md](./HARDWARE_WALLETS.md) by \`scripts/sync_table_scores.js\` using methodology \`${SCORING_METHODOLOGY_VERSION}\`.`,
        '',
        '### Current Top Rows (generated)',
        '| Rank | Wallet | Score | Activity | Rec |',
        '| ---- | ------ | ----- | -------- | --- |',
        ...topRows.map((row, index) => (
          `| ${index + 1} | **${row.name}** | ${row.score} | ${row.row['Activity']} | ${recommendationEmoji(row.scoreInfo.recommendation)} |`
        )),
        this.endMarker,
      ].join('\n');
    },
  },
  cards: {
    file: path.join(TABLES, 'CRYPTO_CARDS_DETAILS.md'),
    startMarker: '<!-- GENERATED_CARDS_SNAPSHOT_START -->',
    endMarker: '<!-- GENERATED_CARDS_SNAPSHOT_END -->',
    build(rows) {
      const topRows = rows.slice(0, 5);
      const summary = joinSummaryItems(
        topRows.slice(0, 4).map((row) => (
          `${row.name} (${row.score}, ${row.row['Best For']}, ${recommendationEmoji(row.scoreInfo.recommendation)})`
        ))
      );

      return [
        this.startMarker,
        `> **Current generated snapshot:** ${summary}. Regenerated from [CRYPTO_CARDS.md](./CRYPTO_CARDS.md) by \`scripts/sync_table_scores.js\` using methodology \`${SCORING_METHODOLOGY_VERSION}\`.`,
        '',
        '### Current Top Rows (generated)',
        '| Rank | Card | Score | Best For | Rec |',
        '| ---- | ---- | ----- | -------- | --- |',
        ...topRows.map((row, index) => (
          `| ${index + 1} | **${row.name}** | ${row.score} | ${row.row['Best For']} | ${recommendationEmoji(row.scoreInfo.recommendation)} |`
        )),
        this.endMarker,
      ].join('\n');
    },
  },
  ramps: {
    file: path.join(TABLES, 'RAMPS_DETAILS.md'),
    startMarker: '<!-- GENERATED_RAMPS_SNAPSHOT_START -->',
    endMarker: '<!-- GENERATED_RAMPS_SNAPSHOT_END -->',
    build(rows) {
      const topRows = rows.slice(0, 5);
      const summary = joinSummaryItems(
        topRows.slice(0, 4).map((row) => (
          `${row.name} (${row.score}, ${row.row['Best For']}, ${recommendationEmoji(row.scoreInfo.recommendation)})`
        ))
      );

      return [
        this.startMarker,
        `> **Current generated snapshot:** ${summary}. Regenerated from [RAMPS.md](./RAMPS.md) by \`scripts/sync_table_scores.js\` using methodology \`${SCORING_METHODOLOGY_VERSION}\`.`,
        '',
        '### Current Top Rows (generated)',
        '| Rank | Provider | Score | Best For | Rec |',
        '| ---- | -------- | ----- | -------- | --- |',
        ...topRows.map((row, index) => (
          `| ${index + 1} | **${row.name}** | ${row.score} | ${row.row['Best For']} | ${recommendationEmoji(row.scoreInfo.recommendation)} |`
        )),
        this.endMarker,
      ].join('\n');
    },
  },
};

// Same grouping rules as getHardwareWalletCompanies() in frontend/src/lib/wallet-data.ts.
function hardwareCompanyName(walletName) {
  let company = walletName.split(' ')[0];
  if (walletName.startsWith('BC Vault')) company = 'BC Vault';
  if (walletName.toLowerCase().includes('coldcard')) company = 'Coldcard';
  if (walletName.toLowerCase().includes('trezor')) company = 'Trezor';
  if (walletName.includes('BitBox')) company = 'BitBox';
  return company;
}

const DETAIL_DERIVED_BLOCK_CONFIGS = {
  hardware: {
    file: path.join(TABLES, 'HARDWARE_WALLETS_DETAILS.md'),
    startMarker: '<!-- GENERATED_HARDWARE_COMPANIES_START -->',
    endMarker: '<!-- GENERATED_HARDWARE_COMPANIES_END -->',
    build(rows) {
      const companies = new Map();
      rows.forEach((row) => {
        const company = hardwareCompanyName(row.name);
        if (!companies.has(company)) companies.set(company, []);
        companies.get(company).push(row);
      });
      const ranked = [...companies.entries()]
        .map(([name, wallets]) => ({
          name,
          wallets,
          mean: wallets.reduce((sum, w) => sum + w.score, 0) / wallets.length,
        }))
        .sort((a, b) => (b.mean - a.mean) || a.name.localeCompare(b.name));
      return [
        this.startMarker,
        'Derived from [HARDWARE_WALLETS.md](./HARDWARE_WALLETS.md) by `scripts/sync_table_scores.js`: the aggregated score is the mean of the company\'s row scores, grouped by the same rules as the [companies page](/companies/). Do not edit by hand.',
        '',
        '| Company | Aggregated Score | Wallet Count | Wallets |',
        '|---------|------------------|--------------|---------|',
        ...ranked.map((c) => (
          `| **${c.name}** | ${c.mean.toFixed(1)} | ${c.wallets.length} | ${c.wallets.map((w) => w.name).join(', ')} |`
        )),
        this.endMarker,
      ].join('\n');
    },
  },
};

function formatRow(cells) {
  return `| ${cells.join(' | ')} |`;
}

function sortRows(rowsWithScores) {
  return rowsWithScores.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.name.localeCompare(b.name);
  });
}

function extractName(cell) {
  const match = String(cell || '').match(/\*\*([^*]+)\*\*/);
  if (match) return match[1].replace(/^~~|~~$/g, '').trim();
  return String(cell || '').replace(/[*[\]()~]/g, '').trim();
}

function joinSummaryItems(items) {
  if (!items.length) return 'No ranked rows available';
  if (items.length === 1) return items[0];
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(', ')}, and ${items[items.length - 1]}`;
}

function syncMethodologyVersionMentions(content) {
  return String(content)
    .replace(/methodology version `[^`]+`/g, `methodology version \`${SCORING_METHODOLOGY_VERSION}\``)
    .replace(/using methodology `[^`]+`/g, `using methodology \`${SCORING_METHODOLOGY_VERSION}\``)
    .replace(/methodology `[^`]+`/g, `methodology \`${SCORING_METHODOLOGY_VERSION}\``)
    .replace(
      /via `(?:wallets\/)?scripts\/sync_table_scores\.js` \(`[^`]+`\)/g,
      `via \`scripts/sync_table_scores.js\` (\`${SCORING_METHODOLOGY_VERSION}\`)`
    );
}

function replaceGeneratedBlock(content, startMarker, endMarker, nextBlock) {
  const startIndex = content.indexOf(startMarker);
  const endIndex = content.indexOf(endMarker);
  if (startIndex === -1 || endIndex === -1 || endIndex < startIndex) {
    throw new Error(`Could not find snapshot markers ${startMarker} / ${endMarker}`);
  }

  const afterEnd = endIndex + endMarker.length;
  return `${content.slice(0, startIndex)}${nextBlock}${content.slice(afterEnd)}`;
}

let lifecycleCache = null;
function loadLifecycle() {
  if (!lifecycleCache) lifecycleCache = validateLifecycle(JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'card-lifecycle.json'), 'utf8')));
  return lifecycleCache;
}

function processTable(config, { write = false, asOf = new Date() } = {}) {
  const original = fs.readFileSync(config.file, 'utf8');
  const lines = original.split('\n');
  const supportedHeaders = [config.header, ...(config.legacyHeaders || [])].map((header) => header.trim());
  const headerIndex = lines.findIndex((line) => supportedHeaders.includes(line.trim()));
  if (headerIndex === -1) {
    throw new Error(`Could not find table header for ${config.label}: ${config.file}`);
  }

  const separatorLine = lines[headerIndex + 1];
  if (
    headerIndex + 1 >= lines.length ||
    !isSeparatorLine(separatorLine) ||
    !separatorLine.includes('-') ||
    parseRow(separatorLine).length !== parseRow(lines[headerIndex]).length
  ) {
    throw new Error(`Could not find table separator for ${config.label}: ${config.file}`);
  }
  const endIndex = tableEnd(lines, headerIndex);
  const sourceHeader = parseRow(lines[headerIndex]);
  const outputHeader = parseRow(config.header);
  const nameHeader = config.nameHeader || sourceHeader.find((name) => ['Wallet', 'Card', 'Provider', 'Venue'].includes(name));
  if (!nameHeader) throw new Error(`${config.file}: no name column in header`);
  const expectedColumns = sourceHeader.length;

  const bodyLines = lines.slice(headerIndex + 2, endIndex).filter((line) => line.trim().startsWith('|') && !isSeparatorLine(line));
  if (bodyLines.length === 0) {
    throw new Error(`${config.file}: table has no data rows`);
  }
  // Sort before banding: ties at a band cutoff break by row index, so the bands must see
  // the final row order (the one the site and smoke test read) for one pass to be stable.
  const scoredRows = sortRows(bodyLines.map((line) => {
    const parsedCells = parseRow(line);
    if (parsedCells.length !== expectedColumns) {
      throw new Error(`${config.file}: row has ${parsedCells.length} columns, expected ${expectedColumns}: ${line}`);
    }
    const row = rowByHeader(sourceHeader, parsedCells);
    const prepared = config.prepare ? config.prepare(row, { asOf }) : { row, signals: {} };
    const originalRow = prepared.row;
    const computed = config.compute(originalRow);
    const scoreInfo = { ...computed, signals: { ...computed.signals, ...prepared.signals } };
    return {
      sourceLine: line,
      originalRow,
      scoreInfo,
      score: scoreInfo.score,
      name: extractName(originalRow[nameHeader]),
    };
  }));

  const { recommendations } = assignRecommendationBands(
    config.label,
    scoredRows.map((row) => row.scoreInfo)
  );

  const processed = sortRows(
    scoredRows.map((row, index) => {
      const scoreInfo = {
        ...row.scoreInfo,
        recommendation: recommendations[index] || row.scoreInfo.recommendation,
      };
      const nextRow = config.updateCells({ ...row.originalRow }, scoreInfo);
      const nextCells = cellsByHeader(outputHeader, nextRow);
      const changedFields = new Set();
      for (const column of Object.keys(row.originalRow)) {
        if (String(row.originalRow[column]) === String(nextRow[column])) continue;
        const field = sourceFieldForColumn(column);
        if (field) changedFields.add(field);
      }
      return {
        line: formatRow(nextCells),
        score: scoreInfo.score,
        name: extractName(nextRow[nameHeader]),
        changed: row.sourceLine.trim() !== formatRow(nextCells).trim(),
        changedFields: [...changedFields],
        row: nextRow,
        cells: nextCells,
        scoreInfo,
      };
    })
  );

  const updatedTable = [
    config.header,
    config.separator || lines[headerIndex + 1],
    ...processed.map((row) => row.line),
  ];

  const nextLines = [...lines];
  nextLines.splice(headerIndex, endIndex - headerIndex, ...updatedTable);
  const next = syncMethodologyVersionMentions(nextLines.join('\n'));
  const changed = next !== original;

  if (changed && write) {
    fs.writeFileSync(config.file, next);
  }

  return {
    label: config.label,
    file: config.file,
    changed,
    rows: processed.length,
    processedRows: processed,
    content: next,
  };
}

// pending: file -> content already produced this pass, so two blocks in one file build on each other.
function processDetailBlocks(tableResults, configs, { write = false, pending = new Map(), suffix = '', errorPrefix = '', syncMentions = false } = {}) {
  return Object.entries(configs).map(([label, config]) => {
    const tableResult = tableResults.find((result) => result.label === label);
    if (!tableResult) {
      throw new Error(`Could not find table result for ${errorPrefix}${label}`);
    }

    const original = pending.has(config.file) ? pending.get(config.file) : fs.readFileSync(config.file, 'utf8');
    const nextBlock = config.build(tableResult.processedRows);
    const replaced = replaceGeneratedBlock(original, config.startMarker, config.endMarker, nextBlock);
    const next = syncMentions ? syncMethodologyVersionMentions(replaced) : replaced;
    pending.set(config.file, next);
    const changed = next !== original;

    if (changed && write) {
      fs.writeFileSync(config.file, next);
    }

    return {
      label: `${label}${suffix}`,
      file: config.file,
      changed,
      rows: tableResult.processedRows.length,
      content: next,
    };
  });
}

// ---------------------------------------------------------------------------
// Article sync: keep article prose scores and table score/price/release/fee cells in step with the data tables.
// Whole article tables are never regenerated: only the mapped value token in a cell is replaced, so curated notes stay.

const ARTICLES_DIR = path.join(ROOT, 'articles');

const ARTICLE_DEFAULT_LABEL = {
  'best-crypto-card.md': 'cards',
  'best-crypto-onramp.md': 'ramps',
  'best-ethereum-wallet.md': 'software',
  'best-wallet-for-ethereum-developers.md': 'software',
  'coinbase-wallet-vs-metamask.md': 'software',
  'coldcard-vs-trezor-safe-7.md': 'hardware',
  'hardware-vs-software-wallets.md': null,
  'metamask-vs-rainbow.md': 'software',
  'most-secure-hardware-wallet.md': 'hardware',
  'rabby-vs-metamask.md': 'software',
  'trezor-safe-5-vs-onekey-pro-2.md': 'hardware',
  'trezor-vs-ledger.md': 'hardware',
  'trust-wallet-vs-rabby.md': 'software',
  'hyperliquid-vs-lighter-vs-aster-vs-dydx.md': 'perp',
  'how-wallet-radar-works.md': 'software',
  'wallet-security-report-2026.md': null,
  'new-categories-2026-12.md': null,
  'wallet-setup-guide.md': null,
};

const ARTICLE_ALIASES = {
  software: {
    Coinbase: ['Coinbase Wallet'],
    Rabby: ['Rabby Wallet'],
    Safe: ['Safe Wallet'],
    Trust: ['Trust Wallet'],
  },
  cards: {
    'Slash Platinum Card': ['Slash Platinum'],
    'Meow Card': ['Meow'],
  },
  hardware: {
    'ColdCard Mk4': ['Mk4'],
    'ColdCard Mk5': ['Mk5'],
    'Trezor Safe 7': ['Safe 7'],
    'Trezor Safe 5': ['Safe 5'],
    'Trezor Safe 3': ['Safe 3'],
    'OneKey Pro 2': ['Pro 2'],
    'Tangem Wallet': ['Tangem'],
  },
  perp: {
    'Hyperliquid Core': ['Hyperliquid'],
  },
};

function cleanArticleName(value) {
  return stripMarkdown(String(value || ''))
    .replace(/\*+/g, '')
    .replace(/\([^)]*\)/g, ' ')
    .replace(/[†‡§⁂∆¹²³⁴⁵]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function stripFootnotes(value) {
  return String(value || '').replace(/[†‡§⁂∆]/g, '').replace(/\s+/g, ' ').trim();
}

function loadPerpSource() {
  const file = path.join(TABLES, 'PERP_DEXES.md');
  if (!fs.existsSync(file)) return [];
  const lines = fs.readFileSync(file, 'utf8').split('\n');
  const headerIndex = lines.findIndex((line, index) => isFirstTableHeader(line, index, lines) && parseRow(line).includes('Venue'));
  if (headerIndex === -1) return [];
  const { header, rows } = parseTable(lines, headerIndex);
  return rows.map((cells) => {
    const row = rowByHeader(header, cells);
    return { name: extractName(row.Venue), row };
  });
}

function buildArticleIndex(tableResults) {
  const entries = [];
  const aliasEntries = new Map();
  const lowerLookup = new Map();
  const addEntry = (entry, aliases) => {
    entries.push(entry);
    for (const alias of aliases) {
      const key = String(alias).trim();
      if (!key) continue;
      if (!aliasEntries.has(key)) aliasEntries.set(key, []);
      aliasEntries.get(key).push(entry);
      const lower = key.toLowerCase();
      if (!lowerLookup.has(lower)) lowerLookup.set(lower, []);
      lowerLookup.get(lower).push(entry);
    }
  };
  const labels = ['software', 'hardware', 'cards', 'ramps'];
  for (const result of tableResults) {
    if (!labels.includes(result.label)) continue;
    for (const processed of result.processedRows) {
      const name = processed.name;
      const extras = (ARTICLE_ALIASES[result.label] || {})[name] || [];
      addEntry({
        label: result.label,
        name,
        row: processed.row,
        sourceChangedFields: processed.changedFields || [],
      }, [name, ...extras]);
    }
  }
  for (const rowInfo of loadPerpSource()) {
    const extras = (ARTICLE_ALIASES.perp || {})[rowInfo.name] || [];
    addEntry({ label: 'perp', name: rowInfo.name, row: rowInfo.row }, [rowInfo.name, ...extras]);
  }
  const aliasPattern = [...aliasEntries.keys()]
    .sort((a, b) => b.length - a.length)
    .map((alias) => alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    .join('|');
  return { entries, aliasEntries, lowerLookup, aliasPattern };
}

function chooseEntry(candidates, { contextLabel, nearbyText, defaultLabel } = {}) {
  if (!candidates || candidates.length === 0) return null;
  if (candidates.length === 1) return candidates[0];
  const byLabel = new Map(candidates.map((entry) => [entry.label, entry]));
  if (contextLabel && byLabel.has(contextLabel)) return byLabel.get(contextLabel);
  const text = String(nearbyText || '');
  const hints = [
    ['ramps', /ramp/i],
    ['cards', /card/i],
    ['hardware', /hardware/i],
    ['software', /software/i],
    ['perp', /perp|venue/i],
  ];
  for (const [label, pattern] of hints) {
    if (pattern.test(text) && byLabel.has(label)) return byLabel.get(label);
  }
  if (defaultLabel && byLabel.has(defaultLabel)) return byLabel.get(defaultLabel);
  return candidates[0];
}

function findProductInText(text, index, options = {}) {
  if (!index.aliasPattern) return null;
  const regex = new RegExp(`(?<![A-Za-z0-9])(${index.aliasPattern})(?![A-Za-z0-9])`);
  const match = regex.exec(String(text || ''));
  if (!match) return null;
  return chooseEntry(index.aliasEntries.get(match[1]), options);
}

function resolveProductName(rawName, index, options = {}) {
  const cleaned = cleanArticleName(rawName);
  if (!cleaned) return null;
  const exact = index.lowerLookup.get(cleaned.toLowerCase());
  if (exact) return chooseEntry(exact, options);
  return findProductInText(rawName, index, options);
}

function targetFieldForLabel(label) {
  const cleaned = cleanArticleName(label).toLowerCase();
  if (cleaned === 'score' || cleaned === 'score (table)') return 'score';
  if (cleaned === 'price' || cleaned === 'price (table)') return 'price';
  if (['rel/mo', 'releases/mo', 'releases per month', 'release cadence', 'release frequency'].includes(cleaned)) return 'release';
  if (cleaned === 'cash back' || cleaned === 'cashback') return 'cashBack';
  if (cleaned === 'fx fee') return 'fxFee';
  if (cleaned === 'annual fee') return 'annualFee';
  if (cleaned === 'min fee') return 'minFee';
  if (cleaned === 'fee model') return 'feeModel';
  if (cleaned === 'taker / maker fee' || cleaned === 'taker/maker fee') return 'takerMakerFee';
  if (cleaned === 'fee') return 'fee';
  return null;
}

function sourceFieldForColumn(column) {
  const cleaned = cleanArticleName(column).toLowerCase();
  if (cleaned === 'score') return 'score';
  if (cleaned === 'price') return 'price';
  if (cleaned === 'rel/mo') return 'release';
  if (cleaned === 'cash back' || cleaned === 'cashback') return 'cashBack';
  if (cleaned === 'fx fee') return 'fxFee';
  if (cleaned === 'annual fee') return 'annualFee';
  if (cleaned === 'min fee') return 'minFee';
  if (cleaned === 'fee model') return 'feeModel';
  if (cleaned === 'taker' || cleaned === 'maker') return 'takerMakerFee';
  return null;
}

function getSourceField(entry, field) {
  if (!entry || !entry.row) return null;
  const row = entry.row;
  if (field === 'score') return row.Score != null ? String(row.Score).trim() : null;
  if (field === 'price') return row.Price != null ? String(row.Price).trim() : null;
  if (field === 'release') return row['Rel/Mo'] != null ? String(row['Rel/Mo']).trim() : null;
  if (field === 'cashBack') return row['Cash Back'] != null ? String(row['Cash Back']).trim() : null;
  if (field === 'fxFee') return row['FX Fee'] != null ? String(row['FX Fee']).trim() : null;
  if (field === 'annualFee') return row['Annual Fee'] != null ? String(row['Annual Fee']).trim() : null;
  if (field === 'minFee') return row['Min Fee'] != null ? String(row['Min Fee']).trim() : null;
  if (field === 'feeModel') return row['Fee Model'] != null ? String(row['Fee Model']).trim() : null;
  if (field === 'takerMakerFee') {
    if (row.Taker == null || row.Maker == null) return null;
    return `${stripFootnotes(row.Taker)} / ${stripFootnotes(row.Maker)}`;
  }
  if (field === 'fee') {
    for (const column of ['FX Fee', 'Annual Fee', 'Min Fee', 'Fee Model']) {
      if (row[column] != null) return String(row[column]).trim();
    }
  }
  return null;
}

function splitOuterBold(cell) {
  const match = String(cell).match(/^(\*\*|\*)?(.*?)(\*\*|\*)?$/s);
  if (!match) return { prefix: '', inner: String(cell), suffix: '' };
  const prefix = match[1] || '';
  const suffix = match[3] || '';
  if ((prefix === '**' && suffix === '**') || (prefix === '*' && suffix === '*')) {
    return { prefix, inner: match[2], suffix };
  }
  return { prefix: '', inner: String(cell), suffix: '' };
}

function syncScoreCell(current, sourceValue) {
  const source = String(sourceValue || '').trim();
  if (!/^\d{1,3}$/.test(source)) return null;
  const { prefix, inner, suffix } = splitOuterBold(current);
  const match = inner.match(/\d{1,3}/);
  if (!match) return `${prefix}${source}${suffix}`;
  if (match[0] === source) return current;
  const nextInner = `${inner.slice(0, match.index)}${source}${inner.slice(match.index + match[0].length)}`;
  return `${prefix}${nextInner}${suffix}`;
}

function primaryPriceToken(value) {
  const cleaned = stripFootnotes(value).replace(/^\*\*|\*\*$/g, '').trim();
  const match = cleaned.match(/^(?:~?\s*[$€£]?\s*\d[\d.,]*(?:\s*[-–]\s*~?\s*[$€£]?\s*\d[\d.,]*)?|TBD|Free|N\/A|[A-Za-z]+)/i);
  return match ? match[0].replace(/\s+/g, '') : null;
}

function syncPriceCell(current, sourceValue) {
  const expected = primaryPriceToken(sourceValue);
  if (!expected) return null;
  const { prefix, inner, suffix } = splitOuterBold(current);
  const match = inner.match(/^(~?\s*[$€£]?\s*\d[\d.,]*(?:\s*[-–]\s*~?\s*[$€£]?\s*\d[\d.,]*)?|TBD|Free|N\/A|[A-Za-z]+)/i);
  if (!match) return `${prefix}${expected}${suffix}`;
  const currentToken = match[0].replace(/\s+/g, '');
  if (currentToken === expected) return current;
  const nextInner = `${expected}${inner.slice(match[0].length)}`;
  return `${prefix}${nextInner}${suffix}`;
}

// Leading fee value: everything before a trailing parenthetical note, kept whole so
// mixed multi-word values like "Not published", "2% per issuer" or "TBD or 0%"
// are never truncated or left half-replaced.
const FEE_TOKEN_RE = /^[^(]*?(?=\s*(?:[†‡§⁂∆]\s*)*(?:\(|$))/;

function primaryFeeToken(value) {
  const cleaned = stripFootnotes(value).replace(/^\*\*|\*\*$/g, '').trim();
  const match = cleaned.match(FEE_TOKEN_RE);
  const token = match ? stripFootnotes(match[0]).replace(/\s+/g, ' ').trim() : '';
  return token || null;
}

function syncFeeCell(current, sourceValue) {
  const expected = primaryFeeToken(sourceValue);
  if (!expected) return null;
  const { prefix, inner, suffix } = splitOuterBold(current);
  const match = inner.match(FEE_TOKEN_RE);
  const currentToken = match ? stripFootnotes(match[0]).replace(/\s+/g, ' ').trim() : '';
  if (!currentToken) return `${prefix}${expected}${suffix}`;
  if (currentToken === expected) return current;
  const nextInner = `${expected}${inner.slice(match[0].length)}`;
  return `${prefix}${nextInner}${suffix}`;
}

function syncReleaseCell(current, sourceValue) {
  const source = String(sourceValue || '').trim();
  if (!source || source === '?' || /^tbd$/i.test(source)) {
    if (/not known|unknown|\?/i.test(current)) return current;
    return 'Not known';
  }
  const tokenMatch = source.match(/~?\s*[\d.]+/);
  if (!tokenMatch) return null;
  const expected = tokenMatch[0].replace(/\s+/g, '');
  const { prefix, inner, suffix } = splitOuterBold(current);
  const match = inner.match(/~?\s*[\d.]+/);
  if (!match) {
    const suffixMatch = inner.match(/(\/mo|\/month| releases?\/month)/i);
    return `${prefix}${expected}${suffixMatch ? suffixMatch[0] : '/mo'}${suffix}`;
  }
  const currentToken = match[0].replace(/\s+/g, '');
  if (currentToken === expected) return current;
  const nextInner = `${inner.slice(0, match.index)}${expected}${inner.slice(match.index + match[0].length)}`;
  return `${prefix}${nextInner}${suffix}`;
}

function primaryCashbackToken(value) {
  const cleaned = stripFootnotes(value).replace(/^\*\*|\*\*$/g, '').trim();
  const match = cleaned.match(/^(?:(?:up to|from)\s+)?~?\s*\d[\d.,]*(?:\s*[-–]\s*~?\s*\d[\d.,]*)?\s*%(?:\s*\/\s*(?:mo|month|yr|year))?|TBD|None|N\/A|[A-Za-z]+/i);
  return match ? match[0].replace(/\s+/g, ' ').trim() : null;
}

function syncCashbackCell(current, sourceValue) {
  const expected = primaryCashbackToken(sourceValue);
  if (!expected) return null;
  const { prefix, inner, suffix } = splitOuterBold(current);
  const match = inner.match(/^(?:(?:up to|from)\s+)?~?\s*\d[\d.,]*(?:\s*[-–]\s*~?\s*\d[\d.,]*)?\s*%(?:\s*\/\s*(?:mo|month|yr|year))?|TBD|None|N\/A|[A-Za-z]+/i);
  if (!match) return `${prefix}${expected}${suffix}`;
  const currentToken = match[0].replace(/\s+/g, ' ').trim();
  if (currentToken.toLowerCase() === expected.toLowerCase()) return current;
  const nextInner = `${expected}${inner.slice(match[0].length)}`;
  return `${prefix}${nextInner}${suffix}`;
}

function syncTakerMakerFeeCell(current, sourceValue) {
  const expected = stripFootnotes(sourceValue).replace(/\s*\/\s*/g, ' / ').trim();
  if (!expected) return null;
  const { prefix, inner, suffix } = splitOuterBold(current);
  const match = inner.match(/^~?[\d.]+%\s*\/\s*~?[\d.]+%/);
  if (!match) return `${prefix}${expected}${suffix}`;
  const currentToken = match[0].replace(/\s*\/\s*/g, ' / ');
  if (currentToken === expected) return current;
  const nextInner = `${expected}${inner.slice(match[0].length)}`;
  return `${prefix}${nextInner}${suffix}`;
}

function syncCellValue(current, sourceValue, field) {
  if (field === 'score') return syncScoreCell(current, sourceValue);
  if (field === 'price') return syncPriceCell(current, sourceValue);
  if (field === 'release') return syncReleaseCell(current, sourceValue);
  if (field === 'cashBack') return syncCashbackCell(current, sourceValue);
  if (field === 'fxFee' || field === 'annualFee' || field === 'minFee' || field === 'feeModel' || field === 'fee') return syncFeeCell(current, sourceValue);
  if (field === 'takerMakerFee') return syncTakerMakerFeeCell(current, sourceValue);
  return null;
}

function updateLineCells(line, updates) {
  const parts = line.split('|');
  for (const { index, value } of updates) {
    const partIndex = index + 1;
    if (partIndex <= 0 || partIndex >= parts.length) continue;
    const raw = parts[partIndex];
    const leading = raw.match(/^\s*/)[0];
    const trailing = raw.match(/\s*$/)[0];
    parts[partIndex] = `${leading}${value}${trailing}`;
  }
  return parts.join('|');
}

function inferTableContext(headerCells, defaultLabel) {
  const lower = headerCells.map((cell) => cleanArticleName(cell).toLowerCase());
  if (lower.includes('card')) return 'cards';
  if (lower.includes('provider')) return 'ramps';
  if (lower.includes('venue')) return 'perp';
  if (lower.includes('wallet')) return defaultLabel === 'hardware' ? 'hardware' : (defaultLabel === 'cards' ? 'cards' : (defaultLabel || 'software'));
  return defaultLabel;
}

function stripProductHeaderCell(cell) {
  return cleanArticleName(String(cell || '').replace(/\([^)]*\)/g, ' '));
}

function processArticleTables(lines, index, defaultLabel, articleName, recordChange) {
  for (let i = 0; i < lines.length - 1; i += 1) {
    if (!isFirstTableHeader(lines[i], i, lines)) continue;
    const header = parseRow(lines[i]);
    const end = tableEnd(lines, i);
    const contextLabel = inferTableContext(header, defaultLabel);
    const nearbyText = lines.slice(i, end).join(' ');

    const targetCols = [];
    header.forEach((cell, idx) => {
      const field = targetFieldForLabel(cell);
      if (field) targetCols.push({ idx, field });
    });
    const productCol = header.findIndex((cell) => ['wallet', 'card', 'provider', 'pick', 'venue'].includes(cleanArticleName(cell).toLowerCase()));

    if (targetCols.length > 0 && productCol !== -1) {
      for (let r = i + 2; r < end; r += 1) {
        if (isSeparatorLine(lines[r])) continue;
        const cells = parseRow(lines[r]);
        if (!cells[productCol]) continue;
        const entry = findProductInText(cells[productCol], index, { contextLabel, nearbyText: `${lines[r]} ${nearbyText}`, defaultLabel });
        if (!entry) continue;
        const updates = [];
        for (const target of targetCols) {
          if (target.idx >= cells.length) continue;
          const sourceValue = getSourceField(entry, target.field);
          if (sourceValue == null) continue;
          const nextCell = syncCellValue(cells[target.idx], sourceValue, target.field);
          if (nextCell != null && nextCell !== cells[target.idx]) {
            updates.push({ index: target.idx, value: nextCell });
            recordChange(entry, target.field, cells[target.idx], nextCell);
          }
        }
        if (updates.length) lines[r] = updateLineCells(lines[r], updates);
      }
    }

    const productCols = [];
    header.forEach((cell, idx) => {
      const stripped = stripProductHeaderCell(cell);
      if (!stripped) return;
      const entry = resolveProductName(stripped, index, { contextLabel, nearbyText: cell, defaultLabel, exact: true });
      if (entry) productCols.push({ idx, entry });
    });
    if (productCols.length > 0) {
      for (let r = i + 2; r < end; r += 1) {
        if (isSeparatorLine(lines[r])) continue;
        const cells = parseRow(lines[r]);
        const field = targetFieldForLabel(cells[0]);
        if (!field) continue;
        const updates = [];
        for (const pc of productCols) {
          if (pc.idx >= cells.length) continue;
          const sourceValue = getSourceField(pc.entry, field);
          if (sourceValue == null) continue;
          const nextCell = syncCellValue(cells[pc.idx], sourceValue, field);
          if (nextCell != null && nextCell !== cells[pc.idx]) {
            updates.push({ index: pc.idx, value: nextCell });
            recordChange(pc.entry, field, cells[pc.idx], nextCell);
          }
        }
        if (updates.length) lines[r] = updateLineCells(lines[r], updates);
      }
    }
    i = end - 1;
  }
}

function processArticleProse(lines, index, defaultLabel, articleName, recordChange) {
  if (!index.aliasPattern) return [];
  const name = `(${index.aliasPattern})`;
  const ng = (re) => new RegExp(re.source, re.flags);
  const parenRegex = new RegExp(`${name}((?:\\*\\*|\\*)?\\s*(?:\\]\\([^)\\n]*\\)\\s*)?\\()(\\*\\*|\\*)?(\\d{1,3})(\\/100)?(?=[,)\\s*])`, 'g');
  const scoresRegex = new RegExp(`${name}((?:\\*\\*|\\*)?\\s*(?:\\([^)]*\\)\\s*)?scores?\\s+)(\\*\\*|\\*)?(\\d{1,3})(\\/100)?(?![0-9])`, 'g');
  const scoreTokenRegex = /\b\d{1,3}\s*[-–]\s*\d{1,3}\s*\/\s*100\b|\b\d{1,3}\s*\/\s*100\b/g;
  const unresolvedLines = [];

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (!line) continue;
    // Image alt text describes a capture (often an older snapshot); do not rewrite it.
    if (/^\s*!\[/.test(line)) continue;
    const consumed = [];
    for (const re of [ng(parenRegex), ng(scoresRegex)]) {
      let m;
      while ((m = re.exec(line))) consumed.push([m.index, m.index + m[0].length]);
    }
    let next = line.replace(parenRegex, (match, alias, sep, bold, value, slash) => {
      const entry = chooseEntry(index.aliasEntries.get(alias), { nearbyText: line, defaultLabel });
      const source = getSourceField(entry, 'score');
      if (source == null || !/^\d{1,3}$/.test(source)) return match;
      if (source === value) return match;
      recordChange(entry, 'score', `${value}${slash || ''}`, `${source}${slash || ''}`);
      return `${alias}${sep}${bold || ''}${source}${slash || ''}`;
    });
    next = next.replace(scoresRegex, (match, alias, sep, bold, value, slash) => {
      const entry = chooseEntry(index.aliasEntries.get(alias), { nearbyText: line, defaultLabel });
      const source = getSourceField(entry, 'score');
      if (source == null || !/^\d{1,3}$/.test(source)) return match;
      if (source === value) return match;
      recordChange(entry, 'score', `${value}${slash || ''}`, `${source}${slash || ''}`);
      return `${alias}${sep}${bold || ''}${source}${slash || ''}`;
    });
    if (next !== line) lines[i] = next;
    if (/^\s*\|/.test(line)) continue;
    scoreTokenRegex.lastIndex = 0;
    let token;
    while ((token = scoreTokenRegex.exec(line))) {
      const start = token.index;
      const end = start + token[0].length;
      if (consumed.some(([from, to]) => start >= from && end <= to)) continue;
      unresolvedLines.push(i);
      break;
    }
  }
  return unresolvedLines;
}

const ARTICLE_CLAIM_RE = /\b(?:winner|wins?|row wins?|ties?|higher-scoring|highest-scoring|highest score|leads?|most secure|safer|more secure|lower scores?|one point higher|points? higher|scores? higher|scores? lower|verdict|top (?:overall|score|pick|choice))\b|#\d|\b(?:one|two|three|four|five|six|seven|eight|nine)\b[^.]*\brows?\b|\d+\s+vs\.?\s+\d+|🏆|⚖️/i;

function collectArticleReports(lines, changedProducts, index) {
  if (changedProducts.length === 0) return [];
  const reports = [];
  const seen = new Set();
  for (const { entry } of changedProducts) {
    const aliases = [];
    for (const [alias, entries] of index.aliasEntries.entries()) {
      if (entries.includes(entry)) aliases.push(alias);
    }
    if (aliases.length === 0) continue;
    const aliasPattern = aliases.sort((a, b) => b.length - a.length).map((a) => a.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
    const nameRegex = new RegExp(`(?<![A-Za-z0-9])(?:${aliasPattern})(?![A-Za-z0-9])`);
    lines.forEach((line, idx) => {
      if (!line || !nameRegex.test(line) || !ARTICLE_CLAIM_RE.test(line)) return;
      if (/^\*\*Contents:\*\*/.test(line) || /^\s*!\[/.test(line)) return;
      const key = `${idx}:${line}`;
      if (seen.has(key)) return;
      seen.add(key);
      reports.push(`line ${idx + 1}: ${line.trim()}`);
    });
  }
  return reports;
}

const FEE_SOURCE_FIELDS = ['fxFee', 'annualFee', 'minFee', 'feeModel', 'takerMakerFee', 'fee'];
const REPORT_PRICE_RE = /(?:[$€£]\s*~?\s*\d|~\s*[$€£]\s*\d|\b(?:price|prices|costs?)\b[^.\n]{0,80}(?:[$€£]|USD|EUR|GBP|\d))/i;
const REPORT_FEE_RE = /%|\bfees?\b|\bfee model\b|\bmin(?:imum)?\b|\bannual\b|\bfx\b|\btaker\b|\bmaker\b|\bspread\b|\$10,000\b/i;
const REPORT_CASHBACK_RE = /cash\s*back|cashback/i;
const REPORT_RELEASE_RE = /\breleases?\b|\brel\/mo\b|~\s*\d+(?:\.\d+)?\s*\/\s*(?:mo|month)\b|\bper month\b/i;
const REPORT_RANK_RE = /\b(?:rank|ranks|ranked|ranking)\b|#\d|\btop\s+\d+\b/i;
const REPORT_VERDICT_STRONG_RE = /\b(?:winner|wins?|winning|highest[- ]scoring|higher[- ]scoring|highest score|lower scores?|scores? higher|scores? lower|overall winner|runner[- ]up|verdict|recommended workflow|best overall|level on score)\b|🏆|⚖️/i;
const REPORT_VERDICT_WEAK_RE = /\b(?:overall|top (?:overall|score|pick|choice)|our pick|picks?|recommend(?:ed|ation|s)?|choose|self-custody:|for a business|best for|leads?|leading|takes?)\b/i;
const REPORT_VERDICT_SECTION_RE = /quick answer|verdict|conclusion|recommend|who should choose|pick by need/i;

function articleAliasesForEntry(entry, index) {
  const aliases = [];
  for (const [alias, entries] of index.aliasEntries.entries()) {
    if (entries.includes(entry)) aliases.push(alias);
  }
  if (cleanArticleName(entry.name).startsWith('Ledger ')) aliases.push('Ledger');
  return [...new Set(aliases)].sort((a, b) => b.length - a.length);
}

function articleMentionsEntry(text, entry, index) {
  const aliases = articleAliasesForEntry(entry, index);
  if (aliases.length === 0) return false;
  const pattern = aliases.map((alias) => alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
  return new RegExp(`(?<![A-Za-z0-9])(?:${pattern})(?![A-Za-z0-9])`).test(text);
}

function tableContextsByLine(lines) {
  const contexts = new Map();
  for (let i = 0; i < lines.length - 1; i += 1) {
    if (!/^\s*\|/.test(lines[i]) || !isSeparatorLine(lines[i + 1])) continue;
    const header = parseRow(lines[i]);
    contexts.set(i, { header, isHeader: true, isSeparator: false });
    contexts.set(i + 1, { header, isHeader: false, isSeparator: true });
    let j = i + 2;
    while (j < lines.length && /^\s*\|/.test(lines[j])) {
      contexts.set(j, { header, isHeader: false, isSeparator: false });
      j += 1;
    }
    i = j - 1;
  }
  return contexts;
}

// Values that cannot be rewritten safely in prose (price, fee, cashback, release, rank, verdict)
// are reported for review when a table row they depend on changed.
function collectMentionReports(lines, activeEntries, index) {
  if (!activeEntries || activeEntries.size === 0) return [];
  const articleText = lines.join('\n');
  const fields = new Set();
  const matchedAliases = new Set();
  let matched = false;
  for (const [entry, entryFields] of activeEntries.entries()) {
    if (!articleMentionsEntry(articleText, entry, index)) continue;
    matched = true;
    for (const field of entryFields) fields.add(field);
    for (const alias of articleAliasesForEntry(entry, index)) matchedAliases.add(alias);
  }
  if (!matched || fields.size === 0) return [];
  const aliasPattern = [...matchedAliases].sort((a, b) => b.length - a.length)
    .map((alias) => alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    .join('|');
  const lineMentionsActive = (line) => Boolean(aliasPattern) && new RegExp(`(?<![A-Za-z0-9])(?:${aliasPattern})(?![A-Za-z0-9])`).test(line);

  const broad = fields.has('score');
  const hasPrice = broad || fields.has('price');
  const hasFee = broad || FEE_SOURCE_FIELDS.some((field) => fields.has(field));
  const hasCashback = broad || fields.has('cashBack');
  const hasRelease = broad || fields.has('release');
  const hasScore = broad || fields.has('score');
  const tableContexts = tableContextsByLine(lines);
  const reports = [];
  let section = '';

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (!line || !line.trim()) continue;
    if (/^#{1,6}\s+/.test(line)) section = line.replace(/^#{1,6}\s+/, '').trim();
    if (/^\s*!\[/.test(line) || /^\*\*Contents:\*\*/.test(line)) continue;
    if (/^\s*(?:---+|\*\*(?:Related|Data Sources|Table data last (?:re)?checked|Sources?|Contents):?\*\*)/i.test(line)) continue;
    if (/^\s*[-*]\s*\[[^\]]+\]\([^)]+\)/.test(line)) continue;
    const meta = tableContexts.get(i);
    if (meta && (meta.isHeader || meta.isSeparator)) continue;
    const header = meta ? meta.header : [];
    const headerHas = (re) => header.some((cell) => re.test(cleanArticleName(cell)));
    const inPriceTable = Boolean(meta && headerHas(/\bprice\b/i));
    const inFeeTable = Boolean(meta && headerHas(/\bfees?\b|\bfee model\b|\bmin fee\b|\btaker\b|\bmaker\b|open \+ close/i));
    const inCashbackTable = Boolean(meta && headerHas(/cash\s*back|cashback/i));
    const inReleaseTable = Boolean(meta && headerHas(/release|rel\/mo/i));
    const inRankTable = Boolean(meta && headerHas(/\brank\b/i));

    let hit = false;
    if (hasPrice && (inPriceTable || (/\b(?:price|prices|pricing|costs?)\b/i.test(line) && REPORT_PRICE_RE.test(line)))) hit = true;
    if (hasFee && (inFeeTable || REPORT_FEE_RE.test(line))) hit = true;
    if (hasCashback && (inCashbackTable || REPORT_CASHBACK_RE.test(line))) hit = true;
    if (hasRelease && (inReleaseTable || REPORT_RELEASE_RE.test(line))) hit = true;
    if (hasScore && lineMentionsActive(line)) {
      if (inRankTable || REPORT_RANK_RE.test(line)) hit = true;
      const slashRange = /\b\d{1,3}\s*[-–]\s*\d{1,3}\s*\/\s*100\b/.test(line);
      const bareRange = /(?<![\d./-])\d{1,3}\s*[-–]\s*\d{1,3}(?![\d./-])/.test(line)
        && /\b(?:scores?|scoring|models?|wallets?|ranked?|range)\b/i.test(line);
      if (slashRange || bareRange) hit = true;
    }
    if (!/^#{1,6}\s/.test(line)) {
      const verdictStrong = REPORT_VERDICT_STRONG_RE.test(line);
      const verdictWeak = REPORT_VERDICT_WEAK_RE.test(line);
      const verdictSection = REPORT_VERDICT_SECTION_RE.test(section);
      if (verdictStrong || ((verdictSection || verdictWeak) && lineMentionsActive(line))) hit = true;
    }
    if (hit) reports.push(`line ${i + 1}: ${line.trim()}`);
  }
  return reports;
}

function processArticle(file, index, { write = false } = {}) {
  const original = fs.readFileSync(file, 'utf8');
  const lines = original.split('\n');
  const articleName = path.basename(file);
  const defaultLabel = ARTICLE_DEFAULT_LABEL[articleName] || null;
  const changedProducts = new Map();
  let changeCount = 0;
  const recordChange = (entry, field, before, after) => {
    changeCount += 1;
    const key = `${entry.label}:${entry.name}`;
    if (!changedProducts.has(key)) changedProducts.set(key, { entry, fields: new Set() });
    changedProducts.get(key).fields.add(field);
  };

  processArticleTables(lines, index, defaultLabel, articleName, recordChange);
  const unresolvedLines = processArticleProse(lines, index, defaultLabel, articleName, recordChange);

  const next = lines.join('\n');
  const changed = next !== original;
  const reports = changed ? collectArticleReports(lines, [...changedProducts.values()], index) : [];
  const seen = new Set(reports);
  const activeEntries = new Map();
  const addActive = (entry, fields) => {
    if (!activeEntries.has(entry)) activeEntries.set(entry, new Set());
    for (const field of fields) activeEntries.get(entry).add(field);
  };
  for (const changedProduct of changedProducts.values()) addActive(changedProduct.entry, changedProduct.fields);
  for (const entry of index.entries) {
    if (entry.sourceChangedFields && entry.sourceChangedFields.length > 0) addActive(entry, entry.sourceChangedFields);
  }
  for (const report of collectMentionReports(lines, activeEntries, index)) {
    if (seen.has(report)) continue;
    seen.add(report);
    reports.push(report);
  }
  if (changed && unresolvedLines.length > 0) {
    for (const idx of unresolvedLines) {
      const line = lines[idx];
      if (!line) continue;
      const report = `line ${idx + 1}: ${line.trim()}`;
      if (seen.has(report)) continue;
      seen.add(report);
      reports.push(report);
    }
  }
  if (changed && write) fs.writeFileSync(file, next);

  return {
    kind: 'article',
    label: `article:${articleName}`,
    file,
    changed,
    changes: changeCount,
    content: next,
    reports,
  };
}

function processArticles(tableResults, options = {}) {
  if (!fs.existsSync(ARTICLES_DIR)) return [];
  const index = buildArticleIndex(tableResults);
  const files = fs.readdirSync(ARTICLES_DIR).filter((name) => name.endsWith('.md')).sort().map((name) => path.join(ARTICLES_DIR, name));
  return files.map((file) => processArticle(file, index, options));
}

function processAllTables(options = {}) {
  const pending = new Map();
  const readOnly = { ...options, write: false, pending };
  const tableResults = TABLE_CONFIGS.map((config) => processTable(config, readOnly));
  const detailResults = processDetailBlocks(tableResults, DETAIL_SNAPSHOT_CONFIGS, { ...readOnly, suffix: '-details', syncMentions: true });
  const detailDerivedResults = processDetailBlocks(tableResults, DETAIL_DERIVED_BLOCK_CONFIGS, { ...readOnly, suffix: '-details-derived', errorPrefix: 'derived block ' });
  const articleResults = processArticles(tableResults, readOnly);
  const results = [...tableResults, ...detailResults, ...detailDerivedResults, ...articleResults];
  if (options.write) {
    // Write each changed file once, with the last content produced for it, which holds every block.
    const finalContent = new Map();
    for (const result of results) finalContent.set(result.file, result.content);
    const changedFiles = new Set(results.filter((result) => result.changed).map((result) => result.file));
    for (const file of changedFiles) fs.writeFileSync(file, finalContent.get(file));
  }
  return results;
}

function main() {
  const args = process.argv.slice(2);
  for (let i = 0; i < args.length; i += 1) {
    if (args[i] === '--as-of') { i += 1; continue; }
    if (args[i] !== '--write') {
      console.error(`Unknown argument: ${args[i]}`);
      console.error('Usage: sync_table_scores.js [--write] [--as-of ISO]');
      process.exitCode = 2;
      return;
    }
  }
  const write = args.includes('--write');
  const asOfIndex = args.indexOf('--as-of');
  const asOf = asOfIndex >= 0 ? new Date(args[asOfIndex + 1]) : new Date();
  if (Number.isNaN(asOf.getTime())) throw new Error('--as-of needs an ISO timestamp, e.g. 2026-12-20T23:59:00Z');
  let results;
  try {
    results = processAllTables({ write, asOf });
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
    return;
  }
  const changed = results.filter((result) => result.changed);

  results.forEach((result) => {
    const state = result.changed ? (write ? 'updated' : 'drift') : 'clean';
    if (result.kind === 'article') {
      console.log(`${result.label}: ${state} (${result.changes} changes)`);
      for (const report of result.reports || []) console.log(`  review ${result.label} ${report}`);
    } else {
      console.log(`${result.label}: ${state} (${result.rows} rows)`);
    }
  });

  if (!write && changed.length > 0) {
    process.exitCode = 1;
  }
}

if (require.main === module) {
  main();
}

module.exports = {
  processAllTables,
  processTable,
  processArticles,
};
