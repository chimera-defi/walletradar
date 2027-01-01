import { createRequire } from 'node:module';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';

const root = join(__dirname, '..');

describe('ComparisonTool GitHub link safety', () => {
  it('does not render an anchor for an unsafe GitHub URL', async () => {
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
            chains: { evm: true, bitcoin: false, solana: false, move: false, cosmos: false, polkadot: false, starknet: false, other: false, raw: '' },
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
            github: 'javascript:alert(1)',
            scoreBreakdown: [],
          }],
          allWallets: [],
          onRemove: () => {},
          onClear: () => {},
          onAdd: () => {},
        })
      );
      expect(html).not.toContain('javascript:');
    } finally {
      cwd.mockRestore();
    }
  });
});
