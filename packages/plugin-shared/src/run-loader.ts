import type { LoaderContext } from 'webpack';

import type { LoaderOutput } from './types';

export type { LoaderOutput } from './types';

/**
 * Runs the work of a loader, and gives the result or the error to the callback one time.
 *
 * Webpack ignores the promise of a loader. An error that does not go to the callback is an
 * unhandled rejection: the process stops, or the build does not end.
 */
export async function runLoader(
  loader: Pick<LoaderContext<unknown>, 'async'>,
  transform: () => LoaderOutput | Promise<LoaderOutput>
): Promise<void> {
  const callback = loader.async();

  let output: LoaderOutput;

  try {
    output = await transform();
  } catch (error) {
    return callback(error as Error);
  }

  // Not in the `try`: an error of the callback would call it a second time.
  return callback(null, ...output);
}
