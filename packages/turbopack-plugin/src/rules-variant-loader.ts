/** Answers each request that has the rules query with a rules variant. */

import { INCLUDE_REGEXP } from '@stylexswc/plugin-shared/constants';
import { shouldProcessSource } from '@stylexswc/plugin-shared/module-selection';
import type { StyleXTransformResult } from '@stylexswc/rs-compiler';
import type { LoaderContext } from 'webpack';

import { compileModule } from './compile-module';
import { resolveImports } from './resolve-imports';
import { printRulesVariant } from './rules-variant';
import type { StyleXTurbopackLoaderOptions } from './types';
import { compilerOptionsOf, errorMessage, generateStyleXOutput, toRequest } from './utils';

type Context = Pick<
  LoaderContext<StyleXTurbopackLoaderOptions>,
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
async function compile(context: Context, source: string): Promise<Compiled> {
  const options = compilerOptionsOf(context.getOptions());

  if (shouldProcessSource(source, options)) {
    const result = await compileModule(context, source);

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

/** Tells whether the graph follows an import. */
const isFollowed = (specifier: string): boolean => /^\.{1,2}(?:\/|$)/.test(specifier);

/**
 * Makes the request for the rules variant of each import.
 *
 * It requests the file and not the specifier of the user. Turbopack loses the
 * query of a request that names a directory (it keeps it from Next.js 16.6), and
 * the real module would then run in the loader process.
 */
async function variantRequests(context: Context, specifiers: readonly string[]): Promise<string[]> {
  const requests: string[] = [];

  for (const { specifier, file } of await resolveImports(context, specifiers.filter(isFollowed))) {
    if (file === undefined) {
      context.emitWarning(
        new Error(
          `StyleX could not find ${specifier}, which ${context.resourcePath} imports. The styles of that module are not in the stylesheet.`
        )
      );
    } else if (INCLUDE_REGEXP.test(file)) {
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
    // Only a route file gets here, for example `page.mdx`. The variants do not
    // request other files.
    this.emitWarning(
      new Error(
        `StyleX cannot read the imports of ${this.resourcePath}. The styles of a module that only this file imports are not in the stylesheet.`
      )
    );

    return printRulesVariant();
  }

  const { imports = [], metadata } = await compile(this, source.toString());

  return printRulesVariant(metadata?.stylex, await variantRequests(this, imports));
}
