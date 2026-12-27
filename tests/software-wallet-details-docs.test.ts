import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { getHeaderTooltipLink } from '../frontend/src/lib/table-header-tooltips';

const root = path.resolve(__dirname, '..');
const details = fs.readFileSync(path.join(root, 'data/tables/SOFTWARE_WALLETS_DETAILS.md'), 'utf8');
const verification = fs.readFileSync(path.join(root, 'docs/verification/SOFTWARE_WALLETS.md'), 'utf8');

describe('software wallet details page cleanup', () => {
  it('replaces the three repeated notes with one plain sentence and keeps the generated snapshot markers', () => {
    expect(details).toContain("> The snapshot below mirrors the main comparison table's order and scores; use the main table for current values.");
    expect(details).not.toContain('Source of truth note');
    expect(details).not.toContain('**TL;DR:**');
    expect(details).toContain('<!-- GENERATED_SOFTWARE_SNAPSHOT_START -->');
    expect(details).toContain('<!-- GENERATED_SOFTWARE_SNAPSHOT_END -->');
  });

  it('drops the hand-written table of contents and moves work logs to the verification folder', () => {
    expect(details).not.toContain('## Table of Contents');
    expect(details).not.toContain('## Re-check 2026-12-05');
    expect(details).not.toContain('## Fact check 2026-12-24');
    expect(details).not.toContain('## Recheck log (2026-10-17)');
    expect(details).not.toContain('_Vendor re-check 2026-12-25:');
    expect(details).not.toContain('*Last updated: October 17, 2026');
    expect(verification).toContain('## Re-check 2026-12-05');
    expect(verification).toContain('## Fact check 2026-12-24');
    expect(verification).toContain('## Recheck log (2026-10-17)');
    expect(verification).toContain('_Vendor re-check 2026-12-25:');
    expect(verification).toContain('*Last updated: October 17, 2026');
  });

  it('states columns that barely differ as one sentence instead', () => {
    const headers = details.split('\n').filter((line) => line.startsWith('| Wallet |'));
    for (const column of ['MPC', 'L2 ENS', 'Custom Domains', 'EIP-712', 'EIP-2612', 'Typed Data']) {
      expect(headers.filter((line) => line.includes(`| ${column} |`))).toEqual([]);
    }
    expect(details).toContain('None of these wallets offers MPC');
    expect(details).toContain('Only Coinbase resolves custom domains (cb.id).');
    expect(details).toContain('All of them sign `eth_signTypedData` v4.');
  });

  it('keeps emoji out of headings and updates links to the new anchors', () => {
    const headings = details.split('\n').filter((line) => /^#{1,6}\s/.test(line));
    expect(headings.filter((line) => /\p{Extended_Pictographic}/u.test(line))).toEqual([]);
    expect(details).toContain('[EIP Support](#eip-support-matrix)');
    expect(details).toContain('[Security Features](#security-features-tx-simulation--scam-protection)');
    expect(getHeaderTooltipLink('Audits', 'software')).toBe('/docs/software-wallets#security-audits-from-walletbeat--github');
    expect(getHeaderTooltipLink('Chains', 'software')).toBe('/docs/software-wallets#eip-support-matrix');
    expect(getHeaderTooltipLink('Devices', 'software')).toBe('/docs/software-wallets#mobile-deep-linking--integration');
  });
});
