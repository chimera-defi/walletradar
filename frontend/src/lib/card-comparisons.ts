import { parseCryptoCards } from '@/lib/wallet-data';
import type { CryptoCard } from '@/types/wallets';

export function selectCardPairs(cards: CryptoCard[]) {
  const active = cards.filter(card => card.status === 'active');
  const pairs = active.flatMap((first, i) => active.slice(i + 1).map(second => {
    const [a, b] = [first, second].sort((x, y) => x.id < y.id ? -1 : x.id > y.id ? 1 : 0);
    return { a, b, slug: `${a.id}-vs-${b.id}`, score: a.score + b.score };
  }));
  return pairs.sort((x, y) => y.score - x.score || x.slug.localeCompare(y.slug, 'en')).slice(0, 10);
}

let cachedCardPairs: ReturnType<typeof selectCardPairs> | null = null;

export function getCardPairs() {
  if (!cachedCardPairs) cachedCardPairs = selectCardPairs(parseCryptoCards());
  return cachedCardPairs;
}
