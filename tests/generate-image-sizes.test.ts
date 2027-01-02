import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';

const script = path.resolve(__dirname, '../frontend/scripts/generate-image-sizes.js');

const tmpDirs: string[] = [];

afterEach(() => {
  for (const root of tmpDirs.splice(0)) fs.rmSync(root, { recursive: true, force: true });
});

describe('generate-image-sizes validation', () => {
  it('rejects a non-PNG or truncated .png without writing sizes', () => {
    const badIhdrLen = Buffer.alloc(45);
    badIhdrLen.subarray(0, 8).set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    badIhdrLen.writeUInt32BE(999, 8);
    badIhdrLen.write('IHDR', 12, 'latin1');
    badIhdrLen.writeUInt32BE(10, 16);
    badIhdrLen.writeUInt32BE(20, 20);
    badIhdrLen.writeUInt32BE(0, badIhdrLen.length - 12);
    badIhdrLen.write('IEND', badIhdrLen.length - 8, 'latin1');
    badIhdrLen.writeUInt32BE(0, badIhdrLen.length - 4);
    for (const content of [Buffer.from('not a png file but longer than 24 bytes'), Buffer.from([0x89, 0x50, 0x4e, 0x47]), Buffer.from('89504e470d0a1a0a0000000d49484452' + '00'.repeat(17), 'hex'), Buffer.from('89504e470d0a1a0a0000000d494844520000000100000001', 'hex'), Buffer.from('89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c489', 'hex'), badIhdrLen]) {
      const root = fs.mkdtempSync(path.join(os.tmpdir(), 'wr-sizes-'));
      tmpDirs.push(root);
      const frontend = path.join(root, 'frontend');
      fs.mkdirSync(path.join(frontend, 'scripts'), { recursive: true });
      fs.mkdirSync(path.join(frontend, 'public', 'articles'), { recursive: true });
      fs.mkdirSync(path.join(frontend, 'src', 'lib'), { recursive: true });
      fs.copyFileSync(script, path.join(frontend, 'scripts', 'generate-image-sizes.js'));
      fs.writeFileSync(path.join(frontend, 'public', 'articles', 'bad.png'), content);
      const result = spawnSync(process.execPath, [path.join(frontend, 'scripts', 'generate-image-sizes.js')], {
        encoding: 'utf8',
      });
      expect(result.status).not.toBe(0);
      expect(result.stderr).toMatch(/Invalid PNG/);
      expect(fs.existsSync(path.join(frontend, 'src', 'lib', 'article-image-sizes.json'))).toBe(false);
    }
  });

  it('includes a valid PNG whose extension is uppercase', () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'wr-sizes-'));
    tmpDirs.push(root);
    const frontend = path.join(root, 'frontend');
    fs.mkdirSync(path.join(frontend, 'scripts'), { recursive: true });
    fs.mkdirSync(path.join(frontend, 'public', 'articles'), { recursive: true });
    fs.mkdirSync(path.join(frontend, 'src', 'lib'), { recursive: true });
    fs.copyFileSync(script, path.join(frontend, 'scripts', 'generate-image-sizes.js'));
    const png = Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
      'base64'
    );
    fs.writeFileSync(path.join(frontend, 'public', 'articles', 'UPPER.PNG'), png);
    const result = spawnSync(process.execPath, [path.join(frontend, 'scripts', 'generate-image-sizes.js')], {
      encoding: 'utf8',
    });
    expect(result.status).toBe(0);
    const manifest = JSON.parse(fs.readFileSync(path.join(frontend, 'src', 'lib', 'article-image-sizes.json'), 'utf8'));
    expect(manifest).toEqual({ '/articles/UPPER.PNG': { width: 1, height: 1 } });
  });

  it('rejects a 33-byte IHDR-only file whose padding spells IEND', () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'wr-sizes-'));
    tmpDirs.push(root);
    const frontend = path.join(root, 'frontend');
    fs.mkdirSync(path.join(frontend, 'scripts'), { recursive: true });
    fs.mkdirSync(path.join(frontend, 'public', 'articles'), { recursive: true });
    fs.mkdirSync(path.join(frontend, 'src', 'lib'), { recursive: true });
    fs.copyFileSync(script, path.join(frontend, 'scripts', 'generate-image-sizes.js'));
    const truncated = Buffer.alloc(33);
    truncated.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    truncated.writeUInt32BE(13, 8);
    truncated.write('IHDR', 12, 'latin1');
    truncated.writeUInt32BE(10, 16);
    truncated.writeUInt32BE(20, 20);
    truncated.write('IEND', 25, 'latin1');
    fs.writeFileSync(path.join(frontend, 'public', 'articles', 'truncated.png'), truncated);
    const result = spawnSync(process.execPath, [path.join(frontend, 'scripts', 'generate-image-sizes.js')], {
      encoding: 'utf8',
    });
    expect(result.status).not.toBe(0);
    expect(result.stderr).toMatch(/Invalid PNG/);
    expect(fs.existsSync(path.join(frontend, 'src', 'lib', 'article-image-sizes.json'))).toBe(false);
  });

  it('rejects a PNG whose IHDR CRC does not match its header bytes', () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'wr-sizes-'));
    tmpDirs.push(root);
    const frontend = path.join(root, 'frontend');
    fs.mkdirSync(path.join(frontend, 'scripts'), { recursive: true });
    fs.mkdirSync(path.join(frontend, 'public', 'articles'), { recursive: true });
    fs.mkdirSync(path.join(frontend, 'src', 'lib'), { recursive: true });
    fs.copyFileSync(script, path.join(frontend, 'scripts', 'generate-image-sizes.js'));
    fs.writeFileSync(
      path.join(frontend, 'public', 'articles', 'badcrc.png'),
      Buffer.from(
        'iVBORw0KGgoAAAANSUhEUv//AAQAAAAECAYAAACp8Z5+AAAADElEQVR4nGNgoBAAAABBAAEWiOBiAAAAAElFTkSuQmCC',
        'base64'
      )
    );
    const result = spawnSync(process.execPath, [path.join(frontend, 'scripts', 'generate-image-sizes.js')], {
      encoding: 'utf8',
    });
    expect(result.status).not.toBe(0);
    expect(result.stderr).toMatch(/Invalid PNG/);
    expect(fs.existsSync(path.join(frontend, 'src', 'lib', 'article-image-sizes.json'))).toBe(false);
  });

  it('rejects an IHDR+IEND file with no IDAT chunk', () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'wr-sizes-'));
    tmpDirs.push(root);
    const frontend = path.join(root, 'frontend');
    fs.mkdirSync(path.join(frontend, 'scripts'), { recursive: true });
    fs.mkdirSync(path.join(frontend, 'public', 'articles'), { recursive: true });
    fs.mkdirSync(path.join(frontend, 'src', 'lib'), { recursive: true });
    fs.copyFileSync(script, path.join(frontend, 'scripts', 'generate-image-sizes.js'));
    const noIdat = Buffer.alloc(45);
    noIdat.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    noIdat.writeUInt32BE(13, 8);
    noIdat.write('IHDR', 12, 'latin1');
    noIdat.writeUInt32BE(10, 16);
    noIdat.writeUInt32BE(20, 20);
    noIdat.writeUInt32BE(0, noIdat.length - 12);
    noIdat.write('IEND', noIdat.length - 8, 'latin1');
    noIdat.writeUInt32BE(0, noIdat.length - 4);
    fs.writeFileSync(path.join(frontend, 'public', 'articles', 'no-idat.png'), noIdat);
    const result = spawnSync(process.execPath, [path.join(frontend, 'scripts', 'generate-image-sizes.js')], {
      encoding: 'utf8',
    });
    expect(result.status).not.toBe(0);
    expect(result.stderr).toMatch(/Invalid PNG/);
    expect(fs.existsSync(path.join(frontend, 'src', 'lib', 'article-image-sizes.json'))).toBe(false);
  });
});
