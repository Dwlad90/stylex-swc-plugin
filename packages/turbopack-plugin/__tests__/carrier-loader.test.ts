import { mkdirSync, symlinkSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import { beforeEach, describe, expect, test } from 'vitest';

import carrierLoader from '../src/carrier-loader';
import type { CarrierLoaderOptions } from '../src/carrier-loader';
import { loaderContext } from './loader-context';
import { styled } from './run-rules-graph';
import { makeTemporaryDirectory } from './temporary-directory';

const OWN_CONTENT = '.own { color: red; }';

let projectDir: string;
let carrierPath: string;

beforeEach(() => {
  projectDir = makeTemporaryDirectory('carrier-loader');
  mkdirSync(path.join(projectDir, 'app'));
  mkdirSync(path.join(projectDir, '.next'));
  carrierPath = path.join(projectDir, 'app', 'carrier.css');
  writeFileSync(carrierPath, OWN_CONTENT);
});

/** The files that the last run of the loader watches. */
let watched: string[];

/** Runs the loader with a stand-in for the loader context of Turbopack. */
function runLoader(
  resourcePath = carrierPath,
  options: Pick<CarrierLoaderOptions, 'carrierContent' | 'transformCss'> = {}
): Promise<string> {
  watched = [];

  const page = path.join(projectDir, 'app', 'page.js');

  writeFileSync(page, styled(1));

  const context = loaderContext<ThisParameterType<typeof carrierLoader>>({
    resourcePath,
    mode: 'production' as const,
    sourceMap: false,
    addDependency: file => {
      watched.push(file);
    },
    addMissingDependency: () => undefined,
    emitWarning: () => undefined,
    getResolve: () => (directory: string, specifier: string) =>
      // Turbopack cannot read a file outside its root.
      specifier.startsWith('.') && directory.startsWith(projectDir)
        ? Promise.resolve(path.join(directory, specifier))
        : Promise.reject(new Error('not found')),
    getOptions: () => ({
      carrierPaths: ['/other/stylex.css', carrierPath],
      sheetOptions: {},
      ...options,
      moduleLoader: {
        transport: 'graph' as const,
        stateDir: path.join(projectDir, '.next'),
        memoId: 'id',
        rsOptions: { dev: false },
      },
      graph: {
        roots: [page],
        followedPackages: [],
        unusedGlobs: [],
        extraConditions: [],
        swcPluginsKeepImports: false,
      },
    }),
  });

  return carrierLoader.call(context, OWN_CONTENT);
}

describe('the loader of the carrier stylesheet', () => {
  test('puts the rules after the content of the carrier', async () => {
    const css = await runLoader();

    expect(css.startsWith(OWN_CONTENT)).toBe(true);
    expect(css).toContain('z-index:1');
  });

  test('leaves a different file with the same name unchanged', async () => {
    const other = path.join(projectDir, 'carrier.css');

    writeFileSync(other, OWN_CONTENT);

    expect(await runLoader(other)).toBe(OWN_CONTENT);
  });

  test.skipIf(process.platform === 'win32')(
    'knows the carrier when a directory of its path is a link',
    async () => {
      const link = path.join(projectDir, 'link');

      symlinkSync(path.dirname(carrierPath), link);

      expect(await runLoader(path.join(link, 'carrier.css'))).toContain('z-index:1');
    }
  );
});

test('puts carrierContent after the content of the carrier and before the rules', async () => {
  const css = await runLoader(carrierPath, { carrierContent: '@layer reset, stylex;' });

  expect(css).toMatch(/^\.own \{ color: red; \}\n@layer reset, stylex;\n.*z-index:1/s);
});

describe('the module of transformCss', () => {
  /** Writes the module, and runs the loader with it. */
  const transformWith = (name: string, text: string): Promise<string> => {
    const file = path.join(projectDir, name);

    writeFileSync(file, text);

    return runLoader(carrierPath, {
      carrierContent: '@layer stylex;',
      transformCss: { file, hash: 'of the config' },
    });
  };

  const REPLACE = "css.replace('z-index:1', 'z-index:2')";

  test.each([
    ['a.mjs', `export default css => ${REPLACE};`],
    ['a.mjs', `export default async css => ${REPLACE};`],
    ['a.mjs', `export default css => Buffer.from(${REPLACE});`],
    // An await at the top is only possible with `import`.
    ['a.mjs', `await null;\nexport default css => ${REPLACE};`],
    ['a.cjs', `module.exports = css => ${REPLACE};`],
    // The output of TypeScript and of Babel.
    ['a.cjs', `exports.__esModule = true;\nexports.default = css => ${REPLACE};`],
    ['a b.mjs', `export default css => ${REPLACE};`],
  ])('changes the rules: %s with %j', async (name, text) => {
    const css = await transformWith(name, text);

    expect(css).toContain('z-index:2');
    expect(css).not.toContain('z-index:1');
    expect(watched).toContain(path.join(projectDir, name));
  });

  // As with the webpack plugin, whose function gets only the CSS of StyleX.
  test('gets only the rules and the path of the carrier', async () => {
    const css = await transformWith(
      'args.mjs',
      'export default (css, filePath, ...others) => JSON.stringify({ css, filePath, others });'
    );
    const [own, content, args = ''] = css.split('\n');

    expect([own, content]).toEqual([OWN_CONTENT, '@layer stylex;']);
    expect(JSON.parse(args)).toEqual({
      css: expect.stringMatching(/^\.\w+\{z-index:1\}$/) as string,
      filePath: carrierPath,
      others: [],
    });
  });

  // In dev, one process runs the loader for each edit.
  test.each([
    ['edited.mjs', (text: string) => `export default () => '${text}';`],
    ['edited.cjs', (text: string) => `module.exports = () => '${text}';`],
  ])('is loaded again after an edit of %s', async (name, moduleOf) => {
    for (const text of ['.first{}', '.second{}', '.first{}']) {
      expect(await transformWith(name, moduleOf(text))).toContain(text);
    }
  });

  test('keeps its state while its text stays the same', async () => {
    const text = 'let runs = 0;\nexport default () => `.run-${(runs += 1)}{}`;';

    expect(await transformWith('state.mjs', text)).toContain('.run-1{');
    expect(await transformWith('state.mjs', text)).toContain('.run-2{');
  });

  test('can be outside the root of Turbopack, which cannot watch it', async () => {
    const file = path.join(makeTemporaryDirectory('outside'), 'transform.mjs');

    writeFileSync(file, `export default css => ${REPLACE};`);

    expect(
      await runLoader(carrierPath, { transformCss: { file, hash: 'of the config' } })
    ).toContain('z-index:2');
    expect(watched).not.toContain(file);
  });

  test.each([
    ['an error of the function', "export default () => { throw new Error('broken'); };", /broken/],
    ['a rejection', "export default () => Promise.reject(new Error('later'));", /later/],
    ['a syntax error', 'export default (', /./],
    ['no default export', 'export const transform = css => css;', /must export a function/],
    ['a different export', "export default 'css';", /must export a function/],
    ['no result', 'export default () => {};', /must return a string or a Buffer/],
    ['a wrong result', 'export default () => ({ css: "" });', /must return a string or a Buffer/],
  ])('gives an error that names the module: %s', async (_name, text, message) => {
    const result = transformWith('wrong.mjs', text);

    await expect(result).rejects.toThrow(/transformCss.*wrong\.mjs/);
    await expect(result).rejects.toThrow(message);
  });

  test('can give an empty sheet', async () => {
    expect(await transformWith('empty.mjs', "export default () => '';")).toBe(
      `${OWN_CONTENT}\n@layer stylex;\n`
    );
  });

  // A dev server stays, and runs the loader again for the next edit of a style.
  test.each([
    ['user.mjs', 'absent.mjs', "import text from './absent.mjs';\nexport default () => text;"],
    [
      'user.cjs',
      'absent.cjs',
      "const text = require('./absent.cjs');\nmodule.exports = () => text;",
    ],
  ])('works after the correction of an import of %s', async (name, imported, text) => {
    await expect(transformWith(name, text)).rejects.toThrow(/absent/);

    writeFileSync(
      path.join(projectDir, imported),
      `${imported.endsWith('.cjs') ? 'module.exports =' : 'export default'} '.corrected{}';`
    );
    expect(await transformWith(name, text)).toContain('.corrected{}');
  });
});
