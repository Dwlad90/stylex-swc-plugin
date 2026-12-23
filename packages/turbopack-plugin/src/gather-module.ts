/**
 * The gather module: the one generated file that a build needs.
 *
 * It lists the route files and the files of `extractionRoots`, and requests the
 * rules variant of each one. The loader of the carrier stylesheet imports it, and
 * gets from there each module that one of these files reaches. The listing reads
 * file names only.
 *
 * This file loads no compiler, because a Next.js config reads it.
 */

import { existsSync } from 'node:fs';
import path from 'node:path';

import { INCLUDE_EXTENSIONS } from '@stylexswc/plugin-shared/constants';

import { RULES_QUERY } from './constants';
import { writeGeneratedFile } from './generated-files';

/**
 * The directory of the generated files, in the root of the project.
 *
 * It cannot be in `.next`: Turbopack does not read modules from there.
 */
const GENERATED_DIRECTORY = '.stylexswc';

/**
 * The files of the App Router that can render an element, without extension.
 * `route` files are here too, because they can import a module with StyleX.
 */
const APP_ROUTE_FILES = [
  'page',
  'layout',
  'template',
  'loading',
  'error',
  'global-error',
  'not-found',
  'global-not-found',
  'forbidden',
  'unauthorized',
  'default',
  'route',
];

/** The same default as in Next.js. */
const DEFAULT_PAGE_EXTENSIONS = ['tsx', 'ts', 'jsx', 'js'];

export interface GatherModuleOptions {
  /** The absolute path of the Next.js project. */
  projectDir: string;
  /** The `pageExtensions` of the Next.js config. */
  pageExtensions?: string[];
  /** The globs of more modules to start from. A relative glob starts at `projectDir`. */
  extractionRoots?: string[];
}

/** Next.js uses `src/app` only if there is no `app`, and the same for `pages`. */
const routeDirectory = (projectDir: string, name: 'app' | 'pages'): string =>
  existsSync(path.join(projectDir, name)) ? name : `src/${name}`;

/** The globs of the route files, from the root of the project. */
function routeGlobs(projectDir: string, pageExtensions: string[]): string[] {
  const extensions = pageExtensions.length === 1 ? pageExtensions[0] : `{${pageExtensions.join()}}`;

  return [
    `${routeDirectory(projectDir, 'app')}/**/{${APP_ROUTE_FILES.join()}}.${extensions}`,
    // Each file in this directory is a route, or a file such as `_app`.
    `${routeDirectory(projectDir, 'pages')}/**/*.${extensions}`,
  ];
}

/** The directory where the search of a glob starts: the part before its first pattern. */
function fixedDirectory(glob: string): string {
  const segments = glob.split('/');
  const firstPattern = segments.findIndex(segment => /[*?[\]{}()!\\]/.test(segment));

  // The last segment names a file.
  return segments.slice(0, firstPattern === -1 ? -1 : firstPattern).join('/');
}

/**
 * Prints the calls that find the files of one glob.
 *
 * Turbopack cuts a request at a `#` or a `?`. The request for `c#d.js` would thus
 * run `c.js` in the loader process, with no query. The first call leaves such files
 * out, and the second one finds their names. It is not `eager`, so it runs nothing.
 *
 * @param glob - A pattern that starts at the generated directory.
 * @param negativeGlobs - Patterns of files to leave out, with their `!`.
 */
function printGlobCalls(
  glob: string,
  negativeGlobs: readonly string[]
): { modules: string; unreadable: string } {
  if (glob.includes('#')) {
    // Each file that it matches is unreadable.
    return { modules: '{}', unreadable: `{${JSON.stringify(glob)}:0}` };
  }

  const directory = fixedDirectory(glob);
  const printCall = (globs: readonly string[], options: object): string =>
    `import.meta.glob(${JSON.stringify(globs)}, ${JSON.stringify(options)})`;

  return {
    modules: printCall(
      [glob, ...negativeGlobs, `!${directory}/**/*[#?]*`, `!${directory}/**/*[#?]*/**`],
      { eager: true, query: RULES_QUERY }
    ),
    unreadable: printCall(
      [
        `${directory}/**/*[#?]*.{${INCLUDE_EXTENSIONS.join()}}`,
        `${directory}/**/*[#?]*/**/*.{${INCLUDE_EXTENSIONS.join()}}`,
        ...negativeGlobs,
      ],
      { query: RULES_QUERY }
    ),
  };
}

/**
 * Writes the gather module and returns its path.
 *
 * The directory ignores itself in git, so the user has nothing to add.
 */
export function writeGatherModule({
  projectDir,
  pageExtensions = DEFAULT_PAGE_EXTENSIONS,
  extractionRoots = [],
}: GatherModuleOptions): string {
  const directory = path.join(projectDir, GENERATED_DIRECTORY);
  const gatherModule = path.join(directory, 'gather.js');

  /** Turbopack needs a pattern that starts at the module, with `/` in it. */
  const toPattern = (glob: string): string =>
    path.relative(directory, path.resolve(projectDir, glob)).split(path.sep).join('/');

  const negativeRoots = extractionRoots
    .filter(glob => glob.startsWith('!'))
    .map(glob => `!${toPattern(glob.slice(1))}`);

  // Each glob has its own call, because a negative glob must not remove a route
  // file, or a file of a package that a different glob names.
  const routes = routeGlobs(projectDir, pageExtensions).map(glob =>
    printGlobCalls(toPattern(glob), [])
  );
  const roots = extractionRoots
    .filter(glob => !glob.startsWith('!'))
    .map(glob => {
      const pattern = toPattern(glob);

      const { modules, unreadable } = printGlobCalls(pattern, [
        ...negativeRoots,
        `!${fixedDirectory(pattern)}/**/node_modules/**`,
      ]);

      return { glob, modules, unreadable };
    });

  writeGeneratedFile(path.join(directory, '.gitignore'), '*\n');
  writeGeneratedFile(
    gatherModule,
    [
      '// Generated by @stylexswc/turbopack-plugin. Do not edit.',
      `const routes = [${routes.map(({ modules }) => modules).join(', ')}];`,
      // The text of the user, and the files that it matches.
      `const roots = [${roots.map(({ glob, modules }) => `[${JSON.stringify(glob)}, ${modules}]`).join(', ')}];`,
      `const unreadable = [${[...routes, ...roots].map(call => call.unreadable).join(', ')}].flatMap(Object.keys);`,
      'export const rules = [];',
      'export const warnings = roots',
      '  .filter(([, modules]) => Object.keys(modules).length === 0)',
      '  .map(([glob]) => `The extractionRoots glob "${glob}" matches no file.`);',
      'export const imports = () => {',
      '  if (unreadable.length > 0) {',
      "    throw new Error(`StyleX cannot read ${unreadable[0].replace(/^\\.\\.\\//, '')}, because the path has a # or a ?. Change the name of the file or of the directory.`);",
      '  }',
      '',
      '  return [...routes, ...roots.map(([, modules]) => modules)].flatMap(Object.values);',
      '};',
      '',
    ].join('\n')
  );

  return gatherModule;
}
