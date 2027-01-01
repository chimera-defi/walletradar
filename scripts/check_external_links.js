#!/usr/bin/env node
/* eslint-disable no-console */
/**
 * External link audit for the data docs.
 *
 *   bun scripts/check_external_links.js            # report only, exit 0
 *   bun scripts/check_external_links.js --strict   # exit 1 when any link is broken
 *   bun scripts/check_external_links.js --tsv out.tsv
 *
 * Classes: ok (2xx), blocked (401/403/429/999/5xx, not proof of breakage),
 * moved (final base domain differs from the requested one; same-domain subdomain moves count as ok), broken (404/410/DNS/timeout).
 * Placeholders (example.com, localhost, provider.com, github.com/org/repo) and the site's own
 * domain are skipped; the site's internal links are covered by frontend `bun run check-links`.
 */
const dns = require('node:dns');
const fs = require('node:fs');
const http = require('node:http');
const https = require('node:https');
const net = require('node:net');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const SKIP_HOST = /(^|\.)(example\.com|localhost|provider\.com|walletradar\.org)$|^127\./;
const SKIP_URL = /^https:\/\/github\.com\/org\/repo\/?$/;
const UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/124 Safari/537.36';

const MAX_REDIRECTS = 5;
const REDIRECT_STATUSES = new Set([301, 302, 303, 307, 308]);

function ipv4Int(ip) {
  if (net.isIP(ip) !== 4) return null;
  return ip.split('.').reduce((acc, part) => acc * 256 + Number(part), 0);
}

const IPV4_BLOCKED = [
  ['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8],
  ['169.254.0.0', 16], ['172.16.0.0', 12], ['192.0.0.0', 24], ['192.0.2.0', 24],
  ['192.88.99.0', 24], ['192.168.0.0', 16], ['198.18.0.0', 15], ['198.51.100.0', 24],
  ['203.0.113.0', 24], ['224.0.0.0', 4], ['240.0.0.0', 4],
].map(([base, bits]) => [ipv4Int(base), bits]);

function inIpv4Cidr(value, [base, bits]) {
  const blockSize = 2 ** (32 - bits);
  return Math.floor(value / blockSize) === Math.floor(base / blockSize);
}

function ipv6Parts(input) {
  if (net.isIP(input) !== 6 || input.includes('%')) return null;
  let ip = input.toLowerCase();
  const ipv4Match = /(\d+\.\d+\.\d+\.\d+)$/.exec(ip);
  if (ipv4Match) {
    const value = ipv4Int(ipv4Match[1]);
    if (value === null) return null;
    const high = Math.floor(value / 65536).toString(16);
    const low = (value % 65536).toString(16);
    ip = `${ip.slice(0, ipv4Match.index)}${high}:${low}`;
  }
  const halves = ip.split('::');
  if (halves.length > 2) return null;
  const parseHalf = (half) => (half ? half.split(':').map((part) => Number.parseInt(part, 16)) : []);
  const left = parseHalf(halves[0]);
  const right = halves.length === 2 ? parseHalf(halves[1]) : [];
  if ([...left, ...right].some((part) => !Number.isInteger(part) || part < 0 || part > 0xffff)) return null;
  if (halves.length === 1) return left.length === 8 ? left : null;
  const missing = 8 - left.length - right.length;
  if (missing < 1) return null;
  return [...left, ...Array(missing).fill(0), ...right];
}

function ipv6Int(ip) {
  const parts = ipv6Parts(ip);
  if (!parts) return null;
  return parts.reduce((acc, part) => (acc << 16n) + BigInt(part), 0n);
}

const IPV6_BLOCKED = [
  ['::', 96], ['::1', 128], ['64:ff9b::', 96], ['64:ff9b:1::', 48], ['100::', 64], ['2001:2::', 48],
  ['2001:10::', 28], ['2001:20::', 28], ['2001:db8::', 32], ['2001::', 32], ['2002::', 16], ['fc00::', 7],
  ['fe80::', 10], ['fec0::', 10], ['ff00::', 8], ['::ffff:0:0', 96], ['::ffff:0:0:0', 96],
].map(([base, bits]) => [ipv6Int(base), 128n - BigInt(bits)]);

function inIpv6Cidr(value, [base, shift]) {
  return (value >> shift) === (base >> shift);
}

function isPublicIp(ip) {
  if (net.isIP(ip) === 4) {
    const value = ipv4Int(ip);
    return value !== null && !IPV4_BLOCKED.some((range) => inIpv4Cidr(value, range));
  }
  if (net.isIP(ip) === 6) {
    const value = ipv6Int(ip);
    return value !== null && !IPV6_BLOCKED.some((range) => inIpv6Cidr(value, range));
  }
  return false;
}

function normalHostname(hostname) {
  return hostname.replace(/^\[/, '').replace(/\]$/, '').toLowerCase().replace(/\.$/, '');
}

function isLocalHostname(hostname) {
  return !hostname
    || hostname === 'localhost'
    || hostname.endsWith('.localhost')
    || ['.local', '.lan', '.home', '.internal', '.intranet', '.corp'].some((suffix) => hostname.endsWith(suffix))
    || (!net.isIP(hostname) && !hostname.includes('.'));
}

function blockedNetworkError(hostname, address) {
  const suffix = address ? `: ${address}` : '';
  const error = new Error(`blocked non-public network address for ${hostname}${suffix}`);
  error.code = 'ERR_BLOCKED_PRIVATE_NETWORK';
  return error;
}

function publicWebUrl(input) {
  const parsed = new URL(input);
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') throw new Error(`unsupported URL scheme: ${parsed.protocol}`);
  const hostname = normalHostname(parsed.hostname);
  if (isLocalHostname(hostname)) throw blockedNetworkError(hostname);
  if (net.isIP(hostname) && !isPublicIp(hostname)) throw blockedNetworkError(hostname, hostname);
  return parsed;
}

function secureLookup(hostname, options, callback) {
  dns.lookup(hostname, { ...options, all: true }, (error, addresses) => {
    if (error) {
      callback(error);
      return;
    }
    const bad = addresses.find(({ address }) => !isPublicIp(address));
    if (!addresses.length || bad) {
      callback(blockedNetworkError(hostname, bad && bad.address));
      return;
    }
    if (options.all) callback(null, addresses);
    else callback(null, addresses[0].address, addresses[0].family);
  });
}

function secureFetch(input, options = {}) {
  let target;
  try {
    target = publicWebUrl(input);
  } catch (error) {
    return Promise.reject(error);
  }
  return new Promise((resolve, reject) => {
    const transport = target.protocol === 'https:' ? https : http;
    const request = transport.request(target, {
      agent: false,
      headers: options.headers,
      lookup: secureLookup,
      method: 'GET',
      signal: options.signal,
    }, (response) => {
      resolve({
        status: response.statusCode || 0,
        url: target.href,
        headers: {
          get(name) {
            const value = response.headers[String(name).toLowerCase()];
            return Array.isArray(value) ? value.join(', ') : value ?? null;
          },
        },
        body: {
          async cancel() {
            response.destroy();
          },
        },
      });
    });
    request.on('error', reject);
    request.end();
  });
}

function trimUrl(u) {
  let out = u.replace(/&amp;/g, '&');
  for (;;) {
    const before = out;
    out = out.replace(/[.:*\\_~;∆!?]+$/, '');
    // a trailing ")" belongs to the URL only when it balances an earlier "("
    if (out.endsWith(')') && (out.match(/\(/g) || []).length < (out.match(/\)/g) || []).length) out = out.slice(0, -1);
    if (out === before) return out;
  }
}

function extractUrls(text) {
  const found = text.match(/https?:\/\/[^\s\]>"'`|,<]+/g) || [];
  return [...new Set(found.map(trimUrl))];
}

function shouldSkip(url) {
  if (SKIP_URL.test(url)) return true;
  try {
    const hostname = normalHostname(new URL(url).hostname);
    return SKIP_HOST.test(hostname) || isLocalHostname(hostname) || Boolean(net.isIP(hostname) && !isPublicIp(hostname));
  } catch {
    return true;
  }
}

// Last two labels (three for common second-level suffixes): stripe.com == docs.stripe.com.
function baseDomain(host) {
  const parts = host.replace(/^www\./, '').split('.');
  const sld = /^(co|com|org|net|gov|ac)$/.test(parts[parts.length - 2] || '') ? 3 : 2;
  return parts.slice(-sld).join('.');
}

function classify(requested, status, finalUrl) {
  if (status >= 200 && status < 400) {
    try {
      const a = baseDomain(new URL(requested).hostname);
      const b = baseDomain(new URL(finalUrl).hostname);
      if (a !== b) return 'moved';
    } catch {
      /* fall through */
    }
    return 'ok';
  }
  if (status === 403 || status === 429 || status === 401 || status === 999) return 'blocked';
  if (status >= 500) return 'blocked';
  return 'broken';
}

function listFiles() {
  const out = [];
  const add = (dir, re) => {
    const abs = path.join(ROOT, dir);
    if (!fs.existsSync(abs)) return;
    for (const f of fs.readdirSync(abs)) if (re.test(f)) out.push(path.join(dir, f));
  };
  add('.', /\.md$/);
  add('articles', /\.md$/);
  add('docs', /\.md$/);
  add('docs/site', /\.md$/);
  add('data/tables', /\.md$/);
  add('data', /\.json$/);
  return out;
}

async function fetchRedirectChain(url, fetchImpl, signal) {
  let current = url;
  let followed = 0;
  const seen = new Set([url]);
  for (;;) {
    const res = await fetchImpl(current, { redirect: 'manual', signal, headers: { 'user-agent': UA } });
    const location = typeof res.headers?.get === 'function' ? res.headers.get('location') : null;
    try { await res.body?.cancel?.(); } catch { /* body already consumed or absent */ }
    if (!REDIRECT_STATUSES.has(res.status) || !location) return { status: res.status, finalUrl: res.url || current };
    let next;
    try {
      next = new URL(location, current).href;
    } catch {
      return { status: res.status, finalUrl: res.url || current };
    }
    if (followed >= MAX_REDIRECTS || !/^https?:\/\//i.test(next) || seen.has(next)) {
      return { status: 0, finalUrl: current };
    }
    seen.add(next);
    followed += 1;
    current = next;
  }
}

async function check(url, retried = false, options = {}) {
  const {
    fetchImpl = secureFetch,
    sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
    delayMs = 3000,
    timeoutMs = 20000,
  } = options;
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), timeoutMs);
  let outcome;
  try {
    outcome = await fetchRedirectChain(url, fetchImpl, ctl.signal);
  } catch {
    outcome = { status: 0, finalUrl: url };
  } finally {
    clearTimeout(t);
  }
  if (!retried && (outcome.status === 0 || outcome.status === 429 || outcome.status >= 500)) {
    await sleep(delayMs);
    return check(url, true, options);
  }
  return outcome;
}

async function pool(items, size, fn) {
  const results = new Array(items.length);
  let i = 0;
  await Promise.all(
    Array.from({ length: size }, async () => {
      while (i < items.length) {
        const idx = i++;
        results[idx] = await fn(items[idx]);
      }
    })
  );
  return results;
}

async function main() {
  const args = process.argv.slice(2);
  let strict = false;
  let tsvPath = null;
  for (let i = 0; i < args.length; i += 1) {
    if (args[i] === '--strict') strict = true;
    else if (args[i] === '--tsv') {
      if (!args[i + 1] || args[i + 1].startsWith('--')) {
        console.error('--tsv needs a file path');
        process.exit(2);
      }
      tsvPath = args[i + 1];
      i += 1;
    } else {
      console.error(`Unknown argument: ${args[i]}`);
      console.error('Usage: check_external_links.js [--strict] [--tsv out.tsv]');
      process.exit(2);
    }
  }
  const byUrl = new Map();
  for (const rel of listFiles()) {
    for (const u of extractUrls(fs.readFileSync(path.join(ROOT, rel), 'utf8'))) {
      if (shouldSkip(u)) continue;
      if (!byUrl.has(u)) byUrl.set(u, new Set());
      byUrl.get(u).add(rel);
    }
  }
  // Group by host so one host is hit serially (avoids GitHub/CDN 429s); hosts run in parallel.
  const urls = [...byUrl.keys()];
  const byHost = new Map();
  for (const u of urls) {
    const h = new URL(u).hostname;
    if (!byHost.has(h)) byHost.set(h, []);
    byHost.get(h).push(u);
  }
  console.log(`Checking ${urls.length} external URLs...`);
  const grouped = await pool([...byHost.values()], 24, async (list) => {
    const out = [];
    for (const u of list) {
      const r = await check(u);
      out.push({ url: u, files: [...byUrl.get(u)].join(' '), status: r.status, finalUrl: r.finalUrl, cls: classify(u, r.status, r.finalUrl) });
    }
    return out;
  });
  const rows = grouped.flat();
  const counts = {};
  for (const r of rows) counts[r.cls] = (counts[r.cls] || 0) + 1;
  console.log(counts);
  for (const cls of ['broken', 'moved']) {
    for (const r of rows.filter((x) => x.cls === cls)) {
      console.log(`${cls.toUpperCase()}\t${r.status}\t${r.url}${cls === 'moved' ? ` -> ${r.finalUrl}` : ''}\t${r.files}`);
    }
  }
  if (tsvPath) {
    fs.writeFileSync(tsvPath, rows.map((r) => [r.cls, r.status, r.url, r.finalUrl, r.files].join('\t')).join('\n') + '\n');
  }
  if (strict && counts.broken) process.exit(1);
}

module.exports = { extractUrls, shouldSkip, classify, check, pool };

if (require.main === module) {
  main().catch((e) => {
    console.error(e);
    process.exit(2);
  });
}
