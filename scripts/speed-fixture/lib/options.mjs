/** Reads the command line of the speed fixture. */

import { parseArgs } from 'node:util';

import { selectFrom, readVersion } from '../../lib/options.mjs';
import { MAX_MODULES, MAX_TOKEN_FILES, MIN_MODULES, MIN_TOKEN_FILES } from '../application.mjs';
import { LEGS } from '../setup.mjs';

/** The size of the application in the speed gate of the feature. */
const MODULES = '5000';

/** One run shows no spread, and a number without a spread cannot be compared. */
const MIN_RUNS = 2;

const APPLICATION_OPTIONS = {
  modules: { type: 'string', default: MODULES },
  seed: { type: 'string', default: '1' },
  'token-files': { type: 'string', default: String(MIN_TOKEN_FILES) },
};

/** The state of the random generator has 32 bits. */
const MAX_INTEGER = 2 ** 32 - 1;

function readInteger(name, text, min = 0, max = MAX_INTEGER) {
  const value = /^\d+$/.test(text) ? Number(text) : Number.NaN;

  if (value >= min && value <= max) return value;

  throw new Error(`--${name} must be an integer from ${min} to ${max}. Got "${text}".`);
}

const readApplication = ({ modules, seed, 'token-files': tokenFiles }) => ({
  // The limits of the application, so that a wrong number stops before any work.
  modules: readInteger('modules', modules, MIN_MODULES, MAX_MODULES),
  seed: readInteger('seed', seed),
  tokenFiles: readInteger('token-files', tokenFiles, MIN_TOKEN_FILES, MAX_TOKEN_FILES),
});

const COMMANDS = {
  generate(args) {
    const { values } = parseArgs({
      args,
      options: { ...APPLICATION_OPTIONS, out: { type: 'string' } },
    });

    if (!values.out) throw new Error('--out is missing. Give a directory for the application.');

    return { command: 'generate', out: values.out, ...readApplication(values) };
  },

  measure(args) {
    const { values } = parseArgs({
      args,
      options: {
        ...APPLICATION_OPTIONS,
        next: { type: 'string' },
        leg: { type: 'string' },
        runs: { type: 'string', default: '5' },
        output: { type: 'string' },
        keep: { type: 'boolean', default: false },
        'allow-load': { type: 'boolean', default: false },
      },
    });

    return {
      command: 'measure',
      version: readVersion(values.next),
      legs: selectFrom('leg', values.leg, Object.keys(LEGS)),
      runs: readInteger('runs', values.runs, MIN_RUNS),
      ...readApplication(values),
      output: values.output,
      keep: values.keep,
      allowLoad: values['allow-load'],
    };
  },
};

/** @param {string[]} args The arguments after the script name. */
export function parseCommand([command, ...args]) {
  if (!Object.hasOwn(COMMANDS, command ?? '')) {
    throw new Error(`Give a command: generate or measure. Got "${command ?? ''}".`);
  }

  return COMMANDS[command](args);
}
