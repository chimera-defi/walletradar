#!/usr/bin/env node
/**
 * Writes src/lib/article-image-sizes.json: intrinsic width/height of every PNG
 * under public/articles/, read from the PNG header. The markdown renderer uses
 * it to give next/image real dimensions (no layout shift).
 * Run after adding or changing an article image: bun run generate-image-sizes
 */
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..', 'public');
const base = path.join(root, 'articles');
const out = path.join(__dirname, '..', 'src', 'lib', 'article-image-sizes.json');
const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
  }
  return (c ^ 0xffffffff) >>> 0;
}

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]
  );
}

function isValidPng(buf) {
  if (
    buf.length < 45 ||
    !buf.subarray(0, 8).equals(PNG_SIGNATURE) ||
    buf.readUInt32BE(8) !== 13 ||
    buf.toString('latin1', 12, 16) !== 'IHDR' ||
    crc32(buf.subarray(12, 29)) !== buf.readUInt32BE(29) ||
    !buf.readUInt32BE(16) ||
    !buf.readUInt32BE(20)
  ) {
    return false;
  }
  let off = 8;
  let sawIdat = false;
  while (off + 12 <= buf.length) {
    const len = buf.readUInt32BE(off);
    const type = buf.toString('latin1', off + 4, off + 8);
    if (off + 12 + len > buf.length) return false;
    if (type === 'IDAT') sawIdat = true;
    if (type === 'IEND') return sawIdat && len === 0 && off + 12 === buf.length;
    off += 12 + len;
  }
  return false;
}

const sizes = {};
if (fs.existsSync(base)) {
  for (const file of walk(base).filter((f) => f.toLowerCase().endsWith('.png')).sort()) {
    const buf = fs.readFileSync(file);
    if (!isValidPng(buf)) {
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
