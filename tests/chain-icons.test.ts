import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = join(__dirname, '..');
const tables = join(root, 'data', 'tables');

describe('chain icons', () => {
  it('has a file in frontend/public for every icon the tables use', () => {
    const icons = new Set(
      readdirSync(tables)
        .filter((name) => name.endsWith('.md'))
        .flatMap((name) => readFileSync(join(tables, name), 'utf8').match(/\/chains\/[\w-]+\.\w+/g) ?? [])
    );

    expect(icons.size).toBeGreaterThan(0);
    expect([...icons].filter((icon) => !existsSync(join(root, 'frontend', 'public', icon)))).toEqual([]);
  });
});
