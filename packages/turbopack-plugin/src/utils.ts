import { withStylexImports } from '@stylexswc/plugin-shared/module-selection';
import { restoreRegExp } from '@stylexswc/plugin-shared/regexp';
import { resolveSourceMapOptions } from '@stylexswc/plugin-shared/source-map-options';
import { normalizeRsOptions, transform } from '@stylexswc/rs-compiler';
import type { StyleXOptions, StyleXTransformResult } from '@stylexswc/rs-compiler';

import type { PathPattern, SourceMap, StyleXTurbopackLoaderOptions } from './types';

const DEFAULT_STYLEX_IMPORTS = ['stylex', '@stylexjs/stylex'];

/** Reads `include` or `exclude`, whose regular expressions can be in the JSON form. */
function pathPatternsOf(
  name: 'include' | 'exclude',
  patterns?: PathPattern[] | null
): Array<string | RegExp> | undefined {
  if (patterns == null) {
    return undefined;
  }

  // The compiler would ignore a different value, and the filter would have no effect.
  if (!Array.isArray(patterns)) {
    throw new TypeError(`rsOptions.${name} must be an array of globs or regular expressions.`);
  }

  return patterns.map(restoreRegExp);
}

/** The compiler options of a module. Each loader must give the same options to the compiler. */
export const compilerOptionsOf = ({
  stylexImports = DEFAULT_STYLEX_IMPORTS,
  rsOptions = {},
}: Partial<StyleXTurbopackLoaderOptions>): Partial<StyleXOptions> =>
  withStylexImports(
    {
      ...rsOptions,
      include: pathPatternsOf('include', rsOptions.include),
      exclude: pathPatternsOf('exclude', rsOptions.exclude),
    },
    stylexImports
  );

export function generateStyleXOutput(
  resourcePath: string,
  inputSource: string,
  rsOptions: Partial<StyleXOptions>,
  inputSourceMap?: SourceMap,
  sourceMapsEnabled?: boolean
): StyleXTransformResult {
  // Shared with the webpack/rspack loader: Turbopack's loader context is a
  // partial webpack shim, so the "host never told us" case this resolves is
  // reached far more often here than there.
  const options: StyleXOptions = {
    ...normalizeRsOptions(rsOptions ?? {}),
    ...resolveSourceMapOptions(rsOptions ?? {}, sourceMapsEnabled),
  };

  // Forward the previous loader's source map so debug source-map annotations
  // and the emitted map resolve to the original authored file instead of the
  // (possibly already transformed) loader input.
  if (inputSourceMap != null && options.inputSourceMap === undefined) {
    options.inputSourceMap =
      typeof inputSourceMap === 'string' ? inputSourceMap : JSON.stringify(inputSourceMap);
  }

  return transform(resourcePath, inputSource, options);
}

/** The message of a value that was thrown. */
export const errorMessage = (error: unknown): string =>
  error instanceof Error ? error.message : String(error);

/** Makes a function that starts a task only when fewer than `limit` tasks run. */
export function limitConcurrency(
  limit: number
): <Result>(task: () => Promise<Result>) => Promise<Result> {
  const waiting: Array<() => void> = [];
  let running = 0;

  return async task => {
    if (running >= limit) {
      // The task that ends gives its place to this one.
      await new Promise<void>(resolve => {
        waiting.push(resolve);
      });
    } else {
      running += 1;
    }

    try {
      return await task();
    } finally {
      // The order has no meaning, and the end of a long list is the fast one to remove.
      const next = waiting.pop();

      if (next === undefined) {
        running -= 1;
      } else {
        next();
      }
    }
  };
}
