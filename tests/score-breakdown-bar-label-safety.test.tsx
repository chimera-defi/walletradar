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

  it('renders a zero fill instead of NaN widths for non-finite values', () => {
    const html = renderToStaticMarkup(
      React.createElement(ScoreBreakdownBar, {
        showLegend: true,
        breakdown: [
          { key: 'bad-score', label: 'Core Readiness', score: NaN, max: 2, note: '' },
          { key: 'bad-max', label: 'Coverage', score: 1, max: Infinity, note: '' },
        ],
      })
    );
    expect(html).not.toContain('NaN');
    expect(html).not.toContain('Infinity');
    expect(html).toContain('width:0%');
    expect(html).toContain('Core');
  });
});
