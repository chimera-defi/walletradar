#!/usr/bin/env node
// Next exports route handlers without an extension; hosts need a PNG filename.
const fs = require('fs');
const path = require('path');
const compare = path.join(__dirname, '..', 'out', 'compare');
const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

function assertPng(file) {
  const buf = fs.readFileSync(file);
  if (
    buf.length < 24 ||
    !buf.subarray(0, 8).equals(PNG_SIGNATURE) ||
    buf.toString('latin1', 12, 16) !== 'IHDR' ||
    !buf.readUInt32BE(16) ||
    !buf.readUInt32BE(20)
  ) {
    throw new Error(`Invalid compare image: ${file}`);
  }
}

for (const slug of fs.readdirSync(compare)) {
  const dir = path.join(compare, slug);
  const image = path.join(dir, 'image');
  const png = path.join(dir, 'image.png');
  if (fs.existsSync(path.join(dir, 'index.html'))) {
    // Already renamed by an earlier run; a fresh export always replaces the old PNG.
    if (!fs.existsSync(image)) {
      if (fs.existsSync(png)) {
        assertPng(png);
        continue;
      }
      throw new Error(`Missing compare image: ${image}`);
    }
    assertPng(image);
    fs.renameSync(image, png);
  }
}
