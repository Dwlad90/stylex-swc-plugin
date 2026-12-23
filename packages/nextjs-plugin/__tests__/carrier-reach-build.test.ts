import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

import { beforeAll, describe, expect, test } from 'vitest';

import type { Settings } from './__fixtures__/carrier/next.config';
import { BUILD_TEST_TIMEOUT, buildProject, serveProject } from './build-project';
import type { BuildResult } from './build-project';
import { BASE, emittedCss, marksIn, styled } from './carrier-project';

const PRELOAD = pathToFileURL(path.join(__dirname, '__fixtures__', 'log-compiles.mjs')).href;

const settings = (values: Settings): string => JSON.stringify(values);

const manifest = (name: string, more: object = {}): string =>
  JSON.stringify({ name, version: '1.0.0', ...more });

/** The name of the file of each compiler run, for a build with `PRELOAD`. */
const compiledFiles = ({ projectDir }: BuildResult): string[] =>
  readFileSync(path.join(projectDir, 'compiles.log'), 'utf8')
    .trim()
    .split('\n')
    .flatMap(line => {
      const { compiled } = JSON.parse(line) as { compiled?: string };

      return compiled === undefined ? [] : [path.basename(compiled)];
    });

function assertBuilt({ succeeded, output }: BuildResult): void {
  if (!succeeded) {
    throw new Error(output);
  }
}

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
  let compiled: string[];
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
        compiled = compiledFiles(result);
        output = result.output;
      },
      { NODE_OPTIONS: `--import ${PRELOAD}` }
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

  // The loader of the rules variants has the list of packages, and the other one has not.
  test.each(['aliased.js', 'card.js', 'part.js'])('compiles %s one time', name => {
    expect(compiled.filter(file => file === name)).toEqual([name]);
  });

  test('reads no file of a package that is in neither list', () => {
    expect(compiled.filter(file => /unlisted|workspace/.test(file))).toEqual([]);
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

test(
  'extractionRoots adds the modules that no import with a constant path loads',
  async () => {
    await buildProject(
      'carrier',
      {
        ...BASE,
        'app/page.js': [
          "import dynamic from 'next/dynamic';",
          "const Lazy = dynamic(() => import('../modules/lazy'));",
          'export const load = name => import(`../modules/computed/${name}.js`);',
          "export const required = () => require('../modules/required.js');",
          styled(1),
          'export const element = <Lazy />;',
        ].join('\n'),
        'modules/lazy.js': styled(2),
        'modules/computed/one.js': styled(3),
        'modules/computed/two.js': styled(4),
        'modules/required.js': styled(5),
      },
      async result => {
        assertBuilt(result);
        expect(marksIn(emittedCss(result))).toEqual([1, 2]);

        writeFileSync(
          path.join(result.projectDir, 'settings.json'),
          settings({
            extractionRoots: [
              './modules/computed/*.js',
              // It removes no route file.
              '!**/{two,page}.js',
              path.join(result.projectDir, 'modules', 'required.js'),
              'no-such-directory/**/*.js',
            ],
          })
        );

        const second = await result.rebuild();

        assertBuilt(second);
        expect(marksIn(emittedCss(second))).toEqual([1, 2, 3, 5]);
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

// Turbopack reads a request for `c#d.js` as a request for `c.js`.
test.each([
  { title: 'route', file: 'pages/c#d.js', decoy: 'pages/c.js' },
  { title: 'file in a directory of routes', file: 'pages/c#d/index.js', decoy: 'pages/c.js' },
  { title: 'route with a question mark', file: 'pages/c?d.js', decoy: 'pages/c.js' },
  { title: 'extra root', file: 'modules/deep/c#d.js', decoy: 'modules/deep/c.js' },
])(
  'a $title whose path has a # or a ? stops the build, and no code of the user runs in a loader process',
  async ({ file, decoy }) => {
    await buildProject(
      'carrier',
      {
        'settings.json': settings({ extractionRoots: ['modules/**/*.js'] }),
        'pages/_app.js': APP,
        'pages/index.js': styled(1),
        [decoy]:
          "import { appendFileSync } from 'node:fs';\nappendFileSync('side-effects.log', `${process.argv[1]}\\n`);\nexport default () => null;",
        [file]: styled(2),
      },
      ({ projectDir, succeeded, output }) => {
        const log = path.join(projectDir, 'side-effects.log');

        expect(succeeded).toBe(false);
        expect(output).toContain(`${file}, because the path has a # or a ?`);
        expect(existsSync(log) ? readFileSync(log, 'utf8') : '').not.toContain('webpack-loaders');
      }
    );
  },
  BUILD_TEST_TIMEOUT
);
