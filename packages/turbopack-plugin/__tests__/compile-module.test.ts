import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  realpathSync,
  renameSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

import type { StyleXTurbopackLoaderOptions } from '../src/types';

const SOURCE = [
  "import * as stylex from '@stylexjs/stylex';",
  "import { tokens } from './tokens.stylex';",
  'export const styles = stylex.create({ root: { color: tokens.ink } });',
].join('\n');

let projectDir: string;
let compileModule: (typeof import('../src/compile-module.js'))['compileModule'];

beforeEach(async () => {
  ({ compileModule } = await import('../src/compile-module.js'));
  projectDir = realpathSync(mkdtempSync(path.join(tmpdir(), 'stylex-compile-')));
  mkdirSync(path.join(projectDir, 'src'));
  writeFileSync(path.join(projectDir, 'package.json'), '{ "name": "first" }');
  writeFileSync(path.join(projectDir, 'src', 'tokens.stylex.js'), '');
});

afterEach(() => {
  vi.unstubAllEnvs();
  rmSync(projectDir, { recursive: true, force: true });
});

interface Run {
  sourceMap?: boolean;
  rsOptions?: StyleXTurbopackLoaderOptions['rsOptions'];
  /** The file that the resolver gives for each specifier. */
  tokens?: string;
  pluginVersion?: string;
}

/** Compiles the source with a stand-in for the loader context of Turbopack. */
const run = ({
  sourceMap = false,
  rsOptions = {},
  tokens = 'tokens.stylex.js',
  pluginVersion = '1.0.0',
}: Run = {}) => {
  const directory = path.join(projectDir, 'src');
  const context = {
    context: directory,
    resourcePath: path.join(directory, 'button.js'),
    sourceMap,
    getOptions: () => ({
      stylexImports: ['@stylexjs/stylex'],
      rsOptions: { dev: false, runtimeInjection: false, ...rsOptions },
      transport: 'graph',
      pluginVersion,
      distDir: path.join(projectDir, '.next'),
    }),
    getResolve: () => () => Promise.resolve(path.join(directory, tokens)),
  };

  return compileModule(context as unknown as Parameters<typeof compileModule>[0], SOURCE);
};

describe('a module that is compiled for a build', () => {
  test('gives the source map only to a context that asks for it', async () => {
    const client = await run({ sourceMap: false });
    const server = await run({ sourceMap: true });

    expect(client).not.toHaveProperty('map');
    expect(server.map).toBeTypeOf('string');
    expect(server.code).toBe(client.code);
  });

  test('obeys the source map option of the user in each context', async () => {
    expect((await run({ rsOptions: { sourceMap: 'True' } as Run['rsOptions'] })).map).toBeTypeOf(
      'string'
    );
  });

  /** Damages the code of the saved result, so that a test sees if it is used. */
  const markSavedResult = (): void => {
    const directory = path.join(projectDir, '.next', 'cache', 'stylexswc', 'compile');
    const [name = ''] = readdirSync(directory);
    const file = path.join(directory, name);
    const entry = JSON.parse(readFileSync(file, 'utf8')) as { result: { code: string } };

    entry.result.code = 'saved';
    writeFileSync(file, JSON.stringify(entry));
  };

  test('uses the saved result when nothing is new', async () => {
    await run();
    markSavedResult();

    expect((await run()).code).toBe('saved');
  });

  test.each<[string, Run]>([
    ['compiler option', { rsOptions: { classNamePrefix: 'y' } }],
    ['version of the plugin', { pluginVersion: '1.0.1' }],
  ])('is compiled again for a new %s, and keeps one entry', async (_name, change) => {
    await run();
    markSavedResult();

    expect((await run(change)).code).not.toBe('saved');
    expect(
      readdirSync(path.join(projectDir, '.next', 'cache', 'stylexswc', 'compile'))
    ).toHaveLength(1);
  });

  // `next build --debug-prerender` runs with the value `development`. The map of
  // a normal build must not have the source text of the user in it.
  test('is compiled again when NODE_ENV has a new value', async () => {
    const withoutMode = { sourceMap: true, rsOptions: { dev: undefined } };

    vi.stubEnv('NODE_ENV', 'development');
    expect((await run(withoutMode)).map).toContain('sourcesContent');

    vi.stubEnv('NODE_ENV', 'production');
    expect((await run(withoutMode)).map).not.toContain('sourcesContent');
  });

  // The compiler writes its warnings to the terminal, and an entry has none.
  test('has no saved result when the compiler can give a warning', async () => {
    await run({ rsOptions: { propertyValidationMode: 'warn' } });

    expect(existsSync(path.join(projectDir, '.next'))).toBe(false);
  });

  // The options have only the name of a plugin, and a new version changes the result.
  test('has no saved result when a SWC plugin changes the source', async () => {
    const swcPlugins: Array<[string, Record<string, unknown>]> = [['no-such-plugin', {}]];

    await expect(run({ rsOptions: { swcPlugins } })).rejects.toThrow(/swc|plugin/i);
    expect(existsSync(path.join(projectDir, '.next'))).toBe(false);
  });

  test('is the same text when `exclude` skips it', async () => {
    const rsOptions = { exclude: [/button/] };

    expect(await run({ rsOptions })).toMatchObject({ code: SOURCE });
    expect((await run({ rsOptions })).code).toBe(SOURCE);
    expect(await run({ rsOptions })).not.toHaveProperty('imports');
  });

  test('gets new class names when a token file has a new name', async () => {
    const before = await run();

    renameSync(
      path.join(projectDir, 'src', 'tokens.stylex.js'),
      path.join(projectDir, 'src', 'tokens.stylex.ts')
    );

    const after = await run({ tokens: 'tokens.stylex.ts' });

    expect(after.metadata.stylex).not.toEqual(before.metadata.stylex);
  });

  test('gets new class names when its package has a new name', async () => {
    const before = await run();

    writeFileSync(path.join(projectDir, 'package.json'), '{ "name": "second" }');
    // A new build has new processes, which remember no package.
    vi.resetModules();
    ({ compileModule } = await import('../src/compile-module.js'));

    const after = await run();

    expect(after.metadata.stylex).not.toEqual(before.metadata.stylex);
  });
});
