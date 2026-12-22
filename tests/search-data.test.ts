import { describe, expect, it } from 'vitest';
import { searchItems, type SearchItem } from '../frontend/src/lib/search-data';

const item = (o: Partial<SearchItem>): SearchItem => ({
  id: 'x', title: 'Title', description: 'Description', content: 'content', type: 'doc', url: '/x', ...o,
});

describe('searchItems', () => {
  it('returns nothing for an empty or whitespace query', () => {
    const items = [item({ title: 'Rabby' })];
    expect(searchItems(items, '')).toEqual([]);
    expect(searchItems(items, '   ')).toEqual([]);
  });

  it('matches content and tags case-insensitively', () => {
    const items = [
      item({ id: 'content', title: 'A', description: 'B', content: 'Ethereum smart accounts' }),
      item({ id: 'tag', title: 'C', description: 'D', content: 'zzz', tags: ['Cold Storage'] }),
    ];
    expect(searchItems(items, 'ethereum').map((i) => i.id)).toEqual(['content']);
    expect(searchItems(items, 'cold').map((i) => i.id)).toEqual(['tag']);
  });

  it('ranks exact titles above prefixes, wallets and high scores above plain matches', () => {
    const items = [
      item({ id: 'content', title: 'Other', description: '', content: 'rabby' }),
      item({ id: 'title', title: 'Rabby', description: '', content: '' }),
      item({ id: 'score', title: 'Rabby wallet', description: '', content: '', type: 'wallet', score: 90 }),
    ];
    expect(searchItems(items, 'rabby')[0].id).toBe('title');
    expect(searchItems([items[0], items[2]], 'rabby')[0].id).toBe('score');
  });

  it('returns nothing when only type or score would match, not text', () => {
    const items = [
      item({ id: 'doc', title: 'Alpha', description: 'Beta', content: 'Gamma' }),
      item({ id: 'wallet', title: 'Delta', description: 'Epsilon', content: 'Zeta', type: 'wallet', score: 95 }),
    ];
    expect(searchItems(items, 'missing')).toEqual([]);
  });

  it('caps results at 20', () => {
    const items = Array.from({ length: 25 }, (_, i) => item({ id: String(i), title: `Wallet ${i}` }));
    expect(searchItems(items, 'wallet')).toHaveLength(20);
  });
});
