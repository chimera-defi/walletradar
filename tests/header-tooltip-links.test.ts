import fs from 'fs';
import path from 'path';
import { describe, expect, it } from 'vitest';
import { buildAnchorMap } from '../frontend/src/lib/markdown-links';
import { getHeaderTooltipLink } from '../frontend/src/lib/table-header-tooltips';

const ROOT = path.resolve(__dirname, '..');
const DOC_FILES = {
  software: ['data/tables/SOFTWARE_WALLETS_DETAILS.md', 'CONTRIBUTING.md'],
  hardware: ['data/tables/HARDWARE_WALLETS_DETAILS.md'],
  cards: ['data/tables/CRYPTO_CARDS_DETAILS.md'],
  ramps: ['data/tables/RAMPS_DETAILS.md'],
} as const;

const HEADERS = {
  software: ['Score', 'Rec', 'Audits', 'Chains', 'Devices', 'Account', 'ENS'],
  hardware: ['Score', 'Rec', 'Air Gap', 'Open Source', 'Secure Element', 'Founded', 'Funding'],
  cards: ['Score', 'Rec', 'Type', 'Custody', 'Cashback', 'Annual Fee', 'FX Fee', 'Region'],
  ramps: ['Score', 'Rec', 'Provider', 'Fee Model', 'Dev UX', 'Founded', 'Funding'],
} as const;

describe('table header tooltip links', () => {
  it('every header link points at an existing heading anchor on the rendered docs page', () => {
    const missing: string[] = [];
    for (const [type, headers] of Object.entries(HEADERS) as [keyof typeof HEADERS, string[]][]) {
      const anchors = new Set<string>();
      for (const file of DOC_FILES[type]) {
        const markdown = fs.readFileSync(path.join(ROOT, file), 'utf8').replace(/^---[\s\S]*?---/, '');
        for (const id of buildAnchorMap(markdown).values()) anchors.add(id);
      }
      for (const header of headers) {
        const link = getHeaderTooltipLink(header, type);
        const hash = link.split('#')[1];
        if (!hash || !anchors.has(hash)) missing.push(`${type}:${header} -> ${link}`);
      }
    }
    expect(missing).toEqual([]);
  });
});
