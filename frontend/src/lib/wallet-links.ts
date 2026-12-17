export type TableLinkType = 'software' | 'hardware' | 'cards' | 'ramps';

export const TABLE_METHOD_LINKS: Record<TableLinkType, string> = {
  software: '/docs/contributing#score-sync-workflow',
  hardware: '/docs/hardware-wallets#-scoring-methodology',
  cards: '/docs/crypto-cards#scoring-methodology',
  ramps: '/docs/ramps#scoring-methodology',
};

export const WALLET_METHOD_LINKS: Record<TableLinkType | 'qr-payments', string> = {
  ...TABLE_METHOD_LINKS,
  'qr-payments': '/docs/qr-payments#scoring-methodology',
};

export function getWalletDetailHref(type: TableLinkType, id: string) {
  return `/wallets/${type}/${id}`;
}
