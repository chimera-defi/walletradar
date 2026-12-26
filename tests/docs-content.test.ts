import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = path.resolve(__dirname, '..');
const read = (relative: string) => fs.readFileSync(path.join(ROOT, relative), 'utf-8');

describe('maintainer docs scoring method', () => {
  const contributing = read('CONTRIBUTING.md');

  it('documents every scored category and its maximum from scoring.js', () => {
    for (const row of [
      '| Core Readiness | 20 |',
      '| Release Discipline | 15 |',
      '| Developer Safety & Control | 24 |',
      '| Ecosystem & Accounts | 15 |',
      '| Transparency & Access | 14 |',
      '| Maintenance & Assurance | 12 |',
      '| Security Architecture | 34 |',
      '| Transparency & Maintenance | 28 |',
      '| Usability & Value | 32 |',
      '| Company Track Record | 6 |',
      '| Product Model | 10 |',
      '| Custody & Coverage | 25 |',
      '| Rewards Value | 25 |',
      '| Fee Friction | 20 |',
      '| Delivery Confidence | 10 |',
      '| Coverage | 25 |',
      '| Product Breadth | 15 |',
      '| Developer UX | 18 |',
      '| Pricing Shape | 25 |',
      '| Operational Confidence | 15 |',
      '| Company Track Record | 2 |',
    ]) {
      expect(contributing).toContain(row);
    }
  });

  it('states the weights, thresholds and band rules that match scoring.js', () => {
    expect(contributing).toContain('Current methodology version: `2026-04-visible-columns-v3`');
    expect(contributing).toContain('≤2: 15; ≤4: 13; ≤6: 11; ≤8: 8; >8: 5');
    expect(contributing).toContain('≤$80 10; ≤$120 8; ≤$180 6; ≤$260 4; ≤$350 2; higher 1; unknown 4');
    expect(contributing).toContain('≥8% 15; ≥5% 13; ≥3% 10; ≥1% 6; lower 1');
    expect(contributing).toContain('the final score is `raw / 90 × 100`');
    expect(contributing).toContain('An inactive card subtracts 28 raw points.');
    expect(contributing).toContain('`floor(N × 0.25)` are 🔴 Avoid, the rows up to `floor(N × 0.5)` are 🟡 Situational');
  });

  it('links to the scoring workflow from the frontend README instead of restating it', () => {
    const readme = read('frontend/README.md');
    expect(readme).toContain('[CONTRIBUTING.md](../CONTRIBUTING.md#score-sync-workflow)');
    expect(readme).not.toContain('That same script also refreshes the generated snapshot blocks');
    expect(readme).not.toContain('Security headers for the exported site should be configured at the hosting layer');
    expect(contributing).not.toContain('hardcoded `ogImageVersion` in `frontend/src/app/docs/[slug]/page.tsx`');
  });
});

describe('site disclosures', () => {
  it('keeps every source, disclosure and affiliate statement on About and Data Sources', () => {
    const about = read('docs/site/ABOUT.md');
    const sources = read('docs/site/DATA_SOURCES.md');

    for (const statement of [
      'Some "visit site" links may be affiliate links.',
      'Each one is marked "paid link".',
      'a paid placement is labelled "Sponsor"',
      'Product link clicks are `product_click` events',
      'Google Analytics sets cookies. We send no identifier of our own.',
      'Security contact: [security.txt](/.well-known/security.txt).',
      '**GitHub API**', '**WalletBeat**', '**Security audits**', '**Official vendor pages**',
      '**DefiLlama**', '**PerpDexList**', '**Our scripts**',
    ]) {
      expect(about).toContain(statement);
    }

    for (const statement of [
      'WalletBeat is MIT licensed.',
      'CC BY 4.0 and is not used here',
      'Snapshot used: commit `82e3036aba53d8dd13a55f42089ba09c44afa8c5`',
      'A link marked "paid link" may pass through the vendor\'s own tracking service.',
      'WalletScrutiny verdict string and link only.',
      'If a link ever has a commercial relationship, we disclose it on the page.',
    ]) {
      expect(sources).toContain(statement);
    }
  });
});
