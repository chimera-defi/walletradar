import { describe, expect, it } from 'vitest';
import { selectCardPairs } from '../frontend/src/lib/card-comparisons';
import type { CryptoCard } from '../frontend/src/types/wallets';

const card = (id: string, score: number, status: CryptoCard['status'] = 'active') => ({ id, name: id, score, status } as CryptoCard);

describe('card comparisons', () => {
  it('ranks active pairs by combined score and canonicalizes IDs', () => {
    const pairs = selectCardPairs([card('z', 80), card('a', 90), card('b', 70), card('inactive', 100, 'inactive')]);
    expect(pairs.map(p => p.slug)).toEqual(['a-vs-z', 'a-vs-b', 'b-vs-z']);
    expect(pairs.map(p => p.score)).toEqual([170, 160, 150]);
  });
  it('keeps previously published pairs when scores push them out of the top ten', () => {
    const published = ['bleap', 'etherfi-cash', 'gemini-card', 'ethena-pay', 'toonpay-card', 'plasma-one', 'wirex-card'];
    const filler = Array.from({ length: 12 }, (_, i) => card(`filler-${i}`, 100 - i));
    const cards = [...filler, ...published.map(id => card(id, 1))];
    const slugs = selectCardPairs(cards).map(p => p.slug);
    expect(slugs).toEqual(expect.arrayContaining([
      'bleap-vs-etherfi-cash',
      'bleap-vs-gemini-card',
      'etherfi-cash-vs-gemini-card',
      'ethena-pay-vs-toonpay-card',
      'bleap-vs-toonpay-card',
      'ethena-pay-vs-plasma-one',
      'etherfi-cash-vs-toonpay-card',
      'ethena-pay-vs-etherfi-cash',
      'etherfi-cash-vs-wirex-card',
    ]));
    expect(selectCardPairs([card('bleap', 50), card('other', 10)]).map(p => p.slug)).toEqual(['bleap-vs-other']);
  });
  it('limits results to ten canonical pairs', () => {
    const pairs = selectCardPairs(Array.from({ length: 6 }, (_, i) => card(`card-${i}`, 100 - i)));
    expect(pairs).toHaveLength(10);
    expect(new Set(pairs.map(p => p.slug)).size).toBe(10);
    expect(pairs.every(p => p.a.id < p.b.id)).toBe(true);
  });
});
