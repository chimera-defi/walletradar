#!/usr/bin/env node
// Next exports route handlers without an extension; hosts need a PNG filename.
const fs = require('fs');
const path = require('path');
const compare = path.join(__dirname, '..', 'out', 'compare');
for (const slug of fs.readdirSync(compare)) {
  const dir = path.join(compare, slug);
  const image = path.join(dir, 'image');
  if (fs.existsSync(path.join(dir, 'index.html'))) {
    const png = path.join(dir, 'image.png');
    if (fs.existsSync(image)) {
      try {
        fs.renameSync(image, png);
      } catch (error) {
        if (error.code !== 'ENOENT' || !fs.existsSync(png)) throw error;
      }
    } else if (!fs.existsSync(png)) {
      throw new Error(`Missing compare image: ${image}`);
    }
  }
}
