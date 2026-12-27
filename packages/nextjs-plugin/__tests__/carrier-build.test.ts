import { readFileSync, readdirSync, renameSync } from 'node:fs';
import path from 'node:path';

import { beforeAll, describe, expect, test } from 'vitest';

import { BUILD_TEST_TIMEOUT, assertBuilt, buildProject } from './build-project';
import type { BuildResult } from './build-project';
import { BASE, LAYOUT, emittedCss, marksIn, styled } from './carrier-project';

/**
 * Writes the script of the process to `side-effects.log` when the module runs.
 * It shows if a loader process or the application ran the module.
 */
const LOG_SIDE_EFFECT = [
  "import { appendFileSync } from 'node:fs';",
  "appendFileSync('side-effects.log', `${process.argv[1]}\\n`);",
].join('\n');

/** A token file with one variable, `ink`. */
const variables = (name: string, blue: number): string =>
  [
    "import * as stylex from '@stylexjs/stylex';",
    `export const ${name} = stylex.defineVars({ ink: 'rgb(1, 1, ${blue})' });`,
  ].join('\n');

/** The script of a process that runs loaders has this text. */
const LOADER_PROCESS = 'webpack-loaders';

describe('a build with the carrier setup', () => {
  let css: string;
  let sideEffects: string;
  let projectFiles: string[];
  let routes: string[];

  beforeAll(async () => {
    await buildProject(
      'carrier',
      {
        ...BASE,
        'app/page.js': [
          "import { tokens } from '../modules/tokens.stylex';",
          "import { pair } from '../modules/pair.stylex';",
          "import { named } from '../modules/named.stylex.js';",
          "import Client from '../modules/client';",
          styled(101, [
            '../modules/shared',
            '../modules/side-effect.js',
            '../modules/cycle-a',
            '../modules/plain',
            '../modules/skipped',
            '../modules/directory',
            '../modules/typed',
            '../modules/data.json',
            '../modules/icon.svg',
          ]),
          'export const themed = stylex.create({',
          '  root: { color: tokens.ink, backgroundColor: pair.ink, fill: named.ink },',
          '});',
          'export const element = <Client {...stylex.props(themed.root)} />;',
        ].join('\n'),
        'app/nested/[id]/page.tsx': styled(102, ['../../../modules/shared']),
        'modules/client.js': styled(103, ['./shared'], "'use client';"),
        'modules/shared.js': styled(104),
        'modules/side-effect.js': `${LOG_SIDE_EFFECT}\n${styled(105)}`,
        'modules/cycle-a.js': styled(106, ['./cycle-b']),
        'modules/cycle-b.js': styled(107, ['./cycle-a']),
        // It has no StyleX, but it is the only way to the next module.
        'modules/plain.js': "import './after-plain';",
        'modules/after-plain.js': styled(108),
        // It names StyleX, so only `exclude` keeps it from the compiler.
        'modules/skipped.js': "import './after-skipped';\nexport const v = '@stylexjs/stylex';",
        'modules/after-skipped.js': styled(109),
        'modules/directory/index.jsx': styled(110),
        'modules/typed.ts':
          "import type { T } from './no-such-types';\nexport { default } from './generic';\nexport const v = 1 as unknown as T;",
        'modules/generic.tsx': styled(111),
        'modules/lazy.js': styled(112),
        'modules/after-lazy.js': "export const load = () => import('./lazy');",
        'app/lazy/page.js':
          "import { load } from '../../modules/after-lazy';\nexport default function P() { return String(load); }",
        'modules/tokens.stylex.js':
          "import * as stylex from '@stylexjs/stylex';\nexport const tokens = stylex.defineVars({ ink: 'rgb(1, 2, 3)' });",
        // Turbopack and the compiler do not take the same one of each two.
        'modules/pair.stylex.js': variables('pair', 7),
        'modules/pair.stylex.ts': variables('pair', 8),
        'modules/named.stylex.js': variables('named', 9),
        'modules/named.stylex.ts': variables('named', 10),
        'modules/data.json': '{ "a": 1 }',
        'modules/icon.svg': '<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"/>',
      },
      result => {
        assertBuilt(result);

        css = emittedCss(result);
        sideEffects = readFileSync(path.join(result.projectDir, 'side-effects.log'), 'utf8');

        projectFiles = readdirSync(result.projectDir);
        routes = Object.keys(
          JSON.parse(
            readFileSync(
              path.join(result.projectDir, '.next/app-path-routes-manifest.json'),
              'utf8'
            )
          ) as object
        );
      }
    );
  }, BUILD_TEST_TIMEOUT);

  test('has the rules of each module that a route reaches, one time each', () => {
    expect(marksIn(css)).toEqual([101, 102, 103, 104, 105, 106, 107, 108, 109, 110, 111, 112]);
  });

  // Turbopack drops the import of a token file from the compiled code.
  test('has the values of a token file that only stylex.create uses', () => {
    expect(css).toMatch(/--\w+:\s*(?:#010203|rgb\(1,\s*2,\s*3\))/);
  });

  test('has a value for each variable that a rule uses', () => {
    const used = Array.from(css.matchAll(/var\((--\w+)/g), ([, name]) => name);

    expect(used).toHaveLength(3);
    for (const name of used) expect(css).toMatch(new RegExp(`${name}:`));
  });

  test('runs no code of the user in a loader process', () => {
    // The log is not empty, because the application ran the module.
    expect(sideEffects).not.toBe('');
    expect(sideEffects).not.toContain(LOADER_PROCESS);
  });

  test('puts the content of the carrier before the rules', () => {
    expect(css).toContain('.own-content');
    expect(css.indexOf('.own-content')).toBeLessThan(css.search(/z-index/));
  });

  test('writes no file into the project and adds no route', () => {
    expect(projectFiles).not.toContain('.stylexswc');
    expect(routes.filter(route => !route.startsWith('/_'))).toEqual([
      '/lazy/page',
      '/nested/[id]/page',
      '/page',
    ]);
  });
});

test(
  'an error in the styles of a module stops the build and names the module',
  async () => {
    await buildProject(
      'carrier',
      {
        ...BASE,
        // The application does not have this import, so only the rules graph can find
        // the error.
        'app/page.js': `if (false) import('../modules/broken');\n${styled(1)}`,
        'modules/broken.js':
          "import * as stylex from '@stylexjs/stylex';\nexport const s = stylex.create(globalThis.unknown);",
      },
      ({ succeeded, output }) => {
        expect(succeeded).toBe(false);
        expect(output.replaceAll('\\', '/')).toContain('modules/broken.js');
      }
    );
  },
  BUILD_TEST_TIMEOUT
);

test(
  'an error in a skipped file gives a warning that names the file',
  async () => {
    await buildProject(
      'carrier',
      {
        ...BASE,
        'app/page.js': `import '../modules/skipped-broken';\n${styled(1)}`,
        // The config has a loader that makes JavaScript from this text, so only
        // StyleX cannot read it.
        'modules/skipped-broken.js': "import template { from 'nothing' }",
      },
      result => {
        expect(result.output).toContain('could not read the imports of');
        expect(result.output).toContain('skipped-broken.js');
        expect(result.succeeded).toBe(true);
        expect(marksIn(emittedCss(result))).toEqual([1]);
      }
    );
  },
  BUILD_TEST_TIMEOUT
);

test(
  'a file whose path has a # is not mistaken for a different module',
  async () => {
    await buildProject(
      'carrier',
      {
        ...BASE,
        'app/page.js': `import '../modules/c#d.js';\n${styled(1)}`,
        'modules/c#d.js': styled(2),
        // Turbopack reads a request for `c#d.js` as a request for this module.
        'modules/c.js': `${LOG_SIDE_EFFECT}\n${styled(3)}`,
      },
      result => {
        assertBuilt(result);
        expect(marksIn(emittedCss(result))).toEqual([1, 2]);
        expect(readdirSync(result.projectDir)).not.toContain('side-effects.log');
      }
    );
  },
  BUILD_TEST_TIMEOUT
);

test(
  'a chain of 2,500 imports builds',
  async () => {
    const last = 2500;
    const chain = Object.fromEntries(
      Array.from({ length: last }, (_value, index) => [
        `modules/m${index}.js`,
        `import './m${index + 1}';`,
      ])
    );

    await buildProject(
      'carrier',
      {
        ...BASE,
        ...chain,
        [`modules/m${last}.js`]: styled(2),
        'app/page.js': `import '../modules/m0';\n${styled(1)}`,
      },
      result => {
        expect(result.output).not.toContain('Maximum call stack');
        expect(marksIn(emittedCss(result))).toEqual([1, 2]);
      }
    );
  },
  BUILD_TEST_TIMEOUT
);

// The name of a token has the path of its file, so a new file name gives a new
// class name. The page and the stylesheet must both get it.
test(
  'a token file with a new name keeps the page styled when the cache is warm',
  async () => {
    /** The classes on the page that the stylesheet does not have. */
    const missingClasses = (result: BuildResult): string[] => {
      const css = emittedCss(result);
      const html = readFileSync(
        path.join(result.projectDir, '.next/server/app/index.html'),
        'utf8'
      );
      const classes = /<p class="([^"]+)"/.exec(html)?.[1]?.split(' ') ?? ['no class on the page'];

      return classes.filter(name => !css.includes(`.${name}`));
    };

    await buildProject(
      'carrier',
      {
        'app/layout.js': LAYOUT.replace('./carrier.css', '@stylexswc/turbopack-plugin/stylex.css'),
        'app/page.js': [
          "import * as stylex from '@stylexjs/stylex';",
          "import { tokens } from '../modules/tokens.stylex';",
          'const styles = stylex.create({ root: { color: tokens.ink } });',
          'export default function P() { return <p className={stylex.props(styles.root).className} />; }',
        ].join('\n'),
        'modules/tokens.stylex.js':
          "import * as stylex from '@stylexjs/stylex';\nexport const tokens = stylex.defineVars({ ink: 'red' });",
      },
      async first => {
        const firstCss = emittedCss(first);

        expect(missingClasses(first)).toEqual([]);

        const tokens = path.join(first.projectDir, 'modules', 'tokens.stylex');

        renameSync(`${tokens}.js`, `${tokens}.ts`);

        const second = await first.rebuild();

        expect(emittedCss(second)).not.toBe(firstCss);
        expect(missingClasses(second)).toEqual([]);
      }
    );
  },
  2 * BUILD_TEST_TIMEOUT
);

// A package manager can put an older copy of the package where the project finds it. The
// loaders must be those of the copy that this plugin depends on.
test(
  'a build uses the loaders of the plugin, not those that the project finds',
  () =>
    buildProject(
      'carrier',
      {
        ...BASE,
        'app/page.js': styled(301),
        'node_modules/@stylexswc/turbopack-plugin/package.json': JSON.stringify({
          name: '@stylexswc/turbopack-plugin',
          version: '0.0.0',
          exports: { './package.json': './package.json' },
        }),
      },
      result => {
        assertBuilt(result);
        expect(marksIn(emittedCss(result))).toEqual([301]);
      }
    ),
  BUILD_TEST_TIMEOUT
);
