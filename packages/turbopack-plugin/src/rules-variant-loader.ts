/** Answers each request that has the rules query with a rules variant. */

import { INCLUDE_REGEXP } from '@stylexswc/plugin-shared/constants';
import { shouldProcessSource } from '@stylexswc/plugin-shared/module-selection';
import type { StyleXTransformResult } from '@stylexswc/rs-compiler';
import type { LoaderContext } from 'webpack';

import { serverOnlyFileWarning, unlistedPackageWarning } from './absent-styles';
import { compileModule } from './compile-module';
import { canHaveServerFile, isFollowed, isFollowedByName } from './followed-imports';
import { nearestPackageOf } from './package-of';
import { resolveImports, serverResolveOptions } from './resolve-imports';
import type { ResolvedImport } from './resolve-imports';
import { printRulesVariant } from './rules-variant';
import type { StyleXTurbopackLoaderOptions } from './types';
import { compilerOptionsOf, errorMessage, generateStyleXOutput, toRequest } from './utils';

export interface RulesVariantLoaderOptions extends StyleXTurbopackLoaderOptions {
  /** The names of the packages whose styles go into the stylesheet. */
  followedPackages?: string[];
}

type Context = Pick<
  LoaderContext<RulesVariantLoaderOptions>,
  | 'addDependency'
  | 'context'
  | 'emitWarning'
  | 'getOptions'
  | 'getResolve'
  | 'mode'
  | 'resourcePath'
  | 'sourceMap'
>;

/** What a rules variant needs from a compile. */
type Compiled = Partial<Pick<StyleXTransformResult, 'imports' | 'metadata'>>;

/**
 * Compiles a module for its rules and its imports.
 *
 * The compiler gives no import list for a file that `include` or `exclude`
 * skips, and a module with no StyleX does not get to the JavaScript loader. Such
 * a file has no rules, but it can import a file that has some. It is thus
 * compiled for its import list only. That result is not in the compile memo,
 * because the JavaScript loader must not get it.
 */
async function compile(
  context: Context,
  loaderOptions: StyleXTurbopackLoaderOptions,
  source: string
): Promise<Compiled> {
  const options = compilerOptionsOf(loaderOptions);

  if (shouldProcessSource(source, options)) {
    const result = await compileModule(context, loaderOptions, source);

    if (result.imports !== undefined) {
      return result;
    }
  }

  const { include: _include, exclude: _exclude, ...unfiltered } = options;

  try {
    // Nothing reads a source map here.
    const { imports } = generateStyleXOutput(
      context.resourcePath,
      source,
      unfiltered,
      undefined,
      false
    );

    return { imports };
  } catch (error) {
    // The user can skip a file because the compiler cannot read it.
    context.emitWarning(
      new Error(
        `StyleX could not read the imports of ${context.resourcePath}. If this file imports a module with styles, those styles can be absent from the stylesheet.\n${errorMessage(error)}`
      )
    );

    return {};
  }
}

/** Finds the files of the imports, for the browser and for the server. */
async function findImportedFiles(
  context: Context,
  followedPackages: ReadonlySet<string>,
  specifiers: readonly string[]
): Promise<ResolvedImport[]> {
  const forBrowser = await resolveImports(context, specifiers);
  const serverSpecifiers = forBrowser
    .filter(found => canHaveServerFile(context.resourcePath, found, followedPackages))
    .map(({ specifier }) => specifier);

  if (serverSpecifiers.length === 0) {
    return forBrowser;
  }

  const forServer = await Promise.all(
    serverResolveOptions(context.mode).map(options =>
      resolveImports(context, serverSpecifiers, options)
    )
  );

  return [...forBrowser, ...forServer.flat()];
}

/**
 * Tells whether a rules variant can request a file. The request is always for the
 * browser, so a `browser` map can replace the file, or remove it.
 */
async function canRequest(context: Context, file: string): Promise<boolean> {
  if (!nearestPackageOf(file)?.hasBrowserMap) {
    return true;
  }

  const [found] = await resolveImports(context, [toRequest(context.context, file)]);

  return found?.file === file;
}

interface FollowedImports {
  /** The requests for the rules variants of the imports. */
  requests: string[];
  /**
   * The warnings about packages. Many modules can import one package, so the carrier
   * loader gives each warning one time.
   */
  warnings: string[];
}

/**
 * Makes the request for the rules variant of each import, and finds the imports whose
 * styles the stylesheet does not get.
 *
 * It requests the file and not the specifier of the user. Turbopack loses the
 * query of a request that names a directory (it keeps it from Next.js 16.6), and
 * the real module would then run in the loader process.
 */
async function followImports(
  context: Context,
  loaderOptions: StyleXTurbopackLoaderOptions,
  followedPackages: ReadonlySet<string>,
  specifiers: readonly string[]
): Promise<FollowedImports> {
  const requests: string[] = [];
  const warnings = new Set<string>();
  const missing = new Set(
    // A different package can be absent, for example an optional one.
    specifiers.filter(specifier => isFollowedByName(specifier, followedPackages))
  );

  for (const { specifier, file } of await findImportedFiles(
    context,
    followedPackages,
    specifiers
  )) {
    if (file !== undefined) {
      missing.delete(specifier);
    }

    if (file === undefined || !INCLUDE_REGEXP.test(file)) {
      continue;
    }

    let warning: string | undefined;

    // The process keeps the answers about a file, so there is little to wait for.
    if (!isFollowed(context.resourcePath, { specifier, file }, followedPackages)) {
      warning = await unlistedPackageWarning(context, loaderOptions, { specifier, file });
    } else if (await canRequest(context, file)) {
      requests.push(toRequest(context.context, file));
    } else {
      warning = await serverOnlyFileWarning(context, loaderOptions, file);
    }

    if (warning !== undefined) {
      warnings.add(warning);
    }
  }

  for (const specifier of missing) {
    context.emitWarning(
      new Error(
        `StyleX could not find ${specifier}, which ${context.resourcePath} imports. The styles of that module are not in the stylesheet.`
      )
    );
  }

  return { requests, warnings: Array.from(warnings) };
}

export default async function rulesVariantLoader(
  this: Context,
  source: string | Buffer
): Promise<string> {
  if (!INCLUDE_REGEXP.test(this.resourcePath)) {
    // Only a file that the gather module lists gets here, for example `page.mdx`.
    // The variants do not request other files.
    this.emitWarning(
      new Error(
        `StyleX cannot read the imports of ${this.resourcePath}. The styles of a module that only this file imports are not in the stylesheet.`
      )
    );

    return printRulesVariant();
  }

  // The JavaScript loader does not have the list of packages. Without it, the
  // options are the same, and the two loaders share one compile.
  const { followedPackages, ...loaderOptions } = this.getOptions();
  const { imports = [], metadata } = await compile(this, loaderOptions, source.toString());

  const { requests, warnings } = await followImports(
    this,
    loaderOptions,
    new Set(followedPackages),
    imports
  );

  return printRulesVariant(metadata?.stylex, requests, warnings);
}
