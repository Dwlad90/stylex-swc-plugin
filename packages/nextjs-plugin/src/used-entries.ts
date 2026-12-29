/** What the entries for webpack and Turbopack know about each other, when one config has both. */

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
