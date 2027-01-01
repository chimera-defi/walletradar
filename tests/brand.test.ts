/**
 * Tests for frontend/src/lib/brand.ts.
 * Run with: bunx vitest run tests/brand.test.ts
 *
 * `brand` is resolved once at module load from process.env.NEXT_PUBLIC_*
 * vars. No such vars are set in this environment, so `brand` deterministically
 * falls back to the default 'walletradar' preset (displayName: 'Wallet Radar')
 * for the whole file — assertions below use that concrete literal.
 */
import { describe, it, expect, vi } from 'vitest';
import {
  brand,
  withBrand,
  aboutBrandLabel,
  appendUtm,
  brandFaqText,
} from '../frontend/src/lib/brand';

describe('brand labels', () => {
  it('resolves the default preset and builds withBrand / aboutBrandLabel from it', () => {
    expect(brand.displayName).toBe('Wallet Radar');
    expect(brand.utmSource).toBe('walletradar');
    expect(withBrand('Best Wallets 2026')).toBe('Best Wallets 2026 | Wallet Radar');
    expect(aboutBrandLabel()).toBe('About Wallet Radar');
  });
});

describe('appendUtm', () => {
  it('adds default utm_source/utm_medium but never overwrites an existing utm_source', () => {
    const added = new URL(appendUtm('https://example.com/page'));
    expect(added.searchParams.get('utm_source')).toBe('walletradar');
    expect(added.searchParams.get('utm_medium')).toBe('comparison');
    const kept = new URL(appendUtm('https://example.com/?utm_source=existing'));
    expect(kept.searchParams.get('utm_source')).toBe('existing');
  });

  it('leaves mailto: and unparseable URLs unchanged', () => {
    expect(appendUtm('mailto:test@example.com')).toBe('mailto:test@example.com');
    expect(appendUtm('not-a-url')).toBe('not-a-url');
  });
});

describe('contactEmail', () => {
  it('falls back to the preset when NEXT_PUBLIC_CONTACT_EMAIL can inject mailto recipients or headers', async () => {
    vi.stubEnv('NEXT_PUBLIC_CONTACT_EMAIL', 'support@example.com?cc=attacker@evil.example');
    vi.resetModules();
    const loaded = await import('../frontend/src/lib/brand');
    expect(loaded.brand.contactEmail).toBe('chimera_deFi@protonmail.com');
    vi.unstubAllEnvs();
  });
});

describe('brandFaqText', () => {
  it('substitutes every "Wallet Radar" occurrence and leaves other text unchanged', () => {
    const input = 'Wallet Radar is great. I recommend Wallet Radar to everyone.';
    expect(brandFaqText(input).match(/Wallet Radar/g)?.length).toBe(2);
    expect(brandFaqText('Nothing to replace here.')).toBe('Nothing to replace here.');
  });
});
