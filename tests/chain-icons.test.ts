import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';

const root = join(__dirname, '..');
const tables = join(root, 'data', 'tables');

describe('chain icons', () => {
  it('has a file in frontend/public for every icon the tables use', () => {
    const icons = new Set(
      readdirSync(tables)
        .filter((name) => name.endsWith('.md'))
        .flatMap((name) => readFileSync(join(tables, name), 'utf8').match(/\/chains\/[\w-]+\.\w+/g) ?? [])
    );

    expect(icons.size).toBeGreaterThan(0);
    expect([...icons].filter((icon) => !existsSync(join(root, 'frontend', 'public', icon)))).toEqual([]);
  });

  it('labels the other-chains marker as Other instead of a bare plus', async () => {
    const frontendRequire = createRequire(new URL('../frontend/package.json', import.meta.url));
    const React = frontendRequire('react');
    const { renderToStaticMarkup } = frontendRequire('react-dom/server');
    const cwd = vi.spyOn(process, 'cwd').mockReturnValue(join(root, 'frontend'));
    vi.resetModules();
    try {
      const { ChainIcons } = await import('../frontend/src/components/WalletBadges');
      const html = renderToStaticMarkup(
        React.createElement(ChainIcons, {
          chains: {
            evm: true,
            bitcoin: false,
            solana: false,
            move: false,
            cosmos: false,
            polkadot: false,
            starknet: false,
            other: true,
            raw: '',
          },
        })
      );
      expect(html).toContain('>Other</span>');
      expect(html).not.toMatch(/>\+<\/span>/);
    } finally {
      cwd.mockRestore();
    }
  });

  it('labels the other-chains marker as Other in the comparison table', async () => {
    const frontendRequire = createRequire(new URL('../frontend/package.json', import.meta.url));
    const React = frontendRequire('react');
    const { renderToStaticMarkup } = frontendRequire('react-dom/server');
    const cwd = vi.spyOn(process, 'cwd').mockReturnValue(join(root, 'frontend'));
    vi.resetModules();
    try {
      const { ComparisonTool } = await import('../frontend/src/components/ComparisonTool');
      const html = renderToStaticMarkup(
        React.createElement(ComparisonTool, {
          type: 'software',
          selectedWallets: [{
            id: 'trust',
            name: 'Trust',
            score: 80,
            recommendation: 'recommended',
            bestFor: 'Mobile',
            chains: { evm: true, bitcoin: false, solana: false, move: false, cosmos: false, polkadot: false, starknet: false, other: true, raw: '' },
            devices: { mobile: true, browser: true, desktop: false, web: false },
            licenseType: 'MIT',
            license: 'open',
            audits: 'recent',
            funding: 'self',
            fundingSource: 'self',
            txSimulation: true,
            scamAlerts: 'basic',
            rpc: 'full',
            testnets: true,
            accountTypes: ['EOA'],
            ensNaming: 'full',
            hardwareSupport: 'full',
            active: 'active',
            releasesPerMonth: 1,
            github: null,
            scoreBreakdown: [],
          }],
          allWallets: [],
          onRemove: () => {},
          onClear: () => {},
          onAdd: () => {},
        })
      );
      expect(html).toContain('>Other</span>');
      expect(html).not.toMatch(/>\+<\/span>/);
    } finally {
      cwd.mockRestore();
    }
  });
});
