// @vitest-environment jsdom
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it, beforeEach } from 'vitest';

const layoutPath = path.resolve(__dirname, '../frontend/src/app/layout.tsx');
const layout = fs.readFileSync(layoutPath, 'utf8');
const match = /const themeScript = '([^']*)';/.exec(layout);

function runThemeScript() {
  if (!match) throw new Error('themeScript not found in layout.tsx');
  new Function(match[1])();
}

describe('layout inline theme script', () => {
  beforeEach(() => {
    document.documentElement.classList.remove('dark');
    localStorage.clear();
  });

  it('matches ThemeProvider: only a saved light theme removes the dark class', () => {
    runThemeScript();
    expect(document.documentElement.classList.contains('dark')).toBe(true);

    localStorage.setItem('theme', 'light');
    document.documentElement.classList.add('dark');
    runThemeScript();
    expect(document.documentElement.classList.contains('dark')).toBe(false);

    localStorage.setItem('theme', 'blue');
    runThemeScript();
    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });
});
