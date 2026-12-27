import { describe, expect, it } from 'vitest';
import { getActiveAlternatives, isProductActive, isProductUnavailable } from '../frontend/src/lib/alternatives';
import type { WalletData } from '../frontend/src/types/wallets';

function product(overrides: Partial<WalletData> & Record<string, unknown>): WalletData {
  const base = 'status' in overrides
    ? { id: 'p', name: 'Product', score: 50, type: 'card', status: 'active' }
    : { id: 'p', name: 'Product', score: 50, type: 'software', active: 'active' };
  return { ...base, ...overrides } as WalletData;
}

describe('active alternatives', () => {
  it('detects unavailable software, hardware, card, ramp and QR products', () => {
    expect(isProductUnavailable(product({ active: 'inactive' }))).toBe(true);
    expect(isProductUnavailable(product({ type: 'hardware', active: 'inactive' }))).toBe(true);
    expect(isProductUnavailable(product({ type: 'card', status: 'inactive' }))).toBe(true);
    expect(isProductUnavailable(product({ type: 'card', status: 'active', applicationStatus: 'closed' }))).toBe(true);
    expect(isProductUnavailable(product({ type: 'ramp', status: 'inactive' }))).toBe(true);
    expect(isProductUnavailable(product({ type: 'qr-payment', status: 'inactive' }))).toBe(true);
    expect(isProductUnavailable(product({ status: 'active', applicationStatus: 'open' }))).toBe(false);
  });

  it('treats only active, non-closed products as active', () => {
    expect(isProductActive(product({ active: 'active' }))).toBe(true);
    expect(isProductActive(product({ active: 'slow' }))).toBe(false);
    expect(isProductActive(product({ active: 'private' }))).toBe(false);
    expect(isProductActive(product({ type: 'card', status: 'active' }))).toBe(true);
    expect(isProductActive(product({ type: 'card', status: 'active', applicationStatus: 'closed' }))).toBe(false);
    expect(isProductActive(product({ type: 'card', status: 'verify' }))).toBe(false);
    expect(isProductActive(product({ type: 'ramp', status: 'launching' }))).toBe(false);
  });

  it('returns up to 3 active same-type alternatives sorted by score descending', () => {
    const wallets = [
      product({ id: 'current', score: 99, active: 'inactive' }),
      product({ id: 'a', name: 'A', score: 70 }),
      product({ id: 'b', name: 'B', score: 90 }),
      product({ id: 'c', name: 'C', score: 80 }),
      product({ id: 'd', name: 'D', score: 60 }),
      product({ id: 'closed', name: 'Closed', score: 100, active: 'inactive' }),
      product({ id: 'other', name: 'Other type', score: 95, type: 'card', status: 'active' }),
    ];
    const result = getActiveAlternatives('software', wallets, 'current');
    expect(result.map(item => item.id)).toEqual(['b', 'c', 'a']);
  });

  it('returns nothing when no active alternatives exist', () => {
    const wallets = [
      product({ id: 'current', active: 'inactive' }),
      product({ id: 'gone', active: 'inactive' }),
    ];
    expect(getActiveAlternatives('software', wallets, 'current')).toEqual([]);
  });

  it('sorts ties by name for deterministic output', () => {
    const wallets = [
      product({ id: 'z', name: 'Zeta', score: 80 }),
      product({ id: 'a', name: 'Alpha', score: 80 }),
    ];
    expect(getActiveAlternatives('software', wallets, 'current').map(item => item.id)).toEqual(['a', 'z']);
  });
});
