import { describe, expect, it } from 'vitest';
import { getFinderLink } from '../frontend/src/lib/finder-links';

describe('explore finder links', () => {
  it('links software and hardware tabs to the wallet finder', () => {
    expect(getFinderLink('software')?.href).toBe('/find/');
    expect(getFinderLink('hardware')?.href).toBe('/find/');
  });

  it('links the cards tab to the card finder', () => {
    expect(getFinderLink('cards')?.href).toBe('/cards/find/');
  });

  it('does not link ramps', () => {
    expect(getFinderLink('ramps')).toBeNull();
  });
});
