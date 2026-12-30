import { describe, expect, it } from 'vitest';
import { cryptoCardTooltips, rampTooltips } from '../frontend/src/lib/tooltip-content';
import { getHeaderTooltip, getHeaderTooltipLink } from '../frontend/src/lib/table-header-tooltips';

describe('tooltip map lookups', () => {
  it('keeps inherited Object.prototype members out of bracket lookups', () => {
    for (const key of ['constructor', 'toString', '__proto__']) {
      expect((cryptoCardTooltips.custody as Record<string, unknown>)[key]).toBeUndefined();
      expect((rampTooltips.feeModel as Record<string, unknown>)[key]).toBeUndefined();
      const tooltip = getHeaderTooltip(key, 'software');
      expect(tooltip === null || typeof tooltip === 'string').toBe(true);
      expect(typeof getHeaderTooltipLink(key, 'software')).toBe('string');
    }
  });
});
