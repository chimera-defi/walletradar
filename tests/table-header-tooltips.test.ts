import { describe, expect, it } from 'vitest';
import { detectTableType } from '../frontend/src/lib/table-header-tooltips';

describe('detectTableType', () => {
  it('gives header help only to the tables it was written for', () => {
    expect(['wallets', 'hardware wallets', 'cards', 'ramps'].map(detectTableType)).toEqual(['software', 'hardware', 'cards', 'ramps']);
    for (const title of ['providers', 'perp DEXes', 'lenders', 'launchpads', 'venues']) {
      expect(detectTableType(title)).toBeNull();
    }
  });
});
