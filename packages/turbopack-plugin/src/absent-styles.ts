/** Finds the files whose styles the stylesheet does not get, and makes their warnings. */

import { readFileSync } from 'node:fs';
import path from 'node:path';

import { shouldProcessSource } from '@stylexswc/plugin-shared/module-selection';
import type { LoaderContext } from 'webpack';

import { compileModule } from './compile-module';
import { namedPackageOf, packageNameIn } from './package-of';
import type { ResolvedImport } from './resolve-imports';
import type { StyleXTurbopackLoaderOptions } from './types';
import { compilerOptionsOf } from './utils';

type Context = Pick<LoaderContext<unknown>, 'addDependency' | 'getResolve' | 'sourceMap'>;

/** Whether each file has styles. Many modules can import one file. */
const hasStylesByFile = new Map<string, Promise<boolean>>();

/**
 * Compiles a file to find whether it has styles. The JavaScript loader compiles the
 * file too, and the compile memo gives both the same result.
 */
async function findStyles(
  { getResolve, sourceMap }: Context,
  loaderOptions: StyleXTurbopackLoaderOptions,
  file: string
): Promise<boolean> {
  try {
    const source = readFileSync(file, 'utf8');

    if (!shouldProcessSource(source, compilerOptionsOf(loaderOptions))) {
      return false;
    }

    const { metadata } = await compileModule(
      { context: path.dirname(file), resourcePath: file, getResolve, sourceMap },
      loaderOptions,
      source
    );

    return (metadata?.stylex?.length ?? 0) > 0;
  } catch {
    // The JavaScript loader reports the error, if the application uses the file.
    return false;
  }
}

function hasStyles(
  context: Context,
  loaderOptions: StyleXTurbopackLoaderOptions,
  file: string
): Promise<boolean> {
  // Turbopack does not see this read. If the file changes, the loader must run again.
  context.addDependency(file);

  const answer = hasStylesByFile.get(file) ?? findStyles(context, loaderOptions, file);

  hasStylesByFile.set(file, answer);

  return answer;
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
  context: Context,
  loaderOptions: StyleXTurbopackLoaderOptions,
  { specifier, file }: Required<ResolvedImport>
): Promise<string | undefined> {
  return (await hasStyles(context, loaderOptions, file))
    ? `The package "${nameOfPackage({ specifier, file })}" has styles that are not in the stylesheet. Add the package to extractionPackages.`
    : undefined;
}

/** Makes a warning if a file that only the server can get has styles. */
export async function serverOnlyFileWarning(
  context: Context,
  loaderOptions: StyleXTurbopackLoaderOptions,
  file: string
): Promise<string | undefined> {
  return (await hasStyles(context, loaderOptions, file))
    ? `The styles of ${file} can be absent from the stylesheet, because the browser field of its package.json replaces this file.`
    : undefined;
}
