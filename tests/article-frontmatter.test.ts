/**
 * The article loader defaults a missing title to 'Untitled' and a missing lastUpdated to today.
 * Run with: bunx vitest run tests/article-frontmatter.test.ts
 */
import fs from 'fs';
import path from 'path';
import matter from '../frontend/node_modules/gray-matter';
import { describe, expect, it } from 'vitest';

const dir = path.resolve(__dirname, '../articles');

describe('article frontmatter', () => {
  it.each(fs.readdirSync(dir).filter(f => f.endsWith('.md')))('%s has title, description and lastUpdated', file => {
    const { data } = matter(fs.readFileSync(path.join(dir, file), 'utf8'));
    for (const key of ['title', 'description']) {
      expect(typeof data[key], key).toBe('string');
      expect(data[key].trim(), key).not.toBe('');
    }
    // Quoted string in the file; the round trip rejects dates like 2026-02-30.
    expect(data.lastUpdated, 'lastUpdated').toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(new Date(data.lastUpdated).toISOString().slice(0, 10)).toBe(data.lastUpdated);
  });
});
