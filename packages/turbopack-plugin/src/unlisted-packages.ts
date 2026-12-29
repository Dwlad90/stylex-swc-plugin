/** Finds the packages whose styles the stylesheet does not get, and makes their warnings. */

import { readFileSync } from 'node:fs';
import path from 'node:path';

import { memoized } from '@stylexswc/plugin-shared/memoized';
import { shouldProcessSource } from '@stylexswc/plugin-shared/module-selection';

import { compileOtherFile } from './compile-module';
import type { SharedRun } from './compile-module';
import type { WhenFree } from './limit-concurrency';
import { namedPackageOf, packageNameIn } from './package-of';
import type { ResolvedImport } from './resolve-imports';
import type { GraphLoaderOptions } from './types';
import { compilerOptionsOf } from './utils';

/** What the checks of one loader run share. */
export interface PackageCheck {
  readonly loader: Parameters<typeof compileOtherFile>[0];
  readonly loaderOptions: GraphLoaderOptions;
  readonly whenFree: WhenFree;
  readonly shared: SharedRun;
  /** Whether each file has styles. Many modules can import one file. */
  readonly hasStylesByFile: Map<string, Promise<boolean>>;
}

/**
 * Compiles a file to find whether it has styles. The JavaScript loader compiles the
 * file too, and the compile memo gives both the same result.
 */
async function findStyles(
  { loader, loaderOptions, whenFree, shared }: PackageCheck,
  file: string
): Promise<boolean> {
  try {
    const source = readFileSync(file, 'utf8');

    if (!shouldProcessSource(source, compilerOptionsOf(loaderOptions))) {
      return false;
    }

    const { metadata } = await whenFree(() =>
      compileOtherFile(loader, loaderOptions, file, source, shared)
    );

    return metadata.stylex.length > 0;
  } catch {
    // The JavaScript loader reports the error, if the application uses the file.
    return false;
  }
}

function hasStyles(check: PackageCheck, file: string): Promise<boolean> {
  // Turbopack does not see this read. If the file changes, the loader must run again.
  check.loader.addDependency(file);

  return memoized(check.hasStylesByFile, file, () => findStyles(check, file));
}

/** The name that the user must add to a list. */
function nameOfPackage({ specifier, file }: Required<ResolvedImport>): string {
  const directory = `${path.sep}node_modules${path.sep}`;
  const start = file.lastIndexOf(directory);

  // The `package.json` of a package can be absent or can have no name. The nearest
  // name is then the name of the application.
  return start === -1
    ? (namedPackageOf(file)?.name ?? packageNameIn(specifier))
    : packageNameIn(file.slice(start + directory.length).replaceAll(path.sep, '/'));
}

/**
 * Makes a warning if an import gets styles from a package that is in no list.
 *
 * The page has the class names of such a package, but the stylesheet has no rules
 * for them. This reads only the imported file. It does not find a style that the
 * package has in a different file.
 */
export async function unlistedPackageWarning(
  check: PackageCheck,
  { specifier, file }: Required<ResolvedImport>
): Promise<string | undefined> {
  return (await hasStyles(check, file))
    ? `The package "${nameOfPackage({ specifier, file })}" has styles that are not in the stylesheet. Add the package to extractionPackages.`
    : undefined;
}
