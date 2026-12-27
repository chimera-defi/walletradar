import fs from 'node:fs';
import path from 'node:path';
import type { WalletData } from '@/types/wallets';

export interface RelatedWalletEntry<T extends WalletData = WalletData> {
  item: T;
  delta: number;
}

const TABLE_FILES: Record<string, string> = {
  software: 'SOFTWARE_WALLETS.md',
  hardware: 'HARDWARE_WALLETS.md',
  cards: 'CRYPTO_CARDS.md',
  ramps: 'RAMPS.md',
  'qr-payments': 'QR_PAYMENTS.md',
};

let discontinuedByType: Map<string, Set<string>> | null = null;

function findTablesDir(): string | null {
  const candidates = [
    path.join(process.cwd(), 'data', 'tables'),
    path.join(process.cwd(), '..', 'data', 'tables'),
  ];
  return candidates.find((dir) => fs.existsSync(dir)) ?? null;
}

export function getDiscontinuedNames(type: string): ReadonlySet<string> | undefined {
  return loadDiscontinuedNames().get(type);
}

function loadDiscontinuedNames(): Map<string, Set<string>> {
  if (discontinuedByType) return discontinuedByType;
  discontinuedByType = new Map();
  const dir = findTablesDir();
  if (!dir) return discontinuedByType;

  for (const [type, fileName] of Object.entries(TABLE_FILES)) {
    const names = new Set<string>();
    try {
      const content = fs.readFileSync(path.join(dir, fileName), 'utf-8');
      for (const line of content.split('\n')) {
        if (!line.trim().startsWith('|')) continue;
        const firstCell = line.trim().split('|')[1] ?? '';
        if (!/\b(?:discontinued|not sold|shut down|retired|sunset)\b/i.test(firstCell) && !/^\s*~~/.test(firstCell)) continue;
        const match = firstCell.match(/\*\*([^*]+)\*\*/);
        if (match) names.add(match[1].trim().toLowerCase());
      }
    } catch {
      // Missing table: rely on the parsed status fields only.
    }
    discontinuedByType.set(type, names);
  }
  return discontinuedByType;
}

export function isInactiveOrDiscontinued(
  wallet: WalletData,
  discontinuedNames?: ReadonlySet<string>,
): boolean {
  if (discontinuedNames?.has(wallet.name.trim().toLowerCase())) return true;
  if (/\b(?:discontinued|not sold|shut down|retired|sunset)\b/i.test(wallet.name)) return true;
  if (wallet.type === 'card' && wallet.applicationStatus === 'closed') return true;
  if ('active' in wallet) return wallet.active === 'inactive';
  return wallet.status === 'inactive';
}

export function getRelatedWallets(
  type: string,
  current: WalletData,
  candidates: WalletData[],
  limit = 3,
): RelatedWalletEntry[] {
  const discontinuedNames = loadDiscontinuedNames().get(type);
  const nearest = candidates
    .filter((item) => item.id !== current.id)
    .filter((item) => !isInactiveOrDiscontinued(item, discontinuedNames))
    .map((item) => ({ item, delta: Math.abs(item.score - current.score) }))
    .sort((a, b) => a.delta - b.delta || b.item.score - a.item.score);
  const related = nearest.some((entry) => entry.delta < 10)
    ? nearest.filter((entry) => entry.delta < 10)
    : nearest;
  return related.slice(0, limit);
}
