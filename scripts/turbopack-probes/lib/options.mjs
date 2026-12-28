/** Reads the command line of the probes. */

import { parseArgs } from 'node:util';

import { readVersion, selectFrom } from '../../lib/options.mjs';
import { RUNTIMES } from './runtimes.mjs';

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
