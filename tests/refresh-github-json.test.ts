import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const script = path.resolve(__dirname, '../scripts/refresh-github-data.sh');
const maliciousTag = 'v1" , "injected": true, "x":"';

describe('refresh-github-data JSON output', () => {
  it('escapes network-controlled release tags into valid JSON', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'refresh-'));
    const bin = path.join(dir, 'bin');
    fs.mkdirSync(bin);
    const fakeCurl = path.join(bin, 'curl');
    const release = JSON.stringify({ tag_name: maliciousTag, published_at: '2026-12-01T00:00:00Z' });
    fs.writeFileSync(fakeCurl, `#!/bin/bash
for arg in "$@"; do
  case "$arg" in
    *releases/latest*) printf '%s\\n%s' '${release.replace(/'/g, "'\\''")}' '200'; exit 0 ;;
    *commits*) echo '[{"commit":{"committer":{"date":"2026-12-01T00:00:00Z"}}}]'; exit 0 ;;
    *api.github.com/repos/*) echo '{"stargazers_count":5,"open_issues_count":1,"license":{"spdx_id":"MIT"},"archived":false,"pushed_at":"2026-12-01T00:00:00Z"}'; exit 0 ;;
  esac
done
echo '{}'
`);
    fs.chmodSync(fakeCurl, 0o755);
    const result = spawnSync('bash', [script, '--json'], {
      encoding: 'utf8',
      env: { ...process.env, PATH: `${bin}:${process.env.PATH}`, REPO_FILTER: 'RabbyHub/Rabby', GITHUB_TOKEN: '', GH_TOKEN: '' },
    });
    expect(result.status, result.stderr).toBe(0);
    const parsed = JSON.parse(result.stdout);
    expect(parsed.wallets).toHaveLength(1);
    expect(parsed.wallets[0].lastRelease).toBe(maliciousTag);
    fs.rmSync(dir, { recursive: true, force: true });
  });
});
