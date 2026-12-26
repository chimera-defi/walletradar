/**
 * wallet-data: bestFor must not leak markdown strikethrough (~~), and the QR recommendation parser.
 * markdown.ts resolves the repo root from process.cwd() at import time
 * (it expects to run from frontend/), so cwd is pointed there before the import.
 * Run with: bunx vitest run tests/wallet-data.test.ts
 */
import fs from 'fs';
import os from 'os';
import path from 'path';
import { afterEach, describe, it, expect, beforeAll, vi } from 'vitest';

type Mod = typeof import('../frontend/src/lib/wallet-data');
let wd: Mod;

const tmpDirs: string[] = [];

afterEach(() => {
  for (const root of tmpDirs.splice(0)) fs.rmSync(root, { recursive: true, force: true });
});

beforeAll(async () => {
  const spy = vi.spyOn(process, 'cwd').mockReturnValue(path.resolve(__dirname, '../frontend'));
  wd = await import('../frontend/src/lib/wallet-data');
  spy.mockRestore();
});

describe('wallet-data bestFor strikethrough', () => {
  it('strips ~~ from cards, ramps and QR payments', () => {
    const spy = vi.spyOn(process, 'cwd').mockReturnValue(path.resolve(__dirname, '../frontend'));
    const sets = [wd.parseCryptoCards(), wd.parseRamps(), wd.parseQRPayments()];
    spy.mockRestore();
    for (const rows of sets) {
      expect(rows.length).toBeGreaterThan(0);
      for (const row of rows) {
        expect(row.bestFor).not.toContain('~~');
      }
    }
  });

  it('keeps the text of struck-through cells', () => {
    const spy = vi.spyOn(process, 'cwd').mockReturnValue(path.resolve(__dirname, '../frontend'));
    const cards = wd.parseCryptoCards();
    spy.mockRestore();
    const inactive = cards.filter((c) => c.status === 'inactive');
    expect(inactive.length).toBeGreaterThan(0);
    for (const card of inactive) expect(card.bestFor.length).toBeGreaterThan(0);
  });
});

describe('software wallet audits', () => {
  it('marks every ✅ audit cell recent, including 2026 and named auditors', () => {
    const spy = vi.spyOn(process, 'cwd').mockReturnValue(path.resolve(__dirname, '../frontend'));
    const wallets = wd.parseSoftwareWallets();
    spy.mockRestore();
    const byName = new Map(wallets.map(w => [w.name, w]));
    for (const name of ['MetaMask', 'Safe', 'Ledger Live', 'Sequence']) {
      expect(byName.get(name)?.audits).toBe('recent');
    }
  });
});

describe('parseQRRecommendation', () => {
  it('maps the score-cell emoji to a recommendation and defaults to situational without one', () => {
    expect(wd.parseQRRecommendation('88 🟢')).toBe('recommended');
    expect(wd.parseQRRecommendation('78 🟡')).toBe('situational');
    expect(wd.parseQRRecommendation('40 🔴')).toBe('avoid');
    expect(wd.parseQRRecommendation('75')).toBe('situational');
  });
});

describe('parseSoftwareWallets audits', () => {
  it('treats 2026 and CertiK audit cells as recent', () => {
    const wallets = wd.parseSoftwareWallets();
    expect(wallets.find((w) => w.name === 'MetaMask')?.audits).toBe('recent');
    expect(wallets.find((w) => w.name === 'Sequence')?.audits).toBe('recent');
    expect(wallets.find((w) => w.name === 'Gem Wallet')?.audits).toBe('recent');
    expect(wallets.find((w) => w.name === 'Safe')?.audits).toBe('recent');
    expect(wallets.find((w) => w.name === 'Ledger Live')?.audits).toBe('recent');
  });
});

describe('parseQRPayments merchant fiat', () => {
  it('only marks an explicit check as merchant fiat, not cells that merely lack a warning', async () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'walletradar-qr-'));
    tmpDirs.push(root);
    const frontend = path.join(root, 'frontend');
    fs.mkdirSync(frontend);
    fs.mkdirSync(path.join(root, 'data', 'tables'), { recursive: true });
    const header = '| Provider | Score | Best For | Key Regions | Fee Model | Min Fee | Dev UX | Merchant Fiat | Type | QR Support | Status |';
    const sep = '|---|---|---|---|---|---|---|---|---|---|---|';
    const row = (name: string, fiat: string) => `| **${name}** | 80 🟢 | Best | US | Low | None | Good | ${fiat} | Both | ✅ | ✅ |`;
    fs.writeFileSync(
      path.join(root, 'data', 'tables', 'QR_PAYMENTS.md'),
      ['# QR', header, sep, row('Yes', '✅'), row('Warn', '⚠️'), row('No', '❌')].join('\n') + '\n'
    );
    const spy = vi.spyOn(process, 'cwd').mockReturnValue(frontend);
    vi.resetModules();
    const fresh = await import('../frontend/src/lib/wallet-data');
    spy.mockRestore();
    const rows = fresh.parseQRPayments();
    expect(rows.map((r) => [r.name, r.merchantFiat])).toEqual([['Yes', true], ['Warn', false], ['No', false]]);
  });
});

describe('real tables are not silently truncated', () => {
  const dataRows = (file: string) => {
    const lines = fs.readFileSync(path.resolve(__dirname, '../data/tables', file), 'utf-8').split('\n');
    const header = lines.findIndex((line, i) => line.startsWith('|') && /^\|[\s:|-]+\|$/.test((lines[i + 1] || '').trim()));
    let end = header + 2;
    while (end < lines.length && lines[end].startsWith('|')) end += 1;
    return end - header - 2;
  };

  it('keeps every data row for software, hardware, cards and ramps', () => {
    expect(wd.parseSoftwareWallets()).toHaveLength(dataRows('SOFTWARE_WALLETS.md'));
    expect(wd.parseHardwareWallets()).toHaveLength(dataRows('HARDWARE_WALLETS.md'));
    expect(wd.parseCryptoCards()).toHaveLength(dataRows('CRYPTO_CARDS.md'));
    expect(wd.parseRamps()).toHaveLength(dataRows('RAMPS.md'));
  });
});

describe('card region', () => {
  it('strips whole flag emoji, leaving no lone surrogates', () => {
    const spy = vi.spyOn(process, 'cwd').mockReturnValue(path.resolve(__dirname, '../frontend'));
    const rows = wd.parseCryptoCards();
    spy.mockRestore();
    for (const card of rows) expect(card.region).not.toMatch(/\p{Surrogate}/u);
    expect(rows.find(c => c.name.includes('Binance'))?.region).toBe('Brazil');
  });
});

describe('software wallet other chains', () => {
  it('ignores caveat footnotes and counts only "+" or a named chain', () => {
    const spy = vi.spyOn(process, 'cwd').mockReturnValue(path.resolve(__dirname, '../frontend'));
    const rows = wd.parseSoftwareWallets();
    spy.mockRestore();
    const other = (name: string) => rows.find(w => w.name === name)?.chains.other;
    for (const name of ['Phantom', 'MEW', 'Kohaku']) expect(other(name), name).toBe(false);
    for (const name of ['Trust', 'NuFi', 'Enkrypt', 'Mt Pelerin (Bridge Wallet)', 'Bitget Wallet']) expect(other(name), name).toBe(true);
  });
});

describe('hardware price ranges', () => {
  it('averages both ends of a "$30-100" range', () => {
    const spy = vi.spyOn(process, 'cwd').mockReturnValue(path.resolve(__dirname, '../frontend'));
    const rows = wd.parseHardwareWallets();
    spy.mockRestore();
    const price = (name: string) => rows.find(w => w.name.includes(name))?.price;
    expect(price('Specter')).toBe(100);
    expect(price('Krux')).toBe(65);
  });
});
