/**
 * What the entries for webpack and Turbopack know about each other, when one config has both, and
 * which of the two Next.js uses.
 */

import type { NextConfig } from 'next/dist/server/config-shared';

const ownFunctions = new WeakSet();

let turbopackEntryIsUsed = false;

/** Notes that the config uses the entry for Turbopack. */
export function noteTurbopackEntry(): void {
  turbopackEntryIsUsed = true;
}

/** Tells whether the config uses the entry for Turbopack, which then compiles StyleX there. */
export const isTurbopackEntryUsed = (): boolean => turbopackEntryIsUsed;

/**
 * Tells whether Next.js compiles with Turbopack. Next.js sets `TURBOPACK` before it reads the
 * config, and uses Rspack if `NEXT_RSPACK` is there too.
 */
export const isTurbopackSelected = (): boolean =>
  // Next.js sets these variables in its own process, so no Turbo task reads them.
  // oxlint-disable-next-line turbo/no-undeclared-env-vars
  Boolean(process.env.TURBOPACK) && !process.env.NEXT_RSPACK;

/**
 * Marks the `webpack` function of a config that the entry for webpack made. If the user has such a
 * function too, the entry calls it, so the function is not only ours.
 *
 * @returns The same config.
 */
export function markOwnWebpackFunction(userConfig: NextConfig, config: NextConfig): NextConfig {
  if (!userConfig.webpack && config.webpack) {
    ownFunctions.add(config.webpack);
  }

  return config;
}

/** Tells whether only our entry for webpack made the function. */
export const isOwnWebpackFunction = (webpack: object): boolean => ownFunctions.has(webpack);
