/**
 * Tests for scoring.js — the core wallet/card/ramp scoring module.
 * Runs via: bunx vitest run tests/scoring.test.ts
 */
import { describe, it, expect } from 'vitest';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const {
  computeSoftwareScore,
  computeHardwareScore,
  computeCardScore,
  computeRampScore,
  assignRecommendationBands,
  formatScoreBreakdownTooltip,
} = require('../frontend/src/lib/scoring');

const SOFTWARE_ACTIVE = {
  Core: '✅ Full',
  'Rel/Mo': '3',
  RPC: '✅ Full',
  GitHub: '[GitHub](https://github.com/t/t)',
  Active: '✅ Active',
  Chains: '/chains/eth /chains/btc /chains/sol /chains/move /chains/cosmos /chains/polkadot /chains/starknet',
  Devices: '📱🌐💻🔗',
  Testnets: '✅',
  License: '✅',
  API: '✅ open',
  Audits: '✅ 2024',
  Funding: '🟢',
  'Tx Sim': '✅',
  Scam: '✅',
  Account: 'Safe 4337 7702',
  'ENS/Naming': 'full',
  HW: '✅',
};

const HARDWARE_CELLS = {
  GitHub: '[GitHub](https://github.com/t/t)',
  'Air-Gap': '✅',
  'Open Source': '✅',
  'Secure Elem': 'Custom Tropic01 chip',
  Display: 'touch color',
  Price: '$ 79',
  Conn: 'QR',
  Activity: '✅ Active',
  Founded: '2014',
  Funding: '🟢',
};

const CARD_ACTIVE = {
  Type: 'Debit',
  Custody: '🔐',
  Biz: '✅',
  Region: '🌍',
  'Cash Back': '4%',
  'Annual Fee': '$ 0',
  'FX Fee': '0%',
  Rewards: 'ETH, BTC',
  Status: '✅',
};

const RAMP_CELLS = {
  Type: 'Both',
  'On-Ramp': '✅',
  'Off-Ramp': '✅',
  Coverage: 'Global',
  'Fee Model': 'Low',
  'Min Fee': '$ 1',
  'Dev UX': 'Excellent',
  Status: '✅ Active',
  Founded: '2015',
  Funding: '🟢',
};

describe('formatScoreBreakdownTooltip', () => {
  it('formats the score header and breakdown entries, and handles an empty breakdown', () => {
    const info = {
      score: 75,
      maxScore: 100,
      breakdown: [
        { label: 'Security', score: 20, max: 30 },
        { label: 'Usability', score: 55, max: 70 },
      ],
    };
    expect(formatScoreBreakdownTooltip(info)).toBe('Score 75/100\nSecurity: 20/30\nUsability: 55/70');
    expect(formatScoreBreakdownTooltip({ score: 0, maxScore: 100, breakdown: [] })).toBe('Score 0/100');
  });
});

const inactiveAt = (row: Record<string, string>, column: string) => ({
  ...row,
  [column]: '❌ inactive',
});

describe.each([
  ['software', computeSoftwareScore, SOFTWARE_ACTIVE, inactiveAt(SOFTWARE_ACTIVE, 'Active'), 98],
  ['hardware', computeHardwareScore, HARDWARE_CELLS, inactiveAt(HARDWARE_CELLS, 'Activity'), 100],
  ['card', computeCardScore, CARD_ACTIVE, inactiveAt(CARD_ACTIVE, 'Status'), null],
  ['ramp', computeRampScore, RAMP_CELLS, inactiveAt(RAMP_CELLS, 'Status'), 100],
])('compute%sScore', (_kind, compute, active, inactive, expectedScore) => {
  it('scores an active row with strong signals as recommended, within 0-100', () => {
    const result = compute(active);
    expect(result.maxScore).toBe(100);
    expect(result.score).toBeGreaterThanOrEqual(0);
    expect(result.score).toBeLessThanOrEqual(100);
    if (expectedScore === null) expect(result.score).toBeGreaterThan(80);
    else expect(result.score).toBe(expectedScore);
    expect(result.recommendation).toBe('recommended');
  });

  it('marks an inactive row as avoid regardless of other signals', () => {
    expect(compute(inactive).recommendation).toBe('avoid');
  });
});

describe('software chain breadth', () => {
  const score = (chains: string) => computeSoftwareScore({ ...SOFTWARE_ACTIVE, Chains: chains }).score;

  it('counts chain icons and named chains, not footnote marks', () => {
    expect(score('/chains/eth /chains/btc /chains/sol ⁶')).toBe(score('/chains/eth /chains/btc'));
    expect(score('/chains/eth /chains/btc /chains/sol TON ¹')).toBe(score('/chains/eth /chains/btc /chains/sol /chains/move'));
  });
});

describe('computeHardwareScore price parsing', () => {
  const row = (price: string) => ({ ...HARDWARE_CELLS, Price: price });

  it('scores a EUR price the same as the same USD amount', () => {
    expect(computeHardwareScore(row('~€129')).score).toBe(computeHardwareScore(row('~$129')).score);
  });

  it('scores a EUR price above the neutral unknown-price value', () => {
    expect(computeHardwareScore(row('~€29')).score).toBeGreaterThan(computeHardwareScore(row('TBD')).score);
  });

  it('reads thousands separators in hardware prices instead of the leading digits', () => {
    expect(computeHardwareScore(row('$1,299')).score).toBe(computeHardwareScore(row('$1299')).score);
  });
});

describe('computeHardwareScore secure element parsing', () => {
  it('does not score a missing or unknown secure element as present', () => {
    const securityScore = (secureElem: string) =>
      computeHardwareScore({ ...HARDWARE_CELLS, 'Secure Elem': secureElem })
        .breakdown.find((entry: { key: string }) => entry.key === 'security').score;
    expect(securityScore('')).toBe(securityScore('❌ None'));
    expect(securityScore('Unknown')).toBe(securityScore('❌ None'));
    expect(securityScore('No secure element')).toBe(securityScore('❌ None'));
    expect(securityScore('Not disclosed')).toBe(securityScore('❌ None'));
    expect(securityScore('')).toBeLessThan(securityScore('✅ SE'));
  });
});

describe('computeHardwareScore connectivity parsing', () => {
  it('treats NFC as an additional connection, not an offline-only QR wallet', () => {
    const score = (conn: string) => computeHardwareScore({ ...HARDWARE_CELLS, Conn: conn }).score;
    expect(score('QR/NFC')).toBe(score('QR/USB'));
    expect(score('QR/NFC')).toBeLessThan(score('QR'));
  });
});

describe('currency and comma parsing in fee cells', () => {
  const feesScore = (annualFee: string) => {
    const result = computeCardScore({ ...CARD_ACTIVE, 'Annual Fee': annualFee });
    return result.breakdown.find((entry: { key: string }) => entry.key === 'fees').score;
  };
  const rampPricingScore = (minFee: string) =>
    computeRampScore({ ...RAMP_CELLS, 'Min Fee': minFee }).breakdown.find((entry: { key: string }) => entry.key === 'pricing').score;

  it('reads thousands separators so a $10,000 fee scores below a $299 fee', () => {
    expect(feesScore('$0-$10,000/yr')).toBeLessThan(feesScore('$0-$299/yr'));
  });

  it('reads pound and euro amounts the same as dollar amounts', () => {
    expect(feesScore('£0')).toBe(feesScore('$0'));
    expect(feesScore('€10')).toBe(feesScore('$10'));
    expect(rampPricingScore('~€0.01')).toBe(rampPricingScore('~$0.01'));
  });

  it('annualizes monthly card fees before applying annual-fee bands', () => {
    expect(feesScore('$0-$17/mo')).toBe(feesScore('$0-$204/yr'));
  });

  it('ignores one-off issuance and activation amounts in parentheses', () => {
    expect(feesScore('$0 (€9.99 issuance)')).toBe(feesScore('$0'));
    expect(feesScore('$0 ($10 activation)')).toBe(feesScore('$0'));
  });

  it('annualizes each retained fee clause with its own billing period', () => {
    expect(feesScore('$20/yr (CA$1/mo)')).toBe(18);
  });

  it('keeps thousands separators in foreign recurring fee clauses', () => {
    expect(feesScore('$0 (CA$1,200/yr)')).toBe(9);
    expect(feesScore('$0 (¥1,200/yr)')).toBe(9);
  });
});

describe('cashback parsing', () => {
  const rewardsScore = (cashBack: string) =>
    computeCardScore({ ...CARD_ACTIVE, 'Cash Back': cashBack }).breakdown.find((entry: { key: string }) => entry.key === 'rewards').score;

  it('ignores percentages in parenthetical notes that are not cashback rates', () => {
    expect(rewardsScore('2% (qualifying spend up to 20% of avg USD balance)')).toBe(rewardsScore('2%'));
  });
});

describe('assignRecommendationBands', () => {
  const eligible = { core: 'full', devControl: 24, activity: 'active' };

  it('marks inactive entries as avoid outside percentile logic', () => {
    const { recommendations } = assignRecommendationBands('software', [
      { score: 90, signals: { activity: 'inactive' } },
      { score: 50, signals: eligible },
    ]);
    expect(recommendations[0]).toBe('avoid');
  });

  it('marks low-devControl software as not-for-dev, but never hardware', () => {
    const software = assignRecommendationBands('software', [
      { score: 80, signals: { core: 'partial', devControl: 5 } },
      { score: 90, signals: eligible },
    ]);
    expect(software.recommendations[0]).toBe('not-for-dev');
    const hardware = assignRecommendationBands('hardware', [
      { score: 80, signals: { activity: 'active' } },
      { score: 90, signals: { activity: 'active' } },
    ]);
    expect(hardware.recommendations).not.toContain('not-for-dev');
  });

  it('gives the highest scorer recommended, including via the ramp kind alias', () => {
    const software = assignRecommendationBands('software', [30, 40, 70, 90].map((score) => ({ score, signals: eligible })));
    expect(software.recommendations[3]).toBe('recommended');
    const ramp = assignRecommendationBands('ramp', [
      { score: 80, signals: { status: 'active' } },
      { score: 90, signals: { status: 'active' } },
    ]);
    expect(ramp.recommendations[1]).toBe('recommended');
  });

  it('gives tied scores the same band when a cutoff falls between them', () => {
    const pool = [10, 20, 20, 30, 40, 40, 50, 60].map((score) => ({ score, signals: {} }));
    expect(assignRecommendationBands('cards', pool).recommendations).toEqual([
      'avoid', 'avoid', 'avoid', 'situational', 'recommended', 'recommended', 'recommended', 'recommended',
    ]);
    const tied = [10, 20, 30, 40, 40, 50].map((score) => ({ score, signals: {} }));
    expect(assignRecommendationBands('cards', tied).recommendations.slice(3, 5)).toEqual(['recommended', 'recommended']);
  });

  it('gives the bottom 25th percentile of eligible entries avoid', () => {
    const scoreInfos = Array.from({ length: 8 }, (_, i) => ({ score: (i + 1) * 10, signals: eligible }));
    const { recommendations } = assignRecommendationBands('software', scoreInfos);
    // avoidCutoff = floor(8 * 0.25) = 2; lowest two scores get avoid
    expect(recommendations.slice(0, 2)).toEqual(['avoid', 'avoid']);
    expect(recommendations[2]).not.toBe('avoid');
  });
});

describe('unknown activity status', () => {
  it('keeps an unrecognised activity label in the pool instead of hard-failing it as inactive', () => {
    const result = computeHardwareScore({ ...HARDWARE_CELLS, Activity: 'Unknown' });
    expect(result.recommendation).not.toBe('avoid');
  });
});
