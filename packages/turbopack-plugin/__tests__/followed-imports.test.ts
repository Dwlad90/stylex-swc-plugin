import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { afterEach, beforeEach, describe, expect, test } from 'vitest';

import rulesVariantLoader from '../src/rules-variant-loader';

/** Has the application in `app` and other packages beside it. */
let workspace: string;

const write = (name: string, text: string): void => {
  const file = path.join(workspace, name);

  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, text);
};

const writePackage = (directory: string, name?: unknown): void => {
  write(`${directory}/package.json`, JSON.stringify({ name, type: 'module' }));
};

beforeEach(() => {
  // The answers of `package-of.ts` stay for the life of the process, so each test
  // has a new directory.
  workspace = realpathSync(mkdtempSync(path.join(tmpdir(), 'stylex-followed-')));
  writePackage('.', 'workspace-root');
  writePackage('app', 'app');
});

afterEach(() => {
  rmSync(workspace, { recursive: true, force: true });
});

interface Followed {
  /** The files that the rules variant requests, from the root of the workspace. */
  files: string[];
  warnings: string[];
}

/**
 * Runs the loader on a module with one import, with a stand-in for the loader
 * context of Turbopack.
 *
 * @param file - What the import resolves to. Absent if there is no such file.
 * @param importer - The module that has the import.
 */
async function follow(
  specifier: string,
  file?: string,
  { followedPackages = ['ui', '@scope/theme'], importer = 'app/page.js' } = {}
): Promise<Followed> {
  const warnings: string[] = [];
  const resourcePath = path.join(workspace, importer);
  const context = {
    context: path.dirname(resourcePath),
    resourcePath,
    sourceMap: false,
    getOptions: () => ({ rsOptions: { dev: false }, followedPackages }),
    emitWarning: (warning: Error) => warnings.push(warning.message),
    getResolve: () => () =>
      file === undefined
        ? Promise.reject(new Error('not found'))
        : Promise.resolve(path.join(workspace, file)),
  };
  const code = await rulesVariantLoader.call(
    context as unknown as ThisParameterType<typeof rulesVariantLoader>,
    `import ${JSON.stringify(specifier)};`
  );

  return {
    warnings,
    files: Array.from(
      code.matchAll(/require\("([^"?]+)\?stylexswc-rules"\)/g),
      ([, request = '']) =>
        path.relative(workspace, path.resolve(context.context, request)).split(path.sep).join('/')
    ),
  };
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

  test('stop at a package that a package of the list imports', async () => {
    writePackage('node_modules/ui', 'ui');
    writePackage('node_modules/other', 'other');

    const importer = 'node_modules/ui/index.js';

    expect((await follow('other', 'node_modules/other/index.js', { importer })).files).toEqual([]);
    expect((await follow('#own', 'node_modules/ui/own.js', { importer })).files).toEqual([
      'node_modules/ui/own.js',
    ]);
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
