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

const { splitRow: parseRow, isSeparatorLine, tableEnd } = require('../frontend/src/lib/table-parse.js');

const { prepareCardRow, validateLifecycle } = require('../frontend/src/lib/card-lifecycle.js');

const ROOT = path.resolve(__dirname, '..');
const TABLES = path.join(ROOT, 'data', 'tables');

const TABLE_CONFIGS = [
  {
    label: 'software',
    file: path.join(TABLES, 'SOFTWARE_WALLETS.md'),
    header: '| Wallet | Score | Core | Rel/Mo | RPC | GitHub | Active | Chains | Devices | Testnets | License | API | Audits | Funding | Tx Sim | Scam | Account | ENS/Naming | HW | Best For | Rec |',
    compute: computeSoftwareScore,
    formatScore: (scoreInfo) => String(scoreInfo.score),
    updateCells: (cells, scoreInfo) => {
      cells[1] = String(scoreInfo.score);
      cells[20] = recommendationEmoji(scoreInfo.recommendation);
      return cells;
    },
  },
  {
    label: 'hardware',
    file: path.join(TABLES, 'HARDWARE_WALLETS.md'),
    header: '| Wallet | Score | GitHub | Air-Gap | Open Source | Secure Elem | Display | Price | Conn | Activity | Founded | Funding | Rec |',
    compute: computeHardwareScore,
    formatScore: (scoreInfo) => String(scoreInfo.score),
    updateCells: (cells, scoreInfo) => {
      cells[1] = String(scoreInfo.score);
      cells[12] = recommendationEmoji(scoreInfo.recommendation);
      return cells;
    },
  },
  {
    label: 'cards',
    file: path.join(TABLES, 'CRYPTO_CARDS.md'),
    // Lifecycle (data/card-lifecycle.json): closed-signup cards leave the band pool; after the cutoff the row becomes discontinued.
    prepare: (cells, { asOf }) => prepareCardRow(cells, asOf, loadLifecycle()),
    header: '| Card | Score | Type | Custody | Biz | Region | Cash Back | Annual Fee | FX Fee | Rewards | Status | Best For | Rec |',
    separator: '| ---- | ----- | ---- | ------- | --- | ------ | --------- | ---------- | ------ | ------- | ------ | -------- | --- |',
    legacyHeaders: [
      '| Card | Score | Type | Custody | Biz | Region | Cash Back | Annual Fee | FX Fee | Rewards | Status | Best For |',
    ],
    compute: computeCardScore,
    formatScore: (scoreInfo) => String(scoreInfo.score),
    updateCells: (cells, scoreInfo) => {
      while (cells.length < 13) cells.push('');
      cells[1] = String(scoreInfo.score);
      cells[12] = recommendationEmoji(scoreInfo.recommendation);
      return cells;
    },
  },
  {
    label: 'ramps',
    file: path.join(TABLES, 'RAMPS.md'),
    header: '| Provider | Score | Type | On-Ramp | Off-Ramp | Coverage | Fee Model | Min Fee | Dev UX | Status | Founded | Funding | Best For | Rec |',
    separator: '| -------- | ----- | ---- | ------- | -------- | -------- | --------- | ------- | ------ | ------ | ------- | ------- | -------- | --- |',
    legacyHeaders: [
      '| Provider | Score | Type | On-Ramp | Off-Ramp | Coverage | Fee Model | Min Fee | Dev UX | Status | Founded | Funding | Best For |',
    ],
    compute: computeRampScore,
    formatScore: (scoreInfo) => String(scoreInfo.score),
    updateCells: (cells, scoreInfo) => {
      while (cells.length < 14) cells.push('');
      cells[1] = String(scoreInfo.score);
      cells[13] = recommendationEmoji(scoreInfo.recommendation);
      return cells;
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
          `${extractName(row.cells[0])} (${row.score}, ${row.cells[19]}, ${recommendationEmoji(row.scoreInfo.recommendation)})`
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
          `| ${index + 1} | **${extractName(row.cells[0])}** | ${row.score} | ${row.cells[19]} | ${recommendationEmoji(row.scoreInfo.recommendation)} |`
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
          `${extractName(row.cells[0])} (${row.score}, ${row.cells[9]}, ${recommendationEmoji(row.scoreInfo.recommendation)})`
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
          `| ${index + 1} | **${extractName(row.cells[0])}** | ${row.score} | ${row.cells[9]} | ${recommendationEmoji(row.scoreInfo.recommendation)} |`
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
          `${extractName(row.cells[0])} (${row.score}, ${row.cells[11]}, ${recommendationEmoji(row.scoreInfo.recommendation)})`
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
          `| ${index + 1} | **${extractName(row.cells[0])}** | ${row.score} | ${row.cells[11]} | ${recommendationEmoji(row.scoreInfo.recommendation)} |`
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
          `${extractName(row.cells[0])} (${row.score}, ${row.cells[12]}, ${recommendationEmoji(row.scoreInfo.recommendation)})`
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
          `| ${index + 1} | **${extractName(row.cells[0])}** | ${row.score} | ${row.cells[12]} | ${recommendationEmoji(row.scoreInfo.recommendation)} |`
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
  const expectedColumns = parseRow(lines[headerIndex]).length;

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
    const prepared = config.prepare ? config.prepare(parsedCells, { asOf }) : { cells: parsedCells, signals: {} };
    const originalCells = prepared.cells;
    const computed = config.compute(originalCells);
    const scoreInfo = { ...computed, signals: { ...computed.signals, ...prepared.signals } };
    return {
      sourceLine: line,
      originalCells,
      scoreInfo,
      score: scoreInfo.score,
      name: extractName(originalCells[0]),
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
      const nextCells = config.updateCells([...row.originalCells], scoreInfo);
      return {
        line: formatRow(nextCells),
        score: scoreInfo.score,
        name: extractName(nextCells[0]),
        changed: row.sourceLine.trim() !== formatRow(nextCells).trim(),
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
function processDetailSnapshots(tableResults, { write = false, pending = new Map() } = {}) {
  return Object.entries(DETAIL_SNAPSHOT_CONFIGS).map(([label, config]) => {
    const tableResult = tableResults.find((result) => result.label === label);
    if (!tableResult) {
      throw new Error(`Could not find table result for ${label}`);
    }

    const original = pending.has(config.file) ? pending.get(config.file) : fs.readFileSync(config.file, 'utf8');
    const nextBlock = config.build(tableResult.processedRows);
    const next = syncMethodologyVersionMentions(
      replaceGeneratedBlock(original, config.startMarker, config.endMarker, nextBlock)
    );
    pending.set(config.file, next);
    const changed = next !== original;

    if (changed && write) {
      fs.writeFileSync(config.file, next);
    }

    return {
      label: `${label}-details`,
      file: config.file,
      changed,
      rows: tableResult.processedRows.length,
      content: next,
    };
  });
}

function processDetailDerivedBlocks(tableResults, { write = false, pending = new Map() } = {}) {
  return Object.entries(DETAIL_DERIVED_BLOCK_CONFIGS).map(([label, config]) => {
    const tableResult = tableResults.find((result) => result.label === label);
    if (!tableResult) {
      throw new Error(`Could not find table result for derived block ${label}`);
    }

    const original = pending.has(config.file) ? pending.get(config.file) : fs.readFileSync(config.file, 'utf8');
    const nextBlock = config.build(tableResult.processedRows);
    const next = replaceGeneratedBlock(original, config.startMarker, config.endMarker, nextBlock);
    pending.set(config.file, next);
    const changed = next !== original;

    if (changed && write) {
      fs.writeFileSync(config.file, next);
    }

    return {
      label: `${label}-details-derived`,
      file: config.file,
      changed,
      rows: tableResult.processedRows.length,
      content: next,
    };
  });
}

function processAllTables(options = {}) {
  const pending = new Map();
  const readOnly = { ...options, write: false, pending };
  const tableResults = TABLE_CONFIGS.map((config) => processTable(config, readOnly));
  const detailResults = processDetailSnapshots(tableResults, readOnly);
  const detailDerivedResults = processDetailDerivedBlocks(tableResults, readOnly);
  const results = [...tableResults, ...detailResults, ...detailDerivedResults];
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
    console.log(`${result.label}: ${state} (${result.rows} rows)`);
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
};
