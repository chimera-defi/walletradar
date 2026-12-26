import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = join(__dirname, '..');
const read = (file: string) => readFileSync(join(root, file), 'utf8');

describe('card and ramp verification work-logs', () => {
  it('keeps work-log sections out of the published card and ramp pages', () => {
    for (const file of ['data/tables/CRYPTO_CARDS.md', 'data/tables/CRYPTO_CARDS_DETAILS.md']) {
      const content = read(file);
      expect(content, file).not.toMatch(/^#{1,6} (Changelog|Vendor re-verification|Market sweep|Re-check|Recheck|Verification Log|Fact check)/m);
    }
    for (const file of ['data/tables/RAMPS.md', 'data/tables/RAMPS_DETAILS.md']) {
      const content = read(file);
      expect(content, file).not.toMatch(/^#{1,6} (Ramps URL Verification|Verification status by provider|Re-check|Fact check)/m);
    }
  });

  it('stores the moved work-logs word for word under docs/verification', () => {
    const cards = read('docs/verification/CRYPTO_CARDS.md');
    expect(cards).toContain('### Changelog');
    expect(cards).toContain('## Vendor re-verification (2026-12-25)');
    expect(cards).toContain('## Re-check 2026-12-11');
    expect(cards).toContain('### Fact check 2026-12-24');
    expect(cards).toContain('## Verification Log (October 2026)');
    expect(cards).toContain('### Custody');

    const ramps = read('docs/verification/RAMPS.md');
    expect(ramps).toContain('### Ramps URL Verification (Automated)');
    expect(ramps).toContain('## Re-check 2026-12-05');
    expect(ramps).toContain('## Verification status by provider (2026-10-15)');
    expect(ramps).toContain('## Fact check 2026-12-24');
  });

  it('keeps reader facts, markers, plain headings and updated anchors on the published pages', () => {
    const cards = read('data/tables/CRYPTO_CARDS.md');
    expect(cards).toContain('*Official card terms not fully retrievable; each card\'s issuer, key-holder and source are in the detailed reviews.');
    expect(cards).not.toContain('#verification-log-october-2026');
    expect(cards).not.toContain('#re-check-2026-12-11');

    const details = read('data/tables/CRYPTO_CARDS_DETAILS.md');
    expect(details).toContain('<!-- GENERATED_CARDS_SNAPSHOT_START -->');
    expect(details).toContain('<!-- GENERATED_CARDS_SNAPSHOT_END -->');
    expect(details).toContain('### Custody by Card');
    expect(details).not.toMatch(/^#{1,6} .*[^\x00-\x7F]/m);

    const ramps = read('data/tables/RAMPS.md');
    expect(ramps).toContain('> **‡ UNVERIFIED:** the cell was not confirmed from a primary source on 2026-10-15. It still feeds the generated score.');
    expect(ramps).not.toContain('#verification-status-by-provider-2026-10-15');

    const rampsDetails = read('data/tables/RAMPS_DETAILS.md');
    expect(rampsDetails).toContain('## Fee Structure Analysis');
    expect(rampsDetails).not.toMatch(/^#{1,6} .*[^\x00-\x7F]/m);

    const tooltips = read('frontend/src/lib/table-header-tooltips.ts');
    expect(tooltips).toContain("coverage: '/docs/ramps#fee-structure-analysis'");
    expect(tooltips).not.toContain('#-fee-structure-analysis');
  });
});
