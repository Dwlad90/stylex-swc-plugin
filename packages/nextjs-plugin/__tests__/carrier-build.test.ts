import { readFileSync, readdirSync, renameSync } from 'node:fs';
import path from 'node:path';

import { beforeAll, describe, expect, test } from 'vitest';

import { BUILD_TEST_TIMEOUT, buildProject } from './build-project';
import type { BuildResult, ProjectFiles } from './build-project';

/**
 * A module whose one style is `z-index: <mark>`. The mark finds its rule in the
 * sheet.
 */
const styled = (mark: number, imports: string[] = [], head = ''): string =>
  [
    head,
    "import * as stylex from '@stylexjs/stylex';",
    ...imports.map(specifier => `import ${JSON.stringify(specifier)};`),
    `const styles = stylex.create({ root: { zIndex: ${mark} } });`,
    'export default function C({ children }) { return <div {...stylex.props(styles.root)}>{children}</div>; }',
  ].join('\n');

const LAYOUT = [
  "import './carrier.css';",
  'export default function L({ children }) { return <html><body>{children}</body></html>; }',
].join('\n');

/**
 * Writes the script of the process to `side-effects.log` when the module runs.
 * It shows if a loader process or the application ran the module.
 */
const LOG_SIDE_EFFECT = [
  "import { appendFileSync } from 'node:fs';",
  "appendFileSync('side-effects.log', `${process.argv[1]}\\n`);",
].join('\n');

const BASE: ProjectFiles = {
  'app/carrier.css': '.own-content { color: red; }\n',
  'app/layout.js': LAYOUT,
};

/** All CSS that the build gives to the browser. */
function emittedCss({ projectDir }: BuildResult): string {
  const directory = path.join(projectDir, '.next', 'static');

  return readdirSync(directory, { recursive: true, encoding: 'utf8' })
    .filter(file => file.endsWith('.css'))
    .map(file => readFileSync(path.join(directory, file), 'utf8'))
    .join('\n');
}

/** The script of a process that runs loaders has this text. */
const LOADER_PROCESS = 'webpack-loaders';

/** The marks of `styled` that the sheet has, sorted. A rule that occurs two times gives two marks. */
const marksIn = (css: string): number[] =>
  Array.from(css.matchAll(/z-index:\s*(\d+)/g), match => Number(match[1])).sort((a, b) => a - b);

describe('a build with the carrier setup', () => {
  let css: string;
  let sideEffects: string;
  let generated: string[];
  let ignoreFile: string;
  let routes: string[];

  beforeAll(async () => {
    await buildProject(
      'carrier',
      {
        ...BASE,
        'app/page.js': [
          "import { tokens } from '../modules/tokens.stylex';",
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
          'export const themed = stylex.create({ root: { color: tokens.ink } });',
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
        'modules/data.json': '{ "a": 1 }',
        'modules/icon.svg': '<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"/>',
      },
      result => {
        if (!result.succeeded) {
          throw new Error(result.output);
        }

        css = emittedCss(result);
        sideEffects = readFileSync(path.join(result.projectDir, 'side-effects.log'), 'utf8');

        const directory = path.join(result.projectDir, '.stylexswc');

        generated = readdirSync(directory).sort();
        ignoreFile = readFileSync(path.join(directory, '.gitignore'), 'utf8');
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

  test('runs no code of the user in a loader process', () => {
    // The log is not empty, because the application ran the module.
    expect(sideEffects).not.toBe('');
    expect(sideEffects).not.toContain(LOADER_PROCESS);
  });

  test('puts the content of the carrier before the rules', () => {
    expect(css).toContain('.own-content');
    expect(css.indexOf('.own-content')).toBeLessThan(css.search(/z-index/));
  });

  test('keeps the generated files out of git and adds no route', () => {
    expect(generated).toEqual(['.gitignore', 'gather.js']);
    expect(ignoreFile).toBe('*\n');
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
        // The application does not have this import, so only the rules variant
        // can find the error.
        'app/page.js': `if (false) import('../modules/broken');\n${styled(1)}`,
        'modules/broken.js':
          "import * as stylex from '@stylexjs/stylex';\nexport const s = stylex.create(globalThis.unknown);",
      },
      ({ succeeded, output }) => {
        expect(succeeded).toBe(false);
        expect(output).toContain('modules/broken.js');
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
        'modules/skipped-broken.js': 'template { this is not JavaScript }',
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
  'a file whose path has a # stops the build, and no code of the user runs in a loader process',
  async () => {
    await buildProject(
      'carrier',
      {
        ...BASE,
        'app/page.js': `import '../modules/c#d.js';\n${styled(1)}`,
        'modules/c#d.js': styled(2),
        // Turbopack reads a request for `c#d.js` as a request for this module.
        'modules/c.js': LOG_SIDE_EFFECT,
      },
      ({ projectDir, succeeded, output }) => {
        expect(succeeded).toBe(false);
        expect(output).toContain('c#d.js, because the path has a # or a ?');
        expect(readdirSync(projectDir)).not.toContain('side-effects.log');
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
  BUILD_TEST_TIMEOUT
);
