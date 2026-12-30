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
type Aliases = Record<string, string | string[]>;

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

/** A module that has a style with an imported variable, and the options to compile it. */
function moduleWith(
  importPath: string,
  { aliases, source = 'page.js', resolution = { type: 'commonJS', rootDir: root } }: Setup
) {
  return {
    filename: path.resolve(root, source),
    code: [
      "import * as stylex from '@stylexjs/stylex';",
      `import { colors } from '${importPath}';`,
      'export const styles = stylex.create({ root: { color: colors.primary } });',
    ].join('\n'),
    options: { dev: false, aliases, unstable_moduleResolution: resolution },
  };
}

/** The rules that this compiler gives. */
function ourRulesOf(importPath: string, setup: Setup = {}): unknown {
  const { filename, code, options } = moduleWith(importPath, setup);

  return transform(filename, code, options).metadata.stylex;
}

/** The rules that Babel gives. It throws if it does not find the file. */
function babelRulesOf(importPath: string, setup: Setup = {}): unknown {
  const { filename, code, options } = moduleWith(importPath, setup);
  const result = withPosixRelativePaths(() =>
    babel.transformSync(code, {
      filename,
      babelrc: false,
      configFile: false,
      plugins: [[plugin, options]],
    })
  );

  return stylexOf(result?.metadata);
}

const rulesOf = (importPath: string, setup?: Setup) => ({
  ours: ourRulesOf(importPath, setup),
  babel: babelRulesOf(importPath, setup),
});

/** The rules for an import that names its file, with no alias and no choice. */
const rulesOfFile = (file: string): unknown => babelRulesOf(`./${file}`);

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

describe('an alias key that is not usual', () => {
  test.each<{ name: string; aliases: Aliases; importPath?: string; file: string }>([
    {
      name: 'two stars at the end',
      aliases: { '@/**': ['./c/*'] },
      file: 'c/t.stylex.js',
    },
    {
      name: 'a second star after a suffix',
      aliases: { '@/*.stylex*': ['./c/*.stylex.js'] },
      file: 'c/t.stylex.js',
    },
    {
      name: 'a prefix and a suffix that use the same characters',
      aliases: { '@/*/t.stylex': ['./c/*t.stylex.js'] },
      file: 'c/t.stylex.js',
    },
    {
      name: 'a target that is a string',
      aliases: { '@/*': './c/*' },
      file: 'c/t.stylex.js',
    },
    {
      name: 'a string target beside a list',
      aliases: { '@/none': ['./x'], '@/*': './c/*' },
      file: 'c/t.stylex.js',
    },
    {
      name: 'only a star, with characters of more than one byte',
      aliases: { '*': ['./c/t.stylex.js'] },
      importPath: 'é/日本/😀.stylex',
      file: 'c/t.stylex.js',
    },
  ])('has $name', ({ aliases, importPath = '@/t.stylex', file }) => {
    const { ours, babel: reference } = rulesOf(importPath, { aliases });

    expect(ours).toEqual(reference);
    expect(ours).toEqual(rulesOfFile(file));
  });
});

describe('a project with no package.json', () => {
  let bare: string;

  beforeAll(() => {
    bare = fs.realpathSync.native(fs.mkdtempSync(path.join(tmpdir(), 'stylex-no-package-')));
    fs.mkdirSync(path.join(bare, 'src'));
    fs.writeFileSync(path.join(bare, 'src/t.stylex.js'), '');
  });

  afterAll(() => {
    fs.rmSync(bare, { recursive: true, force: true });
  });

  test.each<{ name: string; importPath: string; withRoot: boolean; aliases?: () => Aliases }>([
    { name: 'a root directory', importPath: './t.stylex', withRoot: true },
    { name: 'no root directory', importPath: './t.stylex', withRoot: false },
    { name: 'the extension in the import', importPath: './t.stylex.js', withRoot: true },
    { name: 'a parent path', importPath: '../src/t.stylex', withRoot: true },
    {
      name: 'an alias',
      importPath: '@/t.stylex',
      withRoot: true,
      aliases: () => ({ '@/*': [path.join(bare, 'src/*')] }),
    },
  ])('gives the names of Babel with $name', ({ importPath, withRoot, aliases }) => {
    const { ours, babel: reference } = rulesOf(importPath, {
      aliases: aliases?.(),
      source: path.join(bare, 'src/page.js'),
      resolution: { type: 'commonJS', ...(withRoot ? { rootDir: bare } : {}) },
    });

    expect(ours).toEqual(reference);
  });
});

// A user without the permission to make a link cannot run this on Windows.
describe.skipIf(process.platform === 'win32')('a symbolic link to a token file', () => {
  beforeAll(() => {
    fs.mkdirSync(path.join(root, 'linked'));
    fs.symlinkSync(path.join(root, 'c/t.stylex.js'), path.join(root, 'linked/t.stylex.js'));
    fs.symlinkSync(path.join(root, 'c'), path.join(root, 'linked/directory'));
  });

  test.each<{ importPath: string; aliases?: () => Aliases }>([
    { importPath: './linked/t.stylex' },
    { importPath: './linked/t.stylex.js' },
    { importPath: './linked/directory/t.stylex' },
    { importPath: '@/t.stylex', aliases: () => ({ '@/*': ['./linked/*'] }) },
  ])('gives the names of Babel for $importPath', ({ importPath, aliases }) => {
    const { ours, babel: reference } = rulesOf(importPath, { aliases: aliases?.() });

    expect(ours).toEqual(reference);
  });

  // Babel uses the path of the link here, so its style reads a variable that no module declares.
  // See ADR 0001 of the path resolver.
  test.each<{ target: string; targetOf: () => string }>([
    { target: 'an absolute path', targetOf: () => path.join(root, 'linked/*') },
    { target: 'a /ROOT/ path', targetOf: () => '/ROOT/linked/*' },
  ])('gives the names of the real file for an alias to $target', ({ targetOf }) => {
    const { ours, babel: reference } = rulesOf('@/t.stylex', { aliases: { '@/*': [targetOf()] } });

    expect(ours).toEqual(rulesOfFile('c/t.stylex.js'));
    expect(reference).not.toEqual(ours);
  });
});

// A development server compiles a module again after the user adds the file that it needs.
describe('a token file that appears after a compile that did not find it', () => {
  test.each<{ file: string; importPath: string; aliases?: Aliases }>([
    { file: 'late/relative.stylex.js', importPath: './late/relative.stylex' },
    {
      file: 'late/alias.stylex.js',
      importPath: '@late/alias.stylex',
      aliases: { '@late/*': ['./late/*'] },
    },
    { file: 'node_modules/pkg/late.stylex.js', importPath: 'pkg/late.stylex' },
    { file: 'node_modules/late-pkg/t.stylex.js', importPath: 'late-pkg/t.stylex.js' },
  ])('is found for $importPath', ({ file, importPath, aliases }) => {
    expect(() => ourRulesOf(importPath, { aliases })).toThrow(
      'Could not resolve the path to the imported file.'
    );

    writeFile(file);

    expect(ourRulesOf(importPath, { aliases })).toEqual(rulesOfFile(file));
  });
});

describe('a package.json with fields of an unusual type', () => {
  test('does not stop the compile', () => {
    writeFile(
      'unusual/package.json',
      JSON.stringify({ name: 'unusual', main: false, module: { a: 1 } })
    );
    writeFile('unusual/t.stylex.js');

    const { ours, babel: reference } = rulesOf('./t.stylex', { source: 'unusual/page.js' });

    expect(ours).toEqual(reference);
  });
});

describe('a package with conditions in its exports', () => {
  const files = ['a.stylex.js', 'b.stylex.js'];

  test.each([
    { first: 'require', second: 'import' },
    { first: 'development', second: 'import' },
    { first: 'production', second: 'import' },
    { first: 'require', second: 'node' },
    { first: 'browser', second: 'default' },
  ])('ignores $first and takes $second', ({ first, second }) => {
    const name = `skips-${first}-${second}`;

    writePackage(
      name,
      { './t.stylex': { [first]: './a.stylex.js', [second]: './b.stylex.js' } },
      files
    );

    const { ours, babel: reference } = rulesOf(`${name}/t.stylex`);

    expect(ours).toEqual(reference);
    expect(ours).toEqual(rulesOfFile(`node_modules/${name}/b.stylex.js`));
  });

  test.each([
    { first: 'import', second: 'node' },
    { first: 'node', second: 'import' },
    { first: 'default', second: 'import' },
  ])('takes $first before $second, in the order of the package', ({ first, second }) => {
    const name = `order-${first}-${second}`;

    writePackage(
      name,
      { './t.stylex': { [first]: './a.stylex.js', [second]: './b.stylex.js' } },
      files
    );

    const { ours, babel: reference } = rulesOf(`${name}/t.stylex`);

    expect(ours).toEqual(reference);
    expect(ours).toEqual(rulesOfFile(`node_modules/${name}/a.stylex.js`));
  });

  test('takes the same file through an alias', () => {
    writePackage(
      'aliased',
      { './t.stylex': { require: './a.stylex.js', import: './b.stylex.js' } },
      files
    );

    const { ours, babel: reference } = rulesOf('@/t.stylex', { aliases: { '@/*': ['aliased/*'] } });

    expect(ours).toEqual(reference);
    expect(ours).toEqual(rulesOfFile('node_modules/aliased/b.stylex.js'));
  });

  // A difference on purpose: Babel does not find the file.
  test('still finds a file that only has the condition require', () => {
    writePackage('only-require', { './t.stylex': { require: './a.stylex.js' } }, files);

    expect(() => babelRulesOf('only-require/t.stylex')).toThrow('Could not resolve the path');
    expect(ourRulesOf('only-require/t.stylex')).toEqual(
      rulesOfFile('node_modules/only-require/a.stylex.js')
    );
  });

  // The other extension is a separate name for Babel, and it gets the file of that name.
  test('takes a file for import before one for require with a shorter name', () => {
    writePackage(
      'two-names',
      {
        './t.stylex': { require: './a.stylex.js' },
        './t.stylex.js': { import: './b.stylex.js' },
      },
      files
    );

    const { ours, babel: reference } = rulesOf('two-names/t.stylex');

    expect(ours).toEqual(reference);
    expect(ours).toEqual(rulesOfFile('node_modules/two-names/b.stylex.js'));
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
