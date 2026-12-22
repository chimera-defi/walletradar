import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const hook = path.resolve(__dirname, '../.githooks/pre-push');

function runHook(input: string) {
  return spawnSync('bash', [hook], { input, encoding: 'utf8' });
}

describe('pre-push hook', () => {
  it('blocks a push whose remote ref is main even from a feature branch', () => {
    const result = runHook('refs/heads/feature 1111111 refs/heads/main 0000000\n');

    expect(result.status).not.toBe(0);
    expect(result.stderr).toMatch(/Direct pushes to main are blocked/);
  });

  it('blocks a push to master', () => {
    const result = runHook('refs/heads/feature 1111111 refs/heads/master 0000000\n');

    expect(result.status).not.toBe(0);
    expect(result.stderr).toMatch(/Direct pushes to master are blocked/);
  });

  it('blocks a mixed push when any ref in the same push targets main', () => {
    const result = runHook(
      'refs/heads/feature 1111111 refs/heads/feature 0000000\nrefs/heads/fix 2222222 refs/heads/main 0000000\n',
    );

    expect(result.status).not.toBe(0);
    expect(result.stderr).toMatch(/Direct pushes to main are blocked/);
  });

  it('allows a push to a feature branch', () => {
    const result = runHook('refs/heads/feature 1111111 refs/heads/feature 0000000\n');

    expect(result.status, result.stderr).toBe(0);
  });
});
