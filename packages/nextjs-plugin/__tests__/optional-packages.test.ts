/**
 * The packages that a user installs only for one bundler. The tests use the built entries,
 * each one in a new process.
 */

import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { afterEach, beforeEach, describe, expect, test } from 'vitest';

const WEBPACK_PLUGIN = '@stylexswc/webpack-plugin';
const RSPACK_PLUGIN = '@stylexswc/rspack-plugin';
const ADAPTER = 'next-rspack';

/** The only place where Node.js finds an optional package. It has none at first. */
let project: string;

beforeEach(() => {
  project = realpathSync(mkdtempSync(path.join(tmpdir(), 'stylex-optional-')));
});

afterEach(() => {
  rmSync(project, { recursive: true, force: true });
});

function install(name: string, source: string): void {
  const directory = path.join(project, 'node_modules', name);

  mkdirSync(directory, { recursive: true });
  writeFileSync(path.join(directory, 'index.js'), source);
  writeFileSync(path.join(directory, 'stylex.css'), '');
}

interface Outcome {
  result?: unknown;
  message?: string;
  causeCode?: string;
}

/** Runs a script that gives `result`, as if this package was installed in `project`. */
function run(script: string): Outcome {
  const program = `
    const Module = require('node:module');
    const resolve = Module._resolveFilename;
    const optional = ${JSON.stringify([WEBPACK_PLUGIN, RSPACK_PLUGIN, ADAPTER])};

    Module._resolveFilename = (request, parent, isMain, options) =>
      optional.some(name => request === name || request.startsWith(name + '/'))
        ? resolve(request, parent, isMain, { paths: [${JSON.stringify(project)}] })
        : resolve(request, parent, isMain, options);

    let outcome;

    try {
      outcome = { result: (() => { ${script} })() };
    } catch (error) {
      outcome = { message: error.message, causeCode: error.cause?.code };
    }

    process.stdout.write(JSON.stringify(outcome));
  `;

  return JSON.parse(
    execFileSync(process.execPath, ['-e', program], {
      cwd: __dirname,
      encoding: 'utf8',
      // pnpm puts its own directory of packages in `NODE_PATH`.
      env: { ...process.env, NODE_PATH: '', NEXT_RSPACK: 'true' },
    })
  ) as Outcome;
}

/** Makes a config with an entry, as Next.js does when it starts. */
const configOf = (entry: string): string =>
  `require('../dist/${entry}')({ extractCSS: false })({})`;

/** Makes the config of the bundler, and gives the number of plugins in it. */
const compileWith = (entry: string): string =>
  `return ${configOf(entry)}.webpack({}, { dir: ${JSON.stringify(project)}, config: {} }).plugins.length;`;

const KEEPS_CONFIG = 'module.exports = config => config;';

describe('the Rspack adapter', () => {
  const useEntry = `${configOf('rspack')};`;

  test('has an error that names the remedy when it is not installed', () => {
    const { message, causeCode } = run(useEntry);

    expect(message).toContain('Install `next-rspack` in the version of your Next.js');
    expect(causeCode).toBe('MODULE_NOT_FOUND');
  });

  test.each([
    ['a missing dependency', "require('absent-core');", "Cannot find module 'absent-core'"],
    ['an error of its own', "throw new Error('broken binding');", 'broken binding'],
  ])('does not hide %s', (_name, source, message) => {
    install(ADAPTER, source);

    expect(run(useEntry).message).toContain(message);
  });

  test('is used when it is installed', () => {
    install(ADAPTER, KEEPS_CONFIG);

    expect(run(useEntry)).toEqual({});
  });
});

describe.each([
  ['webpack', 'index', WEBPACK_PLUGIN],
  ['Rspack', 'rspack', RSPACK_PLUGIN],
])('the plugin of %s', (_bundler, entry, name) => {
  beforeEach(() => {
    install(ADAPTER, KEEPS_CONFIG);
  });

  test('has an error that names the package when it is not installed', () => {
    const { message, causeCode } = run(compileWith(entry));

    expect(message).toContain(`Install \`${name}\` in the same version`);
    expect(causeCode).toBe('MODULE_NOT_FOUND');
  });

  // `next start` reads the config and compiles nothing, often with no development packages.
  test('is not necessary to read the config', () => {
    expect(run(`return typeof ${configOf(entry)}.webpack;`)).toEqual({ result: 'function' });
  });

  test.each([
    ['a missing dependency', "require('absent-core');", "Cannot find module 'absent-core'"],
    ['an error of its own', "throw new Error('broken plugin');", 'broken plugin'],
  ])('does not hide %s', (_name, source, message) => {
    install(name, source);

    expect(run(compileWith(entry)).message).toContain(message);
  });

  test('is used when it is installed', () => {
    install(name, 'exports.default = class {};');

    expect(run(compileWith(entry))).toEqual({ result: 1 });
  });
});

describe('the Turbopack entry', () => {
  /** Gives the files that the carrier loader accepts as the carrier stylesheet. */
  const carriersOf = (): string => `
    process.chdir(${JSON.stringify(project)});
    const { resolveCarrierSetup } = require(${JSON.stringify(path.join(__dirname, '../dist/turbopack-options'))});
    const setup = resolveCarrierSetup({ cssExtraction: 'carrier' }, {}, 'phase-production-build');
    return setup.carrierLoader.carrierPaths;
  `;

  test('loads with no other bundler', () => {
    expect(
      run("return typeof require('../dist/turbopack')({ rsOptions: { dev: true } })({});")
    ).toEqual({ result: 'object' });
  });

  test('accepts only the carrier stylesheets of the packages that are installed', () => {
    const webpackCarrier = path.join(project, 'node_modules', WEBPACK_PLUGIN, 'stylex.css');
    const without = run(carriersOf()).result;

    expect(without).toHaveLength(2);

    install(WEBPACK_PLUGIN, '');
    expect(run(carriersOf()).result).toEqual([...(without as string[]), webpackCarrier]);
  });
});
