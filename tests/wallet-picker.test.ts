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
  SOFTWARE_PRIORITY_OPTIONS, answersToFilters, getPickerResult, isPickerComplete,
  type PickerData,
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
      .toEqual({ connectivity: ['USB-C'], openSource: ['open'], priceMin: 0, priceMax: 100 });
    expect(answersToFilters({ kind: 'hardware', connectivity: 'Bluetooth', hardwarePriority: 'airgap', budget: '100-200' }))
      .toEqual({ connectivity: ['Bluetooth'], airGap: true, priceMin: 100, priceMax: 200 });
    expect(answersToFilters({ kind: 'hardware', connectivity: 'QR', hardwarePriority: 'secure', budget: 'any' }))
      .toEqual({ connectivity: ['QR'], secureElement: true });
  });

  it('requires a complete answer set', () => {
    expect(answersToFilters({ kind: 'software' })).toBeNull();
    expect(answersToFilters({ kind: 'hardware', connectivity: 'USB-C' })).toBeNull();
    expect(isPickerComplete({ kind: 'software', platform: 'mobile', softwarePriority: 'open' })).toBe(true);
    expect(isPickerComplete({ kind: 'hardware', connectivity: 'USB-C', hardwarePriority: 'open' })).toBe(false);
  });
});

function expectValidResult(result: ReturnType<typeof getPickerResult>, tab: 'software' | 'hardware', label: string) {
  expect(result, label).not.toBeNull();
  if (!result) return;
  expect(result.tab).toBe(tab);
  expect(result.empty).toBe(result.count === 0);
  expect(result.count).toBeGreaterThanOrEqual(0);
  expect(result.href).toContain(`tab=${tab}`);
  expect(result.href).toContain(FILTER_PARAM_KEYS[tab]);
  const params = new URL(result.href, 'https://example.test').searchParams;
  expect(parseFilterState(params.get(FILTER_PARAM_KEYS[tab]))).not.toBeNull();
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
});
