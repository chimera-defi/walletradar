/**
 * Merchant feed generator: availability comes from data/merchant_pricing.json.
 * Runs via: bunx vitest run tests/merchant-feed.test.ts
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync, writeFileSync, readFileSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { tmpdir } from 'node:os';
import path from 'node:path';

const root = path.resolve(__dirname, '..');

const tmpDirs: string[] = [];

afterEach(() => {
  for (const dir of tmpDirs.splice(0)) rmSync(dir, { recursive: true, force: true });
});

function run(pricing: object): string {
  const dir = mkdtempSync(path.join(tmpdir(), 'feed-'));
  tmpDirs.push(dir);
  const pf = path.join(dir, 'pricing.json');
  const out = path.join(dir, 'feed.xml');
  writeFileSync(pf, JSON.stringify(pricing));
  execFileSync('python3', [path.join(root, 'scripts/generate_merchant_feed.py'), '--pricing', pf, '--output', out], { stdio: 'pipe' });
  return readFileSync(out, 'utf8');
}

describe('merchant feed availability', () => {
  it('defaults to in stock and honours an availability field', () => {
    const xml = run({
      'Trezor Safe 3': { price: '59 USD' },
      'Blockstream Jade': { price: '67 USD', availability: 'out of stock' },
    });
    const items = xml.split('<item>').slice(1);
    const avail = (title: string) =>
      /<g:availability>([^<]*)</.exec(items.find((i) => i.includes(`<g:title>${title}<`))!)![1];
    expect(avail('Trezor Safe 3')).toBe('in stock');
    expect(avail('Blockstream Jade')).toBe('out of stock');
  });

  it('rejects an unsupported availability value', () => {
    expect(() => run({ 'Trezor Safe 3': { price: '59 USD', availability: 'maybe' } })).toThrow();
  });

  it('includes EUR prices accepted by the feed validator', () => {
    const xml = run({ Bitkey: { price: '230 EUR' } });
    expect(xml).toContain('<g:title>Bitkey<');
    expect(xml).toContain('<g:price>230 EUR<');
  });

  it('skips currencies outside the validator allowlist', () => {
    const xml = run({ Bitkey: { price: '230 GBP' } });
    expect(xml).not.toContain('<g:title>Bitkey<');
  });

  it('skips prices with a trailing newline', () => {
    const xml = run({ Bitkey: { price: '230 EUR\n' } });
    expect(xml).not.toContain('<g:title>Bitkey<');
  });

  it('fails on a missing pricing file instead of writing an empty feed', () => {
    const dir = mkdtempSync(path.join(tmpdir(), 'feed-'));
    tmpDirs.push(dir);
    const out = path.join(dir, 'feed.xml');
    expect(() => execFileSync('python3', [path.join(root, 'scripts/generate_merchant_feed.py'), '--pricing', path.join(dir, 'missing.json'), '--output', out], { stdio: 'pipe' })).toThrow();
    expect(existsSync(out)).toBe(false);
  });

  it('rejects a pricing file that is not a JSON object', () => {
    const dir = mkdtempSync(path.join(tmpdir(), 'feed-'));
    tmpDirs.push(dir);
    const pf = path.join(dir, 'pricing.json');
    writeFileSync(pf, '[]');
    expect(() => execFileSync('python3', [path.join(root, 'scripts/generate_merchant_feed.py'), '--pricing', pf, '--output', path.join(dir, 'feed.xml')], { stdio: 'pipe' })).toThrow();
  });
});


describe('merchant feed links', () => {
  it('points every item at an existing hardware wallet page', async () => {
    const pricing = JSON.parse(readFileSync(path.join(root, 'data/merchant_pricing.json'), 'utf8'));
    const spy = vi.spyOn(process, 'cwd').mockReturnValue(path.join(root, 'frontend'));
    const { getWalletById } = await import('../frontend/src/lib/wallet-data');
    const generated = run(pricing);
    const committed = readFileSync(path.join(root, 'frontend/public/merchant-center.xml'), 'utf8');
    for (const xml of [generated, committed]) {
      const items = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map((m) => m[1]);
      expect(items.length).toBeGreaterThan(0);
      for (const item of items) {
        const link = /<g:link>([^<]*)<\/g:link>/.exec(item)![1];
        const title = /<g:title>([^<]*)<\/g:title>/.exec(item)![1];
        const id = /^https:\/\/walletradar\.org\/wallets\/hardware\/([^/#]+)\/$/.exec(link)?.[1];
        expect(id, link).toBeDefined();
        expect(getWalletById('hardware', id!)?.name, link).toBe(title);
      }
    }
    spy.mockRestore();
  });
});

describe('merchant feed edge cases', () => {
  it('fails cleanly with exit 2 on malformed pricing or table input', () => {
    const dir = mkdtempSync(path.join(tmpdir(), 'feed-bad-'));
    tmpDirs.push(dir);
    const pf = path.join(dir, 'pricing.json');
    writeFileSync(pf, '[]');
    let status: number | null = null;
    let stderr = '';
    try {
      execFileSync('python3', [path.join(root, 'scripts/generate_merchant_feed.py'), '--pricing', pf, '--output', path.join(dir, 'feed.xml')], { stdio: ['ignore', 'pipe', 'pipe'] });
    } catch (e: any) {
      status = e.status;
      stderr = String(e.stderr);
    }
    expect(status).toBe(2);
    expect(stderr).toMatch(/JSON object/);

    const py = `import importlib.util, sys
spec = importlib.util.spec_from_file_location("gm", sys.argv[1])
gm = importlib.util.module_from_spec(spec); sys.modules["gm"] = gm; spec.loader.exec_module(gm)
try:
    gm.parse_table(["| Wallet | Price |", "| Trezor | 59 |"])
    print("NO_ERROR")
except ValueError as exc:
    print("ERROR", exc)
`;
    const out = execFileSync('python3', ['-I', '-c', py, path.join(root, 'scripts/generate_merchant_feed.py')], { encoding: 'utf8' });
    expect(out).toContain('ERROR malformed table');

    const py2 = `import importlib.util, sys
spec = importlib.util.spec_from_file_location("gm", sys.argv[1])
gm = importlib.util.module_from_spec(spec); sys.modules["gm"] = gm; spec.loader.exec_module(gm)
for lines in (["| Wallet | Price |", "| --- |", "| Trezor | 59 |"], ["| Wallet | Price |", "| |", "| Trezor | 59 |"]):
    try:
        gm.parse_table(lines)
        print("NO_ERROR")
    except ValueError as exc:
        print("ERROR", exc)
`;
    const out2 = execFileSync('python3', ['-I', '-c', py2, path.join(root, 'scripts/generate_merchant_feed.py')], { encoding: 'utf8' });
    expect(out2.trim().split('\n')).toEqual(['ERROR malformed table: invalid separator row', 'ERROR malformed table: invalid separator row']);
  });

  it('writes the feed atomically under concurrent generation', async () => {
    const dir = mkdtempSync(path.join(tmpdir(), 'feed-race-'));
    tmpDirs.push(dir);
    const out = path.join(dir, 'feed.xml');
    const runs = ['59 USD', '69 USD', '79 USD', '89 USD'].map((price, i) => {
      const pf = path.join(dir, `pricing-${i}.json`);
      writeFileSync(pf, JSON.stringify({ 'Trezor Safe 3': { price, availability: i % 2 ? 'out of stock' : 'in stock' } }));
      return new Promise<void>((resolve, reject) => {
        const child = spawn('python3', [path.join(root, 'scripts/generate_merchant_feed.py'), '--pricing', pf, '--output', out]);
        child.on('exit', (code) => (code === 0 ? resolve() : reject(new Error(`exit ${code}`))));
        child.on('error', reject);
      });
    });
    await Promise.all(runs);
    const xml = readFileSync(out, 'utf8');
    expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
    expect(xml.trimEnd().endsWith('</rss>')).toBe(true);
    expect(xml.match(/<item>/g)).toHaveLength(1);
    expect(xml).toMatch(/<g:title>Trezor Safe 3<\/g:title>/);
  });
});
