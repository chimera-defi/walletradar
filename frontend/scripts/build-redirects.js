#!/usr/bin/env node
// Post-build step: turn frontend/redirects/*.json into static redirect stubs in out/
// plus out/amplify-redirects.json (Amplify customRules format) for the operator.
// Format of each file: [{ "from": "/old/", "to": "/new/#anchor", "reason": "..." }]
// See docs/REDIRECTS.md.
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const out = path.join(root, 'out');
const redirectsDir = path.join(root, 'redirects');
const baseUrl = (process.env.NEXT_PUBLIC_BASE_URL || 'https://walletradar.org').replace(/\/+$/, '');

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const outRoot = path.resolve(out);
let realOutRoot;
const pagePath = (p) => {
  if (typeof p !== 'string') return null;
  const stripped = p.replace(/^\/+|\/+$/g, '');
  const target = path.resolve(outRoot, stripped, 'index.html');
  if (!target.startsWith(outRoot + path.sep)) return null;
  // Reject symlinked path components that resolve outside out/ (path.resolve is lexical only).
  let cursor = outRoot;
  for (const segment of [...stripped.split('/').filter(Boolean), 'index.html']) {
    cursor = path.join(cursor, segment);
    let real;
    try {
      real = fs.realpathSync(cursor);
    } catch (err) {
      if (err.code !== 'ENOENT') return null;
      break;
    }
    if (!real.startsWith(realOutRoot + path.sep)) return null;
  }
  return target;
};
function safeRedirectPath(value) {
  if (typeof value !== 'string' || !value.startsWith('/') || value.startsWith('//')) return false;
  if (/[\u0000-\u001f\u007f\\]/.test(value)) return false;
  const pathPart = value.split('#')[0].split('?')[0];
  let decoded;
  try {
    decoded = decodeURIComponent(pathPart);
  } catch {
    return false;
  }
  if (!decoded.startsWith('/') || decoded.startsWith('//') || /[\u0000-\u001f\u007f\\]/.test(decoded)) return false;
  return !decoded.split('/').some((segment) => segment === '.' || segment === '..');
}
const errors = [];

if (!fs.existsSync(out)) {
  console.error('build-redirects: out/ not found; run next build first');
  process.exit(1);
}
realOutRoot = fs.realpathSync(outRoot);

const entries = [];
const files = fs.existsSync(redirectsDir) ? fs.readdirSync(redirectsDir).filter((f) => f.endsWith('.json')).sort() : [];
for (const f of files) {
  let list;
  try {
    list = JSON.parse(fs.readFileSync(path.join(redirectsDir, f), 'utf8'));
  } catch (e) {
    errors.push(`${f}: invalid JSON (${e.message})`);
    continue;
  }
  if (!Array.isArray(list)) { errors.push(`${f}: expected an array`); continue; }
  list.forEach((e, i) => entries.push({ ...e, file: f, i }));
}

// Canonical comparison pages are generated from the current card scores.
const compareDir = path.join(out, 'compare');
if (fs.existsSync(compareDir)) {
  for (const slug of fs.readdirSync(compareDir)) {
    const parts = slug.split('-vs-');
    const index = pagePath(`/compare/${slug}/`);
    if (parts.length === 2 && index && fs.existsSync(index) && !fs.readFileSync(index, 'utf8').includes('data-redirect-stub')) {
      entries.push({ from: `/compare/${parts[1]}-vs-${parts[0]}/`, to: `/compare/${slug}/`, file: 'comparisons', i: slug });
    }
  }
}

const seen = new Set();
const rules = [];
const pendingStubs = [];
for (const e of entries) {
  const tag = `${e.file}[${e.i}]`;
  if (typeof e.from !== 'string' || typeof e.to !== 'string' || !e.from.endsWith('/')) {
    errors.push(`${tag}: "from" must be a path starting and ending with "/", and "to" a path starting with "/"`);
    continue;
  }
  if (!safeRedirectPath(e.from) || !safeRedirectPath(e.to)) {
    errors.push(`${tag}: "from" and "to" must be local paths without dot segments, backslashes or a leading //`);
    continue;
  }
  if (e.from.includes('#') || e.from.includes('?')) { errors.push(`${tag}: "from" must not contain # or ?`); continue; }
  const fromFile = pagePath(e.from);
  if (!fromFile) { errors.push(`${tag}: "from" ${e.from} resolves outside out/`); continue; }
  if (seen.has(fromFile)) { errors.push(`${tag}: duplicate "from" ${e.from}`); continue; }
  seen.add(fromFile);
  const toPath = e.to.split('#')[0].split('?')[0];
  if (toPath === e.from) { errors.push(`${tag}: "to" equals "from"`); continue; }
  if (fs.existsSync(fromFile) && !fs.readFileSync(fromFile, 'utf8').includes('data-redirect-stub')) { errors.push(`${tag}: "from" ${e.from} is a real page in out/`); continue; }
  const targetFile = pagePath(toPath);
  if (!targetFile || !fs.existsSync(targetFile)) { errors.push(`${tag}: target ${toPath} does not exist in out/`); continue; }
  if (fs.readFileSync(targetFile, 'utf8').includes('data-redirect-stub')) { errors.push(`${tag}: target ${toPath} is itself a stub`); continue; }

  const m = fs.readFileSync(targetFile, 'utf8').match(/<title>([^<]*)<\/title>/i);
  const title = m ? m[1].trim() : 'Redirecting';
  const canonical = baseUrl + toPath;
  const html = `<!DOCTYPE html>
<html lang="en" data-redirect-stub>
<head>
<meta charset="utf-8">
<title>${title}</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="canonical" href="${esc(canonical)}">
<meta http-equiv="refresh" content="0; url=${esc(e.to)}">
<script>location.replace(${JSON.stringify(e.to).replace(/</g, '\\u003c')});</script>
</head>
<body>
<p>This page has moved to <a href="${esc(e.to)}">${esc(e.to)}</a>.</p>
</body>
</html>
`;
  const dest = pagePath(e.from);
  if (!dest) { errors.push(`${tag}: "from" resolves outside out/`); continue; }
  pendingStubs.push({ dest, html });
  const bare = e.from.replace(/\/+$/, '');
  rules.push({ source: bare, target: e.to, status: '301' });
  rules.push({ source: e.from, target: e.to, status: '301' });
}

function resolvePathWithSymlinks(target) {
  let current = path.resolve(target);
  for (let hops = 0; hops < 40; hops += 1) {
    const root = path.parse(current).root;
    const segments = current.slice(root.length).split(path.sep).filter(Boolean);
    let prefix = root;
    let redirected = false;
    for (let i = 0; i < segments.length; i += 1) {
      const next = path.join(prefix, segments[i]);
      let stat;
      try {
        stat = fs.lstatSync(next);
      } catch (err) {
        if (err.code === 'ENOENT') return path.join(next, ...segments.slice(i + 1));
        throw err;
      }
      if (stat.isSymbolicLink()) {
        const linkTarget = fs.readlinkSync(next);
        current = path.resolve(path.dirname(next), linkTarget, ...segments.slice(i + 1));
        redirected = true;
        break;
      }
      prefix = next;
    }
    if (!redirected) return current;
  }
  throw new Error('too many symbolic links');
}

const amplifyOut = path.join(out, 'amplify-redirects.json');
let amplifyReal = null;
try {
  amplifyReal = resolvePathWithSymlinks(amplifyOut);
} catch (err) {
  errors.push(`amplify-redirects.json: cannot resolve (${err.message})`);
}
if (amplifyReal && !amplifyReal.startsWith(realOutRoot + path.sep)) {
  errors.push('amplify-redirects.json resolves outside out/');
}

if (errors.length) {
  console.error('build-redirects failed:\n  ' + errors.join('\n  '));
  process.exit(1);
}
for (const { dest, html } of pendingStubs) {
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, html);
}
fs.writeFileSync(path.join(out, 'amplify-redirects.json'), JSON.stringify(rules, null, 2) + '\n');
console.log(`build-redirects: ${seen.size} stub(s), ${rules.length} Amplify rule(s)`);
