import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { selectHardwarePairs } from '../frontend/src/lib/hardware-comparisons';
import type { HardwareWallet } from '../frontend/src/types/wallets';

const wallet = (id: string, score: number, active: HardwareWallet['active'] = 'active') => ({ id, name: id, score, active } as HardwareWallet);

describe('hardware comparisons', () => {
  it('pairs the four highest-scoring active wallets and canonicalizes IDs', () => {
    const pairs = selectHardwarePairs([
      wallet('d', 80), wallet('a', 90), wallet('c', 70), wallet('b', 60),
      wallet('e', 50), wallet('inactive', 100, 'inactive'),
    ]);
    expect(pairs.map(p => p.slug)).toEqual([
      'a-vs-d', 'a-vs-c', 'a-vs-b', 'c-vs-d', 'b-vs-d', 'b-vs-c',
    ]);
    expect(pairs).toHaveLength(6);
    expect(pairs.every(p => p.a.id < p.b.id)).toBe(true);
    expect(pairs.map(p => p.score)).toEqual([170, 160, 150, 150, 140, 130]);
  });
  it('ignores inactive wallets even when they score higher', () => {
    const pairs = selectHardwarePairs([wallet('off', 99, 'inactive'), wallet('x', 10), wallet('y', 9)]);
    expect(pairs.map(p => p.slug)).toEqual(['x-vs-y']);
  });
  it('ignores wallets the table marks not sold even when still active', () => {
    const pairs = selectHardwarePairs([wallet('old', 99), wallet('x', 10), wallet('y', 9)], new Set(['old']));
    expect(pairs.map(p => p.slug)).toEqual(['x-vs-y']);
  });
  it('leaves ColdCard Mk4 out of the pairs built from the real table', async () => {
    const spy = vi.spyOn(process, 'cwd').mockReturnValue(path.resolve(__dirname, '../frontend'));
    vi.resetModules();
    const { getHardwarePairs } = await import('../frontend/src/lib/hardware-comparisons');
    const { parseHardwareWallets } = await import('../frontend/src/lib/wallet-data');
    expect(parseHardwareWallets().map(w => w.id)).toContain('coldcard-mk4');
    const pairs = getHardwarePairs();
    spy.mockRestore();
    expect(pairs).toHaveLength(6);
    expect(pairs.map(p => p.slug).join(' ')).not.toContain('coldcard-mk4');
  });
});
