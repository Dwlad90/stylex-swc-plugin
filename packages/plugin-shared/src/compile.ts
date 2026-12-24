// This module loads the compiler and nothing else, so that a loader can reach
// it through `@stylexswc/plugin-shared/compile` without the plugin core.

import { normalizeRsOptions, transform } from '@stylexswc/rs-compiler';
import type { StyleXOptions, StyleXTransformResult } from '@stylexswc/rs-compiler';

import { resolveSourceMapOptions } from './source-map-options';
import type { SourceMap } from './types';

/**
 * Finds a module that is empty on purpose: the empty shims of `next/dist/...`, and the
 * packages `client-only` and `server-only`. The pattern has an end, so a file of the user
 * such as `empty-state.ts` does not match.
 */
export const EMPTY_ON_PURPOSE_REGEXP = /[\\/](?:empty|client-only|server-only)(?:\.[cm]?js)?$/;

/** Compiles one module, with the source map that the loader before this one gave. */
export function generateStyleXOutput(
  resourcePath: string,
  inputSource: string,
  rsOptions: Partial<StyleXOptions>,
  inputSourceMap?: SourceMap,
  sourceMapsEnabled?: boolean
): StyleXTransformResult {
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
