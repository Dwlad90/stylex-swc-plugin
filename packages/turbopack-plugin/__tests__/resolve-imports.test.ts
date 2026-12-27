import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { afterEach, beforeEach, describe, expect, test } from 'vitest';

import {
  COMPILER_EXTENSIONS,
  COMPILER_RESOLVE_OPTIONS,
  resolveTokenImports,
  tokenFilesOf,
} from '../src/resolve-imports';

const RESOLVER_SOURCE = path.join(
  __dirname,
  '../../../crates/stylex-path-resolver/src/resolvers/mod.rs'
);

// The compiler does not export its options, so the copy in this package is checked with the
// source. If they differ, the sheet and the code can use different token files.
test('the search for a token file has the options of the compiler', () => {
  const [, options = ''] =
    /static RESOLVER\b.*?ResolveOptions \{(.*?)\n {2}\};/s.exec(
      readFileSync(RESOLVER_SOURCE, 'utf8')
    ) ?? [];
  const fields = Array.from(options.matchAll(/^ {4}(\w+):/gm), ([, name]) => name);
  const [, conditions = ''] = /condition_names: vec!\[(.*?)\]/s.exec(options) ?? [];

  // A field that is not here has its default: `main` only, and no `browser` map.
  expect(fields).toEqual(['extensions', 'condition_names', 'symlinks']);
  // `default` always matches in Turbopack.
  expect(Array.from(conditions.matchAll(/"(\w+)"/g), ([, name]) => name)).toEqual([
    ...(COMPILER_RESOLVE_OPTIONS?.conditionNames ?? []),
    'default',
  ]);
  expect(COMPILER_RESOLVE_OPTIONS).toMatchObject({ mainFields: ['main'], aliasFields: [] });
});

test('the extensions of a token file are the ones of the compiler, in the same order', () => {
  const source = readFileSync(RESOLVER_SOURCE, 'utf8');
  const [, list = ''] = /const EXTENSIONS:[^=]*= \[(.*?)\];/s.exec(source) ?? [];
  const [, count] = /const CODE_EXTENSIONS:.*?EXTENSIONS\.split_at\((\d+)\)/s.exec(source) ?? [];

  expect(
    Array.from(list.matchAll(/"(\.\w+)"/g), ([, extension]) => extension).slice(0, Number(count))
  ).toEqual(COMPILER_EXTENSIONS);
});

describe('the token files of an import', () => {
  let directory: string;

  beforeEach(() => {
    directory = mkdtempSync(path.join(tmpdir(), 'stylex-token-files-'));
  });

  afterEach(() => {
    rmSync(directory, { recursive: true, force: true });
  });

  // The first file of the answer is the one of Turbopack, and the last one is the one of the
  // compiler for an import that goes through the search of extensions.
  test.each<[specifier: string, files: string[], answer: string, expected: string[]]>([
    ['./t.stylex', ['t.stylex.js', 't.stylex.ts'], 't.stylex.ts', ['t.stylex.ts', 't.stylex.js']],
    [
      './t.stylex.js',
      ['t.stylex.js', 't.stylex.ts'],
      't.stylex.ts',
      ['t.stylex.ts', 't.stylex.js'],
    ],
    ['./t.stylex.ts', ['t.stylex.js', 't.stylex.ts'], 't.stylex.ts', ['t.stylex.ts']],
    ['./t.stylex.js', ['t.stylex.ts', 't.stylex.cjs'], 't.stylex.ts', ['t.stylex.ts']],
    ['./t.stylex', ['t.stylex.ts'], 't.stylex.ts', ['t.stylex.ts']],
    // A package or an alias can name the exact file, and the compiler then takes it.
    [
      'pkg/t.stylex',
      ['t.stylex.mjs', 't.stylex.js'],
      't.stylex.mjs',
      ['t.stylex.mjs', 't.stylex.js'],
    ],
    [
      '@/colors.stylex',
      ['t.stylex.tsx', 't.stylex.ts'],
      't.stylex.tsx',
      ['t.stylex.tsx', 't.stylex.ts'],
    ],
    // Turbopack can also find a file that is not a code file.
    ['./t.stylex', ['t.stylex.json'], 't.stylex.json', ['t.stylex.json']],
  ])('is right for %s with %j', async (specifier, files, answer, expected) => {
    for (const file of files) writeFileSync(path.join(directory, file), '');

    const loader = {
      context: directory,
      getResolve: () => async () => path.join(directory, answer),
    };

    expect(await resolveTokenImports(loader, [specifier])).toEqual(
      expected.map(file => ({ specifier, file: path.join(directory, file) }))
    );
  });

  test('is not a directory', () => {
    mkdirSync(path.join(directory, 't.stylex.js'));
    writeFileSync(path.join(directory, 't.stylex.ts'), '');

    const file = path.join(directory, 't.stylex.ts');

    expect(tokenFilesOf('./t.stylex', file)).toEqual([file]);
  });

  test('is absent if Turbopack finds none', async () => {
    const loader = {
      context: directory,
      getResolve: () => () => Promise.reject(new Error('Not found')),
    };

    expect(await resolveTokenImports(loader, ['./t.stylex'])).toEqual([
      { specifier: './t.stylex' },
    ]);
  });
});
