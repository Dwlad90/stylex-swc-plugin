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

const write = (pageExtensions?: string[], extractionRoots?: string[]): string =>
  readFileSync(writeGatherModule({ projectDir, pageExtensions, extractionRoots }), 'utf8');

/** The patterns of each `import.meta.glob` call that loads modules. */
const patternsIn = (text: string): string[][] =>
  Array.from(
    text.matchAll(/import\.meta\.glob\((\[[^\n]*?\]), \{"eager":true/g),
    ([, patterns = '']) => JSON.parse(patterns.slice(patterns.lastIndexOf('([') + 1)) as string[]
  );

/** The patterns that leave out a path that Turbopack cannot request. */
const cutPaths = (directory: string): string[] => [
  `!${directory}/**/*[#?]*`,
  `!${directory}/**/*[#?]*/**`,
];

describe('the gather module', () => {
  test('lists the route files with the default extensions of Next.js', () => {
    expect(write()).toContain('.{tsx,ts,jsx,js}"');
  });

  test('lists the route files with one or many extensions', () => {
    expect(write(['page.tsx'])).toContain('.page.tsx"');
    expect(write(['jsx', 'mdx'])).toContain('.{jsx,mdx}"');
  });

  test('lists the route files of both routers', () => {
    mkdirSync(path.join(projectDir, 'app'));
    mkdirSync(path.join(projectDir, 'pages'));

    expect(patternsIn(write(['js']))).toEqual([
      [expect.stringMatching(/^\.\.\/app\/\*\*\/\{page,.*\}\.js$/), ...cutPaths('../app')],
      ['../pages/**/*.js', ...cutPaths('../pages')],
    ]);
  });

  // Next.js ignores the directory in `src` if the other one is there.
  test('uses the directory in src only if there is no other one', () => {
    mkdirSync(path.join(projectDir, 'src', 'pages'), { recursive: true });
    expect(write()).toContain('"../src/pages/**/*.');

    mkdirSync(path.join(projectDir, 'pages'));
    expect(write()).not.toContain('src/pages');
  });

  test.each([
    ['src/**/*.tsx', '../src/**/*.tsx', '../src'],
    ['./a.js', '../a.js', '..'],
    ['**/*.js', '../**/*.js', '..'],
    ['../ui/{a,b}/*.js', '../../ui/{a,b}/*.js', '../../ui'],
    ['node_modules/ui/*.js', '../node_modules/ui/*.js', '../node_modules/ui'],
    ['quote"`{x}.js', '../quote"`{x}.js', '..'],
  ])('lists the extra root %s', (root, pattern, directory) => {
    expect(patternsIn(write(['js'], ['!src/**/*.test.tsx', root])).slice(2)).toEqual([
      [
        pattern,
        '!../src/**/*.test.tsx',
        `!${directory}/**/node_modules/**`,
        ...cutPaths(directory),
      ],
    ]);
  });

  // Each file that this root matches has a `#` in its path.
  test('does not request the files of a root with a #', () => {
    const text = write(['js'], ['c#d/**/*.js']);

    expect(patternsIn(text)).toHaveLength(2);
    expect(text).toContain('{"../c#d/**/*.js":0}');
  });

  test('accepts an absolute path and an empty list', () => {
    expect(patternsIn(write(['js'], [path.join(projectDir, 'b.js')]))).toEqual(
      patternsIn(write(['js'], ['b.js']))
    );
    expect(patternsIn(write(['js'], []))).toHaveLength(2);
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
