import { describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import fs from 'node:fs';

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
    next.venues.find((v: { venue: string }) => v.venue === 'Hyperliquid Core').open_interest.value = 6.31e9;
    const updated = r.patchHyperliquidArticle(hyperliquid, next, next.board, '2026-12-27');
    expect(updated).toContain('had ~$6.31B of open interest on December 27, 2026');
    expect(updated).toContain('| **Open interest** | ~$6.31B | ~$745M | ~$1.64B | ~$38M |');
    expect(updated).toContain('- Open interest: [PerpDexList](https://perpdexlist.com/exchanges), December 27, 2026.');
    expect(updated).toContain('| Venue | Open interest (Dec 27, 2026) | Share of the $17.00B PerpDexList tracks |');
    expect(updated).toContain('| Hyperliquid | ~$6.31B | ~37% |');
    expect(updated).toContain('Read December 5, 2026; open interest December 27, 2026.');
    expect(r.patchNewCategoriesArticle(categories, next, next.board, '2026-12-27')).toContain(
      "most open interest (the total value of open positions): ~$6.31B on December 27, 2026, per [PerpDexList]",
    );

    expect(() => r.patchHyperliquidArticle(hyperliquid.replace('**Open interest**', '**OI**'), data, data.board, data.as_of))
      .toThrow(/perp article pattern not found/);
    expect(() => r.patchNewCategoriesArticle(categories.replace("Hyperliquid's own markets", 'Hyperliquid'), data, data.board, data.as_of))
      .toThrow(/perp article pattern not found/);
  });
});
