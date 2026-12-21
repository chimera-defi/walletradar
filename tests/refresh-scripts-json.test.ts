import { describe, expect, it } from 'vitest';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const root = path.resolve(__dirname, '..');

function fakeBin(curlScript: string) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'walletradar-refresh-test-'));
  const bin = path.join(dir, 'bin');
  fs.mkdirSync(bin);
  fs.writeFileSync(path.join(bin, 'curl'), curlScript, { mode: 0o755 });
  fs.writeFileSync(path.join(bin, 'sleep'), '#!/bin/sh\nexit 0\n', { mode: 0o755 });
  return bin;
}

function runRefresh(script: string, bin: string, extraEnv: NodeJS.ProcessEnv = {}) {
  return spawnSync('bash', [script, '--json'], {
    cwd: root,
    encoding: 'utf8',
    env: {
      ...process.env,
      ...extraEnv,
      PATH: `${bin}:${process.env.PATH}`,
      GITHUB_TOKEN: '',
      GH_TOKEN: '',
    },
  });
}

const emptyCurl = '#!/bin/sh\nexit 0\n';
const malformedDateCurl = `#!/bin/sh
for arg in "$@"; do last=$arg; done
case "$last" in
  *.atom) printf '<feed><updated>not-a-date</updated></feed>\\n' ;;
esac
exit 0
`;

describe('GitHub refresh JSON edge cases', () => {
  it('keeps JSON parseable when the API and fallbacks return nothing', () => {
    const bin = fakeBin(emptyCurl);

    const software = runRefresh('scripts/refresh-github-data.sh', bin, { REPO_FILTER: 'RabbyHub/Rabby' });
    expect(software.status).toBe(0);
    const softwareJson = JSON.parse(software.stdout);
    expect(softwareJson.wallets).toHaveLength(1);
    expect(softwareJson.wallets[0]).toMatchObject({
      wallet: 'Rabby',
      lastCommit: 'Unknown',
      daysAgo: null,
      stars: '?',
      issues: '?',
      license: '?',
    });

    const hardware = runRefresh('scripts/refresh-hardware-wallet-data.sh', bin);
    expect(hardware.status).toBe(0);
    const hardwareJson = JSON.parse(hardware.stdout);
    expect(hardwareJson.wallets.length).toBeGreaterThan(0);
    expect(hardwareJson.wallets[0]).toMatchObject({
      lastCommit: 'Unknown',
      daysAgo: null,
      stars: null,
      issues: null,
      status: '?',
    });
  }, 20000);

  it('parses the HTML fallback counts when the API is rate limited', () => {
    const scrapeCurl = `#!/bin/sh
url=''
for arg in "$@"; do url=$arg; done
case "$url" in
  https://api.github.com/*) printf '{"message":"API rate limit exceeded"}\\n' ;;
  https://r.jina.ai/http://github.com/*/issues*) printf 'Open 34 issues\\n' ;;
  https://r.jina.ai/http://github.com/*) printf 'Star 1.2k followers\\n' ;;
esac
exit 0
`;
    const bin = fakeBin(scrapeCurl);
    const result = runRefresh('scripts/refresh-hardware-wallet-data.sh', bin);
    expect(result.status).toBe(0);
    const data = JSON.parse(result.stdout);
    expect(data.wallets[0]).toMatchObject({ stars: 1200, issues: 34, ratio: '2.8%' });
  }, 20000);

  it('treats a malformed upstream commit date as unknown instead of exiting mid-document', () => {
    const bin = fakeBin(malformedDateCurl);
    const result = runRefresh('scripts/refresh-github-data.sh', bin, { REPO_FILTER: 'RabbyHub/Rabby' });
    expect(result.status).toBe(0);
    const data = JSON.parse(result.stdout);
    expect(data.wallets[0].lastCommit).toBe('Unknown');
    expect(data.wallets[0].daysAgo).toBeNull();
  });
});
