import { existsSync } from 'node:fs';
import path from 'node:path';

import { beforeEach, describe, expect, test } from 'vitest';

import { namedPackageOf, packagesAbove } from '../src/package-of';
import type { Package } from '../src/package-of';
import { runRulesGraph, styled, writeFiles } from './run-rules-graph';
import { makeTemporaryDirectory } from './temporary-directory';

/** Has the application in `app` and other packages beside it. */
let workspace: string;

/** The files that `follow` wrote. The mark of a file is its place in this list. */
let markedFiles: string[];

const write = (name: string, text: string): void => writeFiles(workspace, { [name]: text });

const writePackage = (directory: string, name?: unknown, more: object = {}): void => {
  write(`${directory}/package.json`, JSON.stringify({ name, type: 'module', ...more }));
};

beforeEach(() => {
  // The answers of `package-of.ts` stay for the life of the process, so each test
  // has a new directory.
  workspace = makeTemporaryDirectory('followed');
  markedFiles = [];
  writePackage('.', 'workspace-root');
  writePackage('app', 'app');
});

interface Followed {
  /** The files whose rules are in the stylesheet, from the root of the workspace. Sorted. */
  files: string[];
  warnings: string[];
}

const STYLED = styled(0);

/** The message for a package with styles that is in no list. */
const notInList = (name: string): string =>
  `The package "${name}" has styles that are not in the stylesheet. Add the package to extractionPackages.`;

interface Options {
  followedPackages?: string[];
  /** The module that has the import. */
  importer?: string;
  /** What the import resolves to on the server, by the first condition that matches. */
  serverFiles?: Record<string, string>;
}

/**
 * Collects the rules from a module with one import.
 *
 * @param file - What the import resolves to. Absent if there is no such file. If a test did
 *   not write it, it has no style, and imports a module with one. The style is thus in the
 *   sheet only if the graph goes through the file.
 */
async function follow(
  specifier: string,
  file?: string,
  {
    followedPackages = ['ui', '@scope/theme'],
    importer = 'app/page.js',
    serverFiles = {},
  }: Options = {}
): Promise<Followed> {
  for (const name of [file, ...Object.values(serverFiles)]) {
    if (name !== undefined && !existsSync(path.join(workspace, name))) {
      const mark = markedFiles.push(name) - 1;

      write(name, `import './mark-${mark}';`);
      write(`marks/mark-${mark}.js`, styled(mark));
    }
  }

  write(importer, `import ${JSON.stringify(specifier)};`);

  const { marks, warnings } = await runRulesGraph({
    roots: [path.join(workspace, importer)],
    followedPackages,
    resolve: (_directory, request, conditionNames = []) => {
      if (request.startsWith('./mark-')) {
        return path.join(workspace, 'marks', `${request}.js`);
      }

      if (request !== specifier) {
        return undefined;
      }

      const condition = conditionNames.find(name => name in serverFiles);
      const found = condition === undefined ? file : serverFiles[condition];

      return found === undefined ? undefined : path.join(workspace, found);
    },
  });

  return { warnings, files: marks.flatMap(mark => markedFiles[mark] ?? []).sort() };
}

describe('the imports whose rules are in the stylesheet', () => {
  test.each([
    ['a relative path', './button', 'app/button.js'],
    ['a relative path to a different package', '../lib/button', 'lib/button.js'],
    ['an alias in the application', '@/button', 'app/src/button.tsx'],
    ['an alias that looks like a package', 'components/button', 'app/components/button.js'],
    ['an alias with one character', '~', 'app/index.js'],
    ['an import of the package itself', 'app/button', 'app/button.js'],
    ['a private import of the package', '#button', 'app/button.js'],
    ['an alias to the source of a workspace package', '@lib/button', 'lib/src/button.ts'],
    ['an alias with the name of a package that is not linked', 'lib', 'lib/src/index.ts'],
    ['a package of the list', 'ui', 'node_modules/ui/index.js'],
    ['a file of a package of the list', 'ui/deep/button', 'node_modules/ui/deep/button.js'],
    ['a package of the list with a scope', '@scope/theme', 'node_modules/@scope/theme/index.js'],
    ['a workspace package of the list', 'ui/button', 'packages/ui/button.js'],
    ['an alias to a package of the list', 'design', 'node_modules/ui/index.js'],
  ])('follow %s', async (_title, specifier, file) => {
    writePackage('lib', 'lib');
    writePackage('packages/ui', 'ui');
    writePackage('node_modules/ui', 'ui');
    writePackage('node_modules/@scope/theme', '@scope/theme');

    expect(await follow(specifier, file)).toEqual({ files: [file], warnings: [] });
  });

  test.each([
    ['@my-org/*', '@my-org/ui', true],
    ['@my-org/*', '@my-org/ui/button', true],
    ['@my-org/ui-*', '@my-org/ui-kit', true],
    ['@my-org/ui-*', '@my-org/ui', false],
    ['@my-org/*', '@my-org-2/ui', false],
    ['@my-org/*', 'my-org', false],
    ['ui-*', 'ui-kit', true],
    ['ui-*', '@my-org/ui-kit', false],
    ['*-ui', 'my-ui', true],
    // Only `*` is a pattern.
    ['my.ui*', 'my-ui-kit', false],
    ['a*b*c', 'a-b-c', true],
  ])('with the glob %s in the list, follow %s: %s', async (glob, specifier, isFollowed) => {
    const file = `node_modules/${specifier}/index.js`;

    expect((await follow(specifier, file, { followedPackages: ['x', glob] })).files).toEqual(
      isFollowed ? [file] : []
    );
  });

  // A missing file of a package that the user names gives a warning.
  test.each([
    ['a path of a server, with no glob', '/vendor/w.js', ['ui']],
    ['a path of a server, with a glob', '/vendor/w.js', ['ui-*']],
    ['a module of Node.js', 'fs', ['f*']],
    ['a file of a module of Node.js', 'fs/promises', ['f*']],
    ['a module of Node.js with the prefix', 'node:fs', ['node*']],
  ])('gives no warning for %s', async (_title, specifier, followedPackages) => {
    expect(await follow(specifier, undefined, { followedPackages })).toEqual({
      files: [],
      warnings: [],
    });
  });

  test('a glob does not follow the runtime of StyleX', async () => {
    const file = 'node_modules/@stylexjs/stylex/index.js';

    expect(
      (await follow('@stylexjs/stylex', file, { followedPackages: ['@stylexjs/*'] })).files
    ).toEqual([]);
  });

  test.each([
    ['a package', 'other', 'node_modules/other/index.js'],
    ['a file of a package', 'other/button', 'node_modules/other/button.js'],
    ['a package whose name starts with a name of the list', 'ui-kit', 'node_modules/ui-kit/i.js'],
    ['a different package of a scope', '@scope/other', 'node_modules/@scope/other/index.js'],
    ['an alias to a package', 'compat', 'node_modules/other/index.js'],
    ['a linked workspace package', 'lib', 'lib/index.js'],
    ['a link with a different name', '@scope/lib-link/button', 'lib/button.js'],
    [
      'a directory of node_modules with no package.json',
      '.generated',
      'node_modules/.generated/i.js',
    ],
    ['an image', '@/icon.svg', 'app/icon.svg'],
    ['a stylesheet of a package of the list', 'ui/style.css', 'node_modules/ui/style.css'],
  ])('do not follow %s', async (_title, specifier, file) => {
    writePackage('lib', 'lib');
    writePackage('node_modules/ui', 'ui');
    writePackage('node_modules/other', 'other');
    writePackage('node_modules/ui-kit', 'ui-kit');
    writePackage('node_modules/@scope/other', '@scope/other');
    // Stand for the links that a package manager makes.
    writePackage('node_modules/lib', 'lib');
    writePackage('app/node_modules/@scope/lib-link', 'lib');

    expect(await follow(specifier, file)).toEqual({ files: [], warnings: [] });
  });

  // The webpack plugin compiles these packages by default too.
  test.each([
    ['@stylexjs/open-props', '@stylexjs/open-props/lib/colors.stylex'],
    ['an alias', 'props'],
  ])('follow the packages of StyleX by default: %s', async (_name, specifier) => {
    const file = 'node_modules/@stylexjs/open-props/lib/colors.stylex.js';

    writePackage('node_modules/@stylexjs/open-props', '@stylexjs/open-props');

    expect(await follow(specifier, file, { followedPackages: [] })).toEqual({
      files: [file],
      warnings: [],
    });
  });

  // Almost each module imports the runtime, which has no styles. A search for its files
  // in each directory would only cost time.
  test('do not follow the runtime of StyleX', async () => {
    writePackage('node_modules/@stylexjs/stylex', '@stylexjs/stylex');

    for (const specifier of ['@stylexjs/stylex', 'runtime']) {
      expect(await follow(specifier, 'node_modules/@stylexjs/stylex/lib/stylex.js')).toEqual({
        files: [],
        warnings: [],
      });
    }

    expect(await follow('@stylexjs/stylex')).toEqual({ files: [], warnings: [] });
    // The end of the scope is a part of the match.
    writePackage('node_modules/@stylexjs-ui/a', '@stylexjs-ui/a');
    expect((await follow('@stylexjs-ui/a', 'node_modules/@stylexjs-ui/a/i.js')).files).toEqual([]);
  });

  test('stop at a package that a package of the list imports', async () => {
    writePackage('node_modules/ui', 'ui');
    writePackage('node_modules/other', 'other');

    const importer = 'node_modules/ui/index.js';

    expect((await follow('other', 'node_modules/other/index.js', { importer })).files).toEqual([]);
    expect((await follow('#own', 'node_modules/ui/own.js', { importer })).files).toEqual([
      'node_modules/ui/own.js',
    ]);
  });

  test('add each file that the server gets from a package', async () => {
    writePackage('node_modules/ui', 'ui', {
      exports: { 'react-server': './react-server.js', node: './node.js', browser: './browser.js' },
    });

    const serverFiles = {
      'react-server': 'node_modules/ui/react-server.js',
      node: 'node_modules/ui/node.js',
    };

    expect((await follow('ui', 'node_modules/ui/browser.js', { serverFiles })).files).toEqual([
      'node_modules/ui/browser.js',
      'node_modules/ui/node.js',
      'node_modules/ui/react-server.js',
    ]);
    // The package has no file for the browser.
    expect(await follow('ui', undefined, { serverFiles })).toEqual({
      files: ['node_modules/ui/node.js', 'node_modules/ui/react-server.js'],
      warnings: [],
    });
  });

  test.each(['./a', '@/a'])(
    'add one file for %s, which no package.json changes',
    async specifier => {
      const serverFiles = { node: 'app/server.js' };

      expect((await follow(specifier, 'app/a.js', { serverFiles })).files).toEqual(['app/a.js']);
    }
  );

  // For example a directory whose `package.json` has a `main` and a `browser` field.
  test('add the server file of a relative import of a different package', async () => {
    writePackage('app/button', undefined, { main: 'main.js', browser: 'browser.js' });

    expect(
      (
        await follow('./button', 'app/button/browser.js', {
          serverFiles: { node: 'app/button/main.js' },
        })
      ).files
    ).toEqual(['app/button/browser.js', 'app/button/main.js']);
  });

  test('add a file that the `browser` field replaces, which the server gets', async () => {
    writePackage('node_modules/ui', 'ui', { browser: { './a.js': './b.js' } });

    expect(
      await follow('./a.js', 'node_modules/ui/b.js', {
        importer: 'node_modules/ui/index.js',
        serverFiles: { node: 'node_modules/ui/a.js' },
      })
    ).toEqual({ files: ['node_modules/ui/a.js', 'node_modules/ui/b.js'], warnings: [] });
  });

  /** Counts the searches for one import. */
  const searchesFor = async (
    specifier: string,
    file: string,
    importer = 'app/page.js'
  ): Promise<number> => {
    write(importer, `import ${JSON.stringify(specifier)};`);
    write(file, 'export const a = 1;');

    const { searches } = await runRulesGraph({
      roots: [path.join(workspace, importer)],
      followedPackages: ['ui'],
      resolve: () => path.join(workspace, file),
    });

    return searches;
  };

  test.each<[string, object]>([
    ['no other field', {}],
    ['a `main` field', { main: './index.js' }],
    ['a string as `exports`', { exports: './index.js' }],
    ['an array as `exports`', { exports: ['./index.js', './other.js'] }],
    ['paths in `exports`', { exports: { '.': './index.js', './*': './src/*.js', './a': null } }],
    [
      'conditions that are the same for each runtime',
      {
        exports: { '.': { types: './i.d.ts', import: { default: './i.js' }, require: './i.cjs' } },
      },
    ],
    ['`exports`, which hides its `module` field', { exports: './index.js', module: './m.js' }],
    ['`imports`, which only the package itself can use', { imports: { '#a': { node: './a.js' } } }],
    ['`exports` with a wrong type', { exports: 7 }],
  ])('take one search in a package with %s', async (_title, fields) => {
    writePackage('node_modules/ui', 'ui', fields);

    expect(await searchesFor('ui', 'node_modules/ui/index.js')).toBe(1);
  });

  test.each<[string, object]>([
    ['a `react-server` condition', { exports: { 'react-server': './a.js', default: './b.js' } }],
    [
      'a nested condition',
      { exports: { './a': { import: { node: './n.js' }, default: './b.js' } } },
    ],
    ['a condition in an array', { exports: { '.': ['./a.js', { browser: './b.js' }] } }],
    ['a condition that StyleX does not know', { exports: { custom: './a.js' } }],
    ['a `browser` file', { main: './index.js', browser: './browser.js' }],
    ['a `browser` map', { exports: './index.js', browser: { './a.js': false } }],
    ['a `module` field', { main: './index.js', module: './index.mjs' }],
    ['a `module` field and no value for `exports`', { exports: null, module: './index.mjs' }],
  ])('take five searches in a package with %s', async (_title, fields) => {
    writePackage('node_modules/ui', 'ui', fields);

    expect(await searchesFor('ui', 'node_modules/ui/index.js')).toBe(5);
  });

  test('take five searches if a package.json below the package selects the file', async () => {
    writePackage('node_modules/ui', 'ui');
    // The file for the browser is not beside this `package.json`.
    writePackage('node_modules/ui/button', undefined, { browser: '../esm/button.js' });
    writePackage('node_modules/ui/esm');

    expect(await searchesFor('ui/button', 'node_modules/ui/esm/button.js')).toBe(5);
    expect(await searchesFor('ui/card', 'node_modules/ui/esm/card.js')).toBe(1);
  });

  // For example the `package.json` that a build tool writes into `dist`.
  test.each([undefined, 'ui', 'ui-esm'])(
    'take five searches if a package.json with the name %o is between the file and the package',
    async name => {
      writePackage('node_modules/ui', 'ui', { exports: { './*': { node: './n.js' } } });
      writePackage('node_modules/ui/esm', name);

      expect(await searchesFor('ui/card', 'node_modules/ui/esm/card.js')).toBe(5);
    }
  );

  // Another field, such as `browser`, can select the package. StyleX cannot find which one.
  test.each(['node_modules/ui-web/i.js', 'packages/other/i.js'])(
    'take five searches if the file is in a package with a different name: %s',
    async file => {
      writePackage('node_modules/ui', 'ui', { browser: { './index.js': 'ui-web' } });
      writePackage('node_modules/ui-web', 'ui-web');
      writePackage('packages/other', 'other');

      expect(await searchesFor('ui', file)).toBe(5);
    }
  );

  // The package that holds `node_modules` has no effect on the packages in it.
  test.each([
    ['of the project', 'app', 'app/node_modules/ui'],
    ['of the workspace', '.', 'node_modules/ui'],
    ['of the store of pnpm', '.', 'node_modules/.pnpm/ui@1.0.0/node_modules/ui'],
    ['of a different package', 'app/node_modules/other', 'app/node_modules/other/node_modules/ui'],
  ])(
    'an import takes one search for a package in the node_modules %s',
    async (_title, holder, directory) => {
      writePackage(holder, 'holder', { exports: { node: './n.js', default: './i.js' } });
      writePackage(directory, 'ui');

      expect(await searchesFor('ui', `${directory}/index.js`)).toBe(1);
    }
  );

  test('an import takes one search for a file at any depth of a package in node_modules', async () => {
    const levels = 'd/'.repeat(200);

    writePackage('app', 'app', { exports: { node: './n.js' } });
    writePackage('app/node_modules/ui', 'ui');

    expect(await searchesFor('ui/x', `app/node_modules/ui/${levels}x.js`)).toBe(1);
  });

  // The project of a container can be at the root of the disk, where a test writes no file.
  test('a package below the root of the disk does not have the package of the root', () => {
    const { root } = path.parse(workspace);
    const directory = path.join(root, 'node_modules', 'ui');
    const project: Package = {
      directory: root,
      manifest: path.join(root, 'package.json'),
      version: '1',
      hasBrowserMap: false,
      selectsByRuntime: true,
      hasRuntimeImports: false,
    };
    const lookups = new Map([
      [directory, project],
      [path.join(root, 'src'), project],
      [root, project],
    ]);

    expect(packagesAbove(path.join(directory, 'index.js'), lookups)).toEqual([]);
    expect(packagesAbove(path.join(root, 'src', 'index.js'), lookups)).toEqual([project]);
    // The project has no name, and no package is above it.
    expect(namedPackageOf(path.join(root, 'src', 'index.js'), lookups)).toBeUndefined();
  });

  test('take five searches for an alias to a different package', async () => {
    writePackage('pk', 'pk');
    writePackage('pk/src/button', undefined, { browser: '../../dist/b.js' });

    expect(await searchesFor('~pk/button', 'pk/dist/b.js')).toBe(5);
  });

  test('take five searches for a relative directory whose package.json selects the file', async () => {
    writePackage('app/pk', 'pk');
    writePackage('app/pk/src/button', undefined, { browser: '../../dist/b.js' });

    expect(await searchesFor('./pk/src/button', 'app/pk/dist/b.js')).toBe(5);
    expect(await searchesFor('./pk/src/card', 'app/pk/src/card.js')).toBe(1);
  });

  // Each `package.json` here gives the server a file that the search for the browser cannot show.
  test.each<[string, string, string, string, object]>([
    [
      'a file with a name that starts with the path',
      './button',
      'app/button.browser.js',
      'app/button',
      { main: '../button.server.js', browser: '../button.browser.js' },
    ],
    [
      'the directory of the package itself',
      '..',
      'app/pk/b.js',
      'app/pk',
      { main: './s.js', browser: './b.js' },
    ],
    [
      'an alias to an index file',
      '~/button',
      'app/button/index.js',
      'app/button',
      { main: './s.js', browser: './index.js' },
    ],
  ])('take five searches for %s', async (_title, specifier, file, directory, fields) => {
    writePackage(directory, specifier === '..' ? 'pk' : 'other', fields);

    expect(
      await searchesFor(specifier, file, specifier === '..' ? 'app/pk/src/i.js' : undefined)
    ).toBe(5);
  });

  test('take five searches for an alias of npm whose `exports` select by runtime', async () => {
    writePackage('node_modules/alias', 'ui', {
      exports: { './button': { node: './s.js', default: './button.js' } },
    });

    expect(await searchesFor('alias/button', 'node_modules/alias/button.js')).toBe(5);
  });

  test('take five searches if two packages have the name of the import', async () => {
    writePackage('.', 'ui');
    writePackage('packages/ui', 'ui');
    writePackage('packages/ui/button', undefined, {
      main: '../dist/s.js',
      browser: '../dist/b.js',
    });

    expect(await searchesFor('ui/button', 'packages/ui/dist/b.js')).toBe(5);
  });

  test('add the server file if the `browser` field removes the file of a different package', async () => {
    writePackage('app/pk', 'pk', { browser: { './s.js': false } });

    expect(await follow('./pk/s', undefined, { serverFiles: { node: 'app/pk/s.js' } })).toEqual({
      files: ['app/pk/s.js'],
      warnings: [],
    });
  });

  // An application has thousands of these.
  test.each([
    ['./card', 'app/card.tsx'],
    ['./card.js', 'app/card.ts'],
    ['./card.view', 'app/card.view.ts'],
    ['./card', 'app/card/index.ts'],
    ['@/card', 'app/src/card.tsx'],
    ['@/card', 'app/src/card/index.tsx'],
    // A library of a workspace can have no `package.json`.
    ['@my-org/icons', 'app/libs/icons/src/index.ts'],
    ['#/card', 'app/src/card.ts'],
    ['@components', 'app/src/components/index.ts'],
  ])('take one search for %s, which is the file %s', async (specifier, file) => {
    writePackage('lib', 'lib');

    expect(await searchesFor(specifier, file)).toBe(1);
  });

  // The `exports` of a package have no effect on a path.
  test('take one search for a relative import in a package that selects by runtime', async () => {
    writePackage('app', 'app', { exports: { node: './n.js' } });

    expect(await searchesFor('./a', 'app/a.js')).toBe(1);
  });

  test('take five searches if a package with a package.json below it imports itself', async () => {
    writePackage('node_modules/ui', 'ui', { exports: { './x': { node: './esm/xs.js' } } });
    writePackage('node_modules/ui/esm');

    expect(
      await searchesFor('ui/x', 'node_modules/ui/esm/x.js', 'node_modules/ui/esm/index.js')
    ).toBe(5);
  });

  test.each<[number, string, object, string]>([
    [1, 'a path', { '#a': './a.js' }, 'app/a.js'],
    [5, 'a condition', { '#a': { 'react-server': './b.js', default: './a.js' } }, 'app/a.js'],
    // This package selects by runtime.
    [5, 'a different package', { '#a': 'ui' }, 'node_modules/ui/i.js'],
  ])('take %i for a private import with %s', async (count, _title, imports, file) => {
    writePackage('app', 'app', { imports });
    writePackage('node_modules/ui', 'ui', { exports: { node: './n.js', default: './i.js' } });

    expect(await searchesFor('#a', file)).toBe(count);
  });

  test('name a package that has no package.json by its directory', async () => {
    const file = 'node_modules/legacy/index.js';

    write(file, STYLED);

    expect((await follow('legacy', file)).warnings).toEqual([notInList('legacy')]);
  });

  test.each([
    ['a style', 'create({ root: { color: "red" } })'],
    ['a token', 'defineVars({ ink: "red" })'],
    ['a constant', 'defineConsts({ wide: "@media (min-width: 1px)" })'],
  ])('give a warning for a package with %s that is in no list', async (_title, call) => {
    const file = 'node_modules/other/dist/part.stylex.js';

    writePackage('node_modules/other', 'other');
    writePackage('node_modules/other/dist');
    write(file, `import * as stylex from '@stylexjs/stylex';\nexport const s = stylex.${call};`);

    // An alias does not hide the name of the package.
    for (const specifier of ['other/part.stylex', 'compat']) {
      expect(await follow(specifier, file)).toEqual({ files: [], warnings: [notInList('other')] });
    }
  });

  test.each([
    [
      'only uses class names',
      "import * as s from '@stylexjs/stylex'; export const p = s.props({});",
    ],
    ['does not use StyleX', 'export const a = 1;'],
    ['has code that StyleX cannot read', "import '@stylexjs/stylex'; this is not JavaScript"],
    ['is empty', ''],
  ])('give no warning for a package in no list that %s', async (_title, text) => {
    writePackage('node_modules/other', 'other');
    write('node_modules/other/index.js', text);

    expect(await follow('other', 'node_modules/other/index.js')).toEqual({
      files: [],
      warnings: [],
    });
  });

  // For example `{ "type": "module" }` beside the ES modules of a package.
  test.each([undefined, 1, null])('read past a package.json with the name %o', async name => {
    writePackage('node_modules/ui', 'ui');
    writePackage('node_modules/ui/dist/esm', name);

    const file = 'node_modules/ui/dist/esm/index.js';

    expect((await follow('design', file)).files).toEqual([file]);
  });

  test.each(['', 'null', '[]', '{ "name": '])(
    'accept a package.json with the text %o',
    async text => {
      write('node_modules/broken/package.json', text);

      expect(await follow('broken', 'node_modules/broken/index.js')).toEqual({
        files: [],
        warnings: [],
      });
    }
  );

  // The nearest `package.json` is the one of the application, which does not own the file.
  test('do not follow a file in node_modules that has no package.json', async () => {
    expect((await follow('loose', 'app/node_modules/loose.js')).files).toEqual([]);
  });

  test('give a warning if a file that they need is absent', async () => {
    const { warnings } = await follow('ui/missing');

    expect(warnings).toEqual([expect.stringMatching(/could not find ui\/missing.*page\.js/)]);
    expect((await follow('./missing')).warnings).toHaveLength(1);
    // An optional package, or a module of Node.js.
    expect(await follow('other')).toEqual({ files: [], warnings: [] });
    expect(await follow('node:fs')).toEqual({ files: [], warnings: [] });
  });

  test('have no package if the list is empty', async () => {
    writePackage('node_modules/ui', 'ui');

    expect(
      (await follow('ui', 'node_modules/ui/index.js', { followedPackages: [] })).files
    ).toEqual([]);
  });
});
