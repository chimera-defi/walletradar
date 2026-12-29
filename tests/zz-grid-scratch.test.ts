import { it } from 'vitest';
import fs from 'node:fs';
import { generateWalletProductSchema } from '../frontend/src/lib/seo';
it('grid', () => {
  const cases: any[] = [];
  const rows: any[] = [
    { name: 'OneKey Pro', active: 'slow', price: 278, priceText: '~$278' },
    { name: 'ColdCard Mk4', active: 'active', price: 160, priceText: '~$160' },
    { name: 'Ledger Nano S', active: 'inactive', price: 59, priceText: '~$59*' },
    { name: 'Keystone 3 Pro', active: 'active', price: 149, priceText: '~$149' },
    { name: 'OneKey Pro 2', active: 'private', price: 299, priceText: '~$299' },
  ];
  for (const w of rows) {
    try { cases.push(JSON.stringify(generateWalletProductSchema({ score: 80, ...w }, 'hardware', 'https://x/'))); } catch (e:any) { cases.push('ERR '+e.message); }
  }
  fs.writeFileSync(process.env.GRID_OUT || '/tmp/grid-out.json', JSON.stringify(cases));
});
