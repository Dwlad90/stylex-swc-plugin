/** Finds the files that a module imports. */

import type { LoaderContext } from 'webpack';

export interface ResolvedImport {
  specifier: string;
  /** The absolute path. Absent if there is no such file. */
  file?: string;
}

type ResolveOptions = Parameters<LoaderContext<unknown>['getResolve']>[0];

/**
 * How Next.js finds a file for the server: in Node.js and in the edge runtime, each
 * time for the HTML and for the server components. A package can have a different
 * file for each of the four.
 *
 * A loader of a stylesheet always finds the file for the browser. These lists replace
 * the conditions and the fields of the browser. The edge runtime keeps the fields.
 */
export const serverResolveOptions = (mode: string): ResolveOptions[] => {
  const shared = ['import', 'module', mode];
  const runtimes = [
    { conditionNames: ['node', ...shared], mainFields: ['module', 'main'], aliasFields: [] },
    { conditionNames: ['edge-light', 'browser', ...shared] },
  ];

  return runtimes.flatMap(options => [
    options,
    { ...options, conditionNames: ['react-server', ...options.conditionNames] },
  ]);
};

/**
 * Finds the file of each import. With no options, it is the file for the browser.
 *
 * Turbopack records each call of `resolve`. If a file moves, for example from
 * `tokens.stylex.js` to `tokens.stylex.ts`, it runs the loader again.
 */
export async function resolveImports(
  loader: Pick<LoaderContext<unknown>, 'context' | 'getResolve'>,
  specifiers: readonly string[],
  options?: ResolveOptions
): Promise<ResolvedImport[]> {
  const resolve = loader.getResolve(options);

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
