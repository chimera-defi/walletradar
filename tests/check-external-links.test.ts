/**
 * External link auditor: URL extraction, skip rules and result classes.
 * Runs via: bunx vitest run tests/check-external-links.test.ts
 */
import { describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import { createServer } from 'node:http';

const require = createRequire(import.meta.url);
const { extractUrls, shouldSkip, classify } = require('../scripts/check_external_links.js');

describe('extractUrls', () => {
  it('pulls links from markdown, drops trailing punctuation and suffixes, and deduplicates', () => {
    const md = 'See [Rabby](https://rabby.io/), and https://github.com/a/b. Also <https://x.org/p?q=1>; https://rabby.io/';
    expect(extractUrls(md)).toEqual(['https://rabby.io/', 'https://github.com/a/b', 'https://x.org/p?q=1']);
    expect(extractUrls('~~[x](https://a.io/p)~~ [y](https://b.io/q);  [z](https://c.io/r)∆')).toEqual(['https://a.io/p', 'https://b.io/q', 'https://c.io/r']);
  });

  it('keeps balanced parentheses, drops a closing markdown paren, decodes &amp; and strips trailing backslash', () => {
    expect(extractUrls('[x](https://b.io/a%20(Old))')).toEqual(['https://b.io/a%20(Old)']);
    expect(extractUrls('(see https://b.io/p)')).toEqual(['https://b.io/p']);
    expect(extractUrls('https://c.io/x?a=1&amp;b=2 and "https://d.io/y\\"')).toEqual(['https://c.io/x?a=1&b=2', 'https://d.io/y']);
  });
});

describe('shouldSkip', () => {
  it('skips unparseable URLs, placeholders and local hosts, but not real sites', () => {
    for (const url of ['https://', 'https://example.com/x', 'https://provider.com/', 'http://localhost:3000', 'https://github.com/org/repo', 'https://walletradar.org/x']) {
      expect(shouldSkip(url), url).toBe(true);
    }
    expect(shouldSkip('https://rabby.io')).toBe(false);
  });

  it('skips deprecated site-local IPv6 hosts', () => {
    expect(shouldSkip('http://[fec0::1]/x')).toBe(true);
    expect(shouldSkip('https://rabby.io')).toBe(false);
  });

  it('skips local-use NAT64 and ORCHIDv2 IPv6 hosts', () => {
    expect(shouldSkip('http://[64:ff9b:1::a00:1]/x')).toBe(true);
    expect(shouldSkip('http://[2001:20::1]/x')).toBe(true);
    expect(shouldSkip('https://rabby.io')).toBe(false);
  });

  it('skips IPv4-translated IPv6 hosts that embed a private address', () => {
    expect(shouldSkip('http://[::ffff:0:127.0.0.1]/x')).toBe(true);
    expect(shouldSkip('http://[::ffff:0:10.0.0.1]/x')).toBe(true);
  });
});

describe('classify', () => {
  it('treats 2xx/3xx on the same host (www ignored), an unfollowed 304 and a same-domain subdomain move as ok', () => {
    expect(classify('https://a.io/x', 200, 'https://www.a.io/x')).toBe('ok');
    expect(classify('https://a.io', 304, 'https://a.io')).toBe('ok');
    expect(classify('https://stripe.com/docs/crypto', 200, 'https://docs.stripe.com/stablecoins')).toBe('ok');
    expect(classify('https://x.co.uk/a', 200, 'https://shop.x.co.uk/a')).toBe('ok');
  });

  it('classes bot blocks (401, 403, 429, 502, 999) as blocked', () => {
    for (const status of [401, 403, 429, 502, 999]) {
      expect(classify('https://a.io', status, 'https://a.io'), String(status)).toBe('blocked');
    }
  });

  it('flags a 2xx on a different host as moved, and 404 or no response as broken', () => {
    expect(classify('https://phantom.app/', 200, 'https://phantom.com/')).toBe('moved');
    expect(classify('https://a.io', 404, 'https://a.io')).toBe('broken');
    expect(classify('https://a.io', 0, 'https://a.io')).toBe('broken');
  });
});

describe('network egress', () => {
  const { check } = require('../scripts/check_external_links.js');

  it('does not connect to a loopback target', async () => {
    let hits = 0;
    const server = createServer((_req, res) => {
      hits += 1;
      res.end('ok');
    });
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
    try {
      const address = server.address();
      if (!address || typeof address === 'string') throw new Error('no test server port');
      const outcome = await check(`http://127.0.0.1:${address.port}/`, false, { delayMs: 1, timeoutMs: 1000 });
      expect(hits).toBe(0);
      expect(outcome.status).toBe(0);
    } finally {
      await new Promise<void>((resolve) => server.close(() => resolve()));
    }
  });
});

describe('check retries and exit codes', () => {
  const { check } = require('../scripts/check_external_links.js');

  it('retries once on 429, 5xx and network failure, then returns the second result', async () => {
    const resp = (status: number, url = 'https://a.io/x') => ({ status, url, body: { cancel: async () => {} } });
    const calls = { n: 0 };
    const first429 = await check('https://a.io/x', false, {
      sleep: async () => {},
      fetchImpl: async () => { calls.n++; return calls.n === 1 ? resp(429) : resp(200); },
    });
    expect(first429).toEqual({ status: 200, finalUrl: 'https://a.io/x' });
    expect(calls.n).toBe(2);

    calls.n = 0;
    const twice500 = await check('https://a.io/x', false, {
      sleep: async () => {},
      fetchImpl: async () => { calls.n++; return resp(502); },
    });
    expect(twice500.status).toBe(502);
    expect(calls.n).toBe(2);

    calls.n = 0;
    const recovered = await check('https://a.io/x', false, {
      sleep: async () => {},
      fetchImpl: async () => { calls.n++; if (calls.n === 1) throw new Error('network'); return resp(200); },
    });
    expect(recovered.status).toBe(200);
    expect(calls.n).toBe(2);

    calls.n = 0;
    const dead = await check('https://a.io/x', false, {
      sleep: async () => {},
      fetchImpl: async () => { calls.n++; throw new Error('network'); },
    });
    expect(dead).toEqual({ status: 0, finalUrl: 'https://a.io/x' });
    expect(calls.n).toBe(2);
  });

  it('does not retry a definitive 404', async () => {
    let n = 0;
    const r = await check('https://a.io/x', false, {
      sleep: async () => {},
      fetchImpl: async () => { n++; return { status: 404, url: 'https://a.io/x' }; },
    });
    expect(r.status).toBe(404);
    expect(n).toBe(1);
  });

  it('classes a redirect loop as broken, not ok', async () => {
    const resp = (status: number, location: string) => ({ status, url: '', headers: { get: (name: string) => (name === 'location' ? location : null) }, body: { cancel: async () => {} } });
    const fetchImpl = async () => resp(302, 'https://a.io/loop');
    const r = await check('https://a.io/loop', false, { sleep: async () => {}, delayMs: 1, fetchImpl });
    expect(r.status).toBe(0);
    expect(classify('https://a.io/loop', r.status, r.finalUrl)).toBe('broken');
  });

  it('exits 2 when --tsv has no path', () => {
    const { execFileSync } = require('node:child_process') as typeof import('node:child_process');
    let error: any;
    try {
      execFileSync('node', ['scripts/check_external_links.js', '--tsv'], { encoding: 'utf8', stdio: 'pipe' });
    } catch (e) {
      error = e;
    }
    expect(error?.status).toBe(2);
    expect(String(error?.stderr)).toMatch(/--tsv needs a file path/);
  });
});
