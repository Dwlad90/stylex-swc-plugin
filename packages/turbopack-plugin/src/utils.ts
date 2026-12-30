import path from 'node:path';

import { DEFAULT_STYLEX_IMPORTS } from '@stylexswc/plugin-shared/constants';
import { memoized } from '@stylexswc/plugin-shared/memoized';
import { withStylexImports } from '@stylexswc/plugin-shared/module-selection';
import { restoreRegExp } from '@stylexswc/plugin-shared/regexp';
import type { StyleXOptions } from '@stylexswc/rs-compiler';

import type { CompileOptions, PathPattern } from './types';

/** Reads `include` or `exclude`, whose regular expressions can be in the JSON form. */
function pathPatternsOf(
  name: 'include' | 'exclude',
  patterns?: readonly PathPattern[] | null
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

const readCompilerOptions = ({
  stylexImports = DEFAULT_STYLEX_IMPORTS,
  rsOptions = {},
}: CompileOptions): Partial<StyleXOptions> =>
  withStylexImports(
    {
      ...rsOptions,
      include: pathPatternsOf('include', rsOptions.include),
      exclude: pathPatternsOf('exclude', rsOptions.exclude),
    },
    stylexImports
  );

/** One run of the carrier loader uses the same options for thousands of modules. */
const compilerOptions = new WeakMap<CompileOptions, Partial<StyleXOptions>>();

/** The compiler options of a module. Each loader must give the same options to the compiler. */
export const compilerOptionsOf = (loaderOptions: CompileOptions): Partial<StyleXOptions> =>
  memoized(compilerOptions, loaderOptions, readCompilerOptions);

/** Tells whether a value that was read from a file is an object, which can be a list. */
export const isObject = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === 'object' && value !== null;

/** Tells whether a value that was read from a file is a list of texts. */
export const isListOfTexts = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every(text => typeof text === 'string');

/** The message of a value that was thrown. */
export const errorMessage = (error: unknown): string =>
  error instanceof Error ? error.message : String(error);

/** Tells whether a file is in a directory, at any depth. The path of a disk root ends with a separator. */
export const isBelow = (file: string, directory: string): boolean =>
  file.startsWith(directory.endsWith(path.sep) ? directory : `${directory}${path.sep}`);
