import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const root = path.resolve(__dirname, '..');

describe('wallet-data prototype-chain lookups', () => {
  it('does not read Object.prototype members as hardware companies or row attributes', async () => {
    const dir = mkdtempSync(path.join(tmpdir(), 'wr-prototype-'));
    const cwd = process.cwd();
    try {
      mkdirSync(path.join(dir, 'frontend'), { recursive: true });
      mkdirSync(path.join(dir, 'data', 'tables'), { recursive: true });
      const hardware = readFileSync(path.join(root, 'data/tables/HARDWARE_WALLETS.md'), 'utf8')
        .replace('[**Keystone 3 Pro**]', '[**constructor**]', 1);
      writeFileSync(path.join(dir, 'data/tables/HARDWARE_WALLETS.md'), hardware);
      copyFileSync(path.join(root, 'data/tables/SOFTWARE_WALLETS.md'), path.join(dir, 'data/tables/SOFTWARE_WALLETS.md'));
      const software = readFileSync(path.join(dir, 'data/tables/SOFTWARE_WALLETS.md'), 'utf8')
        .replace('[**Rabby**]', '[**constructor**]', 1);
      writeFileSync(path.join(dir, 'data/tables/SOFTWARE_WALLETS.md'), software);
      copyFileSync(path.join(root, 'data/attributes.json'), path.join(dir, 'data/attributes.json'));
      process.chdir(path.join(dir, 'frontend'));

      const mod = await import('../frontend/src/lib/wallet-data');
      const companies = mod.getHardwareWalletCompanies();
      expect(companies.find(c => c.name === 'constructor')?.walletCount).toBe(1);
      expect(mod.parseSoftwareWallets().find(w => w.name === 'constructor')?.attributes).toBeUndefined();
    } finally {
      process.chdir(cwd);
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
