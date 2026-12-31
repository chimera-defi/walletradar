import { createRequire } from 'node:module';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';

const frontendRequire = createRequire(new URL('../frontend/package.json', import.meta.url));
const React = frontendRequire('react');
const { renderToStaticMarkup } = frontendRequire('react-dom/server');

describe('home page euro-only hardware top pick', () => {
  it('labels a euro-only price EUR, not USD', async () => {
    vi.spyOn(process, 'cwd').mockReturnValue(path.resolve(__dirname, '../frontend'));
    const walletData: any = await import('../frontend/src/lib/wallet-data');
    const hardware = walletData.parseHardwareWallets();
    const euroPick = hardware.find((wallet: any) => wallet.id === 'keycard-shell');
    vi.doMock('@/lib/wallet-data', () => ({
      getAllWalletData: () => ({ software: [], hardware: [euroPick], cards: [], ramps: [], qrPayments: [] }),
    }));
    vi.resetModules();
    const { default: HomePage } = await import('../frontend/src/app/page');
    const html = renderToStaticMarkup(React.createElement(HomePage));
    const schema = JSON.parse(html.match(/<script id="top-picks-schema"[^>]*>([\s\S]*?)<\/script>/)![1]);
    const offers = schema.itemListElement[0].item.offers;
    expect(offers.priceCurrency).toBe('EUR');
    expect(offers.price).toBe('129');
  });
});
