#!/usr/bin/env node
/* eslint-disable no-console */
/**
 * Copy the weekly refresh JSON (data/activity.json, data/hardware-activity.json)
 * into the hand-kept wallet tables, so the site's Active column follows it.
 *
 * Rows are joined by GitHub repo (any github.com/owner/repo link in the row), or
 * by bold wallet name in tables that have a Stars column but no repo link.
 * Struck-through (~~) rows and rows with no matching repo (private) are left alone.
 * Updated columns, by header: Active/Activity/Status, Last Commit, Stars, Issues, Ratio.
 *
 * Usage: node scripts/apply_activity.js [--write]   (then: node scripts/sync_table_scores.js --write)
 */
const fs = require('fs');
const path = require('path');
const { splitRow, isSeparatorLine } = require('../frontend/src/lib/table-parse.js');

const ROOT = path.join(__dirname, '..');
const TARGETS = [
  ['data/activity.json', ['data/tables/SOFTWARE_WALLETS.md', 'data/tables/SOFTWARE_WALLETS_DETAILS.md']],
  ['data/hardware-activity.json', ['data/tables/HARDWARE_WALLETS.md', 'data/tables/HARDWARE_WALLETS_DETAILS.md']],
];
const LABEL = { '✅': 'Active', '⚠️': 'Slow', '❌': 'Inactive' };
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DATE_RE = /^[A-Z][a-z]{2} \d{1,2}, \d{4}/;
// A status token is a bare emoji, or an emoji plus an activity word (other labels such as "⚠️ Partial" are left alone).
const STATUS_RE = /^(✅|⚠️|❌|🔒)(\s*(Active|Slow|Inactive|Private)\b|\s*$)/;
// Repos whose status cells stay hand-kept (other columns still refresh). Give the reason.
const KEEP_STATUS = {
  'coinbase/coinbase-wallet-sdk': 'the repo is an SDK, not the wallet app; last release Jun 2025, and Coinbase points integrators to @base-org/account (base/account-sdk) as the current SDK',
};

const fmtDate = (iso) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
  if (!m) return null;
  const year = Number(m[1]);
  const month = Number(m[2]);
  const day = Number(m[3]);
  const d = new Date(0);
  d.setUTCHours(0, 0, 0, 0);
  d.setUTCFullYear(year, month - 1, day);
  if (d.getUTCFullYear() !== year || d.getUTCMonth() !== month - 1 || d.getUTCDate() !== day) return null;
  return `${MONTHS[month - 1]} ${day}, ${m[1]}`;
};
const num = (v) => {
  const s = String(v);
  if (!/^\d+$/.test(s)) return null;
  const n = Number(s);
  return Number.isSafeInteger(n) ? n : null;
};

function insideRepo(file) {
  const lex = path.resolve(file);
  if (lex !== ROOT && !lex.startsWith(ROOT + path.sep)) return; // outside the checkout: caller's own file
  let resolved;
  try {
    resolved = fs.realpathSync(file);
  } catch {
    return; // missing: let openSync report it
  }
  const rootReal = fs.realpathSync(ROOT);
  if (resolved !== rootReal && !resolved.startsWith(rootReal + path.sep)) throw new Error(`${file}: resolves outside the repo`);
}

function readRegularFile(file) {
  insideRepo(file);
  const fd = fs.openSync(file, fs.constants.O_RDONLY | fs.constants.O_NOFOLLOW);
  try {
    if (!fs.fstatSync(fd).isFile()) throw new Error(`${file}: not a regular file`);
    return fs.readFileSync(fd, 'utf8');
  } finally {
    fs.closeSync(fd);
  }
}

function writeRegularFile(file, text) {
  insideRepo(file);
  const fd = fs.openSync(file, fs.constants.O_WRONLY | fs.constants.O_NOFOLLOW);
  try {
    if (!fs.fstatSync(fd).isFile()) throw new Error(`${file}: not a regular file`);
    fs.ftruncateSync(fd, 0);
    fs.writeFileSync(fd, text);
  } finally {
    fs.closeSync(fd);
  }
}

function loadEntries(file) {
  const target = path.isAbsolute(file) ? file : path.join(ROOT, file);
  let data;
  try {
    data = JSON.parse(readRegularFile(target));
  } catch (error) {
    // Two files are read in one run, so say which one is broken.
    throw new Error(`${file}: invalid JSON (${error.message})`);
  }
  if (!data || typeof data !== 'object' || !Array.isArray(data.wallets)) throw new Error(`${file}: wallets must be an array (expected an object with a wallets array)`);
  data.wallets.forEach((wallet, index) => {
    if (!wallet || typeof wallet !== 'object' || Array.isArray(wallet)) {
      throw new Error(`${file}: wallets[${index}] must be an object`);
    }
  });
  return data.wallets;
}

/** Swap the leading status token, keeping its style (bare emoji or "emoji Label") and any note after it. */
function statusCell(old, emoji) {
  return old.replace(STATUS_RE, (_, _e, rest) => (rest.trim() ? `${emoji} ${LABEL[emoji]}` : emoji));
}

/** New cell values for one row, or null when the row has no match. */
function updateRow(cells, header, byRepo, byName) {
  if (!Array.isArray(cells) || cells.length === 0 || cells.length !== header.length) return null;
  const nameIndex = header.indexOf('Wallet');
  const line = cells.join('|');
  if (cells[nameIndex === -1 ? 0 : nameIndex].includes('~~')) return null;
  const repos = [...line.matchAll(/github\.com\/([\w.-]+\/[\w.-]+)/g)].map((m) => m[1].toLowerCase());
  const repo = repos.find((r) => byRepo.has(r));
  let w = repo && byRepo.get(repo);
  if (!w && repos.length === 0 && header.includes('Stars') && nameIndex !== -1) {
    const name = (/^\*\*([^*]+)\*\*/.exec(cells[nameIndex]) || [])[1];
    w = name && byName.get(name.trim());
  }
  if (!w) return null;
  const stars = num(w.stars);
  const issues = num(w.issues);
  const date = fmtDate(w.lastCommit);
  return cells.map((cell, i) => {
    const col = header[i];
    if (['Active', 'Activity', 'Status'].includes(col) && STATUS_RE.test(cell)) {
      return repo && KEEP_STATUS[repo] ? cell : statusCell(cell, w.status);
    }
    if (col === 'Last Commit' && date && DATE_RE.test(cell)) return cell.replace(DATE_RE, date);
    if (col === 'Stars' && stars !== null && cell !== '-') return stars.toLocaleString('en-US');
    if (col === 'Issues' && issues !== null && cell !== '-') return issues.toLocaleString('en-US');
    if (col === 'Ratio' && stars && issues !== null && cell !== '-') return `${((issues * 100) / stars).toFixed(1)}%`;
    return cell;
  });
}

/** Rewrite every table in `text`; returns { text, changed }. */
function applyToMarkdown(text, allEntries) {
  // Valid entries only: an object with a known own status emoji and a numeric daysAgo.
  const entries = (Array.isArray(allEntries) ? allEntries : [])
    .filter((w) => w && typeof w === 'object' && Object.hasOwn(LABEL, w.status) && Number.isFinite(w.daysAgo) && typeof w.repo === 'string' && typeof w.wallet === 'string');
  const byRepo = new Map(entries.map((w) => [String(w.repo).toLowerCase(), w]));
  const names = entries.map((w) => w.wallet);
  // Name join only for names that occur once (the hardware JSON repeats e.g. "Foundation Passport").
  const byName = new Map(entries.filter((w) => names.indexOf(w.wallet) === names.lastIndexOf(w.wallet)).map((w) => [w.wallet, w]));
  const lines = text.split('\n');
  let header = null;
  let changed = 0;
  lines.forEach((line, i) => {
    if (!line.trim().startsWith('|')) { header = null; return; }
    if (isSeparatorLine(line)) return;
    if (!header) { header = splitRow(line); return; }
    const cells = splitRow(line);
    const next = updateRow(cells, header, byRepo, byName);
    if (next && next.some((c, j) => c !== cells[j])) {
      lines[i] = `| ${next.join(' | ')} |`;
      changed += 1;
    }
  });
  return { text: lines.join('\n'), changed };
}

if (require.main === module) {
  const args = process.argv.slice(2);
  const unknown = args.filter((arg) => arg !== '--write');
  if (unknown.length) {
    console.error(`Unknown argument: ${unknown[0]}`);
    console.error('Usage: apply_activity.js [--write]');
    process.exit(2);
  }
  const write = args.includes('--write');
  try {
    const outputs = [];
    for (const [json, docs] of TARGETS) {
      const entries = loadEntries(json);
      for (const doc of docs) {
        const file = path.join(ROOT, doc);
        const { text, changed } = applyToMarkdown(readRegularFile(file), entries);
        outputs.push({ doc, file, text, changed });
      }
    }
    const pending = outputs.filter((o) => write && o.changed);
    const originals = new Map(pending.map((o) => [o.file, readRegularFile(o.file)]));
    try {
      for (const { doc, file, text, changed } of outputs) {
        console.log(`${doc}: ${changed} row(s) ${write ? 'updated' : 'would change'}`);
        if (write && changed) writeRegularFile(file, text);
      }
    } catch (error) {
      for (const [file, original] of originals) {
        try { writeRegularFile(file, original); } catch {}
      }
      throw error;
    }
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}

module.exports = { applyToMarkdown, fmtDate, loadEntries };
