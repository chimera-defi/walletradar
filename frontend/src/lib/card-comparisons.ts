import { parseCryptoCards } from '@/lib/wallet-data';
import type { CryptoCard } from '@/types/wallets';

const PUBLISHED_CARD_PAIR_SLUGS = [
  'bleap-vs-etherfi-cash',
  'bleap-vs-gemini-card',
  'bleap-vs-toonpay-card',
  'ethena-pay-vs-etherfi-cash',
  'ethena-pay-vs-plasma-one',
  'ethena-pay-vs-toonpay-card',
  'etherfi-cash-vs-gemini-card',
  'etherfi-cash-vs-toonpay-card',
  'etherfi-cash-vs-wirex-card',
];

export function selectCardPairs(cards: CryptoCard[]) {
  const active = cards.filter(card => card.status === 'active');
  const pairs = active.flatMap((first, i) => active.slice(i + 1).map(second => {
    const [a, b] = [first, second].sort((x, y) => x.id < y.id ? -1 : x.id > y.id ? 1 : 0);
    return { a, b, slug: `${a.id}-vs-${b.id}`, score: a.score + b.score };
  }));
  const ranked = pairs.sort((x, y) => y.score - x.score || x.slug.localeCompare(y.slug, 'en')).slice(0, 10);
  const rankedSlugs = new Set(ranked.map(pair => pair.slug));
  const bySlug = new Map(pairs.map(pair => [pair.slug, pair]));
  for (const slug of PUBLISHED_CARD_PAIR_SLUGS) {
    const pair = bySlug.get(slug);
    if (pair && !rankedSlugs.has(slug)) ranked.push(pair);
  }
  return ranked;
}

let cachedCardPairs: ReturnType<typeof selectCardPairs> | null = null;

export function getCardPairs() {
  if (!cachedCardPairs) cachedCardPairs = selectCardPairs(parseCryptoCards());
  return cachedCardPairs;
}
