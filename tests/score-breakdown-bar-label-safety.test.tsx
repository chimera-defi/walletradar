import { createRequire } from 'node:module';
import { describe, expect, it } from 'vitest';
import { ScoreBreakdownBar, getScoreBreakdownShortLabel } from '../frontend/src/components/ScoreBreakdownBar';

const frontendRequire = createRequire(new URL('../frontend/package.json', import.meta.url));
const React = frontendRequire('react');
const { renderToStaticMarkup } = frontendRequire('react-dom/server');

describe('ScoreBreakdownBar label lookup', () => {
  it('falls back to the literal label for Object.prototype keys', () => {
    expect(getScoreBreakdownShortLabel('constructor')).toBe('constructor');
    expect(getScoreBreakdownShortLabel('__proto__')).toBe('__proto__');
    const html = renderToStaticMarkup(
      React.createElement(ScoreBreakdownBar, {
        showLegend: true,
        breakdown: [{ key: 'k', label: '__proto__', score: 1, max: 2, note: '' }],
      })
    );
    expect(html).toContain('__proto__');
  });
});
