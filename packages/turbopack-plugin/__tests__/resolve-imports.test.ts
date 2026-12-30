import { mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { transform } from '@stylexswc/rs-compiler';
import { afterEach, beforeEach, describe, expect, test } from 'vitest';

import {
  COMPILER_EXTENSIONS,
  COMPILER_FALLBACK_OPTIONS,
  COMPILER_RESOLVE_OPTIONS,
  resolveTokenImports,
  tokenFilesOf,
} from '../src/resolve-imports';

const RESOLVER_SOURCE = path.join(
  __dirname,
  '../../../crates/stylex-path-resolver/src/resolvers/mod.rs'
);

/** The fields and the conditions that a resolver of the compiler has in the source. */
function resolverOptions(name: string): { fields: string[]; conditions: string[] } {
  const [, options = ''] =
    new RegExp(`static ${name}\\b.*?ResolveOptions \\{(.*?)\\n {2}\\}\\)`, 's').exec(
      readFileSync(RESOLVER_SOURCE, 'utf8')
    ) ?? [];
  const [, conditions = ''] = /condition_names\(&\[(.*?)\]\)/s.exec(options) ?? [];

  return {
    fields: Array.from(options.matchAll(/^ {4}([\w.]+)/gm), ([, field = '']) => field),
    conditions: Array.from(conditions.matchAll(/"([\w-]+)"/g), ([, condition = '']) => condition),
  };
}

// The compiler does not export its options, so the copy in this package is checked with the
// source. If they differ, the sheet and the code can use different token files.
test('the search for a token file has the options of the compiler', () => {
  // A field that is not here has its default: `main` only, and no `browser` map.
  expect(resolverOptions('RESOLVER')).toEqual({
    fields: ['extensions', 'condition_names', 'symlinks', '..Default'],
    // `default` always matches in Turbopack.
    conditions: [...(COMPILER_RESOLVE_OPTIONS?.conditionNames ?? []), 'default'],
  });
  expect(COMPILER_RESOLVE_OPTIONS).toMatchObject({ mainFields: ['main'], aliasFields: [] });
});

test('the second search for a token file has the options of the compiler', () => {
  expect(resolverOptions('FALLBACK_RESOLVER')).toEqual({
    fields: ['condition_names', '..RESOLVER.options'],
    conditions: [...(COMPILER_FALLBACK_OPTIONS?.conditionNames ?? []), 'default'],
  });
  expect(COMPILER_FALLBACK_OPTIONS).toMatchObject({ mainFields: ['main'], aliasFields: [] });
});

test('the extensions of a token file are the ones of the compiler, in the same order', () => {
  const source = readFileSync(RESOLVER_SOURCE, 'utf8');
  const [, list = ''] = /const EXTENSIONS:[^=]*= \[(.*?)\];/s.exec(source) ?? [];
  const [, count] = /const CODE_EXTENSION_COUNT: usize = (\d+);/.exec(source) ?? [];

  expect(
    Array.from(list.matchAll(/"(\.\w+)"/g), ([, extension]) => extension).slice(0, Number(count))
  ).toEqual(COMPILER_EXTENSIONS);
});

describe('the token files of an import', () => {
  let directory: string;

  beforeEach(() => {
    directory = realpathSync.native(mkdtempSync(path.join(tmpdir(), 'stylex-token-files-')));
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

  /** The name that the compiler gives to a variable of the import, from the path of its file. */
  function variableOf(specifier: string, aliases: Record<string, string>): string {
    const { metadata } = transform(
      path.join(directory, 'page.js'),
      `import * as stylex from '@stylexjs/stylex';
import { tokens } from '${specifier}';
export const styles = stylex.create({ root: { color: tokens.color } });`,
      { aliases, unstable_moduleResolution: { type: 'commonJS', rootDir: directory } }
    );
    const [, variable = ''] = /var\((--\w+)\)/.exec(metadata.stylex[0]?.[1].ltr ?? '') ?? [];

    return variable;
  }

  // `answer` is the file that Turbopack finds. The compiler alone decides which file gives
  // the variables their names, so the answer must have that file.
  test.each<{ specifier: string; answer: string; files: string[] }>([
    { specifier: './t.stylex', answer: 't.stylex.ts', files: ['t.stylex.js', 't.stylex.ts'] },
    { specifier: './t.stylex.js', answer: 't.stylex.ts', files: ['t.stylex.js', 't.stylex.ts'] },
    { specifier: './t.stylex.js', answer: 't.stylex.ts', files: ['t.stylex.cjs', 't.stylex.ts'] },
    { specifier: './t.stylex.ts', answer: 't.stylex.ts', files: ['t.stylex.js', 't.stylex.ts'] },
    {
      specifier: './t.stylex.mjs',
      answer: 't.stylex.tsx',
      files: ['t.stylex.jsx', 't.stylex.tsx'],
    },
    { specifier: '@/t.stylex', answer: 't.stylex.tsx', files: ['t.stylex.tsx', 't.stylex.ts'] },
    { specifier: '@/t.stylex.js', answer: 't.stylex.ts', files: ['t.stylex.mjs', 't.stylex.ts'] },
    { specifier: 'exact.stylex', answer: 't.stylex.ts', files: ['t.stylex.js', 't.stylex.ts'] },
  ])('has the file of the compiler for $specifier with $files', ({ specifier, answer, files }) => {
    for (const file of files) writeFileSync(path.join(directory, file), '');

    const aliases = {
      '@/*': path.join(directory, '*'),
      'exact.stylex': path.join(directory, 't.stylex.ts'),
    };
    const variable = variableOf(specifier, aliases);
    const compilerFile = files.find(file => variableOf(`./${file}`, {}) === variable);

    expect(variable).not.toBe('');
    expect(tokenFilesOf(specifier, path.join(directory, answer))).toContain(
      path.join(directory, compilerFile ?? 'no file')
    );
  });

  test('is not a directory', () => {
    mkdirSync(path.join(directory, 't.stylex.js'));
    writeFileSync(path.join(directory, 't.stylex.ts'), '');

    const file = path.join(directory, 't.stylex.ts');

    expect(tokenFilesOf('./t.stylex', file)).toEqual([file]);
  });

  test('is the one of the second search only if the first search finds none', async () => {
    const loader = {
      context: directory,
      getResolve: (options: typeof COMPILER_RESOLVE_OPTIONS) => (_: string, specifier: string) =>
        options === COMPILER_FALLBACK_OPTIONS || specifier === 'both/t.stylex'
          ? Promise.resolve(`/${options?.conditionNames?.[0]}/${specifier}.js`)
          : Promise.reject(new Error('Not found')),
    };

    // The order of the imports stays.
    expect(await resolveTokenImports(loader, ['old/t.stylex', 'both/t.stylex'])).toEqual([
      { specifier: 'old/t.stylex', file: '/import/old/t.stylex.js' },
      { specifier: 'both/t.stylex', file: '/node/both/t.stylex.js' },
    ]);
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
