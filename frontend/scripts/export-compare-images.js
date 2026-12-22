#!/usr/bin/env node
// Next exports route handlers without an extension; hosts need a PNG filename.
const fs = require('fs');
const path = require('path');
const compare = path.join(__dirname, '..', 'out', 'compare');
for (const slug of fs.readdirSync(compare)) {
  const dir = path.join(compare, slug);
  const image = path.join(dir, 'image');
  const png = path.join(dir, 'image.png');
  if (fs.existsSync(path.join(dir, 'index.html'))) {
    // Already renamed by an earlier run; a fresh export always replaces the old PNG.
    if (!fs.existsSync(image)) {
      if (fs.existsSync(png)) continue;
      throw new Error(`Missing compare image: ${image}`);
    }
    fs.renameSync(image, png);
  }
}
