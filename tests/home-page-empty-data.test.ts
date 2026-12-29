import { createRequire } from 'node:module';
import { describe, expect, it, vi } from 'vitest';

const frontendRequire = createRequire(new URL('../frontend/package.json', import.meta.url));
const React = frontendRequire('react');
const { renderToStaticMarkup } = frontendRequire('react-dom/server');

vi.mock('@/lib/wallet-data', () => ({
  getAllWalletData: () => ({ software: [], hardware: [], cards: [], ramps: [], qrPayments: [] }),
}));

describe('home page with empty wallet data', () => {
  it('renders instead of throwing when a category has no rows', async () => {
    vi.resetModules();
    const { default: HomePage } = await import('../frontend/src/app/page');
    const html = renderToStaticMarkup(React.createElement(HomePage));
    expect(html).not.toContain('href="/wallets/');
  });
});
