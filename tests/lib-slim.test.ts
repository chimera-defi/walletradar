import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const read = (rel: string) => fs.readFileSync(path.resolve(__dirname, '..', rel), 'utf8');

describe('shared parsers and removed dead branches', () => {
  it('reuses scoring parse helpers and parseLinkedName across product parsers', () => {
    const walletData = read('frontend/src/lib/wallet-data.ts');
    expect(walletData).toContain('parsePartialLevel: parsePartial,');
    expect(walletData).toContain('parseBooleanCell: parseBoolean,');
    expect(walletData).toContain("const { name } = parseLinkedName(row['Wallet']);");
    expect(walletData.match(/parseLinkedName\(row\['(?:Wallet|Card|Provider)'\]\)/g)).toHaveLength(5);
    expect(walletData).toContain('function finalizeProducts<');
    expect(walletData.match(/return finalizeProducts\(parsed, '/g)).toHaveLength(4);
  });

  it('drops obsolete branches, dead exports and duplicate band config', () => {
    const walletData = read('frontend/src/lib/wallet-data.ts');
    const scoring = read('frontend/src/lib/scoring.js');
    expect(walletData).not.toContain('export type { ApiOpenness');
    expect(walletData).not.toContain('export function loadCardLifecycle');
    expect(walletData).not.toContain('export function loadCardJurisdictions');
    expect(walletData).not.toContain("raw.includes('⟠')");
    expect(scoring).not.toContain('resolveRecommendationBandRules');
    expect(scoring).not.toContain('/(2023|2024|2025|2026|certora)/i');
    expect(scoring).not.toContain('function rampRecommendation(');
  });
});
