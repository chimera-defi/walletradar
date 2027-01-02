#!/usr/bin/env node
// Post-build check: the static export must contain the key pages and sitemap.
const fs = require('fs');
const path = require('path');

const out = path.join(__dirname, '..', 'out');
const outRoot = path.resolve(out);
const outReal = (() => { try { return fs.realpathSync(outRoot); } catch { return outRoot; } })();
const resolveInOut = (relativePath) => {
  const target = path.resolve(outRoot, String(relativePath).replace(/^\/+/, ''));
  if (target !== outRoot && !target.startsWith(outRoot + path.sep)) return null;
  if (!fs.existsSync(target)) return target;
  try {
    const real = fs.realpathSync(target);
    return real === outReal || real.startsWith(outReal + path.sep) ? target : null;
  } catch { return null; }
};
const realFile = (p) => {
  try {
    if (!fs.existsSync(p)) return false;
    const real = fs.realpathSync(p);
    if (real !== outReal && !real.startsWith(outReal + path.sep)) return false;
    return fs.lstatSync(p).isFile();
  } catch { return false; }
};
const required = [
  'index.html',
  '404.html',
  'sitemap.xml',
  'robots.txt',
  'wallets/qr-payments/bitpay/index.html',
  'wallets/hardware/bitbox02/index.html',
  'explore/index.html',
];
const missing = required.filter((f) => !realFile(path.join(out, f)));
if (missing.length) {
  console.error('Static export is missing:\n  ' + missing.join('\n  '));
  process.exit(1);
}
const sitemap = fs.readFileSync(path.join(out, 'sitemap.xml'), 'utf8');
if (!sitemap.includes('<loc>')) {
  console.error('sitemap.xml has no <loc> entries');
  process.exit(1);
}

// Sitemap integrity: unique <loc>s, every HTML <loc> is a built page, no redirect stub is listed.
const pageFor = (u) => {
  let parsed;
  try {
    parsed = new URL(u);
  } catch {
    return null;
  }
  const p = parsed.pathname.replace(/^\/+|\/+$/g, '');
  return resolveInOut(path.join(p, 'index.html'));
};
const locs = [...sitemap.matchAll(/<loc>([^<]*)<\/loc>/g)].map((m) => m[1].trim());
const locUrl = (l) => {
  try {
    return new URL(l);
  } catch {
    return null;
  }
};
const siteProblems = [];
const dupes = locs.filter((l, i) => locs.indexOf(l) !== i);
if (dupes.length) siteProblems.push('duplicate <loc>: ' + [...new Set(dupes)].join(', '));
for (const l of locs) {
  const u = locUrl(l);
  if (!u) { siteProblems.push(`invalid <loc>: ${l}`); continue; }
  if (/\.(xml|txt)$/.test(u.pathname)) continue; // non-HTML entries (merchant feed, llms.txt)
  const f = pageFor(l);
  if (!f || !fs.existsSync(f)) { siteProblems.push(`<loc> has no built page: ${l}`); continue; }
  if (fs.readFileSync(f, 'utf8').includes('data-redirect-stub')) siteProblems.push(`<loc> is a redirect stub: ${l}`);
}

// Metadata and JSON-LD checks over every built page.
const htmlFiles = [];
const collectHtml = (dir) => {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const file = path.join(dir, entry.name);
    if (entry.isSymbolicLink()) continue;
    if (entry.isDirectory()) {
      if (entry.name !== '_next') collectHtml(file);
    } else if (entry.name.endsWith('.html')) {
      htmlFiles.push(file);
    }
  }
};
collectHtml(outRoot);
const decodeEntities = (value) => value
  .replace(/&#x27;|&#39;/g, "'")
  .replace(/&quot;/g, '"')
  .replace(/&lt;/g, '<')
  .replace(/&gt;/g, '>')
  .replace(/&amp;/g, '&');
const firstLoc = locs.map(locUrl).find(Boolean);
if (!firstLoc) {
  console.error('sitemap.xml has no usable <loc> entries');
  process.exit(1);
}
const origin = firstLoc.origin;
const metadataProblems = [];
const titles = new Map();
const canonicals = new Map();
const pageHtml = [];
for (const file of htmlFiles) {
  const html = fs.readFileSync(file, 'utf8');
  if (html.includes('data-redirect-stub')) continue;
  const rel = path.relative(outRoot, file).split(path.sep).join('/');
  pageHtml.push({ file, html, rel });
  if (rel === '404.html' || rel.startsWith('404/') || rel.startsWith('_not-found/')) continue;
  const pathname = ('/' + rel).replace(/index\.html$/, '');
  const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? titleMatch[1].trim() : '';
  if (!title) metadataProblems.push(`${rel}: missing <title>`);
  else {
    if (titles.has(title)) metadataProblems.push(`${rel}: duplicate title "${title}" (also ${titles.get(title)})`);
    else titles.set(title, rel);
  }
  const canonicalMatch = html.match(/<link\s+rel="canonical"\s+href="([^"]*)"/i);
  const canonical = canonicalMatch ? decodeEntities(canonicalMatch[1]) : '';
  if (!canonical) metadataProblems.push(`${rel}: missing canonical`);
  else {
    if (canonical !== origin + pathname) metadataProblems.push(`${rel}: canonical ${canonical} should be ${origin + pathname}`);
    if (canonicals.has(canonical)) metadataProblems.push(`${rel}: duplicate canonical ${canonical} (also ${canonicals.get(canonical)})`);
    else canonicals.set(canonical, rel);
  }
  if (rel.startsWith('wallets/')) {
    const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]*)"/i);
    const description = descMatch ? decodeEntities(descMatch[1]) : '';
    if (!description) metadataProblems.push(`${rel}: missing meta description`);
    else if (/\bundefined\b|\bNaN\b|up to up to/i.test(description)) metadataProblems.push(`${rel}: bad meta description: ${description}`);
    const visibleText = html
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ');
    if (/\bundefined\b/.test(visibleText)) metadataProblems.push(`${rel}: rendered text contains undefined`);
  }
}
const jsonLdProblems = [];
for (const { html, rel } of pageHtml) {
  for (const match of html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      JSON.parse(match[1]);
    } catch (e) {
      jsonLdProblems.push(`${rel}: invalid JSON-LD (${e.message})`);
    }
  }
}
// Meta CSP must match the customHttp.yml CSP, apart from frame-ancestors which meta CSP ignores.
const cspProblems = [];
const customHttpPath = path.join(__dirname, '..', '..', 'customHttp.yml');
const indexHtml = fs.readFileSync(path.join(outRoot, 'index.html'), 'utf8');
const metaCspMatch = indexHtml.match(/<meta\s+http-equiv="Content-Security-Policy"\s+content="([^"]*)"/i);
const parseCsp = (value) => new Map(value.split(';').map((part) => part.trim()).filter(Boolean).map((part) => {
  const [name, ...rest] = part.split(/\s+/);
  return [name, rest.join(' ')];
}));
if (!metaCspMatch) cspProblems.push('index.html: missing meta Content-Security-Policy');
if (!fs.existsSync(customHttpPath)) cspProblems.push('customHttp.yml: missing');
if (metaCspMatch && fs.existsSync(customHttpPath)) {
  const customYaml = fs.readFileSync(customHttpPath, 'utf8');
  const customCspMatch = customYaml.match(/key:\s*'Content-Security-Policy'\s*\n\s*value:\s*"((?:[^"\\]|\\.)*)"/);
  if (!customCspMatch) cspProblems.push('customHttp.yml: Content-Security-Policy not found');
  else {
    const metaCsp = parseCsp(decodeEntities(metaCspMatch[1]));
    const customCsp = parseCsp(customCspMatch[1].replace(/\\(.)/g, '$1'));
    for (const name of new Set([...metaCsp.keys(), ...customCsp.keys()])) {
      if (name === 'frame-ancestors') continue;
      if (metaCsp.get(name) !== customCsp.get(name)) {
        cspProblems.push(`CSP ${name} differs: meta="${metaCsp.get(name) || ''}" customHttp="${customCsp.get(name) || ''}"`);
      }
    }
  }
}
// Every non-stub, indexable built page must be listed in the sitemap.
const sitemapPaths = new Set(locs.map((loc) => locUrl(loc)?.pathname).filter(Boolean));
for (const { rel } of pageHtml) {
  if (rel === '404.html' || rel.startsWith('404/') || rel.startsWith('_not-found/')) continue;
  const pathname = ('/' + rel).replace(/index\.html$/, '');
  if (!sitemapPaths.has(pathname)) metadataProblems.push(`${rel}: built page is absent from sitemap.xml`);
}
if (metadataProblems.length) {
  console.error('Metadata check failed:\n  ' + metadataProblems.join('\n  '));
  process.exit(1);
}
if (jsonLdProblems.length) {
  console.error('JSON-LD check failed:\n  ' + jsonLdProblems.join('\n  '));
  process.exit(1);
}
if (cspProblems.length) {
  console.error('CSP check failed:\n  ' + cspProblems.join('\n  '));
  process.exit(1);
}

// Every canonical comparison image must point to an exported image file.
for (const loc of locs.filter((l) => { const u = locUrl(l); return u && /^\/compare\/[^/]+\/$/.test(u.pathname); })) {
  const page = pageFor(loc);
  if (!page) { siteProblems.push(`${loc}: page path escapes out/`); continue; }
  if (!fs.existsSync(page)) continue;
  const html = fs.readFileSync(page, 'utf8');
  const images = [...html.matchAll(/<meta\s+property="og:image"\s+content="([^"]+)"/gi)];
  if (!images.length) { siteProblems.push(`${loc}: missing og:image`); continue; }
  for (const [, value] of images) {
    try {
      const image = new URL(value, loc);
      const imageFile = resolveInOut(decodeURIComponent(image.pathname));
      if (image.origin !== new URL(loc).origin || !/\.(png|jpe?g|webp|gif|avif)$/i.test(image.pathname) || !imageFile || !fs.existsSync(imageFile)) {
        siteProblems.push(`${loc}: og:image does not resolve to an exported image file: ${value}`);
      }
    } catch { siteProblems.push(`${loc}: invalid og:image: ${value}`); }
  }
}

// Redirects: every entry has a stub that points at an existing page; amplify-redirects.json parses.
const redirectsDir = path.join(__dirname, '..', 'redirects');
const entries = fs.existsSync(redirectsDir)
  ? fs.readdirSync(redirectsDir).filter((f) => f.endsWith('.json')).flatMap((f) => {
    let list;
    try {
      list = JSON.parse(fs.readFileSync(path.join(redirectsDir, f), 'utf8'));
    } catch (e) {
      siteProblems.push(`${f}: invalid JSON (${e.message})`);
      return [];
    }
    if (!Array.isArray(list)) { siteProblems.push(`${f}: expected an array`); return []; }
    return list;
  })
  : [];
for (const loc of locs) {
  const u = locUrl(loc);
  if (!u) continue;
  const match = u.pathname.match(/^\/compare\/([^/]+)-vs-([^/]+)\/$/);
  if (match) entries.push({ from: `/compare/${match[2]}-vs-${match[1]}/`, to: `/compare/${match[1]}-vs-${match[2]}/` });
}
for (const e of entries) {
  const stub = resolveInOut(path.join(String(e.from).replace(/^\/+|\/+$/g, ''), 'index.html'));
  if (!stub) { siteProblems.push(`redirect stub path escapes out/ for ${e.from}`); continue; }
  if (!fs.existsSync(stub)) { siteProblems.push(`redirect stub missing for ${e.from}`); continue; }
  if (!fs.readFileSync(stub, 'utf8').includes('data-redirect-stub')) siteProblems.push(`${e.from} exists but is not a redirect stub`);
  const target = resolveInOut(path.join(String(e.to).split('#')[0].split('?')[0].replace(/^\/+|\/+$/g, ''), 'index.html'));
  if (!target) { siteProblems.push(`redirect target path escapes out/ for ${e.from} -> ${e.to}`); continue; }
  if (!fs.existsSync(target)) siteProblems.push(`redirect target missing for ${e.from} -> ${e.to}`);
}
try {
  const ampPath = path.join(out, 'amplify-redirects.json');
  const ampReal = fs.realpathSync(ampPath);
  if (ampReal !== outReal && !ampReal.startsWith(outReal + path.sep)) throw new Error('path escapes out/');
  const rules = JSON.parse(fs.readFileSync(ampPath, 'utf8'));
  if (!Array.isArray(rules) || rules.length !== entries.length * 2) siteProblems.push(`amplify-redirects.json: expected ${entries.length * 2} rules`);
} catch (e) {
  siteProblems.push('amplify-redirects.json missing or invalid: ' + e.message);
}
if (siteProblems.length) {
  console.error('Sitemap/redirect check failed:\n  ' + siteProblems.join('\n  '));
  process.exit(1);
}

// Content check: the first built page of each dynamic route must have a real title,
// not the "Not Found" fallback (regression: sync `params` in Next 16 404'd every one).
const title = (file) => {
  try {
    const real = fs.realpathSync(file);
    if (real !== outReal && !real.startsWith(outReal + path.sep)) return '';
    if (!fs.lstatSync(file).isFile()) return '';
  } catch { return ''; }
  const m = fs.readFileSync(file, 'utf8').match(/<title>([^<]*)<\/title>/i);
  return m ? m[1].trim() : '';
};
const bad = [];
for (const dir of ['wallets/software', 'wallets/hardware', 'wallets/cards', 'docs', 'articles']) {
  const base = path.join(out, dir);
  const slug = fs.existsSync(base) && fs.readdirSync(base, { withFileTypes: true }).filter((e) => !e.isSymbolicLink()).map((e) => e.name).sort().find((n) => fs.existsSync(path.join(base, n, 'index.html')));
  if (!slug) { bad.push(`${dir}: no built pages`); continue; }
  const t = title(path.join(base, slug, 'index.html'));
  if (!t || /not found/i.test(t)) bad.push(`${dir}/${slug}: title "${t}"`);
}
// The 404 page is the one place "Not Found" is expected.
if (!fs.readFileSync(path.join(out, '404.html'), 'utf8').includes('Page Not Found')) bad.push('404.html: expected the "Page Not Found" content');
if (bad.length) {
  console.error('Dynamic route content check failed:\n  ' + bad.join('\n  '));
  process.exit(1);
}
console.log('Build output OK');
