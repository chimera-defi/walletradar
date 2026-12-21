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

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]
  );
}

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

function pngSize(file) {
  const head = fs.readFileSync(file).subarray(0, 24);
  if (head.length < 24 || !head.subarray(0, 8).equals(PNG_SIGNATURE)) {
    throw new Error(`invalid PNG header: ${file}`);
  }
  return {
    width: head.readUInt32BE(16),
    height: head.readUInt32BE(20),
  };
}

function main() {
  const sizes = {};
  const errors = [];
  if (fs.existsSync(base)) {
    for (const file of walk(base).filter((f) => f.endsWith('.png')).sort()) {
      try {
        sizes['/' + path.relative(root, file).split(path.sep).join('/')] = pngSize(file);
      } catch (error) {
        errors.push(error.message);
      }
    }
  }
  if (errors.length) {
    console.error(`generate-image-sizes failed:\n  ${errors.join('\n  ')}`);
    process.exitCode = 1;
    return;
  }
  fs.writeFileSync(out, JSON.stringify(sizes, null, 2) + '\n');
  console.log(`wrote ${Object.keys(sizes).length} sizes to ${path.relative(process.cwd(), out)}`);
}

if (require.main === module) main();
module.exports = { pngSize };
