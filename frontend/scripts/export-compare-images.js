#!/usr/bin/env node
// Next exports route handlers without an extension; hosts need a PNG filename.
const fs = require('fs');
const path = require('path');
const compare = path.join(__dirname, '..', 'out', 'compare');
for (const slug of fs.readdirSync(compare)) {
  const dir = path.join(compare, slug);
  const image = path.join(dir, 'image');
  if (fs.existsSync(path.join(dir, 'index.html'))) {
    if (!fs.existsSync(image)) throw new Error(`Missing compare image: ${image}`);
    fs.renameSync(image, path.join(dir, 'image.png'));
  }
}
