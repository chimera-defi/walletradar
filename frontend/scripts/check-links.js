#!/usr/bin/env node
/**
 * Link checker for the static export (frontend/out).
 *
 * Usage:
 *   node scripts/check-links.js            internal links, asset refs and #anchors
 *
 * Exit code 1 when any internal link, asset or anchor is broken.
 */
const fs = require('fs');
const fsp = require('fs/promises');
const path = require('path');

const OUT = path.join(__dirname, '..', 'out');
const OUT_ROOT = path.resolve(OUT);

function walk(dir, acc = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isSymbolicLink()) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, acc);
    else if (entry.name.endsWith('.html')) acc.push(full);
  }
  return acc;
}

let realOutRoot;
function isInsideOut(file) {
  if (realOutRoot === undefined) realOutRoot = fs.realpathSync(OUT_ROOT);
  let real;
  try {
    real = fs.realpathSync(file);
  } catch {
    return false;
  }
  return real.startsWith(realOutRoot + path.sep);
}

const targetCache = new Map();
function resolveTarget(urlPath) {
  if (targetCache.has(urlPath)) return targetCache.get(urlPath);
  let clean;
  try {
    clean = decodeURIComponent(urlPath.split('?')[0]);
  } catch {
    return undefined; // malformed percent-encoding: reported as a missing target
  }
  if (clean.includes('\0')) return undefined;
  const relative = clean.replace(/^\/+/, '');
  const candidates = [
    path.resolve(OUT_ROOT, relative),
    path.resolve(OUT_ROOT, relative, 'index.html'),
    path.resolve(OUT_ROOT, `${relative}.html`),
  ];
  let target;
  for (const candidate of candidates) {
    if (candidate !== OUT_ROOT && !candidate.startsWith(OUT_ROOT + path.sep)) continue;
    try {
      if (fs.statSync(candidate, { throwIfNoEntry: false })?.isFile() && isInsideOut(candidate)) {
        target = candidate;
        break;
      }
    } catch {
      // Not a path we can stat (e.g. a file used as a directory): keep looking.
    }
  }
  targetCache.set(urlPath, target);
  return target;
}

const idCache = new Map();
function collectIds(html) {
  const ids = new Set();
  for (const m of html.matchAll(/\s(?:id|name)="([^"]+)"/g)) ids.add(m[1]);
  return ids;
}
function idsFor(file) {
  if (!idCache.has(file)) idCache.set(file, collectIds(fs.readFileSync(file, 'utf8')));
  return idCache.get(file);
}

async function scanPage(page) {
  const relFile = '/' + path.relative(OUT, page).split(path.sep).join('/');
  const isIndex = relFile.endsWith('/index.html');
  const rel = isIndex ? relFile.slice(0, -'index.html'.length) : relFile;
  // Browsers resolve relative refs against the page URL's directory, not the file itself.
  const base = isIndex ? rel : path.posix.dirname(relFile);
  const html = await fsp.readFile(page, 'utf8');
  idCache.set(page, collectIds(html));
  const broken = [];
  const external = new Set();
  let checked = 0;

  for (const m of html.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
    const ref = m[1].replace(/&amp;/g, '&');
    if (/^(mailto:|tel:|javascript:|data:|blob:)/.test(ref)) continue;
    if (/^https?:\/\//.test(ref) || ref.startsWith('//')) {
      external.add(ref.startsWith('//') ? `https:${ref}` : ref);
      continue;
    }
    checked++;
    const [pathPart, hash] = ref.split('#');
    let target;
    if (pathPart === '' || pathPart.startsWith('?')) target = page;
    else if (pathPart.startsWith('/')) target = resolveTarget(pathPart);
    else target = resolveTarget(path.posix.join(base, pathPart));
    if (!target) {
      broken.push({ page: rel, ref, reason: 'missing target' });
      continue;
    }
    if (hash && target.endsWith('.html')) {
      let anchor;
      try {
        anchor = decodeURIComponent(hash);
      } catch {
        broken.push({ page: rel, ref, reason: 'malformed anchor' });
        continue;
      }
      if (!idsFor(target).has(anchor)) broken.push({ page: rel, ref, reason: 'missing anchor' });
    }
  }

  return { broken, external, checked };
}

async function main() {
  if (!fs.existsSync(OUT)) {
    console.error('check-links: out/ not found; run the build first');
    process.exit(1);
  }
  const pages = walk(OUT);
  const scans = new Array(pages.length);
  let next = 0;
  async function worker() {
    while (next < pages.length) {
      const i = next++;
      scans[i] = await scanPage(pages[i]);
    }
  }
  await Promise.all(Array.from({ length: Math.min(32, pages.length) }, worker));

  const broken = [];
  const external = new Set();
  let checked = 0;
  for (const scan of scans) {
    broken.push(...scan.broken);
    for (const url of scan.external) external.add(url);
    checked += scan.checked;
  }

  console.log(`pages: ${pages.length}, internal refs checked: ${checked}, unique external: ${external.size}`);
  if (broken.length) {
    console.log(`\nBROKEN INTERNAL (${broken.length}):`);
    const seen = new Set();
    for (const b of broken) {
      const key = `${b.ref}|${b.reason}`;
      if (seen.has(key)) continue;
      seen.add(key);
      console.log(`  ${b.reason}: ${b.ref}   (e.g. on ${b.page})`);
    }
  } else {
    console.log('no broken internal links');
  }
  process.exit(broken.length ? 1 : 0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
