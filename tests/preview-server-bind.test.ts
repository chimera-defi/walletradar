import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

describe('local preview server', () => {
  it('binds the static preview to loopback only', () => {
    const pkg = JSON.parse(readFileSync(path.resolve(__dirname, '../frontend/package.json'), 'utf8'));
    expect(pkg.scripts.start).toContain('--bind 127.0.0.1');
  });
});
