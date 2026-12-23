import path from 'node:path';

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

/**
 * The request for a file. Turbopack needs `/` in it, and `./` before a name in
 * the same directory.
 *
 * Turbopack cuts a request at the first `#` or `?`, and there is no way to
 * escape them. It could thus load a different module, whose code would run in the
 * loader process.
 */
export function toRequest(from: string, to: string): string {
  const relative = path.relative(from, to).split(path.sep).join('/');

  if (/[#?]/.test(relative)) {
    throw new Error(
      `StyleX cannot read ${to}, because the path has a # or a ?. Change the name of the file or of the directory.`
    );
  }

  return relative.startsWith('../') ? relative : `./${relative}`;
}
