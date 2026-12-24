/** Reads the command line of the Next.js version run. */

import { parseArgs } from 'node:util';

import { readVersion, selectFrom } from '../turbopack-probes/lib/options.mjs';

/** The scripts of `@stylexswc/nextjs-plugin` that start Next.js. */
const SUITES = ['test', 'test:browser'];

/** @param {string[]} args The arguments after the script name. */
export function parseOptions(args) {
  const { values } = parseArgs({
    args,
    options: {
      next: { type: 'string' },
      suite: { type: 'string' },
      keep: { type: 'boolean', default: false },
    },
  });

  return {
    version: readVersion(values.next),
    suites: selectFrom('suite', values.suite, SUITES),
    keep: values.keep,
  };
}
