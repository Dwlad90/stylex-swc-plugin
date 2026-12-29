// Which file an import of variables finds. The path of that file is in the hash of each
// variable name, so a different file gives a different class name. The order in the
// `aliases` object decides between two files, and only a test through the addon can show
// that this order survives. Each answer is compared with `@stylexjs/babel-plugin`.
import * as fs from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import * as babel from '@babel/core';
import { afterAll, beforeAll, describe, expect, test, vi } from 'vitest';

import { transform } from '../dist/index.js';
import { loadBabelPlugin } from '../parity/lib/compilers.js';

type AliasEntry = [alias: string, targets: string[]];
type Aliases = Record<string, string[]>;

interface Setup {
  aliases?: Aliases;
  /** The module that has the import, below the project. */
  source?: string;
  resolution?: { type: 'commonJS' | 'haste'; rootDir?: string };
}

const { plugin } = loadBabelPlugin();

let root: string;

beforeAll(() => {
  root = fs.realpathSync.native(fs.mkdtempSync(path.join(tmpdir(), 'stylex-import-resolution-')));

  writeFile('package.json', JSON.stringify({ name: 'app', version: '1.0.0' }));

  for (const file of ['a/olors.stylex.js', 'b/colors.stylex.js', 'c/t.stylex.js']) {
    writeFile(file);
  }

  for (const extension of ['js', 'ts', 'tsx', 'jsx', 'mjs', 'cjs']) {
    writeFile(`all/t.stylex.${extension}`);
  }

  for (const extension of ['ts', 'tsx', 'jsx']) {
    writeFile(`typed/t.stylex.${extension}`);
  }

  writePackage('pkg', undefined, ['t.stylex.ts']);
});

afterAll(() => {
  fs.rmSync(root, { recursive: true, force: true });
});

function writeFile(file: string, text = ''): void {
  const target = path.join(root, file);

  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, text);
}

/** Installs a package that has the given `exports` for `t.stylex`. */
function writePackage(name: string, exports: unknown, files: string[]): void {
  writeFile(
    `node_modules/${name}/package.json`,
    JSON.stringify({ name, version: '1.0.0', ...(exports ? { exports } : {}) })
  );

  for (const file of files) writeFile(`node_modules/${name}/${file}`);
}

/**
 * Runs the Babel plugin with `/` in each relative path.
 *
 * The plugin puts the answer of `path.relative` in the hash. On Windows that answer has
 * `\`, so the plugin gives other class names there. The addon always uses `/`, to give the
 * same names on all systems. Thus this function changes `path.relative` for the plugin. On
 * a system that uses `/`, this changes nothing.
 *
 * The default import of `path` is necessary. It is the object that the plugin reads, and a
 * spy cannot change a namespace import.
 *
 * The test does not use the `custom` module resolution of the plugin. That option replaces
 * the alias resolution that this file compares.
 */
function withPosixRelativePaths<T>(run: () => T): T {
  const relative = path.relative;
  const spy = vi
    .spyOn(path, 'relative')
    .mockImplementation((from, to) => relative(from, to).replaceAll(path.sep, '/'));

  try {
    return run();
  } finally {
    spy.mockRestore();
  }
}

/** The field that the plugin adds to the metadata of Babel. */
function stylexOf(metadata: object | undefined): unknown {
  return metadata && 'stylex' in metadata ? metadata.stylex : undefined;
}

/** The rules that each compiler gives for a style with an imported variable. */
function rulesOf(
  importPath: string,
  { aliases, source = 'page.js', resolution = { type: 'commonJS', rootDir: root } }: Setup = {}
): { ours: unknown; babel: unknown } {
  const filename = path.resolve(root, source);
  const code = [
    "import * as stylex from '@stylexjs/stylex';",
    `import { colors } from '${importPath}';`,
    'export const styles = stylex.create({ root: { color: colors.primary } });',
  ].join('\n');
  const options = { dev: false, aliases, unstable_moduleResolution: resolution };
  const reference = withPosixRelativePaths(() =>
    babel.transformSync(code, {
      filename,
      babelrc: false,
      configFile: false,
      plugins: [[plugin, options]],
    })
  );

  return {
    ours: transform(filename, code, options).metadata.stylex,
    babel: stylexOf(reference?.metadata),
  };
}

/** The rules for an import that names its file, with no alias and no choice. */
const rulesOfFile = (file: string): unknown => rulesOf(`./${file}`).babel;

describe('an import that matches more than one alias', () => {
  const short = ['@/*', 'b/*'] as const;
  const long = ['@/c*', 'a/*'] as const;
  const exact = ['@/colors.stylex', 'c/t.stylex'] as const;

  test.each([
    { order: [short, long], file: 'b/colors.stylex.js' },
    { order: [long, short], file: 'a/olors.stylex.js' },
    { order: [short, long, exact], file: 'b/colors.stylex.js' },
    { order: [long, exact, short], file: 'a/olors.stylex.js' },
    { order: [exact, short, long], file: 'c/t.stylex.js' },
  ])('takes the file of the first alias, $file', ({ order, file }) => {
    const matching = order.map(([alias, target]): AliasEntry => [alias, [path.join(root, target)]]);
    const others = Array.from({ length: 1000 }, (_, index): AliasEntry => [
      `@/no-match-${index}`,
      ['x'],
    ]);

    // The size of the object must not change the answer.
    for (const entries of [matching, [...others, ...matching]]) {
      const aliases = Object.fromEntries(entries);
      const { ours, babel: reference } = rulesOf('@/colors.stylex', { aliases });

      expect(ours).toEqual(reference);
      expect(ours).toEqual(rulesOfFile(file));
    }
  });
});

describe('an import with no code extension', () => {
  test.each([
    { directory: 'all', file: 'all/t.stylex.js' },
    { directory: 'typed', file: 'typed/t.stylex.ts' },
  ])('takes $file', ({ directory, file }) => {
    const expected = rulesOfFile(file);

    for (const [start, aliases] of [
      ['.', undefined],
      ['@', { '@/*': [path.join(root, '*')] }],
      ['@', { '@/*': ['/ROOT/*'] }],
    ] satisfies [string, Aliases | undefined][]) {
      const { ours, babel: reference } = rulesOf(`${start}/${directory}/t.stylex`, { aliases });

      expect(ours).toEqual(reference);
      expect(ours).toEqual(expected);
    }
  });
});

describe('an alias to a relative path or to a package', () => {
  test.each<{ name: string; aliases: Aliases; file: string }>([
    {
      name: 'an alias that has an extension',
      aliases: { '@/t.stylex.js': ['./typed/t.stylex.ts'] },
      file: 'typed/t.stylex.ts',
    },
    {
      name: 'a second alias with an earlier extension',
      aliases: { '@/*': ['./typed/*'], '@/t*': ['./c/t*'] },
      file: 'c/t.stylex.js',
    },
    {
      name: 'a package before an alias with an earlier extension',
      aliases: { '@/*': ['pkg/*'], '@/t*': ['./c/t*'] },
      file: 'c/t.stylex.js',
    },
    {
      name: 'a target that has its extension, before a package',
      aliases: { '@/*': ['pkg/*'], '@/t*': ['./typed/t.stylex.tsx'] },
      file: 'typed/t.stylex.tsx',
    },
  ])('takes the file of $name', ({ aliases, file }) => {
    const { ours, babel: reference } = rulesOf('@/t.stylex', { aliases });

    expect(ours).toEqual(reference);
    expect(ours).toEqual(rulesOfFile(file));
  });
});

describe('the haste module resolution', () => {
  test.each([
    './c/t.stylex',
    './c/t.stylex.js',
    './no/such/file.stylex',
    't.stylex',
    '@/t.stylex.ts',
  ])('makes the names of %s from the import and not from a file', importPath => {
    const { ours, babel: reference } = rulesOf(importPath, { resolution: { type: 'haste' } });

    expect(ours).toEqual(reference);
  });

  test('gives other names than commonJS', () => {
    const { ours } = rulesOf('./c/t.stylex', { resolution: { type: 'haste' } });

    expect(ours).not.toEqual(rulesOfFile('c/t.stylex.js'));
  });
});
