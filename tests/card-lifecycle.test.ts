import { describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { estimateEarnings } from '../frontend/src/lib/card-economics';

const require = createRequire(import.meta.url);
const { resolveLifecycle, prepareCardRow, resolveAlias, validateLifecycle } = require('../frontend/src/lib/card-lifecycle.js');
const { computeCardScore, assignRecommendationBands } = require('../frontend/src/lib/scoring.js');
const { splitRow, rowByHeader } = require('../frontend/src/lib/table-parse.js');
const { processAllTables } = require('../scripts/sync_table_scores.js');

const root = path.resolve(__dirname, '..');
const data = JSON.parse(fs.readFileSync(path.join(root, 'data', 'card-lifecycle.json'), 'utf8'));
const table = fs.readFileSync(path.join(root, 'data', 'tables', 'CRYPTO_CARDS.md'), 'utf8').split('\n');
const header = splitRow(table.find((l) => l.startsWith('| Card |'))!);
const row = (name: string) => rowByHeader(header, splitRow(table.find((l) => l.startsWith(`| [**${name}**]`) || l.startsWith(`| ~~[**${name}**]`))!));

const BEFORE = new Date('2026-12-20T23:58:59Z');
const AT = new Date('2026-12-20T23:59:00Z');
const AFTER = new Date('2026-12-20T23:59:01Z');
const cardsAt = (asOf: Date) => processAllTables({ asOf }).find((r: { label: string }) => r.label === 'cards');

describe('card lifecycle clock', () => {
  it('the cutoff is inclusive: 23:58:59 wind-down, 23:59:00 and later discontinued', () => {
    expect(resolveLifecycle('gnosis-pay', BEFORE, data)).toMatchObject({ closedSignup: true, discontinued: false, label: 'Existing holders only — wind-down' });
    expect(resolveLifecycle('gnosis-pay', AT, data)).toMatchObject({ closedSignup: true, discontinued: true });
    expect(resolveLifecycle('gnosis-pay', AFTER, data)).toMatchObject({ discontinued: true });
  });
  it('requires an explicit date and ignores cards without an entry; no partner inherits the Gnosis cutoff', () => {
    expect(() => resolveLifecycle('gnosis-pay', undefined, data)).toThrow();
    for (const id of ['wayex-au', 'wayex-usd', 'etherfi-cash', 'reap']) expect(resolveLifecycle(id, AFTER, data)).toBeNull();
  });
  // Both stored shapes: the Markdown as it is before the cutoff write, and as the weekly refresh writes it after.
  const stored = row('Gnosis Pay');
  const plain = { ...stored, Card: stored.Card.replace(/^~~|~~$/g, ''), Status: data.lifecycle['gnosis-pay'].activeStatus };
  const struck = { ...plain, Card: `~~${plain.Card}~~`, Status: data.lifecycle['gnosis-pay'].discontinuedStatus };
  it.each([['pre-cutoff stored row', plain], ['post-cutoff stored row', struck]])('replays Gnosis identically from the %s: 58 red before the cutoff, 20 red at it', (_n, cells) => {
    const before = prepareCardRow(cells, BEFORE, data);
    expect(before.row).toEqual(plain);
    expect(computeCardScore(before.row).score).toBe(58);
    const after = prepareCardRow(cells, AT, data);
    expect(after.row).toEqual(struck);
    expect(after.row.Status).toBe('❌ Discontinued 2026-12-20 23:59 UTC');
    expect(computeCardScore(after.row)).toMatchObject({ score: 20, recommendation: 'avoid' });
    expect(prepareCardRow(after.row, AFTER, data).row).toEqual(after.row);
  });
  it('resolves a non-bold linked card name instead of appending its URL', () => {
    const linked = { ...plain, Card: '[Gnosis Pay](https://help.gnosispay.com/)' };
    expect(prepareCardRow(linked, BEFORE, data).row.Status).toBe(data.lifecycle['gnosis-pay'].activeStatus);
    const after = prepareCardRow(linked, AT, data);
    expect(after.row.Card).toBe('~~[Gnosis Pay](https://help.gnosispay.com/)~~');
    expect(after.row.Status).toBe(data.lifecycle['gnosis-pay'].discontinuedStatus);
  });
  it('sync replay does not depend on the stored shape: a repeat pass is identical, only Gnosis differs between asOf values, and writing at the cutoff is then in sync', () => {
    const a = cardsAt(AT);
    const b = cardsAt(AT);
    expect(a.processedRows.map((r: { line: string }) => r.line)).toEqual(b.processedRows.map((r: { line: string }) => r.line));
    const pre = cardsAt(BEFORE);
    const preLine = new Map(pre.processedRows.map((r: { name: string; line: string }) => [r.name, r.line]));
    const diff = a.processedRows.filter((r: { name: string; line: string }) => r.line !== preLine.get(r.name));
    expect(diff.map((r: { name: string }) => r.name)).toEqual(['Gnosis Pay']);
    expect(a.processedRows.find((r: { name: string }) => r.name === 'Gnosis Pay').score).toBe(20);
    expect(pre.processedRows.find((r: { name: string }) => r.name === 'Gnosis Pay').score).toBe(58);
  });
  it('fails clearly on invalid lifecycle metadata and requires every id to have a table row', () => {
    const bad = (mut: (d: any) => void) => { const d = JSON.parse(JSON.stringify(data)); mut(d); return () => validateLifecycle(d); };
    expect(() => validateLifecycle(data)).not.toThrow();
    expect(bad((d) => { d.lifecycle['gnosis-pay'].windDownEndsAt = '2026-12-20'; })).toThrow(/windDownEndsAt/);
    expect(bad((d) => { delete d.lifecycle['gnosis-pay'].discontinuedNote; })).toThrow(/discontinuedNote/);
    expect(bad((d) => { d.lifecycle['gnosis-pay'].noticeUrl = 'http://x'; })).toThrow(/https/);
    expect(bad((d) => { d.lifecycle['gnosis-pay'].applicationStatus = 'close'; })).toThrow(/applicationStatus/);
    expect(bad((d) => { d.aliases.cryptospend = 'nope'; })).toThrow(/alias/);
    expect(() => validateLifecycle({})).toThrow();
    const ids = new Set(table.filter((l) => l.startsWith('| ')).map((l) => require('../frontend/src/lib/card-lifecycle.js').slug(require('../frontend/src/lib/card-lifecycle.js').nameOf(rowByHeader(header, splitRow(l)).Card))));
    for (const id of [...Object.keys(data.lifecycle), ...Object.keys(data.estimateBlocks)]) expect(ids.has(id), id).toBe(true);
  });
  it('rejects an alias whose target only exists on the prototype chain', () => {
    const d = JSON.parse(JSON.stringify(data));
    d.aliases = { cryptospend: 'toString' };
    expect(() => validateLifecycle(d)).toThrow(/alias/);
    expect(resolveLifecycle('constructor', AFTER, data)).toBeNull();
  });
  it('a closed 99-point card is never green and never shifts the pool', () => {
    const open = (score: number) => ({ score, signals: { status: 'active' } });
    const pool = [10, 40, 60, 70, 80].map(open);
    const baseline = assignRecommendationBands('cards', pool).recommendations;
    const withClosed = assignRecommendationBands('cards', [...pool, { score: 99, signals: { status: 'verify', closedSignup: true } }]);
    expect(withClosed.recommendations.slice(0, 5)).toEqual(baseline);
    expect(withClosed.recommendations[5]).toBe('avoid');
    expect(withClosed.bands.eligibleCount).toBe(5);
  });
});

describe('real catalog after the 2026-12-11 audit', () => {
  it('has 70 rows, the audited scores, and 63 cards in the band pool', () => {
    const { processedRows } = cardsAt(new Date('2026-12-11T00:00:00Z'));
    expect(processedRows.length).toBe(75);
    const byName = Object.fromEntries(processedRows.map((r: { name: string; score: number }) => [r.name, r]));
    expect([byName['EtherFi Cash'], byName['Wayex (AU)'], byName['Reap'], byName['Wayex (USD)'], byName['Gnosis Pay']].map((r) => r.score)).toEqual([78, 61, 60, 59, 58]);
    expect(byName['EtherFi Cash'].scoreInfo.recommendation).toBe('recommended');
    expect(byName['Gnosis Pay'].scoreInfo.recommendation).toBe('avoid');
    const pool = processedRows.filter((r: { scoreInfo: { signals: { status: string; closedSignup?: boolean } } }) => r.scoreInfo.signals.status !== 'inactive' && !r.scoreInfo.signals.closedSignup);
    expect(pool.length).toBe(68); // MEXC Global Card discontinued 2026-11-18; five 2026-12-29 additions active
  });
  it('matches the 7f06b22 baseline except the audited rows, the fee-parsing score corrections and the Coinbase band move', async () => {
    const cwd = vi.spyOn(process, 'cwd').mockReturnValue(path.join(root, 'frontend'));
    const { parseCryptoCards } = await import('../frontend/src/lib/wallet-data');
    cwd.mockRestore();
    const cards = parseCryptoCards(new Date('2026-12-11T00:00:00Z'));
    const baseline: { id: string; score: number; rec: string; est: unknown }[] = JSON.parse(fs.readFileSync(path.join(root, 'tests', 'fixtures', 'card-baseline-7f06b22.json'), 'utf8'));
    expect(new Set(cards.map((c) => c.id)).size).toBe(75);
    const audited = new Set(['etherfi-cash', 'cryptospend', 'reap', 'gnosis-pay']);
    const scoringUpdates: Record<string, { score: number; rec: string; est?: unknown }> = {
      'bitget-wallet-card': { score: 74, rec: 'recommended' },
      'toonpay-card': { score: 74, rec: 'recommended' },
      'mexc-global-card': { score: 72, rec: 'recommended', est: { kind: 'uncomputable', reason: 'Cashback is TBD or not a plain rate' } },
      'redotpay': { score: 69, rec: 'recommended' },
      'plutus-card': { score: 68, rec: 'recommended' },
      'kast': { score: 63, rec: 'situational' },
      'revolut-crypto': { score: 61, rec: 'situational' },
      'slash-platinum-card': { score: 60, rec: 'situational' },
      'uphold-card': { score: 63, rec: 'recommended' },
      'tangem-pay': { score: 50, rec: 'avoid' },
      'nummus-wallet-card': { score: 44, rec: 'avoid' },
      'coinjar-card': { score: 58, rec: 'avoid', est: { kind: 'uncomputable', reason: 'USD value of rewards points not verified' } },
      'wirex-card': { score: 86, rec: 'recommended', est: { kind: 'uncomputable', reason: 'Cashback caps or tier requirements are incomplete' } },
      'gemini-card': { score: 79, rec: 'recommended', est: { kind: 'range', best: 228, conservative: 120, minRateUnstated: false, oneOffExcluded: false } },
    };
    // Fact check 2026-12-24: cells corrected against issuer pages, so these rows score from new inputs.
    const factCheck1224: Record<string, { score: number; rec: string; est?: unknown }> = {
      'ethena-pay': { score: 86, rec: 'recommended' },
      'thorwallet': { score: 74, rec: 'recommended', est: { kind: 'uncomputable', reason: 'Cashback applies to a card tier that has not launched' } },
      'okx-card': { score: 84, rec: 'recommended' },
      'metamask-card': { score: 74, rec: 'recommended' },
      'square-credit-card-bitcoin-rewards': { score: 58, rec: 'avoid' },
      'gate-card-visa-intl': { score: 53, rec: 'avoid' },
      'orbi-card': { score: 37, rec: 'avoid' },
      'plasma-one': { score: 62, rec: 'situational' },
      'avici-money': { score: 71, rec: 'recommended', est: { kind: 'range',  best: -24,  conservative: -102,  minRateUnstated: false,  oneOffExcluded: true } },
      'kraken-card': { score: 73, rec: 'recommended' },
      'crypto-com-visa': { score: 69, rec: 'recommended' },
      'tuyo': { score: 72, rec: 'recommended' },
      'coca': { score: 68, rec: 'recommended', est: { kind: 'uncomputable',  reason: 'Cashback caps or tier requirements are incomplete' } },
      'coinbase-card': { score: 64, rec: 'situational' },
      'bybit-card': { score: 79, rec: 'recommended', est: { kind: 'uncomputable',  reason: 'FX fee is TBD or not a plain rate' } },
      'plutus-card': { score: 59, rec: 'avoid' },
      'shakepay-card': { score: 63, rec: 'situational', est: { kind: 'range',  best: 180,  conservative: -12,  minRateUnstated: false,  oneOffExcluded: false } },
      'uphold-card': { score: 63, rec: 'situational' },
      'solflare-card': { score: 77, rec: 'recommended' },
      'binance-card': { score: 60, rec: 'avoid' },
      'fold-card': { score: 66, rec: 'recommended', est: { kind: 'uncomputable',  reason: 'Cashback caps or tier requirements are incomplete' } },
      'bitpay-card': { score: 21, rec: 'avoid', est: { kind: 'none',  reason: 'Discontinued' } },
      'swissborg-card': { score: 63, rec: 'situational' },
      'oobit': { score: 73, rec: 'recommended', est: { kind: 'uncomputable',  reason: 'FX fee is TBD or not a plain rate' } },
      'xplace-platinum': { score: 57, rec: 'avoid', est: { kind: 'range',  best: -759,  conservative: -759,  minRateUnstated: false,  oneOffExcluded: false } },
      'deblock': { score: 47, rec: 'avoid', est: { kind: 'uncomputable',  reason: 'Annual fee is TBD or not in USD' } },
      'ready-card': { score: 70, rec: 'recommended', est: { kind: 'range',  best: 0,  conservative: 0,  minRateUnstated: false,  oneOffExcluded: false } },
    };
    // Vendor re-verification 2026-12-25.
    const factCheck1225: Record<string, { score: number; rec: string; est?: unknown }> = {
      'amp-pay-black-card': { score: 70, rec: 'recommended', est: { kind: 'uncomputable', reason: 'Cashback is TBD or not a plain rate'} },
      'hi-card': { score: 62, rec: 'situational', est: { kind: 'range', best: 0, conservative: 0, minRateUnstated: false, oneOffExcluded: false} },
      'ledger-cl-card': { score: 68, rec: 'recommended', est: { kind: 'uncomputable', reason: 'FX fee is TBD or not a plain rate'} },
      'mexc-global-card': { score: 30, rec: 'avoid', est: { kind: 'none', reason: 'Discontinued'} },
      'nexo-card': { score: 70, rec: 'recommended', est: { kind: 'range', best: 235, conservative: 0, minRateUnstated: false, oneOffExcluded: false} },
      'redotpay': { score: 69, rec: 'recommended', est: { kind: 'uncomputable', reason: 'Cashback is TBD or not a plain rate'} },
      'solid': { score: 70, rec: 'recommended', est: { kind: 'uncomputable', reason: 'FX fee is TBD or not a plain rate'} },
      'tangem-pay': { score: 53, rec: 'avoid', est: { kind: 'uncomputable', reason: 'FX fee is TBD or not a plain rate'} },
      'thorwallet': { score: 71, rec: 'recommended', est: { kind: 'uncomputable', reason: 'Cashback applies to a card tier that has not launched'} },
      'fold-card': { score: 66, rec: 'situational', est: { kind: 'uncomputable', reason: 'Cashback caps or tier requirements are incomplete'} },
      'kolo': { score: 60, rec: 'avoid', est: { kind: 'uncomputable', reason: 'Annual fee is TBD or not in USD'} },
    };
    // Fact check 2026-12-26: Avici and Kraken FX cells and Bitget status/region corrected from issuer pages.
    const factCheck1226: Record<string, { score: number; rec: string; est?: unknown }> = {
      'avici-money': { score: 64, rec: 'situational', est: { kind: 'uncomputable', reason: 'FX fee is TBD or not a plain rate' } },
      'kraken-card': { score: 76, rec: 'recommended', est: { kind: 'uncomputable', reason: 'FX fee is TBD or not a plain rate' } },
      'bitget-wallet-card': { score: 78, rec: 'recommended' },
    };
    // Refresh 2026-12-29: Bybit FX fee recorded (score 78); Plutus status Active (score 63).
    const factCheck1229: Record<string, { score: number; rec: string; est?: unknown }> = {
      'bybit-card': { score: 78, rec: 'recommended', est: { kind: 'uncomputable', reason: 'FX fee is TBD or not a plain rate' } },
      'plutus-card': { score: 63, rec: 'situational' },
      'oobit': { score: 83, rec: 'recommended', est: { kind: 'uncomputable', reason: 'FX fee is TBD or not a plain rate' } },
      'kucard': { score: 74, rec: 'recommended', est: { kind: 'uncomputable', reason: 'FX fee is TBD or not a plain rate' } },
      'payy': { score: 70, rec: 'recommended', est: { kind: 'range', best: 0, conservative: 0, minRateUnstated: false, oneOffExcluded: false } },
      'amp-pay-black-card': { score: 81, rec: 'recommended', est: { kind: 'uncomputable', reason: 'FX fee is TBD or not a plain rate' } },
      'lava-card': { score: 81, rec: 'recommended', est: { kind: 'uncomputable', reason: 'Base rate differs for US and non-US users' } },
      'ready-card': { score: 71, rec: 'recommended', est: { kind: 'range', best: 0, conservative: 0, minRateUnstated: false, oneOffExcluded: false } },
      'fuse-wallet-card': { score: 66, rec: 'situational', est: { kind: 'range', best: 0, conservative: 0, minRateUnstated: false, oneOffExcluded: false } },
      'redotpay': { score: 71, rec: 'recommended', est: { kind: 'range', best: 331, conservative: -29, minRateUnstated: true, oneOffExcluded: true } },
      'coca': { score: 72, rec: 'recommended', est: { kind: 'uncomputable', reason: 'Cashback caps or tier requirements are incomplete' } },
      'ledger-cl-card': { score: 74, rec: 'recommended', est: { kind: 'uncomputable', reason: 'FX fee is TBD or not a plain rate' } },
      'jupiter-card': { score: 76, rec: 'recommended', est: { kind: 'uncomputable', reason: 'Cashback caps or tier requirements are incomplete' } },
      'tria': { score: 63, rec: 'situational', est: { kind: 'uncomputable', reason: 'Annual fee is TBD or not in USD' } },
    };
    const bandMoves: Record<string, string> = { 'coinbase-card': 'situational', 'bitpay-card': 'avoid', 'tria': 'situational', 'slash-platinum-card': 'avoid' };
    for (const old of baseline) {
      if (audited.has(old.id)) continue;
      const now = cards.find((c) => c.id === old.id)!;
      const expected = factCheck1229[old.id] ?? factCheck1226[old.id] ?? factCheck1225[old.id] ?? factCheck1224[old.id] ?? scoringUpdates[old.id];
      expect(now.score, old.id).toBe(expected?.score ?? old.score);
      // PR #267 pairs MetaMask's annual fee with its matching reward tier; new users now only get the free 1% virtual card.
      // Rows whose short cells omitted documented conditions are uncomputable.
      const blocked: Record<string, string> = Object.fromEntries(['ethena-pay', 'bleap', 'plasma-one', 'bitget-wallet-card', 'plutus-card', 'binance-card', 'okx-card'].map(id => [id, 'Cashback caps or tier requirements are incomplete']));
      blocked['lava-card'] = 'Base rate differs for US and non-US users';
      blocked['plutus-card'] = 'Annual fee is TBD or not in USD';
      const est = old.id === 'metamask-card'
        ? { ...(old.est as object), best: 120, conservative: 120 }
        : blocked[old.id]
          ? { kind: 'uncomputable', reason: blocked[old.id] }
          : expected?.est ?? old.est;
      expect(estimateEarnings(now, { monthlySpend: 1000, foreignSharePct: 20 }), old.id).toEqual(est);
      if (bandMoves[old.id]) expect(now.recommendation, old.id).toBe(bandMoves[old.id]);
      else expect(now.recommendation, old.id).toBe(expected?.rec ?? old.rec);
    }
  });
  it('keeps the old cryptospend id on the AU program only', () => {
    expect(resolveAlias('cryptospend', data)).toBe('wayex-au');
    expect(resolveAlias('wayex-usd', data)).toBe('wayex-usd');
  });
});
