/** Counts the work of one run of the carrier loader, and writes a summary for a search of slow builds. */

import type { LoaderContext } from 'webpack';

import { PLUGIN_NAME } from './constants';
import type { CompileOptions } from './types';

export interface RunCounts {
  /** The modules that the compiler read in this run. */
  compiles: number;
  /** The modules whose saved result was good. */
  memoHits: number;
  /** The searches for a file that Turbopack did. */
  searches: number;
}

export const createRunCounts = (): RunCounts => ({ compiles: 0, memoHits: 0, searches: 0 });

type GetResolve = LoaderContext<unknown>['getResolve'];

/** Counts each search that goes to Turbopack. */
export const countSearches =
  ({ getResolve }: { getResolve: GetResolve }, counts: RunCounts): GetResolve =>
  options => {
    const resolve = getResolve(options);

    return (directory: string, specifier: string) => {
      counts.searches += 1;

      return resolve(directory, specifier);
    };
  };

/** Writes the summary to the terminal if the user wants the messages for debugging. */
export function writeRunSummary(
  { rsOptions }: CompileOptions,
  { compiles, memoHits, searches }: RunCounts,
  { modules, startedAt }: { readonly modules: number; readonly startedAt: number }
): void {
  if (rsOptions?.debug === true || process.env.STYLEX_DEBUG) {
    const time = Math.round(performance.now() - startedAt);

    // Next.js does not show the messages of a loader that are not warnings.
    console.log(
      `${PLUGIN_NAME}: read ${modules} modules for the stylesheet (${compiles} compiled, ${memoHits} from the cache, ${searches} searches, ${time} ms).`
    );
  }
}
