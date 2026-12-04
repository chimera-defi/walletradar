import { readFileSync, readdirSync } from 'node:fs';
import { expect, test, vi } from 'vitest';
import { hasAffiliateLinks, resolveOutbound } from '../frontend/src/lib/outbound';

vi.mock('../frontend/src/lib/outbound-links.json', () => ({ default: {
  'keyst.one': { vendor: 'Keystone', link: null },
  'trezor.io': { vendor: 'Trezor', link: 'https://tracking.example/trezor' },
  'ledger.com': { vendor: 'Ledger', link: 'http://tracking.example/ledger' },
} }));

test('a null link preserves the exact href and strips www. from the host', () => {
  const href = 'https://www.keyst.one/Wallet?x=1#Specs';
  expect(resolveOutbound(href)).toEqual({ href, host: 'keyst.one', sponsored: false, rel: 'noopener noreferrer' });
});

test('a configured HTTPS link is used with sponsored rel', () => {
  expect(hasAffiliateLinks).toBe(true);
  expect(resolveOutbound('https://www.trezor.io/model')).toEqual({
    href: 'https://tracking.example/trezor', host: 'trezor.io', sponsored: true, rel: 'sponsored noopener',
  });
});

test.each(['https://ledger.com/', '/trezor.io', 'not a URL'])('passes through %s without sponsorship', (href) => {
  expect(resolveOutbound(href)).toMatchObject({ href, sponsored: false, rel: 'noopener noreferrer' });
});

test('every configured link is HTTPS', () => {
  const links: Record<string, { link: string | null }> = JSON.parse(
    readFileSync(new URL('../frontend/src/lib/outbound-links.json', import.meta.url), 'utf8'),
  );
  for (const { link } of Object.values(links)) {
    if (link !== null) expect(new URL(link).protocol).toBe('https:');
  }
});

test('every sold sponsor slot has a name, text and HTTPS url', () => {
  const slots: Record<string, { name: string; text: string; url: string } | null> = JSON.parse(
    readFileSync(new URL('../frontend/src/lib/sponsors.json', import.meta.url), 'utf8'),
  );
  expect(Object.keys(slots)).toEqual(['detail', 'explore', 'article']);
  for (const slot of Object.values(slots)) {
    if (slot) expect([!!slot.name, !!slot.text, new URL(slot.url).protocol]).toEqual([true, true, 'https:']);
  }
});

test('scoring and sorting are independent of outbound links', () => {
  const lib = new URL('../frontend/src/lib/', import.meta.url);
  const filters = readdirSync(lib).filter(name => /^wallet-filtering.*\.ts$/.test(name));
  const files = ['scoring.js', 'score-utils.ts', 'wallet-data.ts', ...filters].map(name => new URL(name, lib));
  files.push(new URL('../scripts/sync_table_scores.js', import.meta.url));
  for (const file of files) expect(readFileSync(file, 'utf8'), file.pathname).not.toMatch(/outbound|sponsors/i);
});
