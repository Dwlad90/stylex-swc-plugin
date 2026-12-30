import {
  existsSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { beforeAll, describe, expect, test } from 'vitest';

import type { Settings } from './__fixtures__/carrier/next.config';
import {
  BUILD_TEST_TIMEOUT,
  assertBuilt,
  buildProject,
  serveProject,
  writeFiles,
} from './build-project';
import type { BuildResult } from './build-project';
import { BASE, emittedCss, marksIn, styled } from './carrier-project';
import { LOG_COMPILES, compilerRuns, takeLog } from './compile-log';

const settings = (values: Settings): string => JSON.stringify(values);

const manifest = (name: string, more: object = {}): string =>
  JSON.stringify({ name, version: '1.0.0', ...more });

/** How many times a text is in the output of a build. */
const count = (output: string, text: string): number => output.split(text).length - 1;

/** The CSS of the stylesheets that a page which Next.js rendered in the build links. */
function linkedCss({ projectDir }: BuildResult, page: string): string {
  const html = readFileSync(path.join(projectDir, '.next', 'server', page), 'utf8');

  // The Pages Router links each stylesheet two times: to load it early, and to use it.
  const files = new Set(
    Array.from(html.matchAll(/<link[^>]+href="\/_next\/([^"?]+\.css)/g), ([, file = '']) => file)
  );

  return Array.from(files, file => readFileSync(path.join(projectDir, '.next', file), 'utf8')).join(
    '\n'
  );
}

/** The value of each token that a rule for the property uses. */
const usedColors = (css: string, property: string): Array<string | undefined> =>
  Array.from(
    css.matchAll(new RegExp(`[{;]${property}:\\s*var\\((--\\w+)\\)`, 'g')),
    ([, name = '']) => new RegExp(`${name}:\\s*([^;}]+)`).exec(css)?.[1]
  );

/** The `z-index` that the stylesheets of a page give to its first element with a class. */
async function zIndexOn(address: string, route: string): Promise<string | undefined> {
  const html = await (await fetch(address + route)).text();
  const name = /<div class="(x\w+)"/.exec(html)?.[1] ?? 'no class on the page';
  const sheets = await Promise.all(
    Array.from(html.matchAll(/href="(\/_next\/[^"]+\.css[^"]*)"/g), async ([, href = '']) =>
      (await fetch(address + href)).text()
    )
  );

  return new RegExp(`\\.${name}\\{z-index:\\s*(\\d+)`).exec(sheets.join('\n'))?.[1];
}

describe('a build with aliases and packages', () => {
  let css: string;
  let runs: Record<string, number>;
  let output: string;

  beforeAll(async () => {
    await buildProject(
      'carrier',
      {
        ...BASE,
        'settings.json': settings({
          // The compiler and Turbopack must both know an alias.
          aliases: { 'option-alias/*': ['./modules/*'] },
          resolveAlias: { 'option-alias/*': './modules/*' },
          transpilePackages: ['ui', '@scope/theme'],
          extractionPackages: ['extra'],
        }),
        'tsconfig.json': JSON.stringify({
          compilerOptions: {
            paths: { '@/*': ['./modules/*'], 'shared-source/*': ['./packages/unnamed/*'] },
          },
        }),
        'app/page.js': [
          "import { tokens } from '@scope/theme/tokens.stylex';",
          "import { hidden } from 'option-alias/hidden.stylex';",
          "import { media } from '@scope/theme/media.stylex';",
          styled(201, [
            '@/aliased',
            '@/icon.svg',
            '#internal',
            'shared-source/direct',
            'ui',
            'ui/deep/button',
            'extra',
            'unlisted',
            'unlisted-workspace',
          ]),
          'const themed = stylex.create({ root: { color: tokens.ink, outlineColor: hidden.ink, opacity: { default: 1, [media.wide]: 0.5 } } });',
          'export const element = <p {...stylex.props(themed.root)} />;',
        ].join('\n'),
        'package.json': manifest('carrier-fixture', {
          imports: { '#internal': './modules/internal.js' },
        }),
        'modules/aliased.js': styled(202, ['@/deep/second']),
        'modules/deep/second.js': styled(203),
        'modules/internal.js': styled(204),
        'modules/hidden.stylex.js':
          "import * as stylex from '@stylexjs/stylex';\nexport const hidden = stylex.defineVars({ ink: '#070809' });",
        'modules/icon.svg': '<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"/>',
        'packages/unnamed/direct.js': styled(205),
        // A workspace package, which a package manager links.
        'node_modules/ui': { linkTo: '../packages/ui' },
        'packages/ui/package.json': manifest('ui', {
          exports: { '.': './src/index.js', './deep/*': './src/deep/*.js' },
          imports: { '#own': './src/own.js' },
          sideEffects: false,
        }),
        'packages/ui/src/index.js':
          "export { default } from './card';\nimport 'ui/deep/button';\nimport 'unlisted';",
        'packages/ui/src/card.js': styled(206, ['#own']),
        'packages/ui/src/own.js': styled(207),
        'packages/ui/src/deep/button.js': styled(208),
        // A published package, whose `main` is a directory.
        'node_modules/extra/package.json': manifest('extra', { main: './lib' }),
        'node_modules/extra/lib/index.js': styled(209, ['./part']),
        'node_modules/extra/lib/part.js': styled(210),
        'node_modules/@scope/theme/package.json': manifest('@scope/theme'),
        'node_modules/@scope/theme/tokens.stylex.js':
          "import * as stylex from '@stylexjs/stylex';\nexport const tokens = stylex.defineVars({ ink: '#040506' });",
        'node_modules/@scope/theme/media.stylex.js':
          "import * as stylex from '@stylexjs/stylex';\nexport const media = stylex.defineConsts({ wide: '@media (min-width: 777px)' });",
        'node_modules/unlisted/package.json': manifest('unlisted', { main: 'unlisted-main.js' }),
        'node_modules/unlisted/unlisted-main.js': "export * from './unlisted-part.js';",
        'node_modules/unlisted/unlisted-part.js': 'export const v = 1;',
        'node_modules/unlisted-workspace': { linkTo: '../packages/unlisted-workspace' },
        'packages/unlisted-workspace/package.json': manifest('unlisted-workspace', {
          main: 'workspace-main.js',
        }),
        'packages/unlisted-workspace/workspace-main.js': 'export const v = 1;',
      },
      result => {
        assertBuilt(result);
        css = emittedCss(result);
        runs = compilerRuns(takeLog(result));
        output = result.output;
      },
      LOG_COMPILES
    );
  }, BUILD_TEST_TIMEOUT);

  test('has the rules behind each alias and in each package of the two lists', () => {
    expect(marksIn(css)).toEqual([201, 202, 203, 204, 205, 206, 207, 208, 209, 210]);
  });

  test('has the tokens and the constants of a package', () => {
    expect(usedColors(css, 'color')).toEqual(['#040506']);
    expect(css).toMatch(/@media \((?:min-width:\s*777px|width\s*>=\s*777px)\)/);
  });

  test('has the tokens of a file behind an alias of the `aliases` option', () => {
    expect(usedColors(css, 'outline-color')).toEqual(['#070809']);
  });

  // The JavaScript loader and the loader of the stylesheet share one result.
  test.each(['aliased.js', 'card.js', 'part.js'])('compiles %s one time', name => {
    expect(runs[name]).toBe(1);
  });

  test('compiles no file without styles of a package that is in neither list', () => {
    expect(Object.keys(runs).filter(file => /unlisted|workspace/.test(file))).toEqual([]);
    expect(output).not.toMatch(/StyleX could not/);
  });
});

const DEFAULT_CARRIER = "import '@stylexswc/turbopack-plugin/stylex.css';";
const APP = `${DEFAULT_CARRIER}\nexport default function App({ Component, pageProps }) { return <Component {...pageProps} />; }`;

test(
  'a project with the Pages Router only has the rules of every page',
  async () => {
    await buildProject(
      'carrier',
      {
        'src/pages/_app.js': APP,
        'src/pages/index.js': styled(1, ['../../modules/shared']),
        'src/pages/nested/[id].tsx': styled(2),
        'modules/shared.js': styled(3),
      },
      async result => {
        assertBuilt(result);
        expect(marksIn(emittedCss(result))).toEqual([1, 2, 3]);
        expect(marksIn(linkedCss(result, 'pages/index.html'))).toEqual([1, 2, 3]);

        // The second build has the cache of the first one.
        writeFileSync(path.join(result.projectDir, 'src/pages/added.js'), styled(4));
        rmSync(path.join(result.projectDir, 'src/pages/nested'), { recursive: true });

        const second = await result.rebuild();

        assertBuilt(second);
        expect(marksIn(linkedCss(second, 'pages/added.html'))).toEqual([1, 3, 4]);
      }
    );
  },
  2 * BUILD_TEST_TIMEOUT
);

test(
  'a project with both routers has the full sheet on the pages of each router',
  async () => {
    await buildProject(
      'carrier',
      {
        'settings.json': settings({ pageExtensions: ['page.js', 'page.tsx'] }),
        'app/layout.page.js': `${DEFAULT_CARRIER}\nexport default function L({ children }) { return <html><body>{children}</body></html>; }`,
        'app/page.page.js': styled(1, ['../modules/shared']),
        'app/edge/page.page.js': `${styled(2)}\nexport const runtime = 'edge';`,
        'pages/_app.page.js': APP,
        'pages/old.page.tsx': styled(3, ['../modules/shared']),
        'pages/old-edge.page.js': `${styled(4)}\nexport const config = { runtime: 'experimental-edge' };`,
        // Not a route, because its extension is not in the list.
        'pages/helper.js': styled(5),
        'modules/shared.js': styled(6),
      },
      async result => {
        const marks = [1, 2, 3, 4, 6];

        assertBuilt(result);
        expect(marksIn(linkedCss(result, 'app/index.html'))).toEqual(marks);
        expect(marksIn(linkedCss(result, 'pages/old.html'))).toEqual(marks);

        // Next.js does not render an edge route in the build.
        const routes = ['/', '/edge', '/old', '/old-edge'];

        expect(
          await serveProject(result, address =>
            Promise.all(routes.map(route => zIndexOn(address, route)))
          )
        ).toEqual(['1', '2', '3', '4']);

        writeFileSync(path.join(result.projectDir, 'app/edge/default.page.js'), styled(7));

        const second = await result.rebuild();

        assertBuilt(second);
        expect(marksIn(linkedCss(second, 'app/index.html'))).toEqual([...marks, 7]);
      }
    );
  },
  2 * BUILD_TEST_TIMEOUT
);

// Next.js does not put such a component in the client manifest (vercel/next.js#83186), so only
// the imports of the action lead to it.
test(
  'a component that only a server action imports has its rules in the sheet',
  async () => {
    await buildProject(
      'carrier',
      {
        ...BASE,
        'app/page.js': styled(1, ['../modules/button']),
        'modules/button.js': [
          "'use client';",
          "import { load } from './action';",
          'export const Button = () => <button onClick={() => load()} />;',
        ].join('\n'),
        'modules/action.js': [
          "'use server';",
          "import Card from './card';",
          'export async function load() { return <Card />; }',
        ].join('\n'),
        'modules/card.js': styled(2, [], "'use client';"),
      },
      result => {
        assertBuilt(result);
        expect(marksIn(emittedCss(result))).toEqual([1, 2]);
      }
    );
  },
  BUILD_TEST_TIMEOUT
);

test(
  'extractionRoots adds the modules that no import with a constant path loads',
  async () => {
    await buildProject(
      'carrier',
      {
        ...BASE,
        // Some modules are not in the sheet on purpose.
        'settings.json': settings({ missingStyles: 'warn' }),
        'app/page.js': [
          "import dynamic from 'next/dynamic';",
          "const Lazy = dynamic(() => import('../modules/lazy'));",
          'export const load = name => import(`../modules/computed/${name}.js`);',
          'export const required = name => require(`../modules/required/${name}.js`);',
          "export const constant = () => require('../modules/constant.js');",
          styled(1),
          'export const element = <Lazy />;',
        ].join('\n'),
        'modules/lazy.js': styled(2),
        'modules/computed/one.js': styled(3),
        'modules/computed/two.js': styled(4),
        'modules/required/one.js': styled(5),
        'modules/constant.js': styled(6),
      },
      async result => {
        assertBuilt(result);
        expect(marksIn(emittedCss(result))).toEqual([1, 2, 6]);

        writeFileSync(
          path.join(result.projectDir, 'settings.json'),
          settings({
            missingStyles: 'warn',
            extractionRoots: [
              './modules/computed/*.js',
              // It removes no route file.
              '!**/{two,page}.js',
              path.join(result.projectDir, 'modules', 'required', 'one.js'),
              'no-such-directory/**/*.js',
            ],
          })
        );

        const second = await result.rebuild();

        assertBuilt(second);
        expect(marksIn(emittedCss(second))).toEqual([1, 2, 3, 5, 6]);
        expect(second.output).toContain(
          'The extractionRoots glob "no-such-directory/**/*.js" matches no file'
        );
        expect(count(second.output, 'matches no file')).toBe(1);
      }
    );
  },
  2 * BUILD_TEST_TIMEOUT
);

test(
  'extractionRoots with a glob for every file does not go into node_modules',
  async () => {
    await buildProject(
      'carrier',
      {
        ...BASE,
        'settings.json': settings({ extractionRoots: ['**/*.js', 'node_modules/named/*.js'] }),
        'app/page.js': styled(1),
        'modules/unused.js': styled(2),
        'node_modules/other/index.js': styled(3),
        'modules/node_modules/nested/index.js': styled(4),
        'node_modules/named/index.js': styled(5),
      },
      result => {
        assertBuilt(result);
        expect(marksIn(emittedCss(result))).toEqual([1, 2, 5]);
      }
    );
  },
  BUILD_TEST_TIMEOUT
);

// TypeScript with `moduleResolution: 'nodenext'` writes the extension of the output.
test(
  'a token import can have the extension of the output',
  async () => {
    await buildProject(
      'carrier',
      {
        ...BASE,
        'app/page.tsx': [
          "import * as stylex from '@stylexjs/stylex';",
          "import { tokens } from '../modules/ink.stylex.js';",
          'const styles = stylex.create({ root: { color: tokens.ink } });',
          'export default function Page() { return <div {...stylex.props(styles.root)} />; }',
        ].join('\n'),
        'modules/ink.stylex.ts':
          "import * as stylex from '@stylexjs/stylex';\nexport const tokens = stylex.defineVars({ ink: '#040506' });",
      },
      result => {
        assertBuilt(result);
        expect(usedColors(emittedCss(result), 'color')).toEqual(['#040506']);
      }
    );
  },
  BUILD_TEST_TIMEOUT
);

// Windows permits no `?` in a name.
const QUESTION_MARK = process.platform === 'win32' ? '' : '?';

// Turbopack reads a request for `c#d.js` as a request for `c.js`. The build must not run
// that module in a loader process.
test(
  'the roots can have a # or a ? in the path',
  async () => {
    const decoy =
      "import { appendFileSync } from 'node:fs';\nappendFileSync('side-effects.log', `${process.argv[1]}\\n`);";

    await buildProject(
      'carrier',
      {
        ...BASE,
        'settings.json': settings({ extractionRoots: ['modules/**/*.js'] }),
        'app/page.js': styled(1),
        'modules/c.js': decoy,
        'modules/c#d.js': styled(2),
        'modules/e#f/index.js': styled(3),
        [`modules/g${QUESTION_MARK}h.js`]: styled(4),
      },
      result => {
        assertBuilt(result);
        expect(marksIn(emittedCss(result))).toEqual([1, 2, 3, 4]);
        expect(existsSync(path.join(result.projectDir, 'side-effects.log'))).toBe(false);
      }
    );
  },
  BUILD_TEST_TIMEOUT
);

test(
  'an import with a query is followed',
  async () => {
    await buildProject(
      'carrier',
      {
        ...BASE,
        'app/page.js': styled(1, ['../modules/queried.js?variant']),
        'modules/queried.js': styled(2),
      },
      result => {
        assertBuilt(result);
        expect(marksIn(emittedCss(result))).toEqual([1, 2]);
      }
    );
  },
  BUILD_TEST_TIMEOUT
);

// Without the check of the loader, Turbopack stops with a panic that does not name the cause.
test(
  'a root outside the root directory of Turbopack gives an error that names it',
  async () => {
    const outside = realpathSync(mkdtempSync(path.join(tmpdir(), 'stylex-outside-')));

    try {
      writeFileSync(path.join(outside, 'far.js'), styled(2));

      await buildProject(
        'carrier',
        {
          ...BASE,
          'settings.json': settings({
            extractionRoots: [path.join(outside, 'far.js')],
          }),
          'app/page.js': styled(1),
        },
        ({ succeeded, output }) => {
          expect(succeeded).toBe(false);
          expect(output).toMatch(/StyleX cannot read .*far\.js/);
          expect(output).not.toContain('unexpected Turbopack error');
        }
      );
    } finally {
      rmSync(outside, { recursive: true });
    }
  },
  BUILD_TEST_TIMEOUT
);

test(
  'a package with a different file for the server has the rules of each file',
  async () => {
    await buildProject(
      'carrier',
      {
        'settings.json': settings({
          transpilePackages: ['conditional', 'fields', 'mapped', 'edge', 'kinds'],
        }),
        'app/layout.js': `${DEFAULT_CARRIER}\nexport default function L({ children }) { return <html><body>{children}</body></html>; }`,
        'app/page.js': "export { default } from 'conditional';",
        'app/client/page.js': "'use client';\nexport { default } from 'conditional';",
        'app/fields/page.js': "'use client';\nexport { default } from 'fields';",
        'app/mapped/page.js': "'use client';\nexport { default } from 'mapped';",
        'app/private/page.js': "'use client';\nexport { default } from '#private';",
        'app/kinds/page.js': "'use client';\nexport { default } from 'kinds';",
        'app/edge/page.js': "export const runtime = 'edge';\nexport { default } from 'edge';",
        'app/edge-client/page.js':
          "import P from './client';\nexport const runtime = 'edge';\nexport default function Page() { return <P />; }",
        'app/edge-client/client.js': "'use client';\nexport { default } from 'edge';",
        'node_modules/conditional/package.json': manifest('conditional', {
          exports: {
            'react-server': './react-server.js',
            browser: './browser.js',
            node: './node.js',
          },
        }),
        'node_modules/conditional/react-server.js': styled(1),
        'node_modules/conditional/browser.js': styled(2),
        'node_modules/conditional/node.js': styled(3),
        'node_modules/fields/package.json': manifest('fields', {
          main: 'main.js',
          browser: 'browser.js',
        }),
        'node_modules/fields/main.js': styled(4),
        'node_modules/fields/browser.js': styled(5),
        // The browser gets a different file, or no file, for a path.
        'node_modules/mapped/package.json': manifest('mapped', {
          browser: { './part.js': './part.browser.js', './absent.js': false },
        }),
        'node_modules/mapped/index.js':
          "import './absent.js';\nexport { default } from './part.js';",
        'node_modules/mapped/absent.js': 'export const v = 1;',
        'node_modules/mapped/part.js': styled(6),
        'node_modules/mapped/part.browser.js': styled(7),
        // Only the server uses a file of the application.
        'package.json': manifest('carrier-fixture', {
          imports: { '#private': { browser: 'plain', default: './modules/private.js' } },
        }),
        'modules/private.js': styled(8),
        'node_modules/plain/package.json': manifest('plain'),
        'node_modules/plain/index.js': 'export default function P() { return null; }',
        'node_modules/edge/package.json': manifest('edge', {
          exports: {
            'react-server': { 'edge-light': './server.js' },
            'edge-light': './light.js',
            default: './default.js',
          },
        }),
        'node_modules/edge/server.js': styled(9),
        'node_modules/edge/light.js': styled(10),
        'node_modules/edge/default.js': styled(11),
        // An import never gets the file for `require`, also if the package names it first.
        'node_modules/kinds/package.json': manifest('kinds', {
          exports: { require: './required.js', import: './imported.js' },
        }),
        'node_modules/kinds/required.js': styled(12),
        'node_modules/kinds/imported.js': styled(13),
      },
      async result => {
        assertBuilt(result);
        expect(marksIn(emittedCss(result))).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 13]);
        expect(result.output).not.toContain('absent.js');

        // The HTML has the class of the file that the server selected.
        const routes = ['/', '/client', '/fields', '/private', '/edge', '/edge-client'];

        expect(
          await serveProject(result, address =>
            Promise.all(routes.map(route => zIndexOn(address, route)))
          )
        ).toEqual(['1', '3', '4', '8', '9', '10']);
      }
    );
  },
  BUILD_TEST_TIMEOUT
);

// With `cacheComponents`, Next.js also uses the export condition `next-js`.
test(
  'a package with a different file for `cacheComponents` has the rules of that file',
  async () => {
    const nextOnly = (name: string, condition: string) =>
      manifest(name, {
        exports: { [condition]: { 'next-js': './next.js' }, default: './other.js' },
      });

    await buildProject(
      'carrier',
      {
        ...BASE,
        'settings.json': settings({
          cacheComponents: true,
          transpilePackages: ['client', 'server'],
        }),
        'app/page.js': "export { default } from 'server';",
        'app/client/page.js': "'use client';\nexport { default } from 'client';",
        'node_modules/client/package.json': nextOnly('client', 'browser'),
        'node_modules/client/next.js': styled(1),
        'node_modules/client/other.js': styled(2),
        'node_modules/server/package.json': nextOnly('server', 'react-server'),
        'node_modules/server/next.js': styled(3),
        'node_modules/server/other.js': styled(4),
      },
      result => {
        assertBuilt(result);
        expect(marksIn(emittedCss(result))).toEqual([1, 2, 3, 4]);
      }
    );
  },
  BUILD_TEST_TIMEOUT
);

test(
  'a package with styles that is in no list gives one warning that names it',
  async () => {
    const warning = 'The package "unlisted" has styles that are not in the stylesheet';

    await buildProject(
      'carrier',
      {
        ...BASE,
        'app/page.js': styled(1, ['unlisted/button', 'compiled', '../modules/other']),
        'modules/other.js': styled(2, ['unlisted/button']),
        'node_modules/unlisted/package.json': manifest('unlisted'),
        'node_modules/unlisted/button.js': styled(3),
        // It names StyleX, but it has no styles to extract.
        'node_modules/compiled/package.json': manifest('compiled'),
        'node_modules/compiled/index.js':
          "import * as stylex from '@stylexjs/stylex';\nexport const p = stylex.props({ color: 'x1', $$css: true });",
      },
      async result => {
        assertBuilt(result);
        expect(marksIn(emittedCss(result))).toEqual([1, 2]);
        expect(count(result.output, warning)).toBe(1);
        expect(result.output).toContain('extractionPackages');
        expect(result.output).not.toContain('"compiled"');

        // The cache keeps the warning.
        const second = await result.rebuild();

        assertBuilt(second);
        expect(count(second.output, warning)).toBe(1);

        // The package has no styles now, and the module that imports it did not change.
        writeFileSync(
          path.join(result.projectDir, 'node_modules/unlisted/button.js'),
          'export const v = 1;'
        );

        const third = await result.rebuild();

        assertBuilt(third);
        expect(count(third.output, warning)).toBe(0);
      }
    );
  },
  3 * BUILD_TEST_TIMEOUT
);

// The compiler accepts only a direct import of a token file, so the warning is always there.
test(
  'a token file of a package that is in no list gives a warning, although no script uses it',
  async () => {
    await buildProject(
      'carrier',
      {
        ...BASE,
        'app/page.js': [
          "import * as stylex from '@stylexjs/stylex';",
          "import { tokens } from 'unlisted/tokens.stylex';",
          'const styles = stylex.create({ root: { width: tokens.size } });',
          'export default function P() { return <p {...stylex.props(styles.root)} />; }',
        ].join('\n'),
        'node_modules/unlisted/package.json': manifest('unlisted'),
        'node_modules/unlisted/tokens.stylex.js':
          "import * as stylex from '@stylexjs/stylex';\nexport const tokens = stylex.defineVars({ size: '7px' });",
      },
      async result => {
        assertBuilt(result);
        expect(result.output).toContain('The package "unlisted" has styles');

        writeFiles(result.projectDir, {
          'settings.json': JSON.stringify({ extractionPackages: ['unlisted'] }),
        });

        const corrected = await result.rebuild();

        assertBuilt(corrected);
        expect(corrected.output).not.toContain('"unlisted"');
        expect(emittedCss(corrected)).toMatch(/--\w+:7px/);
      }
    );
  },
  2 * BUILD_TEST_TIMEOUT
);

// The stylesheet has the name of the constant and not its value, so its syntax is wrong.
test(
  'a constant of a package that is in no list gives an error that names the package',
  async () => {
    await buildProject(
      'carrier',
      {
        ...BASE,
        'app/page.js': [
          "import { media } from 'unlisted/media.stylex';",
          "import * as stylex from '@stylexjs/stylex';",
          'const styles = stylex.create({ root: { opacity: { default: 1, [media.wide]: 0.5 } } });',
          'export default function P() { return <p {...stylex.props(styles.root)} />; }',
        ].join('\n'),
        'node_modules/unlisted/package.json': manifest('unlisted'),
        'node_modules/unlisted/media.stylex.js':
          "import * as stylex from '@stylexjs/stylex';\nexport const media = stylex.defineConsts({ wide: '@media (min-width: 777px)' });",
      },
      ({ succeeded, output }) => {
        expect(succeeded).toBe(false);
        expect(output).toContain('The package "unlisted" has styles');
      }
    );
  },
  BUILD_TEST_TIMEOUT
);
