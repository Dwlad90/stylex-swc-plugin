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

/**
 * Tells whether the server can get a different file for a followed import. If so, the graph
 * searches four more times.
 *
 * Only a `package.json` can do this. Most imports are of files in the application, and need no
 * second search. If it is not clear which `package.json` selects the file, the answer is yes,
 * because an absent style gives no message.
 */
export function canHaveServerFile(
  importer: string,
  { specifier, file }: ResolvedImport,
  scope: FollowScope
): boolean {
  const { lookups } = scope;
  const importerPackages = packagesAbove(importer, lookups);

  if (
    importerPackages.some(({ hasBrowserMap }) => hasBrowserMap) ||
    (specifier.startsWith('#') &&
      importerPackages.some(({ hasRuntimeImports }) => hasRuntimeImports))
  ) {
    return true;
  }

  // A package can have a file for the server only.
  if (file === undefined) {
    return !isRelative(specifier);
  }

  if (!isFollowed(importer, { specifier, file }, scope)) {
    return false;
  }

  const packages = packagesAbove(file, lookups);
  const isOther = (found: Package | undefined): boolean =>
    found?.directory !== importerPackages[0]?.directory;

  // `exports` has no effect here. But the path can be a directory with a `package.json`, which
  // names a file at a different place.
  if (isRelative(specifier)) {
    const requested = path.resolve(path.dirname(importer), specifier);
    // Most paths are of a file, and need no look at the disk.
    const requestedPackages = file.startsWith(`${requested}.`)
      ? []
      : packagesAbove(path.join(requested, 'index.js'), lookups);

    return (
      [...packages, ...requestedPackages].some(({ hasBrowserMap }) => hasBrowserMap) ||
      [packages[0], requestedPackages[0]].some(
        found => isOther(found) && found?.selectsByRuntime === true
      )
    );
  }

  const name = packageNameIn(specifier);
  const owner = Array.from(packages)
    .reverse()
    .find(found => found.name === name);

  // An alias or a private import. In a different package, its path there is not known.
  if (owner === undefined) {
    return isOther(packages[0]);
  }

  const requested = path.join(owner.directory, specifier.slice(name.length), 'index.js');

  return [...packages, ...packagesAbove(requested, lookups)].some(
    ({ selectsByRuntime }) => selectsByRuntime
  );
}
