/** Finds the files that a module imports. */

import path from 'node:path';

import { memoized } from '@stylexswc/plugin-shared/memoized';
import type { LoaderContext } from 'webpack';

import { isFile } from './file-state';
import type { PackageLookups } from './package-of';

export interface ResolvedImport {
  readonly specifier: string;
  /** The absolute path. Absent if there is no such file. */
  readonly file?: string;
}

type ResolveOptions = Parameters<LoaderContext<unknown>['getResolve']>[0];

/** How Next.js finds the file of an `import` in JavaScript. */
export interface ImportResolveOptions {
  readonly browser: ResolveOptions;
  /**
   * In Node.js and in the edge runtime, each time for the HTML and for the server
   * components. A package can have a different file for each of the four.
   */
  readonly servers: readonly ResolveOptions[];
  /** For a `require` of a package that has no file for an `import`. */
  readonly required: ResolveOptions;
}

/**
 * Makes the options for each runtime, because the usual search of a stylesheet loader
 * is not the one of JavaScript: it also accepts the condition `require`. A package that
 * names `require` before `import` would then give a file that the browser does not get.
 *
 * The loader has the fields of the browser. The options for Node.js replace them. The
 * edge runtime keeps them.
 *
 * @param extraConditions - The conditions that the Next.js config adds. A list of
 *   conditions replaces the usual one, so it must have them. Next.js does not add them
 *   for the edge runtime.
 */
export function importResolveOptions(
  mode: string,
  extraConditions: readonly string[]
): ImportResolveOptions {
  const shared = ['import', 'module', mode];
  const runtimes = [
    {
      conditionNames: ['node', ...shared, ...extraConditions],
      mainFields: ['module', 'main'],
      aliasFields: [],
    },
    { conditionNames: ['edge-light', 'browser', ...shared] },
  ];

  return {
    browser: { conditionNames: ['browser', ...shared, ...extraConditions] },
    servers: runtimes.flatMap(options => [
      options,
      { ...options, conditionNames: ['react-server', ...options.conditionNames] },
    ]),
    required: {
      conditionNames: ['require', 'browser', 'node', 'module', mode, ...extraConditions],
    },
  };
}

/**
 * How the compiler finds a token file: the conditions and the fields of `RESOLVER` in the
 * crate `stylex-path-resolver`. The conditions are the ones of Babel. The compiler makes the
 * names of the variables from the path of that file.
 *
 * A package can give the server and the browser different files. With the options of the
 * context, each loader would find its own file, and the stylesheet could set variables
 * that no code uses.
 */
export const COMPILER_RESOLVE_OPTIONS: ResolveOptions = {
  conditionNames: ['node', 'import'],
  mainFields: ['main'],
  aliasFields: [],
};

/** The second search of the compiler, `FALLBACK_RESOLVER`, if the first one finds no file. */
export const COMPILER_FALLBACK_OPTIONS: ResolveOptions = {
  ...COMPILER_RESOLVE_OPTIONS,
  conditionNames: ['import', 'require', 'node', 'development', 'production'],
};

/**
 * The code extensions of a token file, in the order of the compiler: `CODE_EXTENSIONS` in
 * the same crate.
 */
export const COMPILER_EXTENSIONS = ['.js', '.ts', '.tsx', '.jsx', '.mjs', '.cjs'] as const;

type GetResolve = LoaderContext<unknown>['getResolve'];

/**
 * What the disk answered, for the time of one loader run. In a build, one loader asks about the
 * same few packages and token files for thousands of modules.
 */
export interface DiskLookups {
  readonly packages: PackageLookups;
  /** The answers of `tokenFilesOf`. */
  readonly tokenFiles: Map<string, string[]>;
}

export const createDiskLookups = (): DiskLookups => ({
  packages: new Map(),
  tokenFiles: new Map(),
});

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

    return (directory: string, specifier: string) =>
      memoized(answers, JSON.stringify([prefix, directory, specifier]), () =>
        resolve(directory, specifier)
      );
  };
}

/**
 * Finds the file of each import.
 *
 * Turbopack records each call of `resolve`. If a file moves, for example from
 * `tokens.stylex.js` to `tokens.stylex.ts`, it runs the loader again.
 */
export async function resolveImports(
  loader: Pick<LoaderContext<unknown>, 'context' | 'getResolve'>,
  specifiers: readonly string[],
  options: ResolveOptions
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

/** Gives the paths that the compiler tries for a token import, in its order. */
function compilerCandidatesOf(specifier: string, file: string): string[] {
  const extensionOf = (name: string) =>
    COMPILER_EXTENSIONS.find(extension => name.endsWith(extension)) ?? '';
  const stem = file.slice(0, file.length - extensionOf(file).length);
  const extensions = [extensionOf(specifier), ...COMPILER_EXTENSIONS].filter(Boolean);

  return Array.from(new Set(extensions), extension => stem + extension);
}

/**
 * Gives the files that can have the variables of a token import: the answer of Turbopack,
 * and the file beside it that the compiler takes, if that is a different one.
 *
 * If a directory has `t.stylex.js` and `t.stylex.ts`, Turbopack finds the second one, also
 * for `./t.stylex.js`. The compiler takes the first one, so the stylesheet would have no
 * value for the variables in the code. But if a package or an alias names the exact file,
 * the compiler takes that one too. Only the compiler knows which case it is, and the rules
 * of one more token file do no harm. Turbopack does not see this search. See
 * `watchTokenSearch`.
 */
export function tokenFilesOf(specifier: string, file: string, lookups?: DiskLookups): string[] {
  const search = (): string[] => {
    const compilerFile = compilerCandidatesOf(specifier, file).find(isFile);

    return compilerFile === undefined || compilerFile === file ? [file] : [file, compilerFile];
  };

  return lookups === undefined
    ? search()
    : memoized(lookups.tokenFiles, `${specifier}\n${file}`, search);
}

/**
 * Runs the loader again when a file appears or disappears that the compiler would take before
 * a token file. The names of the variables have the path of the token file, so the code and
 * the stylesheet would then have different names.
 *
 * An edit of such a second file also runs the loader again. Few projects have one.
 */
export function watchTokenSearch(
  loader: Pick<LoaderContext<unknown>, 'addDependency' | 'addMissingDependency'>,
  { specifier, file }: Required<ResolvedImport>
): void {
  const candidates = compilerCandidatesOf(specifier, file);

  for (const candidate of candidates.slice(0, Math.max(0, candidates.indexOf(file)))) {
    if (isFile(candidate)) {
      loader.addDependency(candidate);
    } else {
      loader.addMissingDependency(candidate);
    }
  }
}

/** Finds the token files of each import. An import can have two, or one with no file. */
export async function resolveTokenImports(
  loader: Pick<LoaderContext<unknown>, 'context' | 'getResolve'>,
  specifiers: readonly string[],
  lookups?: DiskLookups
): Promise<ResolvedImport[]> {
  const found = await resolveImports(loader, specifiers, COMPILER_RESOLVE_OPTIONS);
  // The second search starts for each specifier that the first one does not find, as in the
  // compiler. The conditions have no effect on a relative import.
  const missing = found
    .filter(({ specifier, file }) => file === undefined && !specifier.startsWith('.'))
    .map(({ specifier }) => specifier);
  const fallback = await resolveImports(loader, missing, COMPILER_FALLBACK_OPTIONS);
  const fallbackFiles = new Map(fallback.map(({ specifier, file }) => [specifier, file]));

  return found.flatMap(({ specifier, file = fallbackFiles.get(specifier) }) =>
    file === undefined
      ? [{ specifier }]
      : tokenFilesOf(specifier, file, lookups).map(tokenFile => ({ specifier, file: tokenFile }))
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
