/** Finds the files that a module imports. */

import path from 'node:path';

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
 * How the compiler finds a token file: the conditions and the fields of `RESOLVER` in the
 * crate `stylex-path-resolver`. It makes the names of the variables from the path of that
 * file.
 *
 * A package can give the server and the browser different files. With the options of the
 * context, each loader would find its own file, and the stylesheet could set variables
 * that no code uses.
 */
export const COMPILER_RESOLVE_OPTIONS: ResolveOptions = {
  conditionNames: ['import', 'require', 'node', 'development', 'production'],
  mainFields: ['main'],
  aliasFields: [],
};

type GetResolve = LoaderContext<unknown>['getResolve'];

/**
 * Keeps each answer of Turbopack, for the time of one loader run. The answer depends only
 * on the options, the directory and the specifier. Turbopack records the first search, so
 * it still runs the loader again when a file moves.
 */
export function cacheResolves({ getResolve }: { getResolve: GetResolve }): GetResolve {
  const answers = new Map<string, Promise<string>>();

  return options => {
    const resolve = getResolve(options);
    const prefix = JSON.stringify(options ?? {});

    return (directory: string, specifier: string) => {
      const key = JSON.stringify([prefix, directory, specifier]);
      const answer = answers.get(key) ?? resolve(directory, specifier);

      answers.set(key, answer);

      return answer;
    };
  };
}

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

/**
 * Tells whether Turbopack can read a file. It also records the search, so it runs the
 * loader again when an absent file comes back.
 *
 * Turbopack refuses a file outside its root, `turbopack.root`. If a loader reads or
 * watches one, the loader stops with an error that it cannot catch. A search does not
 * have this effect. It ignores a `browser` map, which can hide the file.
 */
export const canRead = (
  { getResolve }: Pick<LoaderContext<unknown>, 'getResolve'>,
  file: string
): Promise<boolean> =>
  getResolve({ aliasFields: [] })(path.dirname(file), `./${path.basename(file)}`).then(
    () => true,
    () => false
  );
