/**
 * The roots of the rules graph: the files where a build starts to follow the imports.
 *
 * The Next.js config lists them, so a new or deleted file changes the options of the
 * carrier loader, and Turbopack runs that loader again. The listing reads file names
 * only. This file loads no compiler.
 */

import { existsSync, readdirSync, realpathSync } from 'node:fs';
import path from 'node:path';

import { escapeRegExp } from '@stylexswc/plugin-shared/regexp';
import type * as FastGlob from 'fast-glob';

import { isFile } from './file-state';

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

export interface GraphRootsOptions {
  /** The absolute path of the Next.js project. */
  readonly projectDir: string;
  /** The `pageExtensions` of the Next.js config. */
  readonly pageExtensions?: readonly string[];
  /** The globs of more modules to start from. A relative glob starts at `projectDir`. */
  readonly extractionRoots?: readonly string[];
}

export interface GraphRoots {
  /** The absolute path of each root, sorted, so that the same files give the same options. */
  readonly files: readonly string[];
  /** The globs of `extractionRoots` that match no file. */
  readonly unusedGlobs: readonly string[];
}

/** Tells whether a file is in a private folder, such as `_drafts`, which has no routes. */
const isPrivate = (file: string): boolean =>
  file.split(path.sep).some(part => part.startsWith('_'));

/** Lists the files of a route directory whose name matches the pattern. */
function listRouteFiles(projectDir: string, name: 'app' | 'pages', fileName: RegExp): string[] {
  // Next.js uses `src/app` only if there is no `app`, and the same for `pages`.
  const directory = [name, path.join('src', name)]
    .map(candidate => path.join(projectDir, candidate))
    .find(candidate => existsSync(candidate));

  if (directory === undefined) {
    return [];
  }

  return (
    readdirSync(directory, { recursive: true, encoding: 'utf8' })
      .filter(file => fileName.test(path.basename(file)))
      // The Pages Router has no private folders.
      .filter(file => name === 'pages' || !isPrivate(file))
      .map(file => path.join(directory, file))
      // A directory can have such a name, for the route `/docs/next.js`. A link can go to a file
      // that is absent, and Next.js skips it too.
      .filter(isFile)
  );
}

/** The extensions that Turbopack tries for an import, in its order, if the config has no others. */
const MODULE_EXTENSIONS = ['.tsx', '.ts', '.jsx', '.js', '.mjs'];

/**
 * Finds the components that Next.js uses for each MDX file. The compiled MDX file imports
 * them, and the user does not write this import. As for each import, a file is before a
 * directory with an `index` file.
 */
const listMdxComponents = (projectDir: string): string[] =>
  ['mdx-components', path.join('src', 'mdx-components')]
    .flatMap(name => [name, path.join(name, 'index')])
    .flatMap(name => MODULE_EXTENSIONS.map(extension => path.join(projectDir, name + extension)))
    .filter(isFile)
    .slice(0, 1);

/**
 * The directory where the search of a glob starts: the part before its first pattern. An
 * escaped character, such as `\(`, is not a pattern.
 */
function fixedDirectory(glob: string): string {
  const segments = glob.split('/');
  const firstPattern = segments.findIndex(segment => /(?<!\\)[*?[\]{}()!]/.test(segment));

  // The last segment names a file.
  return segments.slice(0, firstPattern === -1 ? -1 : firstPattern).join('/');
}

interface GlobFiles {
  /** The text that the user wrote. */
  readonly glob: string;
  readonly files: readonly string[];
}

/** Lists the files of each glob in `extractionRoots`. */
function listExtractionRoots(projectDir: string, globs: readonly string[]): GlobFiles[] {
  const positiveGlobs = globs.filter(glob => !glob.startsWith('!'));

  if (positiveGlobs.length === 0) {
    return [];
  }

  // Most projects have no such glob, and then the build loads no glob library.
  // oxlint-disable-next-line typescript/no-require-imports
  const { escapePath, globSync } = require('fast-glob') as typeof FastGlob;
  // The user writes a pattern, but the path of the project is a plain text. It can have a
  // character such as `(`, also in an absolute glob. On Windows it has `\` separators, but
  // a pattern needs `/`, and an absolute glob can have the two forms. The function
  // `convertPathToPattern` of the library keeps the `\` before a name such as `(group)`.
  const base = escapePath(projectDir.split(path.sep).join('/'));
  const prefixLength = projectDir.length + 1;
  const toAbsolute = (userGlob: string): string => {
    // `path.join` writes `\` on Windows. It stays only where it can be an escape: a name there
    // has no `*` and no `?`, but it can have the other characters of a pattern.
    const glob =
      path.sep === '\\' ? userGlob.replace(/\\(?![()[\]{}]|[!+@]\(|(?<=^\\)!)/g, '/') : userGlob;
    const isInProject = path.normalize(glob.slice(0, prefixLength)) === `${projectDir}${path.sep}`;
    const relative = isInProject ? glob.slice(prefixLength) : glob;

    return path.isAbsolute(relative) ? relative : path.posix.join(base, relative);
  };
  // On Windows the library compares an absolute negative glob with a path that has `\`, so it
  // never matches. A drive in brackets is not absolute, and is compared with the `/` path.
  const toNegative = (glob: string): string => glob.replace(/^([a-z]):/i, '[$1]:');
  const ignore = globs
    .filter(glob => glob.startsWith('!'))
    .map(glob => toNegative(toAbsolute(glob.slice(1))));

  return positiveGlobs.map(glob => {
    const absolute = toAbsolute(glob);

    return {
      glob,
      // The library does not see a link to a file as a file, so it gives each entry, and
      // the check is here. It still does not go into a directory that is a link.
      files: globSync(absolute, {
        absolute: true,
        followSymbolicLinks: false,
        onlyFiles: false,
        ignore: [...ignore, toNegative(`${fixedDirectory(absolute)}/**/node_modules/**`)],
      }).filter(isFile),
    };
  });
}

/**
 * The real path of a file, with the letter case of the disk.
 *
 * On macOS and Windows, a glob can name a directory in a different case. Only the native
 * function corrects this, but on Windows it can also give the network path of a drive. The
 * JavaScript loader does not get that path.
 */
function realPathOf(file: string): string {
  const real = realpathSync(file);
  const native = realpathSync.native(file);

  return native.toLowerCase() === real.toLowerCase() ? native : real;
}

/** Lists the route files of both routers, the MDX components, and the files of `extractionRoots`. */
export function listGraphRoots({
  projectDir,
  pageExtensions = DEFAULT_PAGE_EXTENSIONS,
  extractionRoots = [],
}: GraphRootsOptions): GraphRoots {
  const extension = `\\.(?:${pageExtensions.map(escapeRegExp).join('|')})$`;
  const routes = [
    ...listRouteFiles(
      projectDir,
      'app',
      new RegExp(`^(?:${APP_ROUTE_FILES.join('|')})${extension}`)
    ),
    // Each file in this directory is a route, or a file such as `_app`.
    ...listRouteFiles(projectDir, 'pages', new RegExp(extension)),
    ...listMdxComponents(projectDir),
  ];
  const extra = listExtractionRoots(projectDir, extractionRoots);

  return {
    // The JavaScript loader gets the real path of a module, and the two must agree.
    files: Array.from(
      new Set([...routes, ...extra.flatMap(({ files }) => files)].map(realPathOf))
    ).sort(),
    unusedGlobs: extra.filter(({ files }) => files.length === 0).map(({ glob }) => glob),
  };
}
