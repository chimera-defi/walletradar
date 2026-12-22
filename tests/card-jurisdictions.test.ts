import path from 'path';
import { describe, expect, it, vi } from 'vitest';
import type { CryptoCard } from '../frontend/src/types/wallets';
import { filterCryptoCards } from '../frontend/src/lib/wallet-filtering';
import { QUICK_PRESETS } from '../frontend/src/lib/explore-presets';

describe('US Available cards preset', () => {
  it('uses explicit jurisdiction status on the real catalog and preserves region qualifiers', async () => {
    const cwd = vi.spyOn(process, 'cwd').mockReturnValue(path.resolve(__dirname, '../frontend'));
    vi.resetModules();
    const { parseCryptoCards } = await import('../frontend/src/lib/wallet-data');
    cwd.mockRestore();
    const cards = parseCryptoCards(new Date('2026-12-11T00:00:00Z'));
    const us = filterCryptoCards(cards, QUICK_PRESETS.cards.find(p => p.id === 'us-cards')!.filters).map(c => c.name);
    expect(us).toContain('EtherFi Cash');
    expect(us).toContain('Crypto.com Visa');
    const usRegionOnly = filterCryptoCards(cards, { region: ['US'] }).map(c => c.name);
    expect(usRegionOnly).toContain('Rizon');
    expect(usRegionOnly).toContain('Peanut');
    expect(us).not.toContain('Ethena Pay');
    expect(us).not.toContain('MetaMask Card');
    expect(us).not.toContain('BitPay Card');
    expect(us).not.toContain('Lava Card');
    expect(cards.find(c => c.name === 'Ethena Pay')?.usAvailability).toBe('excluded');
    expect(cards.find(c => c.name === 'MetaMask Card')?.usAvailability).toBe('paused');
    expect(cards.find(c => c.name === 'EtherFi Cash')?.region).toContain('US personal state limits');
    expect(cards.find(c => c.name === 'MetaMask Card')?.region).toBe('Global*');
  });

  it('keeps an uncertain card out even when its legacy region flag says US', () => {
    const uncertain = {
      id: 'u', name: 'Uncertain', score: 90, methodologyVersion: 'v', scoreBreakdown: [], cardType: 'debit', custody: 'cefi',
      businessSupport: 'no', region: 'US', regionCode: 'US', regionCodes: ['US'], usAvailability: 'unknown', lastVerified: null,
      cashBack: '1%', cashBackMax: 1, annualFee: '$0', fxFee: '0%', rewards: 'x', provider: 'U', providerUrl: null,
      status: 'active', bestFor: '', recommendation: 'recommended', type: 'card',
    } as CryptoCard;
    expect(filterCryptoCards([uncertain], { region: ['US'] })).toEqual([]);
  });
});
