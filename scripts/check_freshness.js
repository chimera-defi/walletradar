#!/usr/bin/env node
/**
 * Freshness check for the comparison tables (issue #20).
 * Reads the "**Last Updated:** Month D, YYYY" line of each table file and
 * reports age in days. Warns past 30 days; --strict exits 1 past 90 days.
 *
 *   bun scripts/check_freshness.js [--strict] [--today YYYY-MM-DD]
 */
const fs = require('node:fs');
const path = require('node:path');

const FILES = ['SOFTWARE_WALLETS.md', 'HARDWARE_WALLETS.md', 'CRYPTO_CARDS.md', 'RAMPS.md', 'QR_PAYMENTS.md', 'PERP_DEXES.md', 'LENDING.md', 'LAUNCHPADS.md', 'PREDICTION_MARKETS.md'];
const WARN_DAYS = 30;
const FAIL_DAYS = 90;
const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];

function utcDate(year, monthIndex, day) {
  const date = new Date(0);
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCFullYear(year, monthIndex, day);
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== monthIndex || date.getUTCDate() !== day) return null;
  return date;
}

function parseIsoDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const [year, month, day] = value.split('-').map(Number);
  return utcDate(year, month - 1, day);
}

function parseLastUpdated(text) {
  if (typeof text !== 'string') return null;
  // Line-start only: prose that mentions the field must not supply the table's date.
  const m = text.match(/^ {0,3}\*\*Last Updated:\*\*\s*([A-Za-z]+)\s+(\d{1,2}),\s*(\d{4})(?!\d)/m);
  if (!m) return null;
  const month = MONTHS.indexOf(m[1].toLowerCase());
  if (month < 0) return null;
  return utcDate(Number(m[3]), month, Number(m[2]));
}

function ageDays(date, today) {
  if (!date || !today || Number.isNaN(today.getTime())) return null;
  return Math.floor((today.getTime() - date.getTime()) / 86400000);
}

function classify(age) {
  if (age === null || !Number.isFinite(age)) return 'missing';
  if (age < 0) return 'future';
  if (age > FAIL_DAYS) return 'stale';
  if (age > WARN_DAYS) return 'warn';
  return 'fresh';
}

function main(argv) {
  const allowed = new Set(['--strict', '--today']);
  let strict = false;
  let todayArg;
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (!allowed.has(arg)) {
      console.error(`Unknown argument: ${arg}`);
      console.error('Usage: check_freshness.js [--strict] [--today YYYY-MM-DD]');
      return 2;
    }
    if (arg === '--strict') {
      if (strict) {
        console.error('Duplicate argument: --strict');
        return 2;
      }
      strict = true;
      continue;
    }
    if (arg === '--today') {
      if (todayArg !== undefined) {
        console.error('Duplicate argument: --today');
        return 2;
      }
      const value = argv[i + 1];
      if (value === undefined || allowed.has(value)) {
        console.error(`Invalid --today value: ${value ?? '(missing)'} (expected YYYY-MM-DD)`);
        return 2;
      }
      todayArg = value;
      i += 1;
    }
  }
  let today = new Date();
  if (todayArg !== undefined) {
    today = parseIsoDate(todayArg);
    if (!today) {
      console.error(`Invalid --today value: ${todayArg} (expected YYYY-MM-DD)`);
      return 2;
    }
  }
  const root = path.join(__dirname, '..');
  let fresh = 0;
  let bad = 0;
  for (const f of FILES) {
    let text = null;
    try {
      text = fs.readFileSync(path.join(root, 'data', 'tables', f), 'utf8');
    } catch (error) {
      console.error(`Could not read ${f}: ${error.message}`);
    }
    const d = text === null ? null : parseLastUpdated(text);
    const age = d ? ageDays(d, today) : null;
    const status = classify(age);
    if (status === 'fresh') fresh++;
    if (status === 'stale' || status === 'missing' || status === 'future') bad++;
    console.log(`${status.padEnd(7)} ${f}${age === null ? '' : ` (${age}d)`}`);
  }
  console.log(`${fresh}/${FILES.length} tables fresh (<=${WARN_DAYS}d)`);
  return strict && bad > 0 ? 1 : 0;
}

if (require.main === module) process.exit(main(process.argv.slice(2)));
module.exports = { parseLastUpdated, ageDays, classify, FILES };
