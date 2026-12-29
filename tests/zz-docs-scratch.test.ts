import { it } from 'vitest';
import fs from 'node:fs';
import { parseMarkdownTable } from '../frontend/src/lib/wallet-data';
it('docs grid', () => {
  const content = fs.readFileSync('data/tables/HARDWARE_WALLETS.md','utf8');
  const rows = parseMarkdownTable(content).slice(1);
  const header = parseMarkdownTable(content)[0] ?? [];
  const priceColumn = header.indexOf('Price');
  const activityColumn = header.indexOf('Activity');
  const itemOffer = (row: string[]): object | undefined => {
    const priceCell = (row[priceColumn] ?? '').replace(/[~*]/g, '').trim();
    if (!priceCell || priceCell.includes('‡')) return undefined;
    const usd = /^\$(\d+(?:\.\d+)?)$/.exec(priceCell);
    const eur = /^€(\d+(?:\.\d+)?)$/.exec(priceCell);
    if (!usd && !eur) return undefined;
    const currency = usd ? 'USD' : 'EUR';
    const price = usd ? usd[1] : eur?.[1];
    if (!price) return undefined;
    const offer: Record<string, unknown> = { '@type': 'Offer', price, priceCurrency: currency };
    const activity = row[activityColumn] ?? '';
    if (activity.includes('❌')) offer.availability = 'https://schema.org/OutOfStock';
    else if (activity.includes('✅') || activity.includes('⚠️')) offer.availability = 'https://schema.org/InStock';
    return offer as object;
  };
  const out = rows.map((row) => {
    const nameCell = row[0] ?? '';
    const offers = itemOffer(row);
    return { name: nameCell.slice(0,40), type: offers ? 'Product' : 'Thing', offers: offers ? JSON.stringify(offers) : null };
  });
  fs.writeFileSync('/tmp/docs-out.json', JSON.stringify(out, null, 1));
});
