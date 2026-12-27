import type { WalletData } from '@/types/wallets';
import type { WalletType } from '@/lib/wallet-data';

export function isProductUnavailable(wallet: WalletData): boolean {
  if ('applicationStatus' in wallet && wallet.applicationStatus === 'closed') return true;
  if ('active' in wallet) return wallet.active === 'inactive';
  return wallet.status === 'inactive';
}

export function isProductActive(wallet: WalletData): boolean {
  if (isProductUnavailable(wallet)) return false;
  if ('active' in wallet) return wallet.active === 'active';
  return wallet.status === 'active';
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
  return wallets
    .filter(wallet => wallet.type === walletDataTypes[type] && wallet.id !== currentId && isProductActive(wallet))
    .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name))
    .slice(0, limit);
}
