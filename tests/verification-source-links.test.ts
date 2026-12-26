import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const root = path.resolve(__dirname, '..');
const read = (file: string) => fs.readFileSync(path.join(root, file), 'utf8');

describe('verification source links', () => {
  it('keeps restored source links on the hardware details page', () => {
    const hw = read('data/tables/HARDWARE_WALLETS_DETAILS.md');
    expect(hw).toContain('https://coldcard.com/mk4');
    expect(hw).toContain('https://coldcard.com/docs/coldcard-mk4/');
    expect(hw).toContain('https://onekey.so/products/onekey-pro-2/');
    expect(hw).toContain('https://shop.ledger.com/pages/ledger-os-and-device-apps-policy');
    expect(hw).toContain('https://www.getarculus.com/products/arculus-cold-storage-wallet.html');
    expect(hw).toContain('https://tangem.com/en/pricing/');
  });

  it('keeps restored source links on the QR details page', () => {
    const qr = read('data/tables/QR_PAYMENTS_DETAILS.md');
    expect(qr).toContain('https://bitpay.com/pricing/');
    expect(qr).toContain('https://developers.binance.com/docs/binance-pay/introduction');
  });
});
