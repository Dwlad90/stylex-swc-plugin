import { readFileSync, rmSync } from 'node:fs';
import path from 'node:path';

import { expect, test } from 'vitest';

import type { Settings } from './__fixtures__/carrier/next.config';
import { BUILD_TEST_TIMEOUT, writeFiles } from './build-project';
import type { BuildResult, ProjectFiles } from './build-project';
import { rulesOf } from './canonical-sheet';
import { BASE, buildWith, marksIn, onlySheetOf, styled } from './carrier-project';
import { LOG_COMPILES, compilerRuns, takeLog } from './compile-log';

/** Enough modules for many loader processes, and pairs of modules have the same rule. */
const MANY = Array.from({ length: 200 }, (_value, index) => index);

/** The other modules have smaller marks. */
const FIRST_OF_MANY_MARKS = 1000;

const manyMark = (index: number): number => FIRST_OF_MANY_MARKS + Math.floor(index / 2);

const constants = (width: number): string =>
  `import * as stylex from '@stylexjs/stylex';\nexport const constants = stylex.defineConsts({ wide: '@media (min-width: ${width}px)' });`;

const SETTINGS: Settings = { transpilePackages: ['ui'] };

const FILES: ProjectFiles = {
  ...BASE,
  'app/page.js': styled(1, ['../modules/edited', '../modules/deleted', '../modules/many', 'ui']),
  'app/old-route/page.js': styled(2, ['../../modules/shared']),
  'pages/_app.js':
    "import '../app/carrier.css';\nexport default function App({ Component }) { return <Component />; }",
  'pages/legacy.js': styled(3, ['../modules/shared']),
  'modules/edited.js': styled(4),
  'modules/deleted.js': styled(5, ['./only-from-deleted']),
  'modules/only-from-deleted.js': styled(6),
  'modules/shared.js': [
    "import { constants } from './constants.stylex';",
    styled(7),
    'export const wide = stylex.create({ root: { color: { default: "red", [constants.wide]: "blue" } } });',
  ].join('\n'),
  'modules/constants.stylex.js': constants(700),
  'modules/many/index.js': MANY.map(index => `import './m${index}';`).join('\n'),
  ...Object.fromEntries(MANY.map(index => [`modules/many/m${index}.js`, styled(manyMark(index))])),
  'node_modules/ui/package.json': JSON.stringify({ name: 'ui', version: '1.0.0' }),
  'node_modules/ui/index.js': styled(8),
};

const MANY_MARKS = [...new Set(MANY.map(manyMark))];

interface Step {
  readonly name: string;
  /** Changes the source before the build. */
  readonly change?: (projectDir: string) => void;
  /** Tells to delete the compile memo before the build. */
  readonly deletesMemo?: boolean;
  /** The marks that the sheet must have, without those of the many modules. */
  readonly marks: readonly number[];
  /** The width in the media query that comes from a constant. */
  readonly width: number;
  /**
   * The files that compile, in the order of their names. Without the cache of
   * Turbopack, each build compiles more files, for example the layout.
   */
  readonly compiled: readonly string[];
}

const remove = (projectDir: string, name: string): void => {
  rmSync(path.join(projectDir, name), { recursive: true });
};

/** Each step starts from the project and the cache of the step before. */
const STEPS: Step[] = [
  {
    name: 'one style is edited',
    change: projectDir => {
      writeFiles(projectDir, { 'modules/edited.js': styled(40) });
    },
    marks: [1, 2, 3, 5, 6, 7, 8, 40],
    width: 700,
    compiled: ['edited.js'],
  },
  {
    name: 'a constant in a media query is edited',
    change: projectDir => {
      writeFiles(projectDir, { 'modules/constants.stylex.js': constants(900) });
    },
    marks: [1, 2, 3, 5, 6, 7, 8, 40],
    width: 900,
    compiled: ['constants.stylex.js'],
  },
  {
    name: 'one module is deleted',
    change: projectDir => {
      remove(projectDir, 'modules/deleted.js');
      writeFiles(projectDir, {
        'app/page.js': styled(1, ['../modules/edited', '../modules/many', 'ui']),
      });
    },
    marks: [1, 2, 3, 7, 8, 40],
    width: 900,
    compiled: ['page.js'],
  },
  {
    name: 'one route is deleted',
    change: projectDir => {
      remove(projectDir, 'app/old-route');
    },
    marks: [1, 3, 7, 8, 40],
    width: 900,
    compiled: [],
  },
  {
    name: 'a route of each router is added',
    change: projectDir => {
      writeFiles(projectDir, {
        'app/new-route/page.js': styled(9),
        'pages/new-legacy.js': styled(10),
      });
    },
    marks: [1, 3, 7, 8, 9, 10, 40],
    width: 900,
    compiled: ['new-legacy.js', 'page.js'],
  },
  {
    name: 'the first style is restored',
    change: projectDir => {
      writeFiles(projectDir, { 'modules/edited.js': styled(4) });
    },
    marks: [1, 3, 4, 7, 8, 9, 10],
    width: 900,
    compiled: ['edited.js'],
  },
  {
    name: 'the compile memo is deleted',
    deletesMemo: true,
    marks: [1, 3, 4, 7, 8, 9, 10],
    width: 900,
    // The memo is also the record for the check of missing styles, so each loader runs again.
    compiled: [
      '_app.js',
      'constants.stylex.js',
      'edited.js',
      'index.js',
      'layout.js',
      'legacy.js',
      'new-legacy.js',
      'page.js',
      'shared.js',
      ...MANY.map(index => `m${index}.js`),
    ].sort(),
  },
  {
    name: 'one style is edited after the compile memo is complete again',
    change: projectDir => {
      writeFiles(projectDir, { 'modules/edited.js': styled(41) });
    },
    marks: [1, 3, 7, 8, 9, 10, 41],
    width: 900,
    compiled: ['edited.js'],
  },
];

const rulesOfBuild = (result: BuildResult): string[] => rulesOf(onlySheetOf(result));

test(
  'a warm build has the sheet of the webpack plugin after each change, and of a cold build',
  async () => {
    await buildWith('webpack', FILES, SETTINGS, async webpack => {
      await buildWith(
        'turbopack',
        FILES,
        SETTINGS,
        async carrier => {
          takeLog(carrier);

          expect(marksIn(onlySheetOf(carrier))).toEqual([1, 2, 3, 4, 5, 6, 7, 8, ...MANY_MARKS]);
          expect(rulesOfBuild(carrier)).toEqual(rulesOfBuild(webpack));

          for (const { name, change, deletesMemo, marks, width, compiled } of STEPS) {
            change?.(webpack.projectDir);
            change?.(carrier.projectDir);

            if (deletesMemo) {
              remove(carrier.projectDir, '.next/cache/stylexswc');
            }

            const [expected, warm] = await Promise.all([webpack.rebuild(), carrier.rebuild()]);
            const runs = compilerRuns(takeLog(warm));
            const sheet = onlySheetOf(warm);

            // The name shows which step fails.
            expect({
              name,
              compiled: Object.keys(runs).sort(),
              marks: marksIn(sheet).filter(mark => mark < FIRST_OF_MANY_MARKS),
              width: Number(/\(min-width:(\d+)px\)/.exec(sheet)?.[1]),
            }).toEqual({ name, compiled, marks, width });
            expect([name, ...rulesOf(sheet)]).toEqual([name, ...rulesOfBuild(expected)]);
          }

          const last = rulesOfBuild(carrier);

          // With no cache at all, the same source gives the same sheet.
          remove(carrier.projectDir, '.next');
          expect(rulesOfBuild(await carrier.rebuild())).toEqual(last);
        },
        LOG_COMPILES
      );
    });
  },
  (STEPS.length + 3) * BUILD_TEST_TIMEOUT
);

// The name of a variable has the path of the token file that the compiler finds, and only
// Turbopack decides which loaders run in a warm build.
test(
  'the code and the sheet agree after a second token file disappears, and after it is back',
  async () => {
    const tokens =
      "import * as stylex from '@stylexjs/stylex';\nexport const t = stylex.defineVars({ ink: 'red' });";
    const second = { 'modules/t.stylex.js': tokens };
    const files: ProjectFiles = {
      ...BASE,
      ...second,
      'modules/t.stylex.ts': tokens,
      'app/page.js': [
        "import * as stylex from '@stylexjs/stylex';",
        "import { t } from '../modules/t.stylex';",
        'const styles = stylex.create({ root: { color: t.ink } });',
        'export default function P() { return <main {...stylex.props(styles.root)} />; }',
      ].join('\n'),
    };
    const stateOf = (result: BuildResult) => {
      const css = onlySheetOf(result);
      const html = readFileSync(
        path.join(result.projectDir, '.next/server/app/index.html'),
        'utf8'
      );
      const [, className = 'no class'] = /<main class="([^"]+)"/.exec(html) ?? [];
      const variable = new RegExp(`\\.${className}[^{]*\\{color:var\\((--[\\w-]+)\\)`).exec(
        css
      )?.[1];

      return { variable, isSet: css.includes(`${variable}:red`) };
    };

    await buildWith('turbopack', files, {}, async first => {
      const both = stateOf(first);

      remove(first.projectDir, 'modules/t.stylex.js');

      const one = stateOf(await first.rebuild());

      writeFiles(first.projectDir, second);

      const bothAgain = stateOf(await first.rebuild());

      expect(both).toEqual({ variable: expect.any(String), isSet: true });
      expect(one).toEqual({ variable: expect.any(String), isSet: true });
      expect(one.variable).not.toBe(both.variable);
      expect(bothAgain).toEqual(both);
    });
  },
  3 * BUILD_TEST_TIMEOUT
);
