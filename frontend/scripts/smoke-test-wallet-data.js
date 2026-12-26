#!/usr/bin/env node
/**
 * Lightweight smoke tests for the markdown table data pipeline.
 *
 * Purpose:
 * - Catch table header/column drift early (before it breaks parsing/UI).
 * - Spot-check a few known rows for key invariants (e.g. price column semantics).
 *
 * Notes:
 * - Dependency-free (plain Node.js).
 * - Reads markdown tables from data/tables.
 */
const fs = require('fs');
const path = require('path');
const { isFirstTableHeader, parseTable, rowByHeader } = require('../src/lib/table-parse.js');
const { prepareCardRow, validateLifecycle } = require('../src/lib/card-lifecycle.js');
const {
  SCORING_METHODOLOGY_VERSION,
  computeSoftwareScore,
  computeHardwareScore,
  computeCardScore,
  computeRampScore,
  assignRecommendationBands,
  recommendationEmoji,
} = require(path.join(__dirname, '..', 'src', 'lib', 'scoring.js'));
const { processAllTables } = require(path.join(__dirname, '..', '..', 'scripts', 'sync_table_scores.js'));

const FRONTEND_DIR = path.resolve(__dirname, '..');
const WALLETS_DIR = path.resolve(FRONTEND_DIR, '..');
const REPO_ROOT = WALLETS_DIR;
const TABLES_DIR = path.join(REPO_ROOT, 'data', 'tables');
// SMOKE_AS_OF=ISO replays the cards table at that time (to test a cutoff before it happens); default is now.
const AS_OF = process.env.SMOKE_AS_OF ? new Date(process.env.SMOKE_AS_OF) : new Date();
if (Number.isNaN(AS_OF.getTime())) throw new Error('SMOKE_AS_OF is not a valid ISO date');
const CURRENT_YEAR = new Date().getUTCFullYear();

const SOFTWARE_CONTRACT_MUTATORS = {
  Core: () => '❌',
  'Rel/Mo': () => '0',
  RPC: () => '❌',
  GitHub: () => 'Private',
  Active: () => '❌ Inactive',
  Chains: () => '/chains/eth /chains/btc /chains/sol /chains/move /chains/cosmos /chains/polkadot /chains/starknet TON',
  Devices: () => '📱',
  Testnets: () => '❌',
  License: () => '❌ Closed',
  API: () => '❌ Closed',
  Audits: () => '❌',
  Funding: () => '🔴 Unknown',
  'Tx Sim': () => '❌',
  Scam: () => '❌',
  Account: () => 'EOA',
  'ENS/Naming': () => 'None',
  HW: () => '❌',
};

const HARDWARE_CONTRACT_MUTATORS = {
  GitHub: () => 'Private',
  'Air-Gap': () => '✅',
  'Open Source': () => '❌ Closed',
  'Secure Elem': () => '❌ None',
  Display: () => 'No Display',
  Price: () => '~$999',
  Conn: () => 'USB + BT + WiFi',
  Activity: () => '❌ Inactive',
  Founded: () => String(CURRENT_YEAR),
  Funding: () => '🔴 Unknown',
};

const CARDS_CONTRACT_MUTATORS = {
  Type: () => 'Prepaid',
  Custody: () => '🏦 Exchange',
  Biz: () => '❌',
  Region: () => '🇺🇸 US',
  'Cash Back': () => '0%',
  'Annual Fee': () => '$499',
  'FX Fee': () => '3%',
  Rewards: () => 'None',
  Status: () => '❌ Inactive',
};

const RAMPS_CONTRACT_MUTATORS = {
  Type: () => 'On-Ramp',
  'On-Ramp': () => '❌',
  'Off-Ramp': () => '❌',
  Coverage: () => '~5 Countries',
  'Fee Model': () => 'High',
  'Min Fee': () => '~$50.00',
  'Dev UX': () => 'Basic',
  Status: () => '❌ Inactive',
  Founded: () => '2010',
  Funding: () => '🟢 Revenue',
};

function fail(message) {
  console.error(`❌ ${message}`);
  process.exitCode = 1;
}

function ok(message) {
  console.log(`✅ ${message}`);
}

function readFileOrFail(filePath) {
  if (!fs.existsSync(filePath)) {
    fail(`Missing file: ${filePath}`);
    return '';
  }
  return fs.readFileSync(filePath, 'utf8');
}

function parsePrimaryTable(content) {
  const lines = content.split('\n');
  const headerIndex = lines.findIndex(isFirstTableHeader);
  return headerIndex === -1 ? { header: [], rows: [] } : parseTable(lines, headerIndex);
}

function normalizeHeaderCell(cell) {
  return String(cell)
    .toLowerCase()
    .replace(/\s+/g, '')
    .replace(/[^a-z0-9/+_-]/g, '');
}

function assertHeaders(fileLabel, actualHeader, expectedHeader) {
  const actual = actualHeader.map(normalizeHeaderCell);
  const expected = expectedHeader.map(normalizeHeaderCell);

  const sameLength = actual.length === expected.length;
  const sameValues = sameLength && actual.every((v, i) => v === expected[i]);

  if (!sameValues) {
    fail(
      `${fileLabel}: header mismatch.\n` +
        `Expected (${expectedHeader.length}): ${expectedHeader.join(' | ')}\n` +
        `Actual   (${actualHeader.length}): ${actualHeader.join(' | ')}`
    );
    return;
  }

  ok(`${fileLabel}: headers match (${expectedHeader.length} columns)`);
}

const NAME_HEADERS = ['Wallet', 'Card', 'Provider', 'Venue'];
const rowLabel = (header, row) => {
  const index = header.findIndex((cell) => NAME_HEADERS.includes(cell));
  return index === -1 ? '<unknown>' : (row[index] || '<unknown>');
};

function findRowByHeader(rows, header, nameHeader, needle) {
  const nameIndex = header.indexOf(nameHeader);
  if (nameIndex === -1) return null;
  const n = needle.toLowerCase();
  return rows.find((r) => String(r[nameIndex] || '').toLowerCase().includes(n)) || null;
}

function assertComputedScore(
  fileLabel,
  header,
  rowCells,
  computeScore,
  expectedRecommendation = null
) {
  const row = rowByHeader(header, rowCells);
  const scoreInfo = computeScore(row);
  const scoreCell = String(row.Score || '');
  const expectedScore = String(scoreInfo.score);

  if (!scoreCell.includes(expectedScore)) {
    fail(`${fileLabel}: computed score drift for "${rowLabel(header, rowCells)}". Expected "${expectedScore}" in "${scoreCell}"`);
    return;
  }

  const recommendation = expectedRecommendation || scoreInfo.recommendation;
  const expectedRec = recommendationEmoji(recommendation);
  const recCell = String(row.Rec || '');
  if (!recCell.includes(expectedRec)) {
    fail(`${fileLabel}: computed recommendation drift for "${rowLabel(header, rowCells)}". Expected "${expectedRec}" in "${recCell}"`);
    return;
  }

  ok(`${fileLabel}: computed score matches for ${rowLabel(header, rowCells)}`);
}

function assertAllRowsColumnShape(fileLabel, header, rows) {
  let failures = 0;
  for (const row of rows) {
    if (row.length !== header.length) {
      fail(`${fileLabel}: row has ${row.length} columns, expected ${header.length}: ${rowLabel(header, row)}`);
      failures += 1;
      continue;
    }
    const emptyIndex = row.findIndex((cell) => cell.trim().length === 0);
    if (emptyIndex !== -1) {
      fail(`${fileLabel}: empty cell at column ${emptyIndex + 1} in row ${rowLabel(header, row)}`);
      failures += 1;
    }
  }

  if (failures === 0) {
    ok(`${fileLabel}: all ${rows.length} rows have complete column coverage`);
  }
}

function assertAllRowsComputed(
  fileLabel,
  header,
  rows,
  computeScore,
  expectedRecommendations = []
) {
  let failures = 0;

  for (let i = 0; i < rows.length; i += 1) {
    const row = rowByHeader(header, rows[i]);
    const scoreInfo = computeScore(row);
    const scoreCell = String(row.Score || '');
    const expectedScore = String(scoreInfo.score);
    const label = rowLabel(header, rows[i]);
    if (!scoreCell.includes(expectedScore)) {
      fail(`${fileLabel}: score drift in row ${label}. Expected "${expectedScore}" in "${scoreCell}"`);
      failures += 1;
      continue;
    }

    const recommendation = expectedRecommendations[i] || scoreInfo.recommendation;
    const expectedRec = recommendationEmoji(recommendation);
    const recCell = String(row.Rec || '');
    if (!recCell.includes(expectedRec)) {
      fail(`${fileLabel}: recommendation drift in row ${label}. Expected "${expectedRec}" in "${recCell}"`);
      failures += 1;
    }
  }

  if (failures === 0) {
    ok(`${fileLabel}: computed scoring validated for all ${rows.length} rows`);
  }
}

function assertScoredColumnContract(fileLabel, header, rowCells, computeScore, mutatorsByHeader) {
  let failures = 0;
  const row = rowByHeader(header, rowCells);
  // Probe from an active baseline: an inactive row masks status and release-cadence mutators.
  for (const [column, value] of Object.entries({ Active: '✅ Active', Activity: '✅ Active', Status: '✅' })) {
    if (Object.hasOwn(row, column)) row[column] = value;
  }
  const baseline = computeScore(row);

  for (const [headerName, mutate] of Object.entries(mutatorsByHeader)) {
    if (!Object.hasOwn(row, headerName)) {
      fail(`${fileLabel}: scorer contract references missing header "${headerName}"`);
      failures += 1;
      continue;
    }

    const mutatedRow = { ...row, [headerName]: mutate(String(row[headerName] || '')) };
    const mutated = computeScore(mutatedRow);

    if (mutated.score === baseline.score && mutated.recommendation === baseline.recommendation) {
      fail(
        `${fileLabel}: scorer contract drift — mutating "${headerName}" did not change score/recommendation ` +
          `(baseline ${baseline.score}/${baseline.recommendation}, mutated ${mutated.score}/${mutated.recommendation})`
      );
      failures += 1;
    }
  }

  if (failures === 0) {
    ok(`${fileLabel}: scored-column contract validated (${Object.keys(mutatorsByHeader).length} columns)`);
  }
}

function assertCompanyColumns(fileLabel, header, rows) {
  let failures = 0;

  for (const cells of rows) {
    const row = rowByHeader(header, cells);
    const founded = String(row.Founded || '').trim();
    const funding = String(row.Funding || '').trim();
    const label = rowLabel(header, cells);
    if (!/^(\d{4}|TBD)$/.test(founded)) {
      fail(`${fileLabel}: founded year must be YYYY or TBD in row ${label}, got "${founded}"`);
      failures += 1;
    } else {
      const year = parseInt(founded, 10);
      if (year < 1990 || year > CURRENT_YEAR) {
        fail(`${fileLabel}: founded year out of range in row ${label}, got "${founded}"`);
        failures += 1;
      }
    }

    if (!/^(🟢|🟡|🔴)\s+/.test(funding)) {
      fail(`${fileLabel}: funding cell must start with 🟢/🟡/🔴 in row ${label}, got "${funding}"`);
      failures += 1;
    }
  }

  if (failures === 0) {
    ok(`${fileLabel}: founded/funding metadata validated for all ${rows.length} rows`);
  }
}

function assertMethodologyVersionTag(fileLabel, content) {
  if (!content.includes(SCORING_METHODOLOGY_VERSION)) {
    fail(`${fileLabel}: missing methodology version tag "${SCORING_METHODOLOGY_VERSION}"`);
  } else {
    ok(`${fileLabel}: methodology version tag is current (${SCORING_METHODOLOGY_VERSION})`);
  }
}

function assertMarkdownConfigFilesExist() {
  const markdownSource = readFileOrFail(path.join(FRONTEND_DIR, 'src', 'lib', 'markdown.ts'));
  const configuredFiles = Array.from(markdownSource.matchAll(/'([A-Za-z_/]+\.md)'/g))
    .map((match) => match[1]);
  const missing = configuredFiles.filter((filename) => !fs.existsSync(path.join(REPO_ROOT, filename)));

  if (missing.length) {
    fail(`markdown config references missing files: ${missing.join(', ')}`);
  } else {
    ok(`markdown config files exist (${configuredFiles.length} files)`);
  }
}

function assertReferencedWorkflowFilesExist() {
  const docsToCheck = [
    'README.md',
    'docs/MERCHANT_FEED.md',
    'scripts/README.md',
    'frontend/README.md',
    'CONTRIBUTING.md',
    '.github/pull_request_template.md',
  ];
  const failures = [];

  for (const relativePath of docsToCheck) {
    const content = readFileOrFail(path.join(REPO_ROOT, relativePath));
    for (const match of content.matchAll(/\.github\/workflows\/([A-Za-z0-9_.-]+\.ya?ml)/g)) {
      const workflowFile = match[1];
      const workflowPath = path.join(REPO_ROOT, '.github', 'workflows', workflowFile);
      if (!fs.existsSync(workflowPath)) {
        failures.push(`${relativePath}: references missing workflow ${workflowFile}`);
      }
    }
  }

  if (failures.length) {
    fail(`missing GitHub workflow references found:\n${failures.join('\n')}`);
  } else {
    ok('documented GitHub workflow references exist');
  }
}

function assertGeneratedArtifactsIgnored() {
  const gitignorePath = path.join(REPO_ROOT, '.gitignore');
  const gitignore = readFileOrFail(gitignorePath);
  if (!/^artifacts\/$/m.test(gitignore)) {
    fail('.gitignore: expected artifacts/ to be ignored for local verification outputs');
  } else {
    ok('.gitignore: local artifacts directory is ignored');
  }
}

function run() {
  console.log('🔎 Running wallet table smoke tests...\n');

  // ---- Software wallets table ----
  const softwarePath = path.join(TABLES_DIR, 'SOFTWARE_WALLETS.md');
  const softwareContent = readFileOrFail(softwarePath);
  assertMethodologyVersionTag('Software wallets table', softwareContent);
  const softwareTable = parsePrimaryTable(softwareContent);
  const softwareRows = softwareTable.rows;
  if (softwareRows.length < 5) fail('Software table has too few rows (expected header + data).');

  const softwareExpectedHeader = [
    'Wallet',
    'Score',
    'Rec',
    'Best For',
    'Active',
    'Chains',
    'Devices',
    'Core',
    'RPC',
    'License',
    'API',
    'Audits',
    'Tx Sim',
    'Account',
    'Rel/Mo',
    'Testnets',
    'Scam',
    'ENS/Naming',
    'HW',
    'Funding',
    'GitHub',
  ];
  const softwareScoreInfos = softwareRows.map((row) => computeSoftwareScore(rowByHeader(softwareTable.header, row)));
  const softwareExpectedRecommendations = assignRecommendationBands('software', softwareScoreInfos).recommendations;
  assertHeaders('Software wallets table', softwareTable.header, softwareExpectedHeader);
  assertAllRowsColumnShape('Software wallets table', softwareTable.header, softwareRows);
  assertAllRowsComputed(
    'Software wallets table',
    softwareTable.header,
    softwareRows,
    computeSoftwareScore,
    softwareExpectedRecommendations
  );

  const rabbyRow = findRowByHeader(softwareRows, softwareTable.header, 'Wallet', 'rabby');
  if (!rabbyRow) {
    fail('Software wallets table: could not find Rabby row.');
  } else {
    const rabby = rowByHeader(softwareTable.header, rabbyRow);
    const chains = rabby.Chains || '';
    const license = rabby.License || '';
    const rabbyIndex = softwareRows.indexOf(rabbyRow);
    assertComputedScore(
      'Software wallets table',
      softwareTable.header,
      rabbyRow,
      computeSoftwareScore,
      softwareExpectedRecommendations[rabbyIndex]
    );
    // Chains now uses HTML img tags for chain logos
    // Rabby is EVM-only, so it should have eth.svg image
    if (!/eth\.svg/.test(chains) && !/⟠/.test(chains)) fail(`Rabby chains drifted (expected eth.svg or ⟠ for EVM), got: "${chains}"`);
    if (!/mit/i.test(license)) fail(`Rabby license drifted (expected MIT), got: "${license}"`);
    assertScoredColumnContract(
      'Software wallets table',
      softwareTable.header,
      rabbyRow,
      computeSoftwareScore,
      SOFTWARE_CONTRACT_MUTATORS
    );
    ok('Software wallets table: Rabby spot-check passed');
  }

  // ---- Hardware wallets table ----
  const hardwarePath = path.join(TABLES_DIR, 'HARDWARE_WALLETS.md');
  const hardwareContent = readFileOrFail(hardwarePath);
  assertMethodologyVersionTag('Hardware wallets table', hardwareContent);
  const hardwareTable = parsePrimaryTable(hardwareContent);
  const hardwareRows = hardwareTable.rows;
  if (hardwareRows.length < 5) fail('Hardware table has too few rows (expected header + data).');

  const hardwareExpectedHeader = [
    'Wallet',
    'Score',
    'Rec',
    'Activity',
    'Secure Elem',
    'Air-Gap',
    'Open Source',
    'Display',
    'Price',
    'Conn',
    'Founded',
    'Funding',
    'GitHub',
  ];
  const hardwareScoreInfos = hardwareRows.map((row) => computeHardwareScore(rowByHeader(hardwareTable.header, row)));
  const hardwareExpectedRecommendations = assignRecommendationBands('hardware', hardwareScoreInfos).recommendations;
  assertHeaders('Hardware wallets table', hardwareTable.header, hardwareExpectedHeader);
  assertAllRowsColumnShape('Hardware wallets table', hardwareTable.header, hardwareRows);
  assertCompanyColumns('Hardware wallets table', hardwareTable.header, hardwareRows);
  assertAllRowsComputed(
    'Hardware wallets table',
    hardwareTable.header,
    hardwareRows,
    computeHardwareScore,
    hardwareExpectedRecommendations
  );

  const trezorSafe5Row = findRowByHeader(hardwareRows, hardwareTable.header, 'Wallet', 'trezor safe 5');
  if (!trezorSafe5Row) {
    fail('Hardware wallets table: could not find Trezor Safe 5 row.');
  } else {
    const trezorSafe5 = rowByHeader(hardwareTable.header, trezorSafe5Row);
    const display = trezorSafe5.Display || '';
    const price = trezorSafe5.Price || '';
    const trezorSafe5Index = hardwareRows.indexOf(trezorSafe5Row);
    assertComputedScore(
      'Hardware wallets table',
      hardwareTable.header,
      trezorSafe5Row,
      computeHardwareScore,
      hardwareExpectedRecommendations[trezorSafe5Index]
    );
    if (/\$/.test(display)) {
      fail(`Hardware table: Display cell unexpectedly contains "$": "${display}"`);
    }
    if (!/\$/.test(price)) {
      fail(`Hardware table: Price cell missing "$" (expected ~$...), got: "${price}"`);
    }
    const degradedCompanySignals = {
      ...trezorSafe5,
      Founded: String(CURRENT_YEAR),
      Funding: '🔴 Unknown',
    };
    const baseScore = computeHardwareScore(trezorSafe5).score;
    const degradedScore = computeHardwareScore(degradedCompanySignals).score;
    if (degradedScore >= baseScore) {
      fail(
        `Hardware wallets table: founded/funding signals should affect score (base ${baseScore}, degraded ${degradedScore}).`
      );
    } else {
      ok('Hardware wallets table: founded/funding signals influence score as expected');
    }
    assertScoredColumnContract(
      'Hardware wallets table',
      hardwareTable.header,
      trezorSafe5Row,
      computeHardwareScore,
      HARDWARE_CONTRACT_MUTATORS
    );
    ok('Hardware wallets table: Trezor Safe 5 spot-check passed');
  }

  // Regression check: "inactive" must not be misclassified as "active".
  const ledgerNanoSRow = findRowByHeader(hardwareRows, hardwareTable.header, 'Wallet', 'ledger nano s**');
  if (!ledgerNanoSRow) {
    fail('Hardware wallets table: could not find Ledger Nano S row.');
  } else {
    const ledgerNanoS = rowByHeader(hardwareTable.header, ledgerNanoSRow);
    const ledgerNanoSIndex = hardwareRows.indexOf(ledgerNanoSRow);
    assertComputedScore(
      'Hardware wallets table',
      hardwareTable.header,
      ledgerNanoSRow,
      computeHardwareScore,
      hardwareExpectedRecommendations[ledgerNanoSIndex]
    );
    const activity = ledgerNanoS.Activity || '';
    const rec = ledgerNanoS.Rec || '';
    let hasFailure = false;
    if (!/inactive/i.test(activity)) {
      fail(`Hardware wallets table: expected Ledger Nano S activity to be inactive, got "${activity}"`);
      hasFailure = true;
    }
    if (!/🔴/.test(rec)) {
      fail(`Hardware wallets table: inactive Ledger Nano S should be 🔴, got "${rec}"`);
      hasFailure = true;
    }
    if (!hasFailure) {
      ok('Hardware wallets table: inactive status classification check passed');
    }
  }

  // Also verify the parser is still reading the hardware "Price" from the right column.
  const parserPath = path.join(FRONTEND_DIR, 'src', 'lib', 'wallet-data.ts');
  const parserContent = readFileOrFail(parserPath);
  if (!parserContent.includes("parsePrice(row['Price']")) {
    fail("wallet-data.ts: expected hardware price parsing from row['Price'] (Price column).");
  } else {
    ok("wallet-data.ts: hardware price parsing uses row['Price'] (Price column)");
  }

  const inactiveStatusPos = parserContent.indexOf('/\\binactive\\b/.test(lower)');
  const activeStatusPos = parserContent.indexOf('/\\bactive\\b/.test(lower)');
  if (inactiveStatusPos === -1 || activeStatusPos === -1 || inactiveStatusPos > activeStatusPos) {
    fail('wallet-data.ts: parseStatus should check inactive before active to avoid substring misclassification.');
  } else {
    ok('wallet-data.ts: parseStatus inactive/active ordering is correct');
  }

  if (!parserContent.includes('const headerIndex = lines.findIndex') || !parserContent.includes("if (!line.startsWith('|')) break;")) {
    fail('wallet-data.ts: parseMarkdownTable should only read the primary comparison table (not all tables in file).');
  } else {
    ok('wallet-data.ts: parseMarkdownTable is primary-table scoped');
  }

  const walletTablePath = path.join(FRONTEND_DIR, 'src', 'components', 'WalletTable.tsx');
  const walletTableContent = readFileOrFail(walletTablePath);
  const walletBadgesPath = path.join(FRONTEND_DIR, 'src', 'components', 'WalletBadges.tsx');
  const walletBadgesContent = readFileOrFail(walletBadgesPath);
  const hasRecommendationErrorVariant = /if \(recommendation === 'avoid' \|\| recommendation === 'not-for-dev'\) variant = 'error';/.test(walletBadgesContent);
  const hasRecommendationSuccessVariant = /else if \(recommendation === 'recommended'\) variant = 'success';/.test(walletBadgesContent);
  const hasBandingTooltipCopy = /Banding: 🟢 top half, 🟡 middle quartile, 🔴 bottom quartile or inactive\./.test(walletBadgesContent);
  const hasBelowMedianCopy = /Below median/.test(walletTableContent);
  const hasExplicitScoreHeader = walletTableContent.includes("['Score', commonTooltips.score]");
  if (!hasRecommendationErrorVariant || !hasRecommendationSuccessVariant || !hasBandingTooltipCopy) {
    fail('WalletTable.tsx: score badge must color by recommendation bands and keep score column wired.');
  } else if (hasBelowMedianCopy) {
    fail('WalletTable.tsx: stale "below median" score color copy should be removed.');
  } else {
    ok('WalletTable.tsx: recommendation-band score color regression guard passed');
  }
  if (!hasExplicitScoreHeader) {
    fail('WalletTable.tsx: table view must include an explicit Score column header.');
  } else {
    ok('WalletTable.tsx: explicit Score column header guard passed');
  }

  const cardHeaderSnapshot = [
    "['Custody', cryptoCardTooltips.headers.custody]",
    "['Region', cryptoCardTooltips.headers.region]",
    "['Cashback', cryptoCardTooltips.headers.cashback]",
    "['FX Fee', cryptoCardTooltips.headers.fxFee]",
    "['Rewards', cryptoCardTooltips.headers.rewards]",
    "['Annual Fee', cryptoCardTooltips.headers.annualFee]",
    "['Business', cryptoCardTooltips.headers.business]",
    "['Status', cryptoCardTooltips.headers.status]",
  ];
  const cardsHeaderBlock = (walletTableContent.match(/cards: \[([\s\S]*?)\n  \],/) || ['', ''])[1];
  const hasCardTypeHeader = walletTableContent.includes("['Type', cryptoCardTooltips.headers.cardType]");
  if (!hasCardTypeHeader) {
    fail('WalletTable.tsx: cards display header contract drift (Type -> cryptoCardTooltips.headers.cardType)');
  }
  const missingCardHeaders = cardHeaderSnapshot.filter((token) => !cardsHeaderBlock.includes(token));
  if (missingCardHeaders.length > 0) {
    fail(`WalletTable.tsx: cards display header contract drift (${missingCardHeaders.join(', ')})`);
  } else {
    ok('WalletTable.tsx: cards display header contract passed');
  }

  const cardRenderSnapshot = [
    'card.cardType',
    'card.custody',
    'card.region',
    'card.cashBack',
    'card.fxFee',
    'card.rewards',
    'card.annualFee',
    'card.businessSupport',
    'card.status',
  ];
  const missingCardRenderSignals = cardRenderSnapshot.filter((token) => !walletTableContent.includes(token));
  if (missingCardRenderSignals.length > 0) {
    fail(`WalletTable.tsx: cards display render contract drift (${missingCardRenderSignals.join(', ')})`);
  } else {
    ok('WalletTable.tsx: cards display render contract passed');
  }

  const comparisonToolPath = path.join(FRONTEND_DIR, 'src', 'components', 'ComparisonTool.tsx');
  const comparisonToolContent = readFileOrFail(comparisonToolPath);
  const hasComparisonCustodyRow = comparisonToolContent.includes("{ label: 'Custody', values: items => items.map(c => c.custody) }");
  const hasLegacyComparisonProviderRow = comparisonToolContent.includes('ComparisonRow label="Provider"');
  const hasComparisonCsvCustodyHeader = comparisonToolContent.includes("'Name', 'Score', 'CardType', 'Custody'");
  if (!hasComparisonCustodyRow || hasLegacyComparisonProviderRow || !hasComparisonCsvCustodyHeader) {
    fail('ComparisonTool.tsx: card comparison/export must use Custody instead of the legacy Provider duplicate.');
  } else {
    ok('ComparisonTool.tsx: card custody comparison/export guard passed');
  }

  const walletFiltersPath = path.join(FRONTEND_DIR, 'src', 'components', 'WalletFilters.tsx');
  const walletFiltersContent = readFileOrFail(walletFiltersPath);
  const cardsFilterToHeaderParity = [
    { filterToken: "label: 'Custody'", headerToken: "['Custody', cryptoCardTooltips.headers.custody]" },
    { filterToken: "label: 'Status'", headerToken: "['Status', cryptoCardTooltips.headers.status]" },
    { filterToken: "label: 'Business Support'", headerToken: "['Business', cryptoCardTooltips.headers.business]" },
  ];
  const parityDrift = cardsFilterToHeaderParity
    .filter(({ filterToken }) => walletFiltersContent.includes(filterToken))
    .filter(({ headerToken }) => !cardsHeaderBlock.includes(headerToken));
  if (parityDrift.length > 0) {
    fail(`WalletTable.tsx: cards filter/header parity drift (${parityDrift.map((item) => `${item.filterToken} -> ${item.headerToken}`).join(', ')})`);
  } else {
    ok('WalletTable.tsx: cards filter/header parity guard passed');
  }

  const hasRampStatusHeader = walletTableContent.includes('Operational status: ✅ active, ⚠️ verify, 🔄 launching, ❌ inactive.');
  const hasRampStatusRender = walletTableContent.includes('status={ramp.status}');
  if (!hasRampStatusHeader || !hasRampStatusRender) {
    fail('WalletTable.tsx: ramps table must surface operational status (header + rendered badge).');
  } else {
    ok('WalletTable.tsx: ramps status display guard passed');
  }

  // ---- Crypto cards table ----
  const cardsPath = path.join(TABLES_DIR, 'CRYPTO_CARDS.md');
  const cardsContent = readFileOrFail(cardsPath);
  assertMethodologyVersionTag('Crypto cards table', cardsContent);
  const cardsTable = parsePrimaryTable(cardsContent);
  const cardsRows = cardsTable.rows;
  if (cardsRows.length < 5) fail('Cards table has too few rows (expected header + data).');

  // Provider column merged into Card column (Jan 2026) - card names now link directly to provider
  const cardsExpectedHeader = [
    'Card',
    'Score',
    'Rec',
    'Best For',
    'Status',
    'Region',
    'Type',
    'Custody',
    'Cash Back',
    'FX Fee',
    'Rewards',
    'Annual Fee',
    'Biz',
  ];
  // Closed-signup cards leave the band pool (data/card-lifecycle.json); after a cutoff the table must be regenerated.
  const cardLifecycle = validateLifecycle(JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'data', 'card-lifecycle.json'), 'utf8')));
  const cardsScoreInfos = cardsRows.map((cells) => {
    const prepared = prepareCardRow(rowByHeader(cardsTable.header, cells), AS_OF, cardLifecycle);
    const info = computeCardScore(prepared.row);
    return { ...info, signals: { ...info.signals, ...prepared.signals } };
  });
  const cardsExpectedRecommendations = assignRecommendationBands('cards', cardsScoreInfos).recommendations;
  assertHeaders('Crypto cards table', cardsTable.header, cardsExpectedHeader);
  assertAllRowsColumnShape('Crypto cards table', cardsTable.header, cardsRows);
  assertAllRowsComputed(
    'Crypto cards table',
    cardsTable.header,
    cardsRows,
    computeCardScore,
    cardsExpectedRecommendations
  );

  // Spot-check EtherFi Cash (top-ranked card after Jan 2026 recalculation)
  // Card column now contains both name and URL: [**Card Name**](url)
  const etherfiRow = findRowByHeader(cardsRows, cardsTable.header, 'Card', 'etherfi cash');
  if (!etherfiRow) {
    fail('Crypto cards table: could not find EtherFi Cash row.');
  } else {
    const etherfi = rowByHeader(cardsTable.header, etherfiRow);
    const card = etherfi.Card || '';
    const custody = etherfi.Custody || '';
    const status = etherfi.Status || '';
    const etherfiIndex = cardsRows.indexOf(etherfiRow);
    assertComputedScore(
      'Crypto cards table',
      cardsTable.header,
      etherfiRow,
      computeCardScore,
      cardsExpectedRecommendations[etherfiIndex]
    );
    if (!/Self/.test(custody)) fail(`EtherFi Cash custody drifted (expected Self), got: "${custody}"`);
    // Card column should now have URL embedded
    if (!/ether\.fi/i.test(card)) fail(`EtherFi Cash card column should contain ether.fi URL, got: "${card}"`);
    if (!/✅/.test(status)) fail(`EtherFi Cash status drifted (expected ✅), got: "${status}"`);
    assertScoredColumnContract(
      'Crypto cards table',
      cardsTable.header,
      etherfiRow,
      computeCardScore,
      CARDS_CONTRACT_MUTATORS
    );
    ok('Crypto cards table: EtherFi Cash spot-check passed');
  }

  // Spot-check Plasma One (self-custody spend path, Oct 2026 verification)
  const plasmaRow = findRowByHeader(cardsRows, cardsTable.header, 'Card', 'plasma one');
  if (!plasmaRow) {
    fail('Crypto cards table: could not find Plasma One row.');
  } else {
    const plasma = rowByHeader(cardsTable.header, plasmaRow);
    const card = plasma.Card || '';
    const custody = plasma.Custody || '';
    const cashback = plasma['Cash Back'] || '';
    const plasmaIndex = cardsRows.indexOf(plasmaRow);
    assertComputedScore(
      'Crypto cards table',
      cardsTable.header,
      plasmaRow,
      computeCardScore,
      cardsExpectedRecommendations[plasmaIndex]
    );
    if (!/Self/.test(custody)) fail(`Plasma One custody drifted (expected Self), got: "${custody}"`);
    // Card column should now have URL embedded
    if (!/plasma\.org/i.test(card)) fail(`Plasma One card column should contain plasma.org URL, got: "${card}"`);
    if (!/3%/.test(cashback)) fail(`Plasma One cash back should be up to 3%, got: "${cashback}"`);
    ok('Crypto cards table: Plasma One spot-check passed');
  }

  // ---- Ramps table ----
  const rampsPath = path.join(TABLES_DIR, 'RAMPS.md');
  const rampsContent = readFileOrFail(rampsPath);
  assertMethodologyVersionTag('Ramps table', rampsContent);
  const rampsTable = parsePrimaryTable(rampsContent);
  const rampsRows = rampsTable.rows;
  if (rampsRows.length < 5) fail('Ramps table has too few rows (expected header + data).');

  const rampsExpectedHeader = [
    'Provider',
    'Score',
    'Rec',
    'Best For',
    'Coverage',
    'Fee Model',
    'Min Fee',
    'Dev UX',
    'Type',
    'On-Ramp',
    'Off-Ramp',
    'Status',
    'Founded',
    'Funding',
  ];
  const rampsScoreInfos = rampsRows.map((row) => computeRampScore(rowByHeader(rampsTable.header, row)));
  const rampsExpectedRecommendations = assignRecommendationBands('ramps', rampsScoreInfos).recommendations;
  assertHeaders('Ramps table', rampsTable.header, rampsExpectedHeader);
  assertAllRowsColumnShape('Ramps table', rampsTable.header, rampsRows);
  assertCompanyColumns('Ramps table', rampsTable.header, rampsRows);
  assertAllRowsComputed(
    'Ramps table',
    rampsTable.header,
    rampsRows,
    computeRampScore,
    rampsExpectedRecommendations
  );

  const transakRow = findRowByHeader(rampsRows, rampsTable.header, 'Provider', 'transak');
  if (!transakRow) {
    fail('Ramps table: could not find Transak row.');
  } else {
    const transak = rowByHeader(rampsTable.header, transakRow);
    const transakIndex = rampsRows.indexOf(transakRow);
    assertComputedScore(
      'Ramps table',
      rampsTable.header,
      transakRow,
      computeRampScore,
      rampsExpectedRecommendations[transakIndex]
    );
    const improvedCompanySignals = {
      ...transak,
      Founded: '2010',
      Funding: '🟢 Revenue',
    };
    const baseScore = computeRampScore(transak).score;
    const improvedScore = computeRampScore(improvedCompanySignals).score;
    if (improvedScore <= baseScore) {
      fail(
        `Ramps table: founded/funding signals should affect score (base ${baseScore}, improved ${improvedScore}).`
      );
    } else {
      ok('Ramps table: founded/funding signals influence score as expected');
    }
    assertScoredColumnContract(
      'Ramps table',
      rampsTable.header,
      transakRow,
      computeRampScore,
      RAMPS_CONTRACT_MUTATORS
    );
  }

  const driftResults = processAllTables({ write: false, asOf: AS_OF }).filter((result) => result.changed);
  if (driftResults.length > 0) {
    fail(`Score sync drift detected in: ${driftResults.map((result) => result.label).join(', ')}`);
  } else {
    ok('Score sync script reports clean tables');
  }

  const syncScriptPath = path.join(WALLETS_DIR, 'scripts', 'sync_table_scores.js');
  const syncScriptContent = readFileOrFail(syncScriptPath);
  if (!syncScriptContent.includes('assignRecommendationBands')) {
    fail('sync_table_scores.js: expected percentile recommendation assignment via assignRecommendationBands().');
  } else {
    ok('sync_table_scores.js: recommendation assignment is centralized');
  }

  assertMarkdownConfigFilesExist();
  assertReferencedWorkflowFilesExist();
  assertGeneratedArtifactsIgnored();

  console.log('\nDone.');
  if (process.exitCode) {
    console.error('\nOne or more checks failed.');
    process.exit(process.exitCode);
  }
}

run();
