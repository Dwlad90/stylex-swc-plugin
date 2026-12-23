import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { afterEach, beforeEach, describe, expect, test } from 'vitest';

import { writeGatherModule } from '../src/carrier-setup';

let projectDir: string;

beforeEach(() => {
  projectDir = mkdtempSync(path.join(tmpdir(), 'stylex-gather-'));
});

afterEach(() => {
  rmSync(projectDir, { recursive: true, force: true });
});

const write = (pageExtensions?: string[]): string =>
  readFileSync(writeGatherModule({ projectDir, pageExtensions }), 'utf8');

describe('the gather module', () => {
  test('lists the route files with the default extensions of Next.js', () => {
    expect(write()).toContain('.{tsx,ts,jsx,js}"');
  });

  test('lists the route files with one or many extensions', () => {
    expect(write(['page.tsx'])).toContain('.page.tsx"');
    expect(write(['jsx', 'mdx'])).toContain('.{jsx,mdx}"');
  });

  test('is in a directory that git ignores, with no temporary file', () => {
    write();

    expect(readdirSync(path.join(projectDir, '.stylexswc')).sort()).toEqual([
      '.gitignore',
      'gather.js',
    ]);
    expect(readFileSync(path.join(projectDir, '.stylexswc', '.gitignore'), 'utf8')).toBe('*\n');
  });

  // A watcher would see a second write as a change.
  test('is not written again when its text stays the same', () => {
    const file = writeGatherModule({ projectDir });
    const { ino, mtimeMs } = statSync(file);

    writeGatherModule({ projectDir });

    expect(statSync(file)).toMatchObject({ ino, mtimeMs });
  });

  test('replaces a file with different text', () => {
    mkdirSync(path.join(projectDir, '.stylexswc'));
    writeFileSync(path.join(projectDir, '.stylexswc', 'gather.js'), 'old');

    expect(write()).not.toContain('old');
  });
});
