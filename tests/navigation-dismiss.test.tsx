// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest';
import React from '../frontend/node_modules/react/index.js';
import { createRoot } from '../frontend/node_modules/react-dom/client.js';
import { act } from '../frontend/node_modules/react/index.js';
import { Navigation } from '../frontend/src/components/Navigation';
import { ThemeProvider } from '../frontend/src/components/ThemeProvider';

vi.mock('../frontend/node_modules/next/navigation.js', () => ({ usePathname: () => '/docs/software-wallets', useRouter: () => ({ push: vi.fn() }) }));
vi.mock('../frontend/node_modules/next/link.js', () => ({ default: (props: any) => React.createElement('a', props) }));

afterEach(() => { vi.restoreAllMocks(); document.body.innerHTML = ''; });

describe('mobile menu dismissal', () => {
  it('closes when a header link outside the mobile nav items is clicked', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({ ok: true, json: async () => [] } as Response);
    const host = document.createElement('div');
    document.body.appendChild(host);
    const root = createRoot(host);
    await act(async () => {
      root.render(React.createElement(ThemeProvider, { defaultTheme: 'dark' }, React.createElement(Navigation)));
    });
    const toggle = document.querySelector('button[aria-label="Toggle menu"]') as HTMLButtonElement;
    await act(async () => { toggle.click(); });
    expect(document.getElementById('mobile-menu')).not.toBeNull();
    const logo = Array.from(document.querySelectorAll('a[href="/"]'))[0] as HTMLAnchorElement;
    await act(async () => { logo.click(); });
    expect(document.getElementById('mobile-menu')).toBeNull();
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
  });
});
