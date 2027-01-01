const fs = require('node:fs');
const path = require('node:path');

/** Reject a path that escapes outputDir or passes through a symlinked output directory or file. */
function assertSafeOutputPath(filepath, outputDir) {
  const base = path.resolve(outputDir);
  const target = path.resolve(filepath);
  const lexical = path.relative(base, target);
  if (!lexical || lexical === '..' || lexical.startsWith(`..${path.sep}`) || path.isAbsolute(lexical)) {
    throw new Error(`Refusing to use path outside output directory: ${filepath}`);
  }
  try {
    if (fs.lstatSync(base).isSymbolicLink()) {
      throw new Error(`Refusing to use symlinked output path: ${base}`);
    }
  } catch (err) {
    if (err.code !== 'ENOENT') throw err;
  }
  const parentDir = path.dirname(target);
  const realBase = fs.realpathSync(base);
  let cursor = base;
  let existingDir = base;
  for (const segment of path.relative(base, parentDir).split(path.sep).filter(Boolean)) {
    cursor = path.join(cursor, segment);
    try {
      if (fs.lstatSync(cursor).isSymbolicLink()) {
        throw new Error(`Refusing to use symlinked output path: ${filepath}`);
      }
      existingDir = cursor;
    } catch (err) {
      if (err.code !== 'ENOENT') throw err;
      break;
    }
  }
  const parent = fs.realpathSync(existingDir);
  const rel = path.relative(realBase, parent);
  if (rel === '..' || rel.startsWith(`..${path.sep}`) || path.isAbsolute(rel)) {
    throw new Error(`Refusing to use path outside output directory: ${filepath}`);
  }
  try {
    if (fs.lstatSync(target).isSymbolicLink()) {
      throw new Error(`Refusing to use symlinked output path: ${filepath}`);
    }
  } catch (err) {
    if (err.code !== 'ENOENT') throw err;
  }
  return target;
}

module.exports = { assertSafeOutputPath };
