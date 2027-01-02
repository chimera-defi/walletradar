#!/usr/bin/env node
/**
 * Writes src/lib/article-image-sizes.json: intrinsic width/height of every PNG
 * under public/articles/, read from the PNG header. The markdown renderer uses
 * it to give next/image real dimensions (no layout shift).
 * Run after adding or changing an article image: bun run generate-image-sizes
 */
const fs = require('fs');
const path = require('path');
const { assertSafeOutputPath } = require('./safe-output-path.js');

const frontendDir = path.join(__dirname, '..');
const root = path.join(frontendDir, 'public');
const base = assertSafeOutputPath(path.join(root, 'articles'), frontendDir);
const out = assertSafeOutputPath(path.join(frontendDir, 'src', 'lib', 'article-image-sizes.json'), frontendDir);
const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    if (e.isDirectory()) return walk(path.join(dir, e.name));
    if (e.isFile()) return [path.join(dir, e.name)];
    return [];
  });
}

const sizes = {};
if (fs.existsSync(base)) {
  for (const file of walk(base).filter((f) => f.endsWith('.png')).sort()) {
    if (!fs.lstatSync(file).isFile()) throw new Error(`Invalid PNG: ${file}`);
    let fd;
    try {
      fd = fs.openSync(file, fs.constants.O_RDONLY | fs.constants.O_NOFOLLOW | fs.constants.O_NONBLOCK);
    } catch {
      throw new Error(`Invalid PNG: ${file}`);
    }
    let buf;
    try {
      buf = fs.readFileSync(fd);
    } finally {
      fs.closeSync(fd);
    }
    if (
      buf.length < 33 ||
      buf.toString('latin1', buf.length - 8, buf.length - 4) !== 'IEND' ||
      !buf.subarray(0, 8).equals(PNG_SIGNATURE) ||
      buf.readUInt32BE(8) !== 13 ||
      buf.toString('latin1', 12, 16) !== 'IHDR' ||
      !buf.readUInt32BE(16) ||
      !buf.readUInt32BE(20)
    ) {
      throw new Error(`Invalid PNG: ${file}`);
    }
    sizes['/' + path.relative(root, file).split(path.sep).join('/')] = {
      width: buf.readUInt32BE(16),
      height: buf.readUInt32BE(20),
    };
  }
}
fs.writeFileSync(out, JSON.stringify(sizes, null, 2) + '\n');
console.log(`wrote ${Object.keys(sizes).length} sizes to ${path.relative(process.cwd(), out)}`);
