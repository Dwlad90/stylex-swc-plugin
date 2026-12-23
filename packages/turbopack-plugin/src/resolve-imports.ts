/** Finds the files that a module imports. */

import type { LoaderContext } from 'webpack';

export interface ResolvedImport {
  specifier: string;
  /** The absolute path. Absent if there is no such file. */
  file?: string;
}

/**
 * Finds the file of each import.
 *
 * Turbopack records each call of `resolve`. If a file moves, for example from
 * `tokens.stylex.js` to `tokens.stylex.ts`, it runs the loader again.
 */
export async function resolveImports(
  loader: Pick<LoaderContext<unknown>, 'context' | 'getResolve'>,
  specifiers: readonly string[]
): Promise<ResolvedImport[]> {
  const resolve = loader.getResolve();

  return Promise.all(
    specifiers.map(async specifier => {
      try {
        return { specifier, file: await resolve(loader.context, specifier) };
      } catch {
        return { specifier };
      }
    })
  );
}
