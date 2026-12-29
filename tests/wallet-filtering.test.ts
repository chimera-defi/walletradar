/**
 * Tests for wallet-filtering.ts pure filter and sort utilities.
 * Run with: bunx vitest run tests/wallet-filtering.test.ts
 */
import path from 'path';
import { describe, expect, it, vi } from 'vitest';
import type { SoftwareWallet, HardwareWallet, CryptoCard } from '../frontend/src/types/wallets';
import {
  filterSoftwareWallets,
  filterHardwareWallets,
  filterCryptoCards,
  sortWallets,
} from '../frontend/src/lib/wallet-filtering';

describe('filterCryptoCards common filters (live data)', () => {
  it('honours recommendation, activity status and business support = No', async () => {
    const spy = vi.spyOn(process, 'cwd').mockReturnValue(path.resolve(__dirname, '../frontend'));
    const { parseCryptoCards } = await import('../frontend/src/lib/wallet-data');
    const cards = parseCryptoCards();
    spy.mockRestore();
    const cases = [
      [{ recommendation: ['avoid' as const] }, (c: CryptoCard) => c.recommendation === 'avoid'],
      [{ active: ['inactive' as const] }, (c: CryptoCard) => c.status === 'inactive'],
      [{ active: ['slow' as const] }, (c: CryptoCard) => c.status === 'verify' || c.status === 'launching'],
      [{ businessSupport: false }, (c: CryptoCard) => c.businessSupport === 'no'],
    ] as const;
    for (const [filters, matches] of cases) {
      const result = filterCryptoCards(cards, filters as never);
      expect(result.length, JSON.stringify(filters)).toBe(cards.filter(matches).length);
      expect(result.every(matches), JSON.stringify(filters)).toBe(true);
      expect(result.length).toBeLessThan(cards.length);
    }
  });
});

describe('extractGitHubUrl', () => {
  it('only accepts https links whose host is github.com, not lookalikes carrying the name', async () => {
    const { extractGitHubUrl } = await import('../frontend/src/lib/wallet-data');
    expect(extractGitHubUrl('[GitHub](https://github.com/RabbyHub/Rabby)')).toBe('https://github.com/RabbyHub/Rabby');
    for (const cell of [
      '[GitHub](data:text/html,<script>alert(1)</script>#github.com)',
      '[GitHub](javascript:alert%28document.domain%29//github.com)',
      '[GitHub](https://github.com@evil.example/x)',
      '[GitHub](https://evil.example/github.com/x)',
      '[GitHub](http://github.com/RabbyHub/Rabby)',
    ]) {
      expect(extractGitHubUrl(cell), cell).toBeNull();
    }
  });
});

// ── fixtures ────────────────────────────────────────────────────────────────

const SW = (overrides: Partial<SoftwareWallet> = {}): SoftwareWallet => ({
  id: 'wallet-a',
  name: 'Alpha Wallet',
  score: 80,
  methodologyVersion: '1.0',
  scoreBreakdown: [],
  core: 'full',
  releasesPerMonth: 2,
  rpc: 'full',
  github: null,
  active: 'active',
  chains: {
    evm: true, bitcoin: false, solana: false, move: false,
    cosmos: false, polkadot: false, starknet: false, other: false, raw: 'evm',
  },
  devices: { mobile: true, browser: false, desktop: false, web: false },
  testnets: false,
  license: 'open',
  licenseType: 'MIT',
  audits: 'recent',
  funding: 'sustainable',
  fundingSource: 'Grants',
  txSimulation: false,
  scamAlerts: 'none',
  accountTypes: ['eoa'],
  ensNaming: 'none',
  hardwareSupport: false,
  apiOpenness: 'open',
  bestFor: 'General use',
  recommendation: 'recommended',
  type: 'software',
  ...overrides,
});

const HW = (overrides: Partial<HardwareWallet> = {}): HardwareWallet => ({
  id: 'hw-a',
  name: 'Hardware A',
  score: 70,
  methodologyVersion: '1.0',
  scoreBreakdown: [],
  github: null,
  airGap: false,
  openSource: 'partial',
  secureElement: true,
  secureElementType: 'EAL6+',
  display: 'color',
  price: 79,
  priceText: '$79',
  priceLastChecked: null,
  connectivity: ['usb', 'bluetooth'],
  active: 'active',
  foundedYear: 2018,
  funding: 'sustainable',
  fundingSource: 'Sales',
  recommendation: 'recommended',
  url: null,
  type: 'hardware',
  ...overrides,
});

// ── filterSoftwareWallets ────────────────────────────────────────────────────

const noDevices = { mobile: false, browser: false, desktop: false, web: false };

describe('filterSoftwareWallets', () => {
  it('returns all wallets for empty filters and for an empty recommendation array', () => {
    const wallets = [SW(), SW({ id: 'b', name: 'Beta', recommendation: 'avoid' })];
    expect(filterSoftwareWallets(wallets, {})).toHaveLength(2);
    expect(filterSoftwareWallets(wallets, { recommendation: [] })).toHaveLength(2);
  });

  it('search matches name (case-insensitive), bestFor and fundingSource, and can match nothing', () => {
    const wallets = [
      SW({ name: 'Rainbow', bestFor: 'DeFi power users', fundingSource: 'Coinbase Ventures' }),
      SW({ name: 'Metamask', bestFor: 'NFT collectors', fundingSource: 'Community' }),
    ];
    for (const [search, count] of [['rainbow', 1], ['defi', 1], ['coinbase', 1], ['zzz', 0]] as const) {
      expect(filterSoftwareWallets(wallets, { search }), search).toHaveLength(count);
    }
  });

  it('score bounds filter both sides and are inclusive', () => {
    const wallets = [SW({ score: 40 }), SW({ score: 70 }), SW({ score: 80 })];
    expect(filterSoftwareWallets(wallets, { minScore: 70 }).map(w => w.score)).toEqual([70, 80]);
    expect(filterSoftwareWallets(wallets, { maxScore: 70 }).map(w => w.score)).toEqual([40, 70]);
  });

  it('recommendation filter accepts one or several values', () => {
    const wallets = [
      SW({ recommendation: 'recommended' }),
      SW({ recommendation: 'situational' }),
      SW({ recommendation: 'avoid' }),
    ];
    expect(filterSoftwareWallets(wallets, { recommendation: ['recommended'] })).toHaveLength(1);
    expect(filterSoftwareWallets(wallets, { recommendation: ['recommended', 'situational'] })).toHaveLength(2);
  });

  it('platform filter matches any requested platform', () => {
    const wallets = [
      SW({ devices: { ...noDevices, mobile: true } }),
      SW({ devices: { ...noDevices, browser: true } }),
      SW({ devices: noDevices }),
    ];
    expect(filterSoftwareWallets(wallets, { platforms: ['mobile'] })).toHaveLength(1);
    expect(filterSoftwareWallets(wallets, { platforms: ['mobile', 'browser'] })).toHaveLength(2);
  });

  it('license, active and funding filters each keep only matching wallets', () => {
    const wallets = [
      SW({ license: 'open', active: 'active', funding: 'sustainable' }),
      SW({ license: 'closed', active: 'slow', funding: 'vc' }),
    ];
    expect(filterSoftwareWallets(wallets, { license: ['open'] })).toHaveLength(1);
    expect(filterSoftwareWallets(wallets, { active: ['active'] })).toHaveLength(1);
    expect(filterSoftwareWallets(wallets, { funding: ['sustainable'] })).toHaveLength(1);
  });

  it('feature filters require every selected feature (AND)', () => {
    const wallets = [
      SW({ txSimulation: true, hardwareSupport: false, scamAlerts: 'none' }),
      SW({ txSimulation: false, hardwareSupport: true, scamAlerts: 'full' }),
    ];
    expect(filterSoftwareWallets(wallets, { features: ['txSimulation'] })).toHaveLength(1);
    expect(filterSoftwareWallets(wallets, { features: ['scamAlerts', 'hardwareSupport'] })).toHaveLength(1);
    expect(filterSoftwareWallets(wallets, { features: ['txSimulation', 'hardwareSupport'] })).toHaveLength(0);
  });
});

// ── filterHardwareWallets ────────────────────────────────────────────────────

describe('filterHardwareWallets', () => {
  it('airGap filter handles true, false and undefined (no filter)', () => {
    const wallets = [HW({ airGap: true }), HW({ airGap: false })];
    expect(filterHardwareWallets(wallets, { airGap: true }).map(w => w.airGap)).toEqual([true]);
    expect(filterHardwareWallets(wallets, { airGap: false }).map(w => w.airGap)).toEqual([false]);
    expect(filterHardwareWallets(wallets, {})).toHaveLength(2);
  });

  it('secureElement and openSource filters keep only matching wallets', () => {
    const wallets = [
      HW({ secureElement: true, openSource: 'full' }),
      HW({ secureElement: false, openSource: 'closed' }),
    ];
    expect(filterHardwareWallets(wallets, { secureElement: true })).toHaveLength(1);
    expect(filterHardwareWallets(wallets, { openSource: ['full'] })).toHaveLength(1);
  });

  it('price range includes boundaries and excludes unknown prices', () => {
    const wallets = [HW({ price: 50 }), HW({ price: 100 }), HW({ price: 200 }), HW({ price: 250 }), HW({ price: null })];
    const result = filterHardwareWallets(wallets, { priceRange: { min: 100, max: 200 } });
    expect(result.map(w => w.price)).toEqual([100, 200]);
    expect(filterHardwareWallets(wallets, {})).toHaveLength(5);
  });

  it('search matches name and foundedYear', () => {
    const wallets = [HW({ name: 'Ledger', foundedYear: 2014 }), HW({ name: 'Trezor', foundedYear: 2022 })];
    expect(filterHardwareWallets(wallets, { search: 'ledger' })).toHaveLength(1);
    expect(filterHardwareWallets(wallets, { search: '2022' })).toHaveLength(1);
  });
});

describe('numeric filters on catalog rows', () => {
  it('retains non-USD display prices unfiltered but excludes them from USD ranges', async () => {
    const spy = vi.spyOn(process, 'cwd').mockReturnValue(path.resolve(__dirname, '../frontend'));
    try {
      const { parseHardwareWallets } = await import('../frontend/src/lib/wallet-data');
      const wallets = parseHardwareWallets();
      const rows = wallets.filter(w => w.name === 'BC Vault');
      expect(rows.map(w => w.name)).toEqual(['BC Vault']);
      expect(rows.map(w => w.price)).toEqual([null]);
      for (const w of rows) expect(w.priceText).toBe(`€${w.priceEur}`);
      // Bitkey and BitBox02 have confirmed USD prices, so they are USD rows.
      expect(wallets.find(w => w.name === 'Bitkey')).toMatchObject({ price: 250, priceText: '$250', priceEur: null });
      expect(wallets.find(w => w.name === 'BitBox02')).toMatchObject({ price: 158, priceText: '$158', priceEur: null });
      expect(wallets.filter(w => w.price !== null && w.priceEur != null)).toEqual([]);
      expect(rows.every(w => w.priceText.includes('€'))).toBe(true);
      expect(filterHardwareWallets(rows, {})).toEqual(rows);
      expect(filterHardwareWallets(rows, { priceRange: { min: 0, max: 100 } })).toEqual([]);
    } finally { spy.mockRestore(); }
  });

  it('excludes unknown cashback ceilings and includes the minimum boundary', async () => {
    const spy = vi.spyOn(process, 'cwd').mockReturnValue(path.resolve(__dirname, '../frontend'));
    try {
      const { parseCryptoCards } = await import('../frontend/src/lib/wallet-data');
      const cards = parseCryptoCards();
      const names = ['Coinbase Card', 'Revolut Crypto', 'Phantom Cash Card'];
      const unknown = cards.filter(c => names.includes(c.name));
      expect(unknown.map(c => c.name)).toEqual(expect.arrayContaining(names));
      expect(unknown.every(c => c.cashBackMax === null)).toBe(true);
      const rows = [...unknown, { ...unknown[0], cashBackMax: 5 }, { ...unknown[0], cashBackMax: 4.99 }];
      expect(filterCryptoCards(rows, {})).toEqual(rows);
      expect(filterCryptoCards(rows, { cashBackMin: 5 })).toEqual([rows[3]]);
    } finally { spy.mockRestore(); }
  });
});

// ── sortWallets ──────────────────────────────────────────────────────────────

describe('sortWallets', () => {
  it('sorts by score and name in both directions', () => {
    const wallets = [SW({ score: 40, name: 'Zeta' }), SW({ score: 90, name: 'Alpha' }), SW({ score: 70, name: 'Meta' })];
    expect(sortWallets(wallets, 'score', 'desc').map(w => w.score)).toEqual([90, 70, 40]);
    expect(sortWallets(wallets, 'score', 'asc').map(w => w.score)).toEqual([40, 70, 90]);
    expect(sortWallets(wallets, 'name', 'asc').map(w => w.name)).toEqual(['Alpha', 'Meta', 'Zeta']);
    expect(sortWallets(wallets, 'name', 'desc').map(w => w.name)).toEqual(['Zeta', 'Meta', 'Alpha']);
  });

  it('sorts type-specific numeric fields (releasesPerMonth, price)', () => {
    const sw = [SW({ releasesPerMonth: 1 }), SW({ releasesPerMonth: 10 }), SW({ releasesPerMonth: 5 })];
    const hw = [HW({ price: 200 }), HW({ price: 79 }), HW({ price: 120 })];
    expect(sortWallets(sw, 'releasesPerMonth', 'desc').map(w => (w as SoftwareWallet).releasesPerMonth)).toEqual([10, 5, 1]);
    expect(sortWallets(hw, 'price', 'asc').map(w => (w as HardwareWallet).price)).toEqual([79, 120, 200]);
  });

  it('keeps null price, releases and cashback last in both directions', () => {
    const hw = [HW({ id: 'a', price: 200 }), HW({ id: 'b', price: null }), HW({ id: 'c', price: 79 })];
    expect(sortWallets(hw, 'price', 'asc').map(w => (w as HardwareWallet).price)).toEqual([79, 200, null]);
    expect(sortWallets(hw, 'price', 'desc').map(w => (w as HardwareWallet).price)).toEqual([200, 79, null]);

    const sw = [SW({ id: 'a', releasesPerMonth: 1 }), SW({ id: 'b', releasesPerMonth: null }), SW({ id: 'c', releasesPerMonth: 5 })];
    expect(sortWallets(sw, 'releasesPerMonth', 'asc').map(w => (w as SoftwareWallet).releasesPerMonth)).toEqual([1, 5, null]);
    expect(sortWallets(sw, 'releasesPerMonth', 'desc').map(w => (w as SoftwareWallet).releasesPerMonth)).toEqual([5, 1, null]);

    const card = (id: string, cashBackMax: number | null) => ({ id, name: id, type: 'card', cashBackMax, lastVerified: null, score: 1 } as unknown as CryptoCard);
    const cards = [card('a', 2), card('b', null), card('c', 5)];
    expect(sortWallets(cards, 'cashBackMax', 'asc').map(c => c.cashBackMax)).toEqual([2, 5, null]);
    expect(sortWallets(cards, 'cashBackMax', 'desc').map(c => c.cashBackMax)).toEqual([5, 2, null]);
  });

  it('does not mutate the input array', () => {
    const wallets = [SW({ score: 90 }), SW({ score: 40 })];
    const original = [...wallets];
    sortWallets(wallets, 'score', 'asc');
    expect(wallets).toEqual(original);
  });
});

describe('filterCryptoCards noAnnualFee', () => {
  const card = (annualFee: string) => ({
    name: 'Card', provider: 'Card', bestFor: 'x', score: 70, cardType: 'debit', custody: 'self',
    regionCodes: ['US'], usAvailability: 'supported', businessSupport: 'no', annualFee, cashBackMax: 2, status: 'active',
    lastVerified: '2026-12-01',
  } as unknown as CryptoCard);
  it('accepts exact zero fees with currency symbols or notes and rejects ranges and non-zero amounts', () => {
    const free = ['$0', '€0', '£0', '0', 'Free', '0%', '$0 (Lite)', '$0 ($10 activation)', '$0 annual ($12 KYC, $80 card)', '$0/yr', '$0 per year'];
    const paid = ['$0-$199/yr', '$0-$199/yr (base)', '$0.50', '$0.4)', '$10', '$99', '$0-$14.99/mo', '$0-$25/mo', 'TBD', ''];
    expect(filterCryptoCards(free.map((fee) => card(fee)), { noAnnualFee: true }).map((c) => c.annualFee)).toEqual(free);
    expect(filterCryptoCards(paid.map((fee) => card(fee)), { noAnnualFee: true })).toEqual([]);
  });
});

describe('filterCryptoCards US eligibility', () => {
  const card = (usAvailability: CryptoCard['usAvailability'] | undefined, regionCodes: string[] = ['US']) => ({
    name: 'Card', provider: 'Card', bestFor: 'x', score: 70, cardType: 'debit', custody: 'self',
    regionCodes, usAvailability, businessSupport: 'no', annualFee: '$0', cashBackMax: 2, status: 'active',
    lastVerified: '2026-12-01',
  } as unknown as CryptoCard);

  it('never treats an unknown US status as eligible, even when the region flag lists US', () => {
    const unknown = card(undefined);
    const unverified = card('unknown');
    const supported = card('supported');
    expect(filterCryptoCards([unknown, unverified, supported], { region: ['US'] })).toEqual([supported]);
  });
});
