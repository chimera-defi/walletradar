import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { expect, test, vi } from 'vitest';
import { hasAffiliateLinks, resolveOutbound } from '../frontend/src/lib/outbound';

vi.mock('../frontend/src/lib/outbound-links.json', () => ({ default: {
  'keyst.one': { vendor: 'Keystone', link: null },
  'trezor.io/card': { vendor: 'Trezor', link: null },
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

test('a host/path entry wins over the host entry', () => {
  expect(resolveOutbound('https://trezor.io/card/').sponsored).toBe(false);
  expect(resolveOutbound('https://trezor.io/card/more').sponsored).toBe(true);
});

test('only the link components read affiliate or sponsor data, so no score or rank can', () => {
  const root = new URL('../', import.meta.url).pathname;
  const files = ['frontend/src', 'scripts', 'frontend/scripts'].flatMap(dir =>
    (readdirSync(root + dir, { recursive: true }) as string[]).map(name => `${dir}/${name}`));
  const readers = files.filter(f => /\.(?:[jt]sx?|[cm]js)$/.test(f) && /\/(?:outbound(?:-links\.json)?|sponsors\.json)['"]/.test(readFileSync(root + f, 'utf8')));
  expect(readers.sort()).toEqual([
    'frontend/src/components/AffiliateDisclosure.tsx', 'frontend/src/components/ProductLink.tsx',
    'frontend/src/components/SponsorSlot.tsx', 'frontend/src/lib/outbound.ts',
  ]);
});

test('click counts read the Amplify access-log format', () => {
  const log = join(mkdtempSync(join(tmpdir(), 'clicks-')), 'log.csv');
  writeFileSync(log, 'date,time,c-ip,cs-method,cs-uri-stem,cs-uri-query,sc-status\n'
    + '2026-12-05,10:00:00,192.0.2.1,GET,/click.txt,h=trezor.io&p=table,200\n'
    + '2026-12-05,10:01:00,192.0.2.1,GET,/click.txt,h=trezor.io&p=table,304\n'
    + '2026-12-05,10:02:00,192.0.2.1,GET,/explore/,-,200\n');
  const script = new URL('../scripts/count_clicks.js', import.meta.url).pathname;
  expect(execFileSync(process.execPath, [script, log], { encoding: 'utf8' })).toBe('day,host,place,clicks\n2026-12-05,trezor.io,table,2\n');
  rmSync(dirname(log), { recursive: true });
});

test('every product row in a comparison table has an affiliate slot (outbound-links.json entry)', () => {
  const root = new URL('../', import.meta.url).pathname;
  const links: Record<string, unknown> = JSON.parse(readFileSync(root + 'frontend/src/lib/outbound-links.json', 'utf8'));
  const tables = readdirSync(root + 'data/tables').filter(f => f.endsWith('.md') && !f.includes('DETAILS'));
  const missing: string[] = [];
  for (const file of tables) {
    for (const [, name, href] of readFileSync(root + 'data/tables/' + file, 'utf8').matchAll(/^\|\s*\[\*\*([^*]+)\*\*\]\((https?:\/\/[^)\s]+)\)/gm)) {
      const url = new URL(href);
      const host = url.hostname.replace(/^www\./, '');
      if (host.endsWith('github.com') || host.endsWith('github.io')) continue; // source repos, not vendors
      if (!Object.hasOwn(links, host) && !Object.hasOwn(links, host + url.pathname.replace(/\/$/, ''))) missing.push(`${file}: ${name} (${host})`);
    }
  }
  expect(missing).toEqual([]);
});
