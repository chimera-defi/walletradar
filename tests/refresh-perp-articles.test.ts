import { describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

const require = createRequire(import.meta.url);
const r = require('../scripts/refresh_perp_metrics.js');

describe('refresh_perp_metrics: article prose', () => {
  it('updates dated perp figures and dates in both articles, stays stable and fails loudly on drifted prose', () => {
    const data = JSON.parse(fs.readFileSync('data/tables/perp_metrics.json', 'utf8'));
    const hyperliquid = fs.readFileSync('articles/hyperliquid-vs-lighter-vs-aster-vs-dydx.md', 'utf8');
    const categories = fs.readFileSync('articles/new-categories-2026-12.md', 'utf8');

    expect(r.patchHyperliquidArticle(hyperliquid, data, data.board, data.as_of)).toBe(hyperliquid);
    expect(r.patchNewCategoriesArticle(categories, data, data.board, data.as_of)).toBe(categories);

    const next = structuredClone(data);
    const values: Record<string, number> = { 'Hyperliquid Core': 6.31e9, tradeXYZ: 2e9, Lighter: 7e8, Aster: 1.5e9, dYdX: 4e7 };
    for (const v of next.venues) if (v.venue in values) v.open_interest.value = values[v.venue];
    next.board.open_interest = 1.8e10;
    const updated = r.patchHyperliquidArticle(hyperliquid, next, next.board, '2026-12-27');
    expect(updated).toContain('had ~$6.31B of open interest on December 27, 2026');
    expect(updated).toContain('| **Open interest** | ~$6.31B | ~$700M | ~$1.50B | ~$40M |');
    expect(updated).toContain('- Open interest: [PerpDexList](https://perpdexlist.com/exchanges), December 27, 2026.');
    expect(updated).toContain('| Venue | Open interest (Dec 27, 2026) | Share of the $18.00B PerpDexList tracks |');
    expect(updated).toContain('| Hyperliquid | ~$6.31B | ~35% |');
    expect(updated).toContain('Read December 5, 2026; open interest December 27, 2026.');
    expect(r.patchNewCategoriesArticle(categories, next, next.board, '2026-12-27')).toContain(
      "most open interest (the total value of open positions): ~$6.31B on December 27, 2026, per [PerpDexList]",
    );
    expect(
      r.patchProse('> **Credit:** The venue list, the open-interest and 24h volume figures (December 26, 2026) come from [PerpDexList]', data, data.board, '2026-12-27', data.fetched_at),
    ).toContain('the open-interest and 24h volume figures (December 27, 2026) come from [PerpDexList]');

    expect(() => r.patchHyperliquidArticle(hyperliquid.replace('**Open interest**', '**OI**'), data, data.board, data.as_of))
      .toThrow(/perp article pattern not found/);
    expect(() => r.patchNewCategoriesArticle(categories.replace("Hyperliquid's own markets", 'Hyperliquid'), data, data.board, data.as_of))
      .toThrow(/perp article pattern not found/);

    const unconfirmed = structuredClone(data);
    const dydx = unconfirmed.venues.find((v: { venue: string }) => v.venue === 'dYdX');
    dydx.open_interest = { value: dydx.open_interest.value };
    expect(() => r.patchHyperliquidArticle(hyperliquid, unconfirmed, unconfirmed.board, data.as_of))
      .toThrow(/dYdX open interest is UNCONFIRMED/);
    expect(() => r.patchNewCategoriesArticle(categories, unconfirmed, unconfirmed.board, data.as_of))
      .toThrow(/dYdX open interest is UNCONFIRMED/);
  });
});

it('fails closed before any write when the board open interest is zero', () => {
  const data = JSON.parse(fs.readFileSync('data/tables/perp_metrics.json', 'utf8'));
  const md = fs.readFileSync('data/tables/PERP_DEXES.md', 'utf8');
  const zero = structuredClone(data.board);
  zero.open_interest = 0;
  const article = fs.readFileSync('articles/hyperliquid-vs-lighter-vs-aster-vs-dydx.md', 'utf8');
  expect(() => r.patchMarkdown(md, data, zero, data.as_of, data.fetched_at, Date.parse(data.fetched_at))).toThrow(/not positive; nothing written/);
  expect(() => r.patchHyperliquidArticle(article, data, zero, data.as_of)).toThrow(/board open interest is not positive/);
  expect(r.patchMarkdown(md, data, data.board, data.as_of, data.fetched_at, Date.parse(data.fetched_at))).toBeTypeOf('string');
});

it('enforces the response size cap when the body has no stream reader', async () => {
  const originalFetch = globalThis.fetch;
  const fake = (body: string) => (async () => ({ ok: true, body: null, text: async () => body })) as unknown as typeof fetch;
  try {
    globalThis.fetch = fake('x');
    expect(await r.get('https://example.test/small')).toBe('x');
    globalThis.fetch = fake('x'.repeat(10 * 1024 * 1024 + 1));
    await expect(r.get('https://example.test/huge')).rejects.toThrow(/response exceeds/);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

it('runs from the command line', () => {
  expect(() => execFileSync('node', ['scripts/refresh_perp_metrics.js', '--from-json', '--dry'], { stdio: 'pipe' })).not.toThrow();
});
