import { parseHardwareWallets } from '@/lib/wallet-data';
import { getDiscontinuedNames, isInactiveOrDiscontinued } from '@/lib/related-wallets';
import type { HardwareWallet } from '@/types/wallets';

const TOP_HARDWARE_WALLETS = 4;

export function selectHardwarePairs(
  wallets: HardwareWallet[],
  discontinuedNames = getDiscontinuedNames('hardware'),
) {
  const top = wallets
    .filter(wallet => wallet.active === 'active' && !isInactiveOrDiscontinued(wallet, discontinuedNames))
    .sort((x, y) => y.score - x.score || x.id.localeCompare(y.id, 'en'))
    .slice(0, TOP_HARDWARE_WALLETS);
  return top
    .flatMap((first, i) => top.slice(i + 1).map(second => {
      const [a, b] = [first, second].sort((x, y) => x.id < y.id ? -1 : x.id > y.id ? 1 : 0);
      return { a, b, slug: `${a.id}-vs-${b.id}`, score: a.score + b.score };
    }))
    .sort((x, y) => y.score - x.score || x.slug.localeCompare(y.slug, 'en'));
}

let cachedHardwarePairs: ReturnType<typeof selectHardwarePairs> | null = null;

export function getHardwarePairs() {
  if (!cachedHardwarePairs) cachedHardwarePairs = selectHardwarePairs(parseHardwareWallets());
  return cachedHardwarePairs;
}
