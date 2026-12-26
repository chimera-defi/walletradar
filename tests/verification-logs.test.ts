import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const root = path.resolve(__dirname, '..');
const read = (file: string) => fs.readFileSync(path.join(root, file), 'utf8');

describe('hardware and QR verification logs', () => {
  it('keeps moved work-log sections in docs/verification word for word', () => {
    const hw = read('docs/verification/HARDWARE_WALLETS.md');
    expect(hw).toContain('## Re-check 2026-12-05');
    expect(hw).toContain('## Recheck log (2026-10-17, pass 3)');
    expect(hw).toContain('## Fact check 2026-12-24');
    expect(hw).toContain('## Re-check 2026-12-25');
    expect(hw).toContain('Research covered 44 hardware rows (77 field checks).');
    expect(hw).toContain('No table value changed. Holiday sale prices were not applied.');

    const qr = read('docs/verification/QR_PAYMENTS.md');
    expect(qr).toContain('## Re-check 2026-12-05');
    expect(qr).toContain('## Recheck log (2026-10-17, pass 3)');
    expect(qr).toContain('## Fact check 2026-12-24');
    expect(qr).toContain('## Fact check 2026-12-25');
    expect(qr).toContain('Research covered 8 QR provider rows (24 field checks).');
    expect(qr).toContain('CoinGate\'s settlement time was "Same day"');
  });

  it('removes work-log sections from the published pages', () => {
    const hw = read('data/tables/HARDWARE_WALLETS_DETAILS.md');
    expect(hw).not.toContain('## Re-check 2026-12-05');
    expect(hw).not.toContain('## Recheck log (2026-10-17, pass 3)');
    expect(hw).not.toContain('## Fact check 2026-12-24');
    expect(hw).not.toContain('## Re-check 2026-12-25');
    expect(hw).not.toContain('Research covered 44 hardware rows');
    expect(hw).not.toContain('`frontend/src/lib/scoring.js`');

    const qr = read('data/tables/QR_PAYMENTS_DETAILS.md');
    expect(qr).not.toContain('## Re-check 2026-12-05');
    expect(qr).not.toContain('## Recheck log (2026-10-17, pass 3)');
    expect(qr).not.toContain('## Fact check 2026-12-24');
    expect(qr).not.toContain('## Fact check 2026-12-25');
    expect(qr).not.toContain('**Verification Notes:**');
    expect(qr).not.toContain('no script computes QR scores');
  });

  it('keeps generated score markers and removes emoji from headings', () => {
    const hw = read('data/tables/HARDWARE_WALLETS_DETAILS.md');
    expect(hw).toContain('<!-- GENERATED_HARDWARE_SNAPSHOT_START -->');
    expect(hw).toContain('<!-- GENERATED_HARDWARE_SNAPSHOT_END -->');
    expect(hw).toContain('<!-- GENERATED_HARDWARE_COMPANIES_START -->');
    expect(hw).toContain('<!-- GENERATED_HARDWARE_COMPANIES_END -->');
    for (const heading of ['## Quick Recommendations', '## Security Deep Dive', '## Scoring Methodology', '## Why Look Beyond Ledger?', '## Ledger Migration', '### Wallets to Avoid or Use with Caution']) {
      expect(hw).toContain(heading);
    }
    expect(hw).not.toMatch(/^#{1,6} .*[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/mu);

    const qr = read('data/tables/QR_PAYMENTS_DETAILS.md');
    for (const heading of ['## Fee Structure Analysis', '## QR Payment Technology', '## Developer Experience (DX)', '## Recommendation Guide', '## Implementation Checklist']) {
      expect(qr).toContain(heading);
    }
    expect(qr).not.toMatch(/^#{1,6} .*[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/mu);
  });

  it('updates links to the renamed anchors', () => {
    const files = [
      'data/tables/HARDWARE_WALLETS.md',
      'data/tables/HARDWARE_WALLETS_DETAILS.md',
      'frontend/src/lib/wallet-links.ts',
      'frontend/src/lib/table-header-tooltips.ts',
    ];
    for (const file of files) {
      const content = read(file);
      expect(content).not.toContain('#-scoring-methodology');
      expect(content).not.toContain('#-security-deep-dive');
      expect(content).not.toContain('#-quick-recommendations');
      expect(content).not.toContain('#-why-look-beyond-ledger');
    }
    expect(read('frontend/src/lib/wallet-links.ts')).toContain('/docs/hardware-wallets#scoring-methodology');
    expect(read('frontend/src/lib/table-header-tooltips.ts')).toContain('/docs/hardware-wallets#security-deep-dive');
  });
});
