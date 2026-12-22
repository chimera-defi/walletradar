import { createRequire } from 'node:module';
import { expect, test, vi } from 'vitest';

vi.mock('../frontend/src/lib/outbound-links.json', () => ({ default: {
  'bitpay.com': { vendor: 'BitPay', link: 'https://tracking.example/bitpay' },
} }));

import { EnhancedMarkdownRenderer } from '../frontend/src/components/EnhancedMarkdownRenderer';

const frontendRequire = createRequire(new URL('../frontend/package.json', import.meta.url));
const React = frontendRequire('react');
const { renderToStaticMarkup } = frontendRequire('react-dom/server');

test('a paid comparison-table row is sponsored, labelled and disclosed', () => {
  const rows = [
    '| [**BitPay**](https://bitpay.com/) | 82 |',
    '| [**CoinGate**](https://coingate.com/) | 80 |',
    '| [**Flexa**](https://flexa.co/) | 88 |',
    '| [**NOWPayments**](https://nowpayments.io/) | 85 |',
  ];
  const content = [
    '# QR Payment Crypto Providers Comparison',
    '',
    '## Complete QR Payment Comparison',
    '',
    '| Provider | Score |',
    '|----------|-------|',
    ...rows,
  ].join('\n');

  const html = renderToStaticMarkup(React.createElement(EnhancedMarkdownRenderer, { content }));

  expect(html).toContain('href="https://tracking.example/bitpay"');
  expect(html).toContain('rel="sponsored noopener"');
  expect(html).toContain('paid link');
  expect(html).toContain('may earn a commission');
});
