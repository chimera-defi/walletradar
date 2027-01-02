import { afterEach, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const r = require('../scripts/refresh_prediction_metrics.js');

const TABLE = [
  '# Prediction Markets Comparison',
  '',
  '> Facts were read on December 10, 2026.',
  '',
  '| Venue | US access | Status | Type | Chain or region | Collateral |',
  '|-------|----------|--------|------|-----------------|-----------|',
  '| [**Polymarket**](https://polymarket.com) | Barred | Live | On-chain | Polygon | USDC |',
  '| [**Manifold**](https://manifold.markets) | Unknown | Live | Play-money | - | Mana |',
  '',
].join('\n');

const polymarket = {
  vol24h: 30.2e6, vol30d: 1.81e9, volAll: 52.2e9, listedAt: 1633046400, // 2021-10-01
  raises: [{ date: 1600000000, amount: 4 }, { date: 1772323200, amount: 600, round: 'Series D', valuation: 9000 }],
};

describe('refresh_prediction_metrics: formatting', () => {
  it('usd rounds to K, M and B and writes a dash for missing values', () => {
    expect(r.usd(null)).toBe('-');
    expect(r.usd(undefined)).toBe('-');
    expect(r.usd(Number.NaN)).toBe('-');
    expect(r.usd(0)).toBe('$0');
    expect(r.usd(9.4)).toBe('~$9');
    expect(r.usd(1234)).toBe('~$1.23K');
    expect(r.usd(30.2e6)).toBe('~$30.2M');
    expect(r.usd(52.2e9)).toBe('~$52.2B');
  });

  it('usd moves to the next unit when rounding reaches 1000', () => {
    expect(r.usd(999.4)).toBe('~$999');
    expect(r.usd(999.7)).toBe('~$1K');
    expect(r.usd(999_700)).toBe('~$1M');
    expect(r.usd(999.7e6)).toBe('~$1B');
    expect(r.usd(999.4e6)).toBe('~$999M');
    expect(r.usd(999.7e9)).toBe('~$1T');
    expect(r.usd(1e12)).toBe('~$1T');
    expect(r.usd(999.4e9)).toBe('~$999B');
  });

  it('raiseText shows the latest dated raise, or a dash when it has no amount', () => {
    expect(r.raiseText(polymarket.raises)).toBe('~$600M Series D, ~$9B valuation (2026-03)');
    expect(r.raiseText([{ date: 1600000000, amount: 4 }, { round: 'undated', amount: 99 }])).toBe('~$4M (2020-09)');
    expect(r.raiseText([{ date: 1600000000 }])).toBe('-');
    expect(r.raiseText(undefined)).toBe('-');
  });

  it('does not let a non-string round inject markup into the table', () => {
    expect(r.raiseText([{ date: 1600000000, amount: 4, round: ['<img src=x onerror=alert(1)>|'] }])).toBe('~$4M (2020-09)');
    expect(r.raiseText([{ date: 1600000000, amount: 4, round: 5 }])).toBe('~$4M 5 (2020-09)');
  });

  it('skips null raise entries instead of crashing and dashes an all-null list', () => {
    expect(r.raiseText([null, { date: 1600000000, amount: 4 }])).toBe('~$4M (2020-09)');
    expect(r.raiseText([null])).toBe('-');
  });
});

describe('refresh_prediction_metrics: volume anomaly warnings', () => {
  it('flags all-time volume drops over 5% and reports venue, old and new', () => {
    const drops = r.volumeDrops(
      { Opinion: { volAll: 6.34e9 }, Polymarket: { volAll: 50e9 }, Stable: { volAll: 9.5e9 }, Missing: { volAll: null } },
      { Opinion: { volAll: 13e9 }, Polymarket: { volAll: 52e9 }, Stable: { volAll: 10e9 }, Missing: { volAll: 10e9 } },
    );
    expect(drops).toEqual([{ venue: 'Opinion', old: 13e9, new: 6.34e9 }]);
    expect(r.volumeWarning(drops[0])).toBe(
      'WARNING: Opinion all-time volume fell from ~$13B to ~$6.34B (-51.2%)');
  });
});

describe('refresh_prediction_metrics: patchTable', () => {
  it('adds the metric columns, fills known venues, dashes the rest and inserts the note', () => {
    const md = r.patchTable(TABLE, { Polymarket: polymarket }, '2026-12-18');
    const lines = md.split('\n');
    expect(lines.find((l: string) => l.startsWith('| Venue |'))).toBe(
      '| Venue | US access | Status | Type | Chain or region | Collateral | 24h Vol | 30d Vol | All-time Vol | Listed | Latest raise |');
    expect(lines.find((l: string) => l.startsWith('|---'))!.split('|').length).toBe(13);
    expect(lines.find((l: string) => l.includes('Polymarket'))).toBe(
      '| [**Polymarket**](https://polymarket.com) | Barred | Live | On-chain | Polygon | USDC | ~$30.2M | ~$1.81B | ~$52.2B | 2021-10 | ~$600M Series D, ~$9B valuation (2026-03) |');
    expect(lines.find((l: string) => l.includes('Manifold'))).toMatch(/\| Mana \| - \| - \| - \| - \| - \|$/);
    expect(md).toMatch(/> Facts were read on December 10, 2026\.\n\n> \*\*Metrics:\*\*.* as of 2026-12-18\./);
  });

  it('preserves expanded and unrelated Markdown dividers regardless of dash widths', () => {
    const prefix = '| A | B |\n|---|---|\n| 1 | 2 |\n\n';
    const expanded = r.patchTable(TABLE, { Polymarket: polymarket }, '2026-12-18');
    const divider = '|' + Array(11).fill('---').join('|') + '|';
    const input = prefix + expanded.replace(/^\|---.*$/m, divider);
    expect(r.patchTable(input, { Polymarket: polymarket }, '2026-12-18')).toBe(input);
  });

  it('is stable on a table it already patched: replaces cells and the note date only', () => {
    const once = r.patchTable(TABLE, { Polymarket: polymarket }, '2026-12-18');
    const twice = r.patchTable(once, { Polymarket: { ...polymarket, vol24h: 5 } }, '2026-12-19');
    const header = (md: string) => md.split('\n').filter((l: string) => l.startsWith('| Venue |') || l.startsWith('|---'));
    expect(header(twice)).toEqual(header(once));
    expect(twice).toContain('| USDC | ~$5 | ~$1.81B |');
    expect(twice.match(/\*\*Metrics:\*\*/g)).toHaveLength(1);
    expect(twice).toContain('as of 2026-12-19.');
  });

  it('rejects an invalid as_of day instead of writing it into the note', () => {
    expect(() => r.patchTable(TABLE, { Polymarket: polymarket }, 'not-a-date')).toThrow(/invalid as_of day/);
  });
});

describe('refresh_prediction_metrics: fetchVenue (fetch stubbed, no network)', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('reads the dex summary and the protocol, with null for fields the API omits', async () => {
    vi.useFakeTimers();
    const urls: string[] = [];
    vi.stubGlobal('fetch', vi.fn(async (url: string) => {
      urls.push(url);
      const body = url.includes('/summary/dexs/')
        ? { total24h: 10, total30d: 300 }
        : { listedAt: 1633046400, raises: [{ date: 1, round: 'Seed', amount: 2, valuation: 20, extra: 'dropped' }] };
      return { ok: true, status: 200, json: async () => body };
    }));
    const pending = r.fetchVenue('kalshi');
    await vi.runAllTimersAsync();
    expect(await pending).toEqual({
      slug: 'kalshi', vol24h: 10, vol30d: 300, volAll: null, listedAt: 1633046400,
      raises: [{ date: 1, round: 'Seed', amount: 2, valuation: 20 }],
    });
    expect(urls).toEqual([
      'https://api.llama.fi/summary/dexs/kalshi?excludeTotalDataChart=true&excludeTotalDataChartBreakdown=true',
      'https://api.llama.fi/protocol/kalshi',
    ]);
  });

  it.each([
    ['volume', {}, {}, /^no volume fields for kalshi/],
    ['protocol', { total30d: 1 }, { message: 'error' }, /^no protocol fields for kalshi/],
  ])('throws on a 200 %s error payload', async (_name, summary, protocol, message) => {
    vi.useFakeTimers();
    vi.stubGlobal('fetch', vi.fn(async (url: string) => (
      { ok: true, status: 200, json: async () => (url.includes('/summary/dexs/') ? summary : protocol) })));
    const rejected = expect(r.fetchVenue('kalshi')).rejects.toThrow(message);
    await vi.runAllTimersAsync();
    await rejected;
  });

  it('throws on an HTTP error before the second call', async () => {
    const fetch = vi.fn(async () => ({ ok: false, status: 429, json: async () => ({}) }));
    vi.stubGlobal('fetch', fetch);
    await expect(r.fetchVenue('kalshi')).rejects.toThrow(/^429 https:\/\/api\.llama\.fi\/summary\/dexs\/kalshi/);
    expect(fetch).toHaveBeenCalledTimes(1);
  });
});

describe('refresh_prediction_metrics: row order', () => {
  it('sorts by 30d volume descending, keeps zero before missing data and preserves ties', () => {
    const row = (name: string) => `| [**${name}**](https://${name}.example) | Type | Chain | USD | Unknown | Live |`;
    const head = TABLE.split('\n').filter((l) => l.startsWith('| Venue |') || l.startsWith('|---'));
    const md = [...head, ...['NoData', 'Small', 'Zero', 'Big', 'Tie', 'Missing'].map(row)].join('\n');
    const venues = { NoData: { vol30d: null }, Small: { vol30d: 5 }, Zero: { vol30d: 0 }, Big: { vol30d: 100 }, Tie: { vol30d: 5 } };
    const order = [...r.patchTable(md, venues, '2026-12-18').matchAll(/^\| \[\*\*([^*]+)\*\*\]/gm)].map((m) => m[1]);
    expect(order).toEqual(['Big', 'Small', 'Tie', 'Zero', 'NoData', 'Missing']);
  });
});
