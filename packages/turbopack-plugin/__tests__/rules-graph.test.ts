import { readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';

import { buildStylesheet } from '@stylexswc/plugin-shared/stylesheet';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

import { compileOtherFile } from '../src/compile-module';
import { runRulesGraph, styled, writeFiles } from './run-rules-graph';
import type { CollectedGraph } from './run-rules-graph';
import { makeTemporaryDirectory } from './temporary-directory';

let directory: string;

beforeEach(() => {
  directory = makeTemporaryDirectory('graph');
});

/** A busy system needs more time for thousands of files. */
const LARGE_TEST_TIMEOUT = 30_000;

type Options = Omit<Parameters<typeof runRulesGraph>[0], 'roots'> & { roots?: string[] };

/** Writes the files, and collects the rules from `page.js`. */
function collect(
  files: Record<string, string>,
  { roots = ['page.js'], ...more }: Options = {}
): Promise<CollectedGraph> {
  writeFiles(directory, files);

  return runRulesGraph({ ...more, roots: roots.map(file => path.join(directory, file)) });
}

describe('the rules graph', () => {
  test('has the rules of each module that a root reaches', async () => {
    const { marks, warnings } = await collect(
      {
        'page.js': styled(1, ['./a', './plain']),
        'other.js': styled(2),
        'a.js': `${styled(3)}\nexport * from './b';`,
        'b.js': "export const load = () => import('./lazy');",
        'lazy.js': styled(4),
        // No StyleX, but an import of a module that has it.
        'plain.js': "import './after-plain';",
        'after-plain.js': styled(5),
        'not-reached.js': styled(6),
      },
      { roots: ['page.js', 'other.js'] }
    );

    expect(marks).toEqual([1, 2, 3, 4, 5]);
    expect(warnings).toEqual([]);
  });

  test('has the rules of a module that a `require` or a condition selects', async () => {
    const { marks, warnings } = await collect({
      'page.js': [
        "const a = require('./a');",
        "export const load = dark => import(dark ? './dark' : './light');",
      ].join('\n'),
      'a.js': styled(1),
      'dark.js': styled(2),
      'light.js': styled(3),
    });

    expect(marks).toEqual([1, 2, 3]);
    expect(warnings).toEqual([]);
  });

  test('goes through a module that only has a `require`', async () => {
    const { marks } = await collect({
      'page.js': "require('./middle');",
      'middle.js': "module.exports = require('./a');",
      'a.js': styled(1),
    });

    expect(marks).toEqual([1]);
  });

  test('has the rules of a package that only a `require` can load', async () => {
    const { marks, warnings } = await collect(
      {
        'package.json': '{ "name": "app" }',
        'page.js': "require('ui'); require('ui/optional'); require('./absent');",
        'node_modules/ui/package.json': '{ "name": "ui", "exports": { "require": "./i.js" } }',
        'node_modules/ui/i.js': styled(1),
      },
      {
        followedPackages: ['ui'],
        resolve: (_from, specifier, conditions = []) =>
          specifier === 'ui' && conditions.includes('require')
            ? path.join(directory, 'node_modules/ui/i.js')
            : undefined,
      }
    );

    expect(marks).toEqual([1]);
    expect(warnings).toEqual([]);
  });

  // Turbopack gives an error for each absent module that is not optional.
  test('gives no warning for an optional module that is absent', async () => {
    const { marks, warnings } = await collect(
      {
        'page.js': [
          "import './a';",
          "try { require('./optional'); } catch {}",
          "try { require('ui/optional'); } catch {}",
          "const b = c => require(c ? './one' : './two');",
        ].join('\n'),
        'a.js': styled(1),
      },
      {
        followedPackages: ['ui'],
        resolve: (from, specifier) =>
          specifier === './a' ? path.join(from, `${specifier}.js`) : undefined,
      }
    );

    expect(marks).toEqual([1]);
    expect(warnings).toEqual([]);
  });

  test.each([
    "import './absent';",
    "export * from\n './absent';",
    'import(`./absent`);',
    "import(/* webpackPrefetch: true */ './absent');",
    "import a from // why\n './absent';",
  ])('gives a warning for a module that is absent: %s', async source => {
    const { warnings } = await collect({ 'page.js': source }, { resolve: () => undefined });

    expect(warnings).toEqual([expect.stringContaining('could not find ./absent')]);
  });

  test('reads a long text around an absent import in a short time', async () => {
    const { warnings } = await collect(
      {
        'page.js': [
          `/* import${' '.repeat(200_000)}x */`,
          `/* ${"'./absent'".repeat(20_000)} */`,
          `/* ${'import /* '.repeat(20_000)} */`,
          `// import ${'/**/'.repeat(45)}x './absent'`,
          "import './absent';",
        ].join('\n'),
      },
      { resolve: () => undefined }
    );

    expect(warnings).toHaveLength(1);
  });

  test('visits a module one time when many modules or a cycle reach it', async () => {
    const { marks, modules } = await collect(
      {
        'page.js': styled(1, ['./a', './b', './a', './page']),
        'a.js': styled(2, ['./b']),
        'b.js': styled(3, ['./a', './b']),
      },
      { roots: ['page.js', 'a.js'] }
    );

    expect(marks).toEqual([1, 2, 3]);
    expect(modules).toBe(3);
  });

  // Turbopack takes the TypeScript file, and the code has the variables of the other one.
  test('has the rules of both token files with one name', async () => {
    const { marks } = await collect(
      {
        'page.js': "import './t.stylex'; import './plain';",
        't.stylex.ts': styled(1),
        't.stylex.js': styled(2),
        'plain.ts': styled(3),
        'plain.js': styled(4),
      },
      {
        resolve: (from, specifier) =>
          specifier.startsWith('.')
            ? path.join(from, `${specifier}.ts`)
            : Promise.reject(new Error('Not found')),
      }
    );

    expect(marks).toEqual([1, 2, 3]);
  });

  // Turbopack does not see the reads, so an edit of each file must run the loader again.
  test('watches each module, also one with no StyleX and no import', async () => {
    const { dependencies } = await collect({
      'page.js': "import './a';",
      'a.js': 'export const a = 1;',
    });

    expect(dependencies).toEqual(['page.js', 'a.js'].map(file => path.join(directory, file)));
  });

  test('reads no file that cannot have StyleX', async () => {
    const { modules, warnings } = await collect(
      { 'page.js': "import './icon.svg'; import './style.css'; import './data.json';" },
      { resolve: (from, specifier) => path.join(from, specifier) }
    );

    expect(modules).toBe(1);
    expect(warnings).toEqual([]);
  });

  // A request of Turbopack cannot have these characters in its path.
  test('reads a file whose path has a #, a ?, a quote or a space', async () => {
    // Windows permits no `?` and no `"` in a name.
    const names = ['c#d', "g'h", 'i j', process.platform === 'win32' ? 'e' : 'e?f"'];
    const { marks } = await collect({
      'page.js': names.map(name => `import ${JSON.stringify(`./${name}`)};`).join('\n'),
      ...Object.fromEntries(names.map((name, index) => [`${name}.js`, styled(index + 1)])),
    });

    expect(marks).toEqual([1, 2, 3, 4]);
  });

  test('is empty for an empty file', async () => {
    expect(await collect({ 'page.js': '' })).toMatchObject({ marks: [], warnings: [] });
  });

  test('searches with the conditions of each runtime, and with those of the config', async () => {
    const searches = new Set<string>();

    await collect(
      { 'page.js': "import 'ui';" },
      {
        extraConditions: ['next-js'],
        resolve: (_directory, _specifier, conditionNames = []) => {
          searches.add(conditionNames.join(' '));

          return undefined;
        },
      }
    );

    expect([...searches]).toEqual([
      'browser import module production next-js',
      'node import module production next-js',
      'react-server node import module production next-js',
      // Next.js does not add them for the edge runtime.
      'edge-light browser import module production',
      'react-server edge-light browser import module production',
    ]);
  });

  test('asks Turbopack one time for each specifier of a directory', async () => {
    const names = Array.from({ length: 50 }, (_value, index) => `m${index}`);
    const { marks, searches } = await collect({
      'page.js': names.map(name => `import './${name}';`).join('\n'),
      ...Object.fromEntries(names.map((name, index) => [`${name}.js`, styled(index, ['./a'])])),
      'a.js': styled(100),
    });
    // Also the imports of `@stylexjs/stylex`, for the browser and for the server.
    const others = 5;

    expect(marks).toHaveLength(51);
    expect(searches).toBeLessThanOrEqual(names.length + 1 + others);
  });

  test(
    'handles a module with thousands of styles and imports',
    async () => {
      const count = 3000;
      const numbers = Array.from({ length: count }, (_value, index) => index);
      const { marks, modules } = await collect({
        'page.js': [
          "import * as stylex from '@stylexjs/stylex';",
          ...numbers.map(index => `import './m${index}';`),
          `export const s = stylex.create({ ${numbers.map(index => `k${index}: { zIndex: ${index} }`).join()} });`,
        ].join('\n'),
        ...Object.fromEntries(numbers.map(index => [`m${index}.js`, `export const v = ${index};`])),
      });

      expect(marks).toHaveLength(count);
      expect(modules).toBe(count + 1);
    },
    LARGE_TEST_TIMEOUT
  );

  // A walk with recursion could fill the call stack here.
  test(
    'follows a chain of 5,000 imports',
    async () => {
      const last = 5000;
      const chain = Object.fromEntries(
        Array.from({ length: last }, (_value, index) => [
          `m${index}.js`,
          `import './m${index + 1}';`,
        ])
      );
      const { marks } = await collect({
        'page.js': "import './m0';",
        ...chain,
        [`m${last}.js`]: styled(1),
      });

      expect(marks).toEqual([1]);
    },
    LARGE_TEST_TIMEOUT
  );
});

// Turbopack reads a file later than the graph, and starts to watch it at the end of the loader.
// The code would then come from the new text, and the sheet from the old one.
describe('a file that changes after the graph read it', () => {
  /** Changes the files when the graph searches for the first import of `late.js`. */
  const collectWith = (
    change: () => void,
    edited = styled(2, ['./old'])
  ): Promise<CollectedGraph> => {
    let hasChanged = false;

    return collect(
      {
        'page.js': styled(1, ['./edited', './late']),
        'edited.js': edited,
        'old.js': styled(3),
        'late.js': styled(4, ['./last']),
        'last.js': styled(5),
      },
      {
        resolve: async (from, specifier) => {
          if (specifier === './last' && !hasChanged) {
            hasChanged = true;
            // The visits of the other files end first.
            await wait(100);
            change();
          }

          return specifier.startsWith('.') ? path.join(from, `${specifier}.js`) : undefined;
        },
      }
    );
  };

  // Turbopack can read the file before the change or after it.
  test('gives the rules of both texts, and the imports of the new one', async () => {
    const { marks } = await collectWith(() => {
      writeFiles(directory, { 'edited.js': styled(20, ['./new']), 'new.js': styled(30) });
    });

    // The rules of the old import do no harm.
    expect(marks).toEqual([1, 2, 3, 4, 5, 20, 30]);
  });

  // The compiler uses the first value of a variable that it gets.
  test('gives a variable only its new value', async () => {
    const tokens = (color: string): string =>
      `import * as stylex from '@stylexjs/stylex';\nexport const t = stylex.defineVars({ ink: '${color}' });`;

    writeFiles(directory, { 'edited.stylex.js': tokens('red') });

    const { rules } = await collectWith(() => {
      writeFiles(directory, { 'edited.stylex.js': tokens('blue') });
    }, "import './edited.stylex';");
    const sheet = buildStylesheet(rules, {});

    expect(sheet).toContain(':blue');
    expect(sheet).not.toContain(':red');
  });

  // The compiler takes `t.stylex.js` before `t.stylex.ts`, and Turbopack finds the second one.
  test.each([
    ['adds', { 't.stylex.ts': 'red' }, { 't.stylex.js': 'blue' }, ':blue'],
    ['deletes', { 't.stylex.ts': 'red', 't.stylex.js': 'blue' }, {}, ':red'],
  ])('looks again for a token file that the user %s', async (_name, before, after, value) => {
    const writeTokens = (colors: Record<string, string>): void => {
      rmSync(path.join(directory, 't.stylex.js'), { force: true });

      for (const [name, color] of Object.entries(colors)) {
        writeFiles(directory, {
          [name]: `import * as stylex from '@stylexjs/stylex';\nexport const t = stylex.defineVars({ ink: '${color}' });`,
        });
      }
    };

    writeTokens(before);

    const { rules } = await collect(
      {
        'page.js': styled(1, ['./edited', './late']),
        'edited.js': styled(2, ['./t.stylex']),
        'late.js': styled(3, ['./last']),
        'last.js': styled(4),
      },
      {
        resolve: async (from, specifier) => {
          if (specifier === './last') {
            // The visits of the other files end first.
            await wait(100);
            writeTokens(after);
            writeFiles(directory, { 'edited.js': styled(20, ['./t.stylex']) });
          }

          if (specifier === './t.stylex') {
            return path.join(from, 't.stylex.ts');
          }

          return specifier.startsWith('.') ? path.join(from, `${specifier}.js`) : undefined;
        },
      }
    );

    expect(buildStylesheet(rules, {})).toContain(value);
  });

  test('gives its rules if it is absent for a short time', async () => {
    let hasChanged = false;
    const { marks } = await collect(
      {
        'page.js': styled(1, ['./edited', './late']),
        'edited.js': styled(2),
        'late.js': styled(3, ['./last']),
        'last.js': styled(4),
        'more.js': styled(5),
      },
      {
        resolve: async (from, specifier) => {
          if (specifier === './last' && !hasChanged) {
            hasChanged = true;
            await wait(100);
            rmSync(path.join(directory, 'edited.js'));
            writeFiles(directory, { 'late.js': styled(3, ['./last', './more']) });
          } else if (specifier === './more') {
            writeFiles(directory, { 'edited.js': styled(2) });
          }

          return specifier.startsWith('.') ? path.join(from, `${specifier}.js`) : undefined;
        },
      }
    );

    expect(marks).toEqual([1, 2, 3, 4, 5]);
  });

  test('gives a warning if it changes again and again', async () => {
    let edits = 0;
    const { marks, warnings } = await collect(
      { 'page.js': styled(1, ['./edit0']), 'last.js': styled(2) },
      {
        resolve: (from, specifier) => {
          if (!specifier.startsWith('.')) {
            return undefined;
          }

          // The next text has a different import, so there is a new search for it.
          if (edits < 100) {
            edits += 1;
            writeFiles(directory, { 'page.js': styled(1, [`./edit${edits}`]) });
          }

          return path.join(from, 'last.js');
        },
      }
    );

    // Each read of the page takes five searches, because the import gives a different file.
    expect(edits).toBeLessThan(100);
    expect(marks).toContain(2);
    expect(warnings).toEqual([expect.stringContaining(path.join(directory, 'page.js'))]);
  });

  test('gives no rules if it is deleted, and no error', async () => {
    const { marks } = await collectWith(() => {
      writeFiles(directory, { 'page.js': styled(1, ['./late']) });
      rmSync(path.join(directory, 'edited.js'));
    });

    expect(marks).toEqual([1, 3, 4, 5]);
  });
});

// Two versions of one package have the same name and the same file names, so their constants
// have the same key. The compiler uses the last value that it gets.
test('gives one sheet for two versions of a package, in each order of the visits', async () => {
  const tokens = (color: string): string =>
    `import * as stylex from '@stylexjs/stylex';\nexport const t = stylex.defineConsts({ ink: '${color}' });`;
  const versions = { a: 'red', b: 'blue', c: 'green' };
  const sheets = new Set<string>();

  writeFiles(
    directory,
    Object.fromEntries(
      Object.entries(versions).flatMap(([name, color]) => [
        [`${name}/index.js`, "import 'ui/tokens.stylex';"],
        [`${name}/node_modules/ui/package.json`, '{ "name": "ui" }'],
        [`${name}/node_modules/ui/tokens.stylex.js`, tokens(color)],
      ])
    )
  );
  // The compiler looks for the file that the page imports.
  writeFiles(directory, {
    'package.json': '{ "name": "app" }',
    'node_modules/ui/package.json': '{ "name": "ui" }',
    'node_modules/ui/tokens.stylex.js': tokens('black'),
  });

  for (let run = 0; run < 30; run += 1) {
    const { rules, warnings } = await collect(
      {
        'page.js': `
          import * as stylex from '@stylexjs/stylex';
          import { t } from 'ui/tokens.stylex';
          ${Object.keys(versions)
            .map(name => `import './${name}/index';`)
            .join('\n')}
          export const s = stylex.create({ r: { color: t.ink } });`,
      },
      {
        followedPackages: ['ui'],
        // Without the memo, each run also compiles the files again.
        options: { stateDir: path.join(directory, `run-${run}`) },
        resolve: async (from, specifier) => {
          await wait(Math.random() * 4);

          if (specifier.startsWith('ui/')) {
            return path.join(from, 'node_modules', `${specifier}.js`);
          }

          return specifier.startsWith('.') ? path.join(from, `${specifier}.js`) : undefined;
        },
      }
    );

    expect(warnings).toEqual([]);
    sheets.add(buildStylesheet(rules, {}));
  }

  expect(sheets.size).toBe(1);
  expect(Array.from(sheets)[0]).toContain('color:black');
}, 30_000);

describe('a file that include or exclude skips', () => {
  // The files are not in the working directory, so a glob does not match them.
  const options = { rsOptions: { dev: false, exclude: [/skipped\.js$/] } };

  test('has no rules, and its imports are followed', async () => {
    const { marks } = await collect(
      {
        'page.js': "import './skipped';",
        'skipped.js': styled(1, ['./a']),
        'a.js': styled(2),
      },
      { options }
    );

    expect(marks).toEqual([2]);
  });

  // The plugin removes the only use of `unused`. No StyleX transform runs, so the style, which is
  // not correct, gives no message.
  test('gives the imports that remain after the SWC plugins, or those of the source', async () => {
    const plugin = createRequire(require.resolve('@stylexswc/rs-compiler')).resolve(
      '@swc/plugin-remove-console'
    );
    const collectWith = (swcPluginsKeepImports?: boolean): Promise<CollectedGraph> =>
      collect(
        {
          'package.json': '{ "name": "app" }',
          'page.js': "import './skipped';",
          'skipped.ts': [
            "import * as stylex from '@stylexjs/stylex';",
            "import { unused } from './unused';",
            "import './a';",
            'console.log(unused);',
            'export const s = stylex.create(globalThis.unknown);',
          ].join('\n'),
          'a.js': styled(2),
          'unused.js': styled(3),
        },
        {
          swcPluginsKeepImports,
          resolve: (from, specifier) => {
            const extension = specifier === './skipped' ? '.ts' : '.js';

            return specifier.startsWith('.') ? path.join(from, specifier + extension) : undefined;
          },
          options: {
            swcPluginHashes: ['hash'],
            rsOptions: {
              ...options.rsOptions,
              exclude: [/skipped\.ts$/],
              swcPlugins: [[plugin, {}]],
            },
          },
        }
      );

    // The runs share the saved lists, and a change of the option must not use the old ones.
    expect(await collectWith()).toMatchObject({ marks: [2], warnings: [] });
    expect(await collectWith(true)).toMatchObject({ marks: [2, 3], warnings: [] });
    expect(await collectWith(false)).toMatchObject({ marks: [2], warnings: [] });
  });

  // The plugin can add an import. A stand-in for one is a file that has no path.
  test('runs the SWC plugins on a module with no import, if they can add one', async () => {
    const collectWith = (swcPluginsKeepImports: boolean): Promise<CollectedGraph> =>
      collect(
        { 'page.js': 'export const a = 1;' },
        {
          swcPluginsKeepImports,
          options: { rsOptions: { dev: false, swcPlugins: [['./absent-plugin.wasm', {}]] } },
        }
      );

    expect((await collectWith(false)).warnings).toContainEqual(
      expect.stringMatching(/could not read the imports of .*page\.js/)
    );
    expect((await collectWith(true)).warnings).toEqual([]);
  });

  test('gives a warning when the compiler cannot read its imports', async () => {
    const { marks, warnings } = await collect(
      { 'page.js': styled(1, ['./skipped']), 'skipped.js': 'import template { }' },
      { options }
    );

    expect(marks).toEqual([1]);
    expect(warnings).toEqual([
      expect.stringMatching(/could not read the imports of .*skipped\.js/),
    ]);
  });
});

describe('the compile memo of the rules graph', () => {
  // The compiler reads the name of the package from the disk, and it is in the names of variables.
  test('does not keep a result under an old name of the package', async () => {
    const options = { rsOptions: { dev: false, unstable_moduleResolution: { type: 'commonJS' } } };
    const source =
      "import * as stylex from '@stylexjs/stylex';\nexport const t = stylex.defineVars({ ink: 'red' });";
    const build = (stateDir: string, onSearch?: () => void): Promise<CollectedGraph> =>
      collect(
        {
          'package.json': '{ "name": "a" }',
          'page.js': "import './t.stylex';",
          't.stylex.js': source,
        },
        {
          options: { ...options, stateDir: path.join(directory, stateDir) },
          isInRoot: file => {
            if (file.endsWith('package.json')) {
              onSearch?.();
            }

            return true;
          },
        }
      );

    await build('first', () => {
      writeFiles(directory, { 'package.json': '{ "name": "bbb" }' });
    });

    expect((await build('first')).rules).toEqual((await build('second')).rules);
  });

  const files = {
    'page.js': "import './a';",
    'a.js': styled(1, ['./b']),
    'b.js': styled(2),
  };

  // `compile-memo-build.test.ts` of the Next.js plugin counts the runs of the compiler.
  test('does not give the old imports after an edit', async () => {
    const options = { rsOptions: { dev: false } };

    expect((await collect(files, { options })).marks).toEqual([1, 2]);
    expect((await collect({ 'page.js': "import './b';" }, { options })).marks).toEqual([2]);
  });

  test.each(['', 'null', '[]', '{ "options": '])(
    'can have a damaged file of import lists: %j',
    async text => {
      const options = { rsOptions: { dev: false } };

      await collect(files, { options });
      writeFileSync(
        path.join(directory, '.next', 'cache', 'stylexswc', 'compile', 'imports.json'),
        text
      );

      expect((await collect({}, { options })).marks).toEqual([1, 2]);
    }
  );

  test('does not use a saved list that has a value that is not a text', async () => {
    const lists = path.join(directory, '.next', 'cache', 'stylexswc', 'compile', 'imports.json');
    const options = { rsOptions: { dev: false } };

    await collect(files, { options });
    writeFileSync(lists, readFileSync(lists, 'utf8').replace('"./a"', '1'));
    expect(readFileSync(lists, 'utf8')).toContain('1');

    expect((await collect({}, { options })).marks).toEqual([1, 2]);
  });

  test('uses the saved import lists only for the same options', async () => {
    const lists = path.join(directory, '.next', 'cache', 'stylexswc', 'compile', 'imports.json');
    const marksWith = async (rsOptions: object): Promise<number[]> =>
      (await collect(files, { options: { rsOptions } })).marks;

    await marksWith({ dev: false });

    // The page has no import in the saved list, which shows that a run uses the list.
    const saved = JSON.parse(readFileSync(lists, 'utf8')) as {
      lists: Record<string, [string, string[]]>;
    };

    saved.lists[path.join(directory, 'page.js')]?.splice(1, 1, []);
    writeFileSync(lists, JSON.stringify(saved));

    expect(await marksWith({ dev: false })).toEqual([]);
    expect(await marksWith({ dev: false, debug: true })).toEqual([1, 2]);
  });

  // The other loaders wait for a module that is locked, and could do nothing else.
  test.each([
    ['of the application', './'],
    ['of packages that are in no list', 'pkg-'],
  ])('locks only a few modules %s at the same time', async (_name, importPrefix) => {
    const memo = path.join(directory, '.next', 'cache', 'stylexswc', 'compile');
    const names = Array.from({ length: 100 }, (_value, index) => `m${index}`);
    let mostLocks = 0;

    const { marks, warnings } = await collect(
      {
        'page.js': names.map(name => `import './${name}-user';`).join('\n'),
        ...Object.fromEntries(
          names.flatMap((name, index) => {
            const home = importPrefix === './' ? '' : `node_modules/pkg-${name}/`;

            return [
              [`${name}-user.js`, `import '${importPrefix}${name}';`],
              [`${home}${name}.js`, styled(index, [`./${name}.stylex`])],
              [`${home}${name}.stylex.js`, ''],
            ];
          })
        ),
      },
      {
        options: { rsOptions: { dev: false } },
        resolve: (from, specifier) => {
          // A loader holds the lock while it looks for the token files.
          if (specifier.endsWith('.stylex')) {
            const locks = readdirSync(memo).filter(name => name.endsWith('.lock'));

            mostLocks = Math.max(mostLocks, locks.length);
          }

          if (specifier.startsWith('pkg-')) {
            const name = specifier.slice('pkg-'.length);

            return path.join(directory, 'node_modules', specifier, `${name}.js`);
          }

          return specifier.startsWith('.') ? path.join(from, `${specifier}.js`) : undefined;
        },
      }
    );

    expect(marks.length + warnings.length).toBe(names.length);
    expect(mostLocks).toBeGreaterThan(0);
    expect(mostLocks).toBeLessThanOrEqual(16);
  });

  // The two results are for one file and have the same options.
  test('does not give an import list to the JavaScript loader', async () => {
    const options = {
      transport: 'graph' as const,
      stateDir: path.join(directory, '.next'),
      memoId: 'id',
      rsOptions: { dev: false, exclude: [/skipped\.js$/] },
    };
    const source = styled(1, ['./a']);

    await collect(
      { 'page.js': "import './skipped';", 'skipped.js': source, 'a.js': '' },
      { options }
    );

    const { code } = await compileOtherFile(
      {
        addDependency: () => undefined,
        addMissingDependency: () => undefined,
        getResolve: () => () => Promise.reject(new Error('not found')),
        sourceMap: false,
      },
      options,
      path.join(directory, 'skipped.js'),
      source
    );

    expect(code).toContain('stylex.create');
  });
});

describe('the messages of the rules graph', () => {
  test('give a warning for an import that has no file', async () => {
    const { marks, warnings } = await collect(
      { 'page.js': styled(1, ['./missing']) },
      { resolve: () => undefined }
    );

    expect(marks).toEqual([1]);
    expect(warnings).toEqual([expect.stringMatching(/could not find \.\/missing.*page\.js/)]);
  });

  test('give a warning for a root that StyleX cannot read', async () => {
    const { marks, warnings } = await collect(
      { 'page.js': styled(1), 'page.mdx': '# Title' },
      { roots: ['page.js', 'page.mdx'] }
    );

    expect(marks).toEqual([1]);
    expect(warnings).toEqual([expect.stringContaining('page.mdx')]);
  });

  // One process can make the stylesheet more than one time.
  test('follow an edit of a package that is in no list', async () => {
    const options = {
      resolve: (_from: string, specifier: string) =>
        specifier === 'ui' ? path.join(directory, 'node_modules/ui/index.js') : undefined,
    };
    const files = { 'page.js': "import 'ui';", 'node_modules/ui/package.json': '{ "name": "ui" }' };
    const warningsWith = async (text: string): Promise<number> =>
      (await collect({ ...files, 'node_modules/ui/index.js': text }, options)).warnings.length;

    expect(await warningsWith('')).toBe(0);
    expect(await warningsWith(styled(1))).toBe(1);
    expect(await warningsWith('')).toBe(0);
  });

  test('give a warning for each glob that matches no file', async () => {
    const { warnings } = await collect({ 'page.js': '' }, { unusedGlobs: ['a/*.js', 'b/*.js'] });

    expect(warnings).toEqual(
      ['a/*.js', 'b/*.js'].map(glob => `The extractionRoots glob "${glob}" matches no file.`)
    );
  });

  test('give an error that names the module with an error in its styles', async () => {
    const broken =
      "import * as stylex from '@stylexjs/stylex';\nexport const s = stylex.create(globalThis.unknown);";

    await expect(collect({ 'page.js': "import './broken';", 'broken.js': broken })).rejects.toThrow(
      /could not compile .*broken\.js\. .*rsOptions\.exclude\.\n.*stylex/is
    );
  });

  describe('in many modules', () => {
    const broken =
      "import * as stylex from '@stylexjs/stylex';\nstylex.create(globalThis.unknown);";
    const collectBroken = (count: number): Promise<string> => {
      const names = Array.from({ length: count }, (_value, index) => `m${index + 10}`);

      return collect(
        {
          'page.js': [...names, 'good'].map(name => `import './${name}';`).join('\n'),
          ...Object.fromEntries(names.map(name => [`${name}.js`, `${broken}\n${name};`])),
          'good.js': styled(1, ['./last']),
          'last.js': `${broken}\nlast;`,
        },
        {
          resolve: async (from, specifier) => {
            await wait(Math.random() * 4);

            return specifier.startsWith('.') ? path.join(from, `${specifier}.js`) : undefined;
          },
        }
      ).then(
        () => 'no error',
        (error: unknown) => String(error)
      );
    };
    const filesIn = (message: string): string[] =>
      Array.from(message.matchAll(/could not compile .*?(\w+)\.js\./g), ([, name = '']) => name);

    test('give one error that names each of them, in the order of the paths', async () => {
      const message = await collectBroken(3);

      expect(filesIn(message)).toEqual(['last', 'm10', 'm11', 'm12']);
      expect(message).not.toContain('not shown');
    });

    test('give an error with a limit for its length', async () => {
      const message = await collectBroken(30);

      expect(filesIn(message)).toEqual([
        'last',
        ...Array.from({ length: 9 }, (_value, index) => `m${index + 10}`),
      ]);
      expect(message).toMatch(/an error that are not shown: 21\.$/);
    });
  });

  test('accept a module that is correct before the end of the run', async () => {
    let hasChanged = false;
    const { marks } = await collect(
      {
        'page.js': styled(1, ['./broken', './late']),
        'broken.js': 'const = 1; stylexjs @stylexjs/stylex',
        'late.js': styled(2, ['./last']),
        'last.js': styled(3),
      },
      {
        resolve: async (from, specifier) => {
          if (specifier === './last' && !hasChanged) {
            hasChanged = true;
            await wait(100);
            writeFiles(directory, { 'broken.js': styled(4) });
          }

          return specifier.startsWith('.') ? path.join(from, `${specifier}.js`) : undefined;
        },
      }
    );

    expect(marks).toEqual([1, 2, 3, 4]);
  });

  test('give an error for a file that is deleted during the build', async () => {
    await expect(collect({ 'page.js': "import './deleted';" })).rejects.toThrow(/deleted\.js/);
  });

  test('give an error for a root that Turbopack cannot read, before a read', async () => {
    await expect(
      collect(
        { 'page.js': styled(1), 'outside.js': styled(2) },
        { roots: ['page.js', 'outside.js'], isInRoot: file => !file.endsWith('outside.js') }
      )
    ).rejects.toThrow(/cannot read .*outside\.js, because it is outside the root/);
  });

  // The loader does not know that directory. Its own one is always the project.
  test('give an error that names no directory when there is no route file', async () => {
    const error = await collect({}, { roots: [] }).catch((reason: unknown) => reason);

    expect(String(error)).toMatch(/found no route file.* Run Next\.js in the directory of your/);
    expect(String(error)).not.toContain(process.cwd());
  });
});

describe('the summary for debugging', () => {
  const summaries = (log: { mock: { calls: unknown[][] } }): string[] =>
    log.mock.calls.map(([text]) => String(text).replace(/\d+ ms/, 'N ms'));

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  test('counts the work of each run', async () => {
    const log = vi.spyOn(console, 'log').mockReturnValue(undefined);
    const files = {
      'page.js': styled(1, ['./a', './b']),
      'a.js': styled(2),
      'b.js': 'export const b = 1;',
    };

    vi.stubEnv('STYLEX_DEBUG', '1');
    await collect(files);
    await collect({ ...files, 'a.js': styled(3) });

    // One for the root, two for the imports of the page, and five for the runtime of StyleX.
    expect(summaries(log)).toEqual([
      expect.stringContaining(
        '3 modules for the stylesheet (2 compiled, 0 from the cache, 8 searches, N ms)'
      ),
      expect.stringContaining(
        '3 modules for the stylesheet (1 compiled, 1 from the cache, 8 searches, N ms)'
      ),
    ]);
  });

  test('is absent if the user did not ask for it', async () => {
    const log = vi.spyOn(console, 'log').mockReturnValue(undefined);
    const files = { 'page.js': styled(1) };

    vi.stubEnv('STYLEX_DEBUG', undefined);
    await collect(files);
    expect(log).not.toHaveBeenCalled();

    await collect(files, { options: { rsOptions: { dev: false, debug: true } } });
    expect(log).toHaveBeenCalledOnce();
  });
});
