/** Finds the files that a module imports. */

import type { LoaderContext } from 'webpack';

export interface ResolvedImport {
  specifier: string;
  /** The absolute path. Absent if there is no such file. */
  file?: string;
}

/** Tells whether the graph follows an import. */
const isFollowed = (specifier: string): boolean => /^\.{1,2}(?:\/|$)/.test(specifier);

/**
 * Finds the file of each import that the graph follows.
 *
 * Turbopack records each call of `resolve`. If a file moves, for example from
 * `tokens.stylex.js` to `tokens.stylex.ts`, it runs the loader again.
 */
export async function resolveImports(
  loader: Pick<LoaderContext<unknown>, 'context' | 'getResolve'>,
  specifiers: readonly string[] = []
): Promise<ResolvedImport[]> {
  const resolve = loader.getResolve();

  return Promise.all(
    specifiers.filter(isFollowed).map(async specifier => {
      try {
        return { specifier, file: await resolve(loader.context, specifier) };
      } catch {
        return { specifier };
      }
    })
  );
}
