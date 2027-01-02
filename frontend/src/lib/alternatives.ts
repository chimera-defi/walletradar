import type { WalletData } from '@/types/wallets';
import type { WalletType } from '@/lib/wallet-data';
import { getDiscontinuedNames, isInactiveOrDiscontinued } from '@/lib/related-wallets';

export function isProductUnavailable(wallet: WalletData): boolean {
  switch (wallet.type) {
    case 'software':
    case 'hardware':
      return wallet.active === 'inactive';
    case 'card':
      if (wallet.applicationStatus === 'closed') return true;
      return wallet.status === 'inactive';
    default:
      return wallet.status === 'inactive';
  }
}

export function isProductActive(wallet: WalletData): boolean {
  if (isProductUnavailable(wallet)) return false;
  switch (wallet.type) {
    case 'software':
    case 'hardware':
      return wallet.active === 'active';
    default:
      return wallet.status === 'active';
  }
}

const walletDataTypes: Record<WalletType, WalletData['type']> = {
  software: 'software',
  hardware: 'hardware',
  cards: 'card',
  ramps: 'ramp',
  'qr-payments': 'qr-payment',
};

export function getActiveAlternatives(
  type: WalletType,
  wallets: WalletData[],
  currentId: string,
  limit = 3,
): WalletData[] {
  const discontinuedNames = getDiscontinuedNames(type);
  const take = Number.isFinite(limit) && limit > 0 ? Math.floor(limit) : 0;
  return wallets
    .filter(wallet => wallet.type === walletDataTypes[type] && wallet.id !== currentId && isProductActive(wallet) && !isInactiveOrDiscontinued(wallet, discontinuedNames))
    .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name))
    .slice(0, take);
}
