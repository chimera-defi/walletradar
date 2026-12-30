import fs from 'fs';
import path from 'path';
import { describe, expect, it } from 'vitest';

const read = (file: string) => fs.readFileSync(path.resolve(__dirname, '../articles', file), 'utf8');

describe('short article line edits', () => {
  it('removes filler openings and sales phrasing', () => {
    expect(read('hyperliquid-vs-lighter-vs-aster-vs-dydx.md')).not.toContain('For traders choosing a perp DEX.');
    expect(read('metamask-vs-rainbow.md')).not.toContain('For anyone choosing an everyday Ethereum wallet.');
    expect(read('trust-wallet-vs-rabby.md')).not.toContain('For anyone choosing between Trust Wallet and Rabby.');
    expect(read('wallet-security-report-2026.md')).not.toContain('For anyone comparing wallet security claims.');
    expect(read('wallet-setup-guide.md')).not.toContain('For anyone setting up their first crypto wallet.');
    expect(read('trezor-vs-ledger.md')).not.toContain('Want a cheaper Trezor?');
    expect(read('best-crypto-card.md')).not.toContain('strong rewards');
  });

  it('keeps verdicts aligned with the scores in each table', () => {
    expect(read('metamask-vs-rainbow.md')).toContain('**MetaMask (87/100)** is the pick: it scores higher than Rainbow (69/100)');
    const ethereum = read('best-ethereum-wallet.md');
    expect(ethereum).toContain('- **Highest software table score:** **Ambire (88)**');
    expect(ethereum).toContain('- **Compatibility:** **MetaMask (87)**');
    expect(read('best-crypto-onramp.md')).toContain('- **Highest scores:** **CoinGate (93)**, then **Ramp (87)** and **BitPay (86)**');
  });

  it('turns one-item lists into sentences and keeps Quick Checklists', () => {
    expect(read('metamask-vs-rainbow.md')).toContain('Rainbow has an NFT-friendly interface.');
    expect(read('metamask-vs-rainbow.md')).not.toContain('- **Rainbow:** NFT-friendly interface.');
    expect(read('wallet-setup-guide.md')).toContain('Perform a recovery test using the recorded seed.');
    expect(read('wallet-setup-guide.md')).toContain('Send a small test transaction before large transfers.');
    expect(read('wallet-setup-guide.md')).toContain('Use the vendor website or verified app store listing.');
    expect(read('wallet-setup-guide.md').match(/### Quick Checklist/g)).toHaveLength(2);
  });
});
