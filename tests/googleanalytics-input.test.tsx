// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React from '../frontend/node_modules/react/index.js';
import { createRoot } from '../frontend/node_modules/react-dom/client.js';
import { act } from '../frontend/node_modules/react/index.js';
import { GoogleAnalytics } from '../frontend/src/components/GoogleAnalytics';

const hoisted = vi.hoisted(() => {
  let p = '/a';
  return { get p() { return p; }, setP(v: string) { p = v; } };
});

vi.mock('../frontend/node_modules/next/navigation.js', () => ({
  usePathname: () => hoisted.p,
}));

let host: HTMLDivElement | null = null;
let root: ReturnType<typeof createRoot> | null = null;

beforeEach(() => {
  (window as any).gtag = vi.fn();
  (window as any).dataLayer = [];
});
afterEach(() => { act(() => root?.unmount()); host?.remove(); root = null; });

async function mountAndNav(paths: string[]) {
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
  await act(async () => { root!.render(React.createElement(GoogleAnalytics)); });
  for (const path of paths) {
    hoisted.setP(path);
    await act(async () => { root!.render(React.createElement(GoogleAnalytics)); });
  }
  return (window as any).gtag as ReturnType<typeof vi.fn>;
}

describe('GoogleAnalytics path validation', () => {
  it('forwards safe navigations verbatim and drops unsafe pathnames', async () => {
    const gtag = await mountAndNav(['/b']);
    hoisted.setP('/c');
    await act(async () => { root!.render(React.createElement(GoogleAnalytics)); });
    const calls = gtag.mock.calls as any[][];
    expect(calls.map((c) => c[2]?.page_path)).toEqual(['/b', '/c']);
  });

  it('never forwards HTML, control chars, raw ampersands or malformed percent-encoding', async () => {
    const gtag = await mountAndNav([
      "/wallets/<img src=x onerror=alert(1)>",
      "/x&uip=0&_ee=x",
      "/%zz",
      "/a b\tc",
      "/" + 'x'.repeat(3000),
      "/%ff%fe",
    ]);
    expect(gtag).not.toHaveBeenCalled();
    expect((window as any).dataLayer).toEqual([]);
  });

  it('still reports a safe navigation after dropping unsafe ones', async () => {
    const gtag = await mountAndNav(['/<script>', '/wallets/ledger']);
    const calls = gtag.mock.calls as any[][];
    expect(calls.map((c) => c[2]?.page_path)).toEqual(['/wallets/ledger']);
  });
});
