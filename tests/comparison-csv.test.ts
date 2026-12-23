import { describe, expect, it } from 'vitest';
import { generateComparisonCsv, uniqueWalletsById } from '../frontend/src/components/ComparisonTool';

function cardNamed(name: string) {
  return {
    name,
    score: 90,
    cardType: 'debit',
    custody: 'custodial',
    region: 'EU',
    cashBack: '1%',
    annualFee: '$0',
    fxFee: '0%',
    status: 'active',
    businessSupport: 'yes',
    lastVerified: '2026-12-01',
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } as any;
}

function firstDataCell(name: string): string {
  return generateComparisonCsv([cardNamed(name)], 'cards').split('\n')[1].split(',')[0];
}

describe('comparison CSV export', () => {
  it.each(['=1+1', '+cmd', '-1+1', '@cmd', '  =cmd'])('neutralises spreadsheet formula cell %j', (name) => {
    expect(firstDataCell(name)).toBe(`'${name}`);
  });

  it('does not alter ordinary text', () => {
    expect(firstDataCell('ordinary card')).toBe('ordinary card');
  });

  it('still quotes commas, quotes and line breaks after formula escaping', () => {
    const row = generateComparisonCsv([cardNamed('=x,"y"\n')], 'cards').split('\n')[1];
    expect(row.startsWith(`"'=x,""y""`)).toBe(true);
  });

  it('quotes carriage returns so a cell cannot break the row', () => {
    const row = generateComparisonCsv([cardNamed('a\rb')], 'cards').split('\n')[1];
    expect(row.startsWith('"a\rb"')).toBe(true);
  });
});

describe('uniqueWalletsById', () => {
  it('keeps the first wallet per id so duplicate selected ids cannot duplicate comparison columns', () => {
    const wallets = [
      { id: 'a', name: 'Alpha' },
      { id: 'b', name: 'Beta' },
      { id: 'a', name: 'Alpha again' },
    ];
    expect(uniqueWalletsById(wallets).map(w => w.id)).toEqual(['a', 'b']);
    expect(uniqueWalletsById(wallets).map(w => w.name)).toEqual(['Alpha', 'Beta']);
  });
});

describe('uniqueWalletsById', () => {
  it('keeps the first wallet per id so duplicate selected ids cannot duplicate comparison columns', () => {
    const wallets = [
      { id: 'a', name: 'Alpha' },
      { id: 'b', name: 'Beta' },
      { id: 'a', name: 'Alpha again' },
    ];
    expect(uniqueWalletsById(wallets).map(w => w.id)).toEqual(['a', 'b']);
    expect(uniqueWalletsById(wallets).map(w => w.name)).toEqual(['Alpha', 'Beta']);
  });
});
