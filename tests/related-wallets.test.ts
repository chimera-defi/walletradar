import path from 'node:path';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import type { CryptoCard, HardwareWallet, Ramp, SoftwareWallet } from '../frontend/src/types/wallets';
import { getRelatedWallets, isInactiveOrDiscontinued } from '../frontend/src/lib/related-wallets';

type WalletDataModule = typeof import('../frontend/src/lib/wallet-data');
let wd: WalletDataModule;

const software = (o: Partial<SoftwareWallet>): SoftwareWallet => ({
  id: 'sw', name: 'SW', score: 50, methodologyVersion: 'v', scoreBreakdown: [], core: 'full',
  releasesPerMonth: 1, rpc: 'full', github: null, active: 'active',
  chains: { evm: true, bitcoin: false, solana: false, move: false, cosmos: false, polkadot: false, starknet: false, other: false, raw: '' },
  devices: { mobile: true, browser: true, desktop: false, web: false }, testnets: true, license: 'open',
  licenseType: 'MIT', audits: 'recent', funding: 'sustainable', fundingSource: 'x', txSimulation: true,
  scamAlerts: 'full', accountTypes: ['EOA'], ensNaming: 'full', hardwareSupport: true, apiOpenness: 'open',
  bestFor: '', recommendation: 'recommended', type: 'software', ...o,
});

const card = (o: Partial<CryptoCard>): CryptoCard => ({
  id: 'cd', name: 'CD', score: 50, methodologyVersion: 'v', scoreBreakdown: [], cardType: 'debit',
  custody: 'cefi', businessSupport: 'no', region: 'US', regionCode: 'US', regionCodes: ['US'],
  usAvailability: 'supported', lastVerified: null, cashBack: '1%', cashBackMax: 1, annualFee: '$0',
  fxFee: '0%', rewards: 'x', provider: 'CD', providerUrl: null, status: 'active', bestFor: '',
  recommendation: 'situational', type: 'card', ...o,
});

const ramp = (o: Partial<Ramp>): Ramp => ({
  id: 'rp', name: 'RP', score: 50, methodologyVersion: 'v', scoreBreakdown: [], rampType: 'both',
  onRamp: true, offRamp: true, coverage: 'US', feeModel: 'x', minFee: '$1', devUx: 'x',
  status: 'active', foundedYear: 2020, funding: 'vc', fundingSource: 'x', bestFor: '',
  recommendation: 'situational', url: null, type: 'ramp', ...o,
});

beforeAll(async () => {
  const spy = vi.spyOn(process, 'cwd').mockReturnValue(path.resolve(__dirname, '../frontend'));
  wd = await import('../frontend/src/lib/wallet-data');
  spy.mockRestore();
});

describe('related wallets filtering', () => {
  it('excludes inactive statuses and closed/discarded card lifecycle entries', () => {
    expect(isInactiveOrDiscontinued(software({ active: 'inactive' }))).toBe(true);
    expect(isInactiveOrDiscontinued(software({ active: 'slow' }))).toBe(false);
    expect(isInactiveOrDiscontinued(card({ status: 'inactive' }))).toBe(true);
    expect(isInactiveOrDiscontinued(card({ applicationStatus: 'closed' }))).toBe(true);
    expect(isInactiveOrDiscontinued(ramp({ status: 'inactive' }))).toBe(true);
    expect(isInactiveOrDiscontinued(ramp({ status: 'active' }))).toBe(false);
  });

  it('keeps the closest active peers within the score window', () => {
    const current = software({ id: 'a', score: 80 });
    const peers = [
      current,
      software({ id: 'inactive', score: 80, active: 'inactive' }),
      software({ id: 'near', score: 78 }),
      software({ id: 'far', score: 65 }),
    ];
    expect(getRelatedWallets('software', current, peers).map((e) => e.item.id)).toEqual(['near']);
  });

  it('drops discontinued raw-table labels such as OneKey Pro and ColdCard Mk4 on hardware pages', () => {
    const wallets = wd.parseHardwareWallets();
    const safe5 = wallets.find((w) => w.id === 'trezor-safe-5');
    expect(safe5).toBeTruthy();
    const related = getRelatedWallets('hardware', safe5!, wallets);
    const ids = related.map((entry) => entry.item.id);
    expect(ids).not.toContain('onekey-pro');
    expect(ids).not.toContain('coldcard-mk4');
    expect(ids).not.toContain('foundation-passport-core');
    expect(ids.length).toBeGreaterThan(0);
  });

  it('never includes the current product as a peer', () => {
    const current = ramp({ id: 'self', score: 90 });
    expect(getRelatedWallets('ramps', current, [current, ramp({ id: 'other', score: 40 })])).toEqual([
      { item: expect.objectContaining({ id: 'other' }), delta: 50 },
    ]);
  });
});
