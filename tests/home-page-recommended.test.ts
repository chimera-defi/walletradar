import { createRequire } from 'node:module';
import { describe, expect, it, vi } from 'vitest';

const frontendRequire = createRequire(new URL('../frontend/package.json', import.meta.url));
const React = frontendRequire('react');
const { renderToStaticMarkup } = frontendRequire('react-dom/server');

const hardwarePick = (name: string, score: number) => ({
  id: name.toLowerCase().replace(/\s+/g, '-'),
  name,
  score,
  methodologyVersion: '2026-04-visible-columns-v3',
  scoreBreakdown: [],
  github: null,
  airGap: true,
  openSource: 'full',
  secureElement: true,
  secureElementType: null,
  display: 'LCD',
  price: 100,
  priceEur: null,
  priceText: '$100',
  priceLastChecked: null,
  connectivity: ['QR'],
  active: 'active',
  foundedYear: null,
  funding: 'sustainable',
  fundingSource: 'Self',
  recommendation: 'recommended',
  url: null,
  type: 'hardware',
});

vi.mock('@/lib/wallet-data', () => ({
  getAllWalletData: () => ({
    software: [],
    hardware: [hardwarePick('ColdCard Mk4', 90), hardwarePick('Keystone 3 Pro', 80)],
    cards: [],
    ramps: [],
    qrPayments: [],
  }),
}));

describe('home page recommended count', () => {
  it('does not count a discontinued product as Recommended Now', async () => {
    vi.resetModules();
    const { default: HomePage } = await import('../frontend/src/app/page');
    const html = renderToStaticMarkup(React.createElement(HomePage));
    const stats = html.slice(html.indexOf('Recommended Now'));
    const value = stats.match(/<dd[^>]*>(\d+)<\/dd>/)?.[1];
    expect(value).toBe('1');
  });
});
