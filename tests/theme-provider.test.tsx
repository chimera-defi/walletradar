// @vitest-environment jsdom
import { describe, it, expect, afterEach, beforeEach } from 'vitest';
import React from '../frontend/node_modules/react/index.js';
import { createRoot } from '../frontend/node_modules/react-dom/client.js';
import { act } from '../frontend/node_modules/react/index.js';
import { ThemeProvider, useTheme } from '../frontend/src/components/ThemeProvider';

let host: HTMLDivElement | null = null;
let root: ReturnType<typeof createRoot> | null = null;

afterEach(() => {
  act(() => root?.unmount());
  host?.remove();
  host = null;
  root = null;
  document.documentElement.classList.remove('dark');
  window.localStorage.clear();
});

describe('ThemeProvider defaultTheme', () => {
  it('honours defaultTheme when no theme is saved', async () => {
    window.localStorage.clear();
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    let seen: string | null = null;
    const Probe = () => { seen = useTheme().theme; return null; };
    await act(async () => {
      root!.render(React.createElement(ThemeProvider, { defaultTheme: 'light', children: React.createElement(Probe) }));
    });
    expect(seen).toBe('light');
    expect(document.documentElement.classList.contains('dark')).toBe(false);
  });

  it('falls back to defaultTheme when the saved theme is not dark or light', async () => {
    window.localStorage.setItem('theme', 'blue');
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    let seen: string | null = null;
    const Probe = () => { seen = useTheme().theme; return null; };
    await act(async () => {
      root!.render(React.createElement(ThemeProvider, { defaultTheme: 'dark', children: React.createElement(Probe) }));
    });
    expect(seen).toBe('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });

  it('rejects a theme value outside dark or light without persisting it', async () => {
    window.localStorage.clear();
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    let theme = '';
    let setTheme: ((theme: string) => void) | null = null;
    const Probe = () => {
      const ctx = useTheme();
      theme = ctx.theme;
      setTheme = ctx.setTheme as (theme: string) => void;
      return null;
    };
    await act(async () => {
      root!.render(React.createElement(ThemeProvider, { defaultTheme: 'dark', children: React.createElement(Probe) }));
    });
    await act(async () => {
      setTheme!('blue');
    });
    expect(theme).toBe('dark');
    expect(window.localStorage.getItem('theme')).toBeNull();
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    await act(async () => {
      setTheme!('light');
    });
    expect(theme).toBe('light');
    expect(window.localStorage.getItem('theme')).toBe('light');
    expect(document.documentElement.classList.contains('dark')).toBe(false);
  });
});
