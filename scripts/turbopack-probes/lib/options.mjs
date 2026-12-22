/** Reads the command line of the probes. The speed fixture uses the shared checks. */

import { parseArgs } from 'node:util';

import { RUNTIMES } from './runtimes.mjs';

/**
 * An exact version or a dist-tag. On Windows the value becomes a part of a
 * shell command, so all other text is refused.
 */
const VERSION = /^[a-z0-9][a-z0-9.-]*$/i;

/** Returns the selected value in a list, or each allowed value if there is no selection. */
export const selectFrom = (name, value, allowed) => {
  if (value === undefined) return allowed;
  if (allowed.includes(value)) return [value];

  throw new Error(`--${name} must be one of: ${allowed.join(', ')}. Got "${value}".`);
};

/** Reads the value of `--next`. */
export function readVersion(value) {
  if (value === undefined) {
    throw new Error('--next is missing. Give a Next.js version, for example --next 16.4.6.');
  }
  if (!VERSION.test(value)) {
    throw new Error(`--next must be a version or a dist-tag. Got "${value}".`);
  }

  return value;
}

/**
 * @param {string[]} args The arguments after the script name.
 * @param {string[]} probes The names of all probes.
 * @returns {{ version: string, probes: string[], runtimes: string[], summary?: string, keep: boolean }}
 */
export function parseOptions(args, probes) {
  const { values } = parseArgs({
    args,
    options: {
      next: { type: 'string' },
      probe: { type: 'string' },
      runtime: { type: 'string' },
      summary: { type: 'string' },
      keep: { type: 'boolean', default: false },
    },
  });

  return {
    version: readVersion(values.next),
    probes: selectFrom('probe', values.probe, probes),
    runtimes: selectFrom('runtime', values.runtime, Object.keys(RUNTIMES)),
    summary: values.summary,
    keep: values.keep,
  };
}
