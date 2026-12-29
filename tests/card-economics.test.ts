import { afterEach, describe, it, expect, vi } from 'vitest';
import fs from 'fs';
import path from 'path';
import {
  parseCashback,
  parseCashbackMax,
  parseAnnualFee,
  parseFxFee,
  estimateEarnings,
  formatCashbackPhrase,
} from '../frontend/src/lib/card-economics';

const tmpDirs: string[] = [];

afterEach(() => {
  for (const root of tmpDirs.splice(0)) fs.rmSync(root, { recursive: true, force: true });
});

describe('parseCashback', () => {
  it.each([
    ['2-3%', { min: 2, max: 3 }],
    ['0-4.5%', { min: 0, max: 4.5 }],
    ['Up to 20% (1% base)', { min: 1, max: 20 }],
    ['Up to 5%', { min: null, max: 5 }],
    ['1% rewards pts', { min: 1, max: 1 }],
    ['10% BTC', { min: 10, max: 10 }],
    ['1% on $500', { min: 1, max: 1 }],
    ['TBD', null],
    ['1-15%*', null],
    ['2% + 1% bonus', null],
    ['2% or 3%', null],
    ['2% / 3%', null],
    ['2% & 1%', null],
    ['2% and 3%', null],
  ])('%s', (cell, want) => expect(parseCashback(cell)).toEqual(want));
  it('max handles decimals', () => expect(parseCashbackMax('1-1.5%')).toBe(1.5));
});

describe('formatCashbackPhrase (#481)', () => {
  it.each([
    ['2-10%', '2-10%'],
    ['2–10%', '2–10%'],
    ['2—10%', '2—10%'],
    ['0.5-8% USD', '0.5-8% USD'],
    ['2-10% (tier/VIP level)', '2-10% (tier/VIP level)'],
    ['Up to 5% (1% base)', 'up to 5% (1% base)'],
    ['Up to 10%', 'up to 10%'],
  ])('%s -> %s', (cell, want) => expect(formatCashbackPhrase(cell)).toBe(want));
  it('never writes "up to" before a real card cashback range', () => {
    const lines = fs.readFileSync(path.join(__dirname, '..', 'data', 'tables', 'CRYPTO_CARDS.md'), 'utf8').split('\n');
    for (const line of lines) {
      if (!line.startsWith('| [')) continue;
      const cell = line.split('|')[9].trim();
      expect(formatCashbackPhrase(cell), cell).not.toMatch(/^up to\s+[\d.]+%?\s*[-–—\/]\s*[\d.]+%/i);
    }
  });
});

describe('parseAnnualFee', () => {
  it.each([
    ['$0', { min: 0, max: 0, oneOffExcluded: false }],
    ['£0', { min: 0, max: 0, oneOffExcluded: false }],
    ['$0-$199/yr', { min: 0, max: 199, oneOffExcluded: false }],
    ['$0-$10,000/yr', { min: 0, max: 10000, oneOffExcluded: false }],
    ['$0-$29.99/mo', { min: 0, max: 359.88, oneOffExcluded: false }],
    ['$0 ($10 activation)', { min: 0, max: 0, oneOffExcluded: true }],
    ['$0-$124 one-off', null],
    ['$99 or €89', null],
    ['€0.50', null],
    ['0.50€', null],
    ['£0.50', null],
    ['£0.99', null],
    ['€0.00', { min: 0, max: 0, oneOffExcluded: false }],
    ['£0.00', { min: 0, max: 0, oneOffExcluded: false }],
    ['£0.99', null],
    ['€0', { min: 0, max: 0, oneOffExcluded: false }],
    ['10 EUR', null],
    ['0 EUR', { min: 0, max: 0, oneOffExcluded: false }],
    ['10 CAD', null],
    ['10 INR', null],
    ['A$0', { min: 0, max: 0, oneOffExcluded: false }],
    ['A$10', null],
    ['CA$10', null],
    ['US$10', { min: 10, max: 10, oneOffExcluded: false }],
    ['¥100', null],
    ['₹100', null],
    ['TBD', null],
    ['', null],
  ])('%s', (cell, want) => {
    const got = parseAnnualFee(cell);
    if (want && got) {
      expect(got.min).toBeCloseTo(want.min);
      expect(got.max).toBeCloseTo(want.max);
      expect(got.oneOffExcluded).toBe(want.oneOffExcluded);
    } else expect(got).toEqual(want);
  });
  it('rejects a recurring non-USD fee in parentheses but keeps one-off notes', () => {
    expect(parseAnnualFee('$0 (€9.99/yr)')).toBeNull();
    expect(parseAnnualFee('$0 (€9.99 issuance)')).toEqual({ min: 0, max: 0, oneOffExcluded: true });
  });
});

describe('parseFxFee', () => {
  it.each([
    ['0-1%', { min: 0, max: 1 }],
    ['~1%', { min: 1, max: 1 }],
    ['2.99%', { min: 2.99, max: 2.99 }],
    ['2% + 2% processing', null],
    ['1% (min $0.4)', null],
    ['Up to 2-3%', null],
    ['TBD (avg ~2% savings)', null],
    ['2.5-4% top-up', null],
    ['3% ATM', null],
    ['TBD', null],
    ['', null],
  ])('%s', (cell, want) => expect(parseFxFee(cell)).toEqual(want));
});

describe('estimateEarnings', () => {
  const card = { status: 'active', cashBack: '2%', annualFee: '$0', fxFee: '0-1%' };
  it('computes range', () => {
    // $240 rewards, with $0 to $60 FX fees.
    expect(estimateEarnings(card, { monthlySpend: 1000, foreignSharePct: 50 })).toMatchObject({
      kind: 'range', best: 240, conservative: 180,
    });
  });
  it('applies a monthly reward cap at and above the threshold', () => {
    const capped = { ...card, bestFor: 'Credit mode: 2% cashback capped at $250/mo (issuer page).' };
    expect(estimateEarnings(capped, { monthlySpend: 12500, foreignSharePct: 0 })).toMatchObject({ best: 3000, conservative: 3000 });
    expect(estimateEarnings(capped, { monthlySpend: 20000, foreignSharePct: 0 })).toMatchObject({ best: 3000, conservative: 3000 });
    expect(estimateEarnings(capped, { monthlySpend: 1000, foreignSharePct: 0 })).toMatchObject({ best: 240, conservative: 240 });
    expect(estimateEarnings({ ...card, bestFor: 'rewards capped at $100/yr' }, { monthlySpend: 1000, foreignSharePct: 0 })).toMatchObject({ best: 100, conservative: 100 });
  });
  it('pairs stated tier fees with their rates and orders net outcomes', () => {
    const tiered = { ...card, cashBack: '1-2%', annualFee: '$0-$29.99/mo', bestFor: 'Basic 1% free, Plus 2% at $29.99/mo; Prestige 4% at $999/yr is waitlisted' };
    expect(estimateEarnings(tiered, { monthlySpend: 1000, foreignSharePct: 0 })).toMatchObject({ best: 120, conservative: -120 });
    expect(estimateEarnings(tiered, { monthlySpend: 10000, foreignSharePct: 0 })).toMatchObject({ best: 2040, conservative: 1200 });
  });
  it('applies stated first-spend thresholds and monthly caps to best and conservative figures', () => {
    const first = { ...card, bestFor: '2% on first $500/mo' };
    expect(estimateEarnings(first, { monthlySpend: 1000, foreignSharePct: 0 })).toMatchObject({ kind: 'range', best: 120, conservative: 120 });
    expect(estimateEarnings(first, { monthlySpend: 200, foreignSharePct: 0 })).toMatchObject({ kind: 'range', best: 48, conservative: 48 });
    const capped = { ...card, cashBack: 'Up to 5% (1% base)', bestFor: 'monthly caps $50-$100' };
    expect(estimateEarnings(capped, { monthlySpend: 10000, foreignSharePct: 0 })).toMatchObject({ kind: 'range', best: 1200, conservative: 600 });
  });
  it('reads "per month" wording and blocks ATM conditions', () => {
    const per = { ...card, bestFor: '2% on first $500 per month' };
    expect(estimateEarnings(per, { monthlySpend: 1000, foreignSharePct: 0 })).toMatchObject({ kind: 'range', best: 120 });
    const atm = { ...card, bestFor: 'ATMs free on first $500/mo' };
    expect(estimateEarnings(atm, { monthlySpend: 1000, foreignSharePct: 0 }).kind).toBe('uncomputable');
  });
  it.each([['$29.99/mo'], ['$29.99 per month'], ['$359.88/yr'], ['$359.88 per year']])('pairs a paid plan priced %s', fee => {
    const tiered = { ...card, cashBack: '1-2%', annualFee: '$0-$359.88/yr', bestFor: `Basic 1% free, Plus 2% at ${fee}` };
    expect(estimateEarnings(tiered, { monthlySpend: 1000, foreignSharePct: 0 })).toMatchObject({ kind: 'range', best: 120, conservative: -120 });
  });
  it('pairs an annual paid tier and applies its stated spend threshold', () => {
    const tiered = { ...card, cashBack: '1-3%', annualFee: '$0-$199/yr', bestFor: 'Virtual 1% free, metal 3% at $199/yr on first $10,000/yr, then 1%' };
    expect(estimateEarnings(tiered, { monthlySpend: 1000, foreignSharePct: 0 })).toMatchObject({ kind: 'range', best: 121, conservative: 120 });
    expect(estimateEarnings(tiered, { monthlySpend: 2000, foreignSharePct: 0 })).toMatchObject({ kind: 'range', best: 241, conservative: 240 });
  });
  it.each([
    { cashBack: '0-4.5%', bestFor: 'CRO stakers' },
    { cashBack: '2%', bestFor: 'cashback capped at an undisclosed amount' },
    { cashBack: '4% / 6% / 10% USDT by M-Score tier (caps 100 / 300 / 800 USDT per month)' },
    { cashBack: '1-2%', annualFee: '$0-$25/mo', bestFor: 'Basic 1% free, Plus 2% at $29.99/mo' },
  ])('does not guess missing or inconsistent terms: %o', changes => {
    expect(estimateEarnings({ ...card, ...changes }, { monthlySpend: 1000, foreignSharePct: 0 }).kind).toBe('uncomputable');
  });
  it.each([
    [{ cashBack: '2-3%', annualFee: '$0-$100/yr' }, 360, 140],
    [{ cashBack: 'Up to 5%' }, 600, 0],
  ])('estimates unconditional ranges: %o', (changes, best, conservative) => {
    expect(estimateEarnings({ ...card, ...changes }, { monthlySpend: 1000, foreignSharePct: 0 }))
      .toMatchObject({ kind: 'range', best, conservative });
  });
  it('does not interpret an ATM withdrawal cap as a reward cap', () => {
    expect(estimateEarnings({ ...card, bestFor: 'Free ATM withdrawals capped at $200/mo' },
      { monthlySpend: 20000, foreignSharePct: 0 }).kind).toBe('uncomputable');
  });
  it.each(['staking required', 'stakeholders', 'tier', 'tiers', 'tiered', 'limit applies',
    'max $100', 'on $500', 'per $500', 'first $500'])('refuses unsupported Best For condition: %s', bestFor => {
    expect(estimateEarnings({ ...card, bestFor }, { monthlySpend: 1000, foreignSharePct: 0 }).kind).toBe('uncomputable');
  });
  it('inactive gets none', () => {
    expect(estimateEarnings({ ...card, status: 'inactive' }, { monthlySpend: 1000, foreignSharePct: 0 }).kind).toBe('none');
  });
  it('TBD is uncomputable', () => {
    expect(estimateEarnings({ ...card, fxFee: 'TBD' }, { monthlySpend: 1000, foreignSharePct: 0 }).kind).toBe('uncomputable');
  });
});

describe('minimum rate disclosure', () => {
  it('flags an unstated minimum rate', () => {
    const e = estimateEarnings({ status: 'active', cashBack: 'Up to 5%', annualFee: '$0', fxFee: '0-1%' }, { monthlySpend: 1000, foreignSharePct: 0 });
    expect(e.kind).toBe('range');
    if (e.kind === 'range') expect(e.minRateUnstated).toBe(true);
  });
});

describe('real CRYPTO_CARDS.md cells', () => {
  it('keeps 11 estimates at the default inputs (incomplete caps, tiers or category rates are not computed)', async () => {
    const cwd = vi.spyOn(process, 'cwd').mockReturnValue(path.resolve(__dirname, '../frontend'));
    const { parseCryptoCards } = await import('../frontend/src/lib/wallet-data');
    cwd.mockRestore();
    const cards = parseCryptoCards(new Date('2026-12-11T00:00:00Z'));
    const input = { monthlySpend: 1000, foreignSharePct: 20 };
    const count = cards.filter(card => estimateEarnings(card, input).kind === 'range').length;
    expect(count).toBe(13); // Hi Card: rewards suspended, a plain 0% since 2026-12-25; OKX Card now carries VIP caps and USDG-only conditions
    for (const id of ['ethena-pay', 'bleap', 'okx-card', 'plasma-one', 'bitget-wallet-card', 'kraken-card', 'plutus-card', 'binance-card', 'lava-card']) {
      expect(estimateEarnings(cards.find(c => c.id === id)!, input).kind, id).toBe('uncomputable');
    }
    const reason = (id: string) => estimateEarnings(cards.find(c => c.id === id)!, input);
    expect(reason('gnosis-pay')).toEqual({ kind: 'none', reason: 'New signups closed; legacy card winds down' });
    expect(reason('etherfi-cash')).toEqual({ kind: 'uncomputable', reason: 'Tier, currency and effective date required' });
    expect(reason('wayex-au')).toEqual({ kind: 'uncomputable', reason: 'Recurring cashback not verified' });
    expect(reason('wayex-usd')).toEqual({ kind: 'uncomputable', reason: 'Recurring cashback not verified' });
    expect(reason('reap')).toEqual({ kind: 'uncomputable', reason: 'Recurring cashback not verified; welcome offer excluded' });
    expect(reason('coinjar-card')).toEqual({ kind: 'uncomputable', reason: 'USD value of rewards points not verified' });
    // A pinned block must not turn ordinary cash rewards into an estimate that depends on points.
    expect(estimateEarnings({ status: 'active', cashBack: '1%', annualFee: '$0', fxFee: '0%' }, { monthlySpend: 1000, foreignSharePct: 0 }))
      .toMatchObject({ kind: 'range', best: 120, conservative: 120 });
    expect(estimateEarnings(cards.find(c => c.id === 'gnosis-pay')!, input)).toEqual({ kind: 'none', reason: 'New signups closed; legacy card winds down' });
    // after the cutoff the generic discontinued reason applies
    const after = parseCryptoCards(new Date('2026-12-20T23:59:00Z')).find(c => c.id === 'gnosis-pay')!;
    expect(estimateEarnings(after, input)).toEqual({ kind: 'none', reason: 'Discontinued' });
    const metaMask = cards.find(c => c.id === 'metamask-card');
    expect(metaMask && estimateEarnings(metaMask, { monthlySpend: 1000, foreignSharePct: 0 }))
      .toMatchObject({ kind: 'range', best: 120, conservative: 120 });
    expect(estimateEarnings(cards.find(c => c.id === 'gemini-card')!, input))
      .toMatchObject({ kind: 'range', best: 228, conservative: 120 });
  });
  it('a blank cell is unknown, never a zero rate', () => {
    expect(estimateEarnings({ status: 'active', cashBack: 'TBD', annualFee: '$0', fxFee: '0%' }, { monthlySpend: 1000, foreignSharePct: 0 }).kind).toBe('uncomputable');
    expect(estimateEarnings({ status: 'active', cashBack: '0%', annualFee: '$0', fxFee: '0%' }, { monthlySpend: 1000, foreignSharePct: 0 }).kind).toBe('range');
  });
  it('a welcome offer is not a recurring maximum', () => {
    expect(parseCashbackMax('10% (new business welcome offer)')).toBeNull();
    expect(parseCashbackMax('One-time 10% welcome')).toBeNull();
    expect(parseCashbackMax('Up to 3% (Core)')).toBe(3);
    expect(parseCashbackMax('2-3%')).toBe(3);
  });
  it('a blank annual or FX cell on a real row stays unknown, never zero', async () => {
    const os = await import('node:os');
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'walletradar-card-'));
    tmpDirs.push(root);
    const frontend = path.join(root, 'frontend');
    fs.mkdirSync(frontend);
    fs.mkdirSync(path.join(root, 'data', 'tables'), { recursive: true });
    fs.copyFileSync(path.join(__dirname, '..', 'data', 'card-lifecycle.json'), path.join(root, 'data', 'card-lifecycle.json'));
    const table = fs.readFileSync(path.join(__dirname, '..', 'data', 'tables', 'CRYPTO_CARDS.md'), 'utf8');
    const tableLines = table.split('\n');
    const header = tableLines.find((line) => line.startsWith('| Card | Score |'))!.split('|').slice(1, -1).map((cell) => cell.trim());
    const row = tableLines.find((line) => line.startsWith('| [**EtherFi Cash**]'))!;
    const cells = row.split('|').slice(1, -1).map((cell) => cell.trim());
    cells[header.indexOf('Annual Fee')] = ' ';
    cells[header.indexOf('FX Fee')] = ' ';
    fs.writeFileSync(
      path.join(root, 'data', 'tables', 'CRYPTO_CARDS.md'),
      table.replace(row, `| ${cells.join(' | ')} |`),
    );
    const cwd = vi.spyOn(process, 'cwd').mockReturnValue(frontend);
    vi.resetModules();
    const { parseCryptoCards } = await import('../frontend/src/lib/wallet-data');
    const { filterCryptoCards } = await import('../frontend/src/lib/wallet-filtering');
    const parsed = parseCryptoCards(new Date('2026-12-11T00:00:00Z'));
    cwd.mockRestore();
    const etherfi = parsed.find((card) => card.name === 'EtherFi Cash')!;
    expect(etherfi.annualFee).toBe('TBD');
    expect(etherfi.fxFee).toBe('TBD');
    expect(filterCryptoCards([etherfi], { noAnnualFee: true })).toEqual([]);
    expect(estimateEarnings(etherfi, { monthlySpend: 1000, foreignSharePct: 100 }).kind).toBe('uncomputable');
  });
  it('never throw', () => {
    const lines = fs.readFileSync(path.join(__dirname, '..', 'data', 'tables', 'CRYPTO_CARDS.md'), 'utf8').split('\n');
    let n = 0;
    for (const l of lines) {
      if (!l.startsWith('|')) continue;
      for (const c of l.split('|').map(s => s.trim())) {
        expect(() => { parseCashback(c); parseAnnualFee(c); parseFxFee(c); }).not.toThrow();
        n++;
      }
    }
    expect(n).toBeGreaterThan(100);
  });
});

describe('estimateEarnings gap cases', () => {
  const card = { status: 'active', cashBack: '2%', annualFee: '$0', fxFee: '0-1%' };
  it('reports the specific spend-condition reason before the generic caps reason', () => {
    const r = estimateEarnings({ ...card, bestFor: '1% on $500' }, { monthlySpend: 1000, foreignSharePct: 0 });
    expect(r).toEqual({ kind: 'uncomputable', reason: 'Cashback spend conditions are incomplete' });
  });
  it('refuses duplicate or ambiguous cap wording', () => {
    const r = estimateEarnings({ ...card, bestFor: 'cashback capped at $250/mo, also capped elsewhere' }, { monthlySpend: 1000, foreignSharePct: 0 });
    expect(r).toEqual({ kind: 'uncomputable', reason: 'Cashback cap is incomplete' });
  });
});
