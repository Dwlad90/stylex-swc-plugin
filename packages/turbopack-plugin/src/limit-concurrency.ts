/** Limits how many compiles one loader starts at the same time. */

/**
 * The largest number of compiles that the loader of the carrier stylesheet starts at the same
 * time. Each one holds a lock of the compile memo, and the other loaders wait for the modules
 * that are locked.
 */
export const MAX_COMPILES = 16;

/** Runs a task when there is a free place for it. */
export type WhenFree = <Result>(task: () => Promise<Result>) => Promise<Result>;

/** Makes a function that starts a task only when fewer than `limit` tasks run. */
export function limitConcurrency(limit: number): WhenFree {
  const waiting: Array<() => void> = [];
  let running = 0;

  return async task => {
    if (running >= limit) {
      // The task that ends gives its place to this one.
      await new Promise<void>(resolve => {
        waiting.push(resolve);
      });
    } else {
      running += 1;
    }

    try {
      return await task();
    } finally {
      // The order has no meaning, and the end of a long list is the fast one to remove.
      const next = waiting.pop();

      if (next === undefined) {
        running -= 1;
      } else {
        next();
      }
    }
  };
}
