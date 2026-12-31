import path from 'path';
import { beforeAll, describe, expect, it, vi } from 'vitest';

vi.mock('@/components/WalletFilters', () => ({
  initialFilterState: {
    search: '', minScore: 0, maxScore: 100, recommendation: [], platforms: [], license: [],
    features: [], accountTypes: [], active: [], funding: [], airGap: null, secureElement: null,
    openSource: [], priceMin: 0, priceMax: 500, connectivity: [], cardType: [], custody: [],
    cardStatus: [], verification: [], region: [], businessSupport: null, noAnnualFee: null,
    cashBackMin: 0,
  },
}));

import {
  BUDGET_OPTIONS, CONNECTIVITY_OPTIONS, HARDWARE_PRIORITY_OPTIONS, PLATFORM_OPTIONS,
  SOFTWARE_PRIORITY_OPTIONS, answersToFilters, getPickerDropOptions, getPickerResult,
  isPickerComplete, parsePickerAnswers, pickerAnswersToQuery, type PickerData,
} from '../frontend/src/lib/wallet-picker';
import { FILTER_PARAM_KEYS, parseFilterState } from '../frontend/src/lib/explore-url-state';

let data: PickerData;

beforeAll(async () => {
  const spy = vi.spyOn(process, 'cwd').mockReturnValue(path.resolve(__dirname, '../frontend'));
  try {
    const { parseHardwareWallets, parseSoftwareWallets } = await import('../frontend/src/lib/wallet-data');
    data = { softwareWallets: parseSoftwareWallets(), hardwareWallets: parseHardwareWallets() };
  } finally {
    spy.mockRestore();
  }
});

describe('wallet picker answer-to-filter mapping', () => {
  it('maps software answers to existing filters', () => {
    expect(answersToFilters({ kind: 'software', platform: 'mobile', softwarePriority: 'open' }))
      .toEqual({ platforms: ['mobile'], license: ['open'] });
    expect(answersToFilters({ kind: 'software', platform: 'browser', softwarePriority: 'simulation' }))
      .toEqual({ platforms: ['browser'], features: ['txSimulation'] });
    expect(answersToFilters({ kind: 'software', platform: 'desktop', softwarePriority: 'smart-accounts' }))
      .toEqual({ platforms: ['desktop'], accountTypes: ['EIP-4337', 'EIP-7702'] });
    expect(answersToFilters({ kind: 'software', platform: 'web', softwarePriority: 'open' }))
      .toEqual({ platforms: ['web'], license: ['open'] });
  });

  it('maps hardware answers to existing filters including budget', () => {
    expect(answersToFilters({ kind: 'hardware', connectivity: 'USB-C', hardwarePriority: 'open', budget: 'under-100' }))
      .toEqual({ connectivity: ['USB-C'], openSource: ['open'], priceMin: 0, priceMax: 99 });
    expect(answersToFilters({ kind: 'hardware', connectivity: 'Bluetooth', hardwarePriority: 'airgap', budget: '100-200' }))
      .toEqual({ connectivity: ['Bluetooth'], airGap: true, priceMin: 100, priceMax: 200 });
    expect(answersToFilters({ kind: 'hardware', connectivity: 'QR', hardwarePriority: 'secure', budget: 'any' }))
      .toEqual({ connectivity: ['QR'], secureElement: true });
  });

  it('round-trips answers through the query string', () => {
    const software = { kind: 'software' as const, platform: 'mobile' as const, softwarePriority: 'open' as const };
    expect(parsePickerAnswers(new URLSearchParams(pickerAnswersToQuery(software)))).toEqual(software);
    const hardware = {
      kind: 'hardware' as const, connectivity: 'USB-C' as const,
      hardwarePriority: 'airgap' as const, budget: '100-200' as const,
    };
    expect(parsePickerAnswers(new URLSearchParams(pickerAnswersToQuery(hardware)))).toEqual(hardware);
    expect(parsePickerAnswers(new URLSearchParams('kind=software&platform=invalid'))).toEqual({ kind: 'software' });
    expect(parsePickerAnswers(new URLSearchParams('kind=other'))).toEqual({});
  });

  it('requires a complete answer set', () => {
    expect(answersToFilters({ kind: 'software' })).toBeNull();
    expect(answersToFilters({ kind: 'hardware', connectivity: 'USB-C' })).toBeNull();
    expect(isPickerComplete({ kind: 'software', platform: 'mobile', softwarePriority: 'open' })).toBe(true);
    expect(isPickerComplete({ kind: 'hardware', connectivity: 'USB-C', hardwarePriority: 'open' })).toBe(false);
  });

  it('rejects invalid answer values', () => {
    const badSoftware = { kind: 'software', platform: '<img>', softwarePriority: 'open' } as any;
    const badHardware = { kind: 'hardware', connectivity: 'USB-C', hardwarePriority: 'open', budget: 'nope' } as any;
    expect(isPickerComplete(badSoftware)).toBe(false);
    expect(answersToFilters(badSoftware)).toBeNull();
    expect(isPickerComplete(badHardware)).toBe(false);
    expect(answersToFilters(badHardware)).toBeNull();
  });
});

import { filterHardwareWallets, filterSoftwareWallets } from '../frontend/src/lib/wallet-filtering';

function expectValidResult(result: ReturnType<typeof getPickerResult>, tab: 'software' | 'hardware', label: string) {
  expect(result, label).not.toBeNull();
  if (!result) return;
  expect(result.tab).toBe(tab);
  expect(result.empty).toBe(result.count === 0);
  expect(result.count).toBeGreaterThanOrEqual(0);
  expect(result.href).toContain(`tab=${tab}`);
  expect(result.href).toContain(FILTER_PARAM_KEYS[tab]);
  const params = new URL(result.href, 'https://example.test').searchParams;
  const parsed = parseFilterState(params.get(FILTER_PARAM_KEYS[tab]));
  expect(parsed).not.toBeNull();
  if (parsed && tab === 'hardware') {
    const exploreCount = filterHardwareWallets(data.hardwareWallets, {
      priceRange: parsed.priceMin > 0 || parsed.priceMax < 500
        ? { min: parsed.priceMin, max: parsed.priceMax }
        : undefined,
      connectivity: parsed.connectivity,
      openSource: parsed.openSource.map((v) => (v === 'open' ? 'full' : v)) as ('full' | 'partial' | 'closed')[],
      airGap: parsed.airGap ?? undefined,
      secureElement: parsed.secureElement ?? undefined,
    }).length;
    expect(result.count, `${label} explore link count`).toBe(exploreCount);
  }
  if (parsed && tab === 'software') {
    const exploreCount = filterSoftwareWallets(data.softwareWallets, {
      platforms: parsed.platforms as ('mobile' | 'browser' | 'desktop' | 'web')[],
      license: parsed.license as ('open' | 'partial' | 'closed')[],
      features: parsed.features as ('txSimulation' | 'scamAlerts' | 'hardwareSupport' | 'testnets' | 'bugBounty')[],
      accountTypes: parsed.accountTypes,
    }).length;
    expect(result.count, `${label} explore link count`).toBe(exploreCount);
  }
}

describe('wallet picker offered combinations', () => {
  it('every software combination matches at least one product or is marked empty', () => {
    for (const platform of PLATFORM_OPTIONS) {
      for (const priority of SOFTWARE_PRIORITY_OPTIONS) {
        expectValidResult(
          getPickerResult({ kind: 'software', platform: platform.value, softwarePriority: priority.value }, data),
          'software',
          `${platform.value}/${priority.value}`
        );
      }
    }
  });

  it('every hardware combination matches at least one product or is marked empty', () => {
    for (const connectivity of CONNECTIVITY_OPTIONS) {
      for (const priority of HARDWARE_PRIORITY_OPTIONS) {
        for (const budget of BUDGET_OPTIONS) {
          expectValidResult(
            getPickerResult({
              kind: 'hardware', connectivity: connectivity.value,
              hardwarePriority: priority.value, budget: budget.value,
            }, data),
            'hardware',
            `${connectivity.value}/${priority.value}/${budget.value}`
          );
        }
      }
    }
  });

  it('makes budget bands exclusive at $100', () => {
    const wallet = data.hardwareWallets[0];
    const atHundred = {
      ...wallet, name: 'Exactly Hundred', price: 100,
      connectivity: ['USB-C'], openSource: 'full' as const, airGap: false, secureElement: false,
    };
    const sample = { ...data, hardwareWallets: [...data.hardwareWallets, atHundred] };
    const answers = { kind: 'hardware' as const, connectivity: 'USB-C' as const, hardwarePriority: 'open' as const };
    const under = getPickerResult({ ...answers, budget: 'under-100' }, sample);
    const mid = getPickerResult({ ...answers, budget: '100-200' }, sample);
    expect(under?.count).toBe(filterHardwareWallets(sample.hardwareWallets, {
      connectivity: ['USB-C'], openSource: ['full'], priceRange: { min: 0, max: 99 },
    }).length);
    expect(mid?.count).toBe(filterHardwareWallets(sample.hardwareWallets, {
      connectivity: ['USB-C'], openSource: ['full'], priceRange: { min: 100, max: 200 },
    }).length);
  });

  it('offers drop options with the new match count when empty', () => {
    const emptyAnswers = {
      kind: 'hardware' as const, connectivity: 'NFC' as const,
      hardwarePriority: 'airgap' as const, budget: 'under-100' as const,
    };
    const empty = getPickerResult(emptyAnswers, data);
    expect(empty?.empty).toBe(true);
    const drops = getPickerDropOptions(emptyAnswers, data);
    expect(drops.map((drop) => drop.key)).toEqual(['connectivity', 'hardwarePriority', 'budget']);
    expect(drops[2].answers).toEqual({ kind: 'hardware', connectivity: 'NFC', hardwarePriority: 'airgap' });
    expect(drops[2].count).toBe(
      filterHardwareWallets(data.hardwareWallets, { connectivity: ['NFC'], airGap: true }).length
    );
  });
});
