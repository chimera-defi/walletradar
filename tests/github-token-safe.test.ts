import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const lib = path.resolve(__dirname, '../scripts/lib/github-refresh.sh');
const safe = (token: string) => {
  try {
    execFileSync('bash', ['-c', 'source "$1"; gh_token_safe "$2"', 'bash', lib, token]);
    return true;
  } catch {
    return false;
  }
};

describe('gh_token_safe', () => {
  it('accepts classic and dotted Actions tokens', () => {
    expect(safe('ghs_abc123XYZ')).toBe(true);
    expect(safe('ghs_123_eyJh.eyJp.c2ln-_x')).toBe(true);
  });

  it('rejects anything that could break out of the quoted curl header', () => {
    for (const token of ['a"b', 'a\\b', 'a\nb', 'a b']) expect(safe(token)).toBe(false);
  });
});
