/** Selects the imports whose styles go into the stylesheet. */

import { existsSync } from 'node:fs';
import { isBuiltin } from 'node:module';
import path from 'node:path';

import { DEFAULT_STYLEX_PACKAGES } from '@stylexswc/plugin-shared/constants';
import { memoized } from '@stylexswc/plugin-shared/memoized';
import { escapeRegExp } from '@stylexswc/plugin-shared/regexp';

import { namedPackageOf, packageNameIn, packagesAbove } from './package-of';
import type { Package, PackageLookups } from './package-of';
import type { ResolvedImport } from './resolve-imports';

/** What decides which imports the rules graph follows, for one loader run. */
export interface FollowScope {
  /** The names of the packages whose styles go into the stylesheet. A `*` is a part of a name. */
  readonly followedPackages: ReadonlySet<string>;
  /** Most modules are in the same few directories, and each import needs some lookups. */
  readonly lookups: PackageLookups;
}

/** The package of the runtime. It has no styles, and almost each module imports it. */
const RUNTIME_PACKAGE = '@stylexjs/stylex';

/** One pattern for the globs of each list. Each import asks for it. */
const globPatterns = new WeakMap<ReadonlySet<string>, RegExp>();

/** Makes the pattern for the globs in a list. With no glob, it agrees with no name. */
const readGlobs = (names: ReadonlySet<string>): RegExp => {
  const globs = Array.from(names)
    .filter(name => name.includes('*'))
    .map(glob => glob.split('*').map(escapeRegExp).join('[^/]*'));

  return globs.length === 0 ? /(?!)/ : new RegExp(`^(?:${globs.join('|')})$`);
};

/** Tells whether the styles of a package go into the stylesheet, by a list or by default. */
const isFollowedPackage = (name: string, { followedPackages }: FollowScope): boolean =>
  followedPackages.has(name) ||
  (name !== RUNTIME_PACKAGE &&
    (DEFAULT_STYLEX_PACKAGES.some(prefix => name.startsWith(prefix)) ||
      // A module of Node.js looks the same as a package, and has no styles.
      (memoized(globPatterns, followedPackages, readGlobs).test(name) && !isBuiltin(name))));

const isRelative = (specifier: string): boolean => /^\.{1,2}(?:\/|$)/.test(specifier);

const isInNodeModules = (file: string): boolean => file.split(path.sep).includes('node_modules');

/**
 * Tells whether a package manager put a package in a `node_modules` directory that
 * the importer can use.
 *
 * A workspace package is a link there, but its real files are in a different
 * directory. An alias in `tsconfig.json` can have the name of the package too, so
 * only the link shows the difference.
 */
function isLinkedPackage(importer: string, name: string): boolean {
  const directory = path.dirname(importer);

  return (
    existsSync(path.join(directory, 'node_modules', name)) ||
    (directory !== path.dirname(directory) && isLinkedPackage(directory, name))
  );
}

/**
 * Tells whether the user asked for the target of an import by its name: it is a
 * relative import, or it names a followed package. It needs no file, so it
 * also selects the imports that get a warning if there is no file.
 */
export const isFollowedByName = (specifier: string, scope: FollowScope): boolean =>
  isRelative(specifier) || isFollowedPackage(packageNameIn(specifier), scope);

/**
 * Tells whether the rules graph goes from a module to a file that it imports.
 *
 * It follows the code of the application and the followed packages, and stops at
 * each other package. An alias looks the same as the name of a package, and
 * only the file shows the difference.
 */
export function isFollowed(
  importer: string,
  { specifier, file }: Required<ResolvedImport>,
  scope: FollowScope
): boolean {
  if (isFollowedByName(specifier, scope)) {
    return true;
  }

  const owner = namedPackageOf(file, scope.lookups);

  // An alias can go to a followed package.
  if (owner?.name !== undefined && isFollowedPackage(owner.name, scope)) {
    return true;
  }

  // A package can import itself by its name.
  const isSamePackage = owner?.directory === namedPackageOf(importer, scope.lookups)?.directory;

  if (isInNodeModules(file)) {
    // A directory in `node_modules` can have no `package.json`, and then the
    // application seems to be its package.
    return isSamePackage && isInNodeModules(importer);
  }

  return isSamePackage || !isLinkedPackage(importer, packageNameIn(specifier));
}

const withoutExtension = (file: string): string =>
  path.join(path.dirname(file), path.parse(file).name);

/** An import of `./a.js` can be of the file `a.ts`. */
const JAVASCRIPT_EXTENSION = /\.[cm]?jsx?$/;

/** Tells whether a file is the one that a path names. The path can have no extension. */
const isFileAt = (file: string, requested: string): boolean =>
  file === requested ||
  [requested, requested.replace(JAVASCRIPT_EXTENSION, '')].includes(withoutExtension(file));

const isBelow = (file: string, directory: string): boolean =>
  file.startsWith(`${directory}${path.sep}`);

/** The packages that select the file for the import of a directory. */
const packagesOfDirectory = (directory: string, { lookups }: FollowScope): Package[] =>
  packagesAbove(path.join(directory, 'index.js'), lookups);

const selectsByRuntime = (packages: readonly Package[]): boolean =>
  packages.some(found => found.selectsByRuntime);

/** Tells whether a runtime can get a different file for a path, which is absolute. */
function canPathHaveServerFile(requested: string, file: string, scope: FollowScope): boolean {
  if (isFileAt(file, requested)) {
    return false;
  }

  // A `package.json` in the directory can name a file at a different place. The packages above
  // the directory have no effect on a path.
  return (
    !isBelow(file, requested) ||
    selectsByRuntime(
      packagesOfDirectory(requested, scope)
        .concat(packagesAbove(file, scope.lookups))
        .filter(({ directory }) => directory === requested || isBelow(directory, requested))
    )
  );
}

/**
 * Tells whether the server can get a different file for a followed import. If so, the graph
 * searches four more times.
 *
 * Only a `package.json` can do this. The answer is no if the file is the one that the import
 * names, or if each `package.json` on the way gives all runtimes the same file. If it is not
 * clear, the answer is yes. Most imports are of files in the application, and need no second
 * search.
 */
export function canHaveServerFile(
  importer: string,
  { specifier, file }: ResolvedImport,
  scope: FollowScope
): boolean {
  const { lookups } = scope;
  const importerPackages = packagesAbove(importer, lookups);
  const requested = path.resolve(path.dirname(importer), specifier);
  const hasBrowserMap = (packages: readonly Package[]): boolean =>
    packages.some(found => found.hasBrowserMap);

  if (
    hasBrowserMap(importerPackages) ||
    (specifier.startsWith('#') &&
      importerPackages.some(({ hasRuntimeImports }) => hasRuntimeImports))
  ) {
    return true;
  }

  // A package can have a file for the server only.
  if (file === undefined) {
    return !isRelative(specifier) || hasBrowserMap(packagesOfDirectory(requested, scope));
  }

  if (!isFollowed(importer, { specifier, file }, scope)) {
    return false;
  }

  const packages = packagesAbove(file, lookups);

  if (hasBrowserMap(packages)) {
    return true;
  }

  if (isRelative(specifier)) {
    return canPathHaveServerFile(requested, file, scope);
  }

  const name = packageNameIn(specifier);
  // The root of a workspace can have the name of one of its packages.
  const owners = packages.filter(found => found.name === name);

  // An alias. The directory that it names is not known, so in a different package the answer is
  // yes. In the package of the importer it is no, because an application has many of these.
  if (owners.length === 0) {
    return packages[0]?.directory !== importerPackages[0]?.directory;
  }

  return (
    selectsByRuntime(packages) ||
    owners.some(({ directory }) =>
      selectsByRuntime(
        packagesOfDirectory(path.join(directory, specifier.slice(name.length)), scope)
      )
    )
  );
}
