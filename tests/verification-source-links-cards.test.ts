import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = join(__dirname, '..');
const read = (file: string) => readFileSync(join(root, file), 'utf8');

describe('verification source links stay on public pages', () => {
  it('keeps restored card source links on CRYPTO_CARDS_DETAILS.md', () => {
    const details = read('data/tables/CRYPTO_CARDS_DETAILS.md');
    for (const url of [
      'https://www.withcl.com/legal/cl-platform-fees',
      'https://www.withcl.com/legal/us-customer-fees',
      'https://x.com/MEXC/status/2122954741085040696',
      'https://www.ready.co/legal/ready-rewards-terms-and-conditions',
      'https://www.slash.com/pricing',
      'https://etherfi.gitbook.io/etherfi/legal/ether.fi-legal/ether.fi-cash-cardholder-agreement-inc.-international.md',
    ]) {
      expect(details, url).toContain(url);
    }
  });

  it('keeps restored ramp source links on RAMPS_DETAILS.md', () => {
    const details = read('data/tables/RAMPS_DETAILS.md');
    for (const url of [
      'https://rampnetwork.com/pricing-policy',
      'https://www.coinmama.com/fees',
      'https://changelly.com/business',
      'https://docs.payments.sardine.ai/coverage/supported_geos',
      'https://docs.cdp.coinbase.com/onramp/additional-resources/faq',
    ]) {
      expect(details, url).toContain(url);
    }
  });
});
