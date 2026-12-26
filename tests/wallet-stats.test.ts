/**
 * Tests for getWalletStats() in frontend/src/lib/markdown.ts.
 * Run with: npx vitest run tests/wallet-stats.test.ts
 */
import { describe, expect, it, vi } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

// markdown.ts imports gray-matter, which root vitest does not install; the stats only need content.
vi.mock('gray-matter', () => ({ default: (s: string) => ({ data: {}, content: s }) }));

import { getWalletStats } from '../frontend/src/lib/markdown';

const root = path.resolve(__dirname, '..');

function doc(slug: string, file: string) {
  return {
    slug,
    title: '',
    description: '',
    content: fs.readFileSync(path.join(root, 'data', 'tables', file), 'utf8'),
    category: 'comparison' as const,
    order: 1,
  };
}

describe('getWalletStats', () => {
  it('counts every data row in each comparison table, including linked names and annotations', () => {
    const stats = getWalletStats([
      doc('software-wallets', 'SOFTWARE_WALLETS.md'),
      doc('hardware-wallets', 'HARDWARE_WALLETS.md'),
      doc('crypto-cards', 'CRYPTO_CARDS.md'),
      doc('ramps', 'RAMPS.md'),
    ]);
    expect({
      softwareWallets: stats.softwareWallets,
      hardwareWallets: stats.hardwareWallets,
      cryptoCards: stats.cryptoCards,
      ramps: stats.ramps,
    }).toEqual({
      softwareWallets: 34,
      hardwareWallets: 44,
      cryptoCards: 70,
      ramps: 22,
    });
  });
});
