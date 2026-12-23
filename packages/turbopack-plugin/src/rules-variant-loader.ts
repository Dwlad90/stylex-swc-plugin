/** Answers each request that has the rules query with a rules variant. */

import { INCLUDE_REGEXP } from '@stylexswc/plugin-shared/constants';
import { shouldProcessSource } from '@stylexswc/plugin-shared/module-selection';
import type { StyleXTransformResult } from '@stylexswc/rs-compiler';
import type { LoaderContext } from 'webpack';

import { compileModule } from './compile-module';
import { isFollowed, isFollowedByName } from './followed-imports';
import { resolveImports } from './resolve-imports';
import { printRulesVariant } from './rules-variant';
import type { StyleXTurbopackLoaderOptions } from './types';
import { compilerOptionsOf, errorMessage, generateStyleXOutput, toRequest } from './utils';

export interface RulesVariantLoaderOptions extends StyleXTurbopackLoaderOptions {
  /** The names of the packages whose styles go into the stylesheet. */
  followedPackages?: string[];
}

type Context = Pick<
  LoaderContext<RulesVariantLoaderOptions>,
  'context' | 'emitWarning' | 'getOptions' | 'getResolve' | 'resourcePath' | 'sourceMap'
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

/**
 * Makes the request for the rules variant of each import.
 *
 * It requests the file and not the specifier of the user. Turbopack loses the
 * query of a request that names a directory (it keeps it from Next.js 16.6), and
 * the real module would then run in the loader process.
 */
async function variantRequests(
  context: Context,
  followedPackages: ReadonlySet<string>,
  specifiers: readonly string[]
): Promise<string[]> {
  const requests: string[] = [];

  for (const { specifier, file } of await resolveImports(context, specifiers)) {
    if (file === undefined) {
      // A different package can be absent, for example an optional one.
      if (isFollowedByName(specifier, followedPackages)) {
        context.emitWarning(
          new Error(
            `StyleX could not find ${specifier}, which ${context.resourcePath} imports. The styles of that module are not in the stylesheet.`
          )
        );
      }
    } else if (
      INCLUDE_REGEXP.test(file) &&
      isFollowed(context.resourcePath, { specifier, file }, followedPackages)
    ) {
      requests.push(toRequest(context.context, file));
    }
  }

  return requests;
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

  return printRulesVariant(
    metadata?.stylex,
    await variantRequests(this, new Set(followedPackages), imports)
  );
}
