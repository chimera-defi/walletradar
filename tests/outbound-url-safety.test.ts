import { describe, expect, it } from 'vitest';
import { resolveOutbound } from '../frontend/src/lib/outbound';

describe('resolveOutbound unsafe schemes', () => {
  it.each([
    'javascript:alert(1)',
    'JaVaScRiPt:alert(1)',
    ' javascript:alert(1)',
    'java\nscript:alert(1)',
    'data:text/html,<script>alert(1)</script>',
    'vbscript:msgbox(1)',
  ])('does not return an unsafe href for %j', (href) => {
    const result = resolveOutbound(href);
    expect(result.href).toBe('');
    expect(result.host).toBe('');
    expect(result.sponsored).toBe(false);
  });

  it.each([
    '//evil.example/',
    ' //evil.example/',
    '/\t/evil.example/',
    '/\\evil.example/',
    '\\\\evil.example/',
  ])('does not return a protocol-relative href for %j', (href) => {
    const result = resolveOutbound(href);
    expect(result.href).toBe('');
    expect(result.host).toBe('');
    expect(result.sponsored).toBe(false);
  });
});
