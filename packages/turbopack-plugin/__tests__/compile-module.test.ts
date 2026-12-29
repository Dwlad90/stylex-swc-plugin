import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  renameSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import path from 'node:path';

import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

import { compiledRulesWithout } from '../src/compile-memo';
import { hashOf } from '../src/generated-files';
import type { SourceMap, StyleXTurbopackLoaderOptions } from '../src/types';
import { makeTemporaryDirectory } from './temporary-directory';

const SOURCE = [
  "import * as stylex from '@stylexjs/stylex';",
  "import { tokens } from './tokens.stylex';",
  'export const styles = stylex.create({ root: { color: tokens.ink } });',
].join('\n');

let projectDir: string;
let compileModule: (typeof import('../src/compile-module.js'))['compileModule'];

beforeEach(async () => {
  ({ compileModule } = await import('../src/compile-module.js'));
  projectDir = makeTemporaryDirectory('compile');
  mkdirSync(path.join(projectDir, 'src'));
  writeFileSync(path.join(projectDir, 'package.json'), '{ "name": "first" }');
  writeFileSync(path.join(projectDir, 'src', 'tokens.stylex.js'), '');
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

interface Run {
  source?: string;
  sourceMap?: boolean;
  rsOptions?: StyleXTurbopackLoaderOptions['rsOptions'];
  /** The file that the resolver gives for each specifier. */
  tokens?: string;
  pluginVersion?: string;
  swcPluginHashes?: string[];
  inputSourceMap?: SourceMap;
  isPackageReadable?: boolean;
}

/** Starts a compile of the source with a stand-in for the loader context of Turbopack. */
const start = ({
  source = SOURCE,
  sourceMap = false,
  rsOptions = {},
  tokens = 'tokens.stylex.js',
  pluginVersion = '1.0.0',
  swcPluginHashes,
  inputSourceMap,
  isPackageReadable = true,
}: Run = {}) => {
  const directory = path.join(projectDir, 'src');
  const addDependency = vi.fn<(file: string) => void>();
  const addMissingDependency = vi.fn<(file: string) => void>();
  const getResolve = vi.fn(
    (_options?: object) => (_from: string, specifier: string) =>
      specifier === './package.json' && !isPackageReadable
        ? Promise.reject(new Error('outside'))
        : Promise.resolve(path.join(directory, tokens))
  );
  const context = {
    context: directory,
    resourcePath: path.join(directory, 'button.js'),
    sourceMap,
    getResolve,
    addDependency,
    addMissingDependency,
  };

  const options: StyleXTurbopackLoaderOptions = {
    stylexImports: ['@stylexjs/stylex'],
    rsOptions: { dev: false, runtimeInjection: false, ...rsOptions },
    transport: 'graph',
    pluginVersion,
    swcPluginHashes,
    memoId: 'id',
    stateDir: path.join(projectDir, '.next'),
  };

  return {
    compiled: compileModule(context, options, source, inputSourceMap),
    getResolve,
    addDependency,
    addMissingDependency,
    options,
  };
};

const run = (options?: Run): ReturnType<typeof compileModule> => start(options).compiled;

describe('a module that is compiled for a build', () => {
  test.each<[string, Run]>([
    ['with the compile memo', {}],
    ['without it', { rsOptions: { propertyValidationMode: 'warn' } }],
  ])('watches its package.json and that of a token package, %s', async (_n, options) => {
    const token = path.join('node_modules', 'ui', 'tokens.stylex.js');

    mkdirSync(path.join(projectDir, 'src', path.dirname(token)), { recursive: true });
    writeFileSync(path.join(projectDir, 'src', token), '');
    writeFileSync(path.join(projectDir, 'src', 'node_modules', 'ui', 'package.json'), '{}');

    const { compiled, addDependency } = start({ ...options, tokens: token });

    await compiled;
    expect(new Set(addDependency.mock.calls.flat())).toEqual(
      new Set([
        path.join(projectDir, 'package.json'),
        path.join(projectDir, 'src', 'node_modules', 'ui', 'package.json'),
      ])
    );
  });

  // Turbopack finds the TypeScript file, and does not know that the compiler takes the other one.
  // The import has no extension, so the compiler tries the files in this order.
  describe('with a token file for which the compiler searches', () => {
    const inSource = (...names: string[]): string[] =>
      names.map(name => path.join(projectDir, 'src', name));

    test.each<[string, Run]>([
      ['with the compile memo', {}],
      ['without it', { rsOptions: { propertyValidationMode: 'warn' } }],
    ])('watches the path of a file that would come first, %s', async (_name, options) => {
      rmSync(path.join(projectDir, 'src', 'tokens.stylex.js'));
      writeFileSync(path.join(projectDir, 'src', 'tokens.stylex.tsx'), '');

      const { compiled, addMissingDependency, addDependency } = start({
        ...options,
        tokens: 'tokens.stylex.tsx',
      });

      expect((await compiled).tokenFiles).toEqual(inSource('tokens.stylex.tsx'));
      expect(new Set(addMissingDependency.mock.calls.flat())).toEqual(
        new Set(inSource('tokens.stylex.js', 'tokens.stylex.ts'))
      );
      // An edit of the token file itself does not compile this module again.
      expect(new Set(addDependency.mock.calls.flat())).toEqual(
        new Set([path.join(projectDir, 'package.json')])
      );
    });

    test('watches a second file that comes first', async () => {
      writeFileSync(path.join(projectDir, 'src', 'tokens.stylex.ts'), '');

      const { compiled, addMissingDependency, addDependency } = start({
        tokens: 'tokens.stylex.ts',
      });

      expect((await compiled).tokenFiles).toEqual(inSource('tokens.stylex.ts', 'tokens.stylex.js'));
      expect(addMissingDependency).not.toHaveBeenCalled();
      expect(addDependency.mock.calls.flat()).toEqual(
        expect.arrayContaining(inSource('tokens.stylex.js'))
      );
    });
  });

  // Each search is a message to Turbopack, so one after the other costs time.
  test('searches for all manifests of the token packages at the same time', async () => {
    const packages = ['one', 'two', 'three'].map(name =>
      path.join(projectDir, 'src', 'node_modules', name)
    );
    const source = packages.map((_, index) => `import './${index}.stylex';`).join('\n');
    const waiting: Array<() => void> = [];

    for (const directory of packages) {
      mkdirSync(directory, { recursive: true });
      writeFileSync(path.join(directory, 'package.json'), '{}');
      writeFileSync(path.join(directory, 'tokens.stylex.js'), '');
    }

    const { options } = start();
    const compiled = compileModule(
      {
        context: path.join(projectDir, 'src'),
        resourcePath: path.join(projectDir, 'src', 'button.js'),
        sourceMap: false,
        addDependency: () => undefined,
        addMissingDependency: () => undefined,
        getResolve: () => (directory: string, specifier: string) =>
          specifier === './package.json' && packages.includes(directory)
            ? new Promise<string>(resolve => {
                waiting.push(() => {
                  resolve(path.join(directory, specifier));
                });
              })
            : Promise.resolve(
                path.join(packages[Number(specifier.charAt(2))] ?? '', 'tokens.stylex.js')
              ),
      },
      options,
      `import * as stylex from '@stylexjs/stylex';\n${source}`
    );

    await vi.waitFor(() => {
      expect(waiting).toHaveLength(packages.length);
    });
    waiting.forEach(answer => {
      answer();
    });
    await expect(compiled).resolves.toHaveProperty('tokenFiles.length', packages.length);
  });

  // The compiler knows a token file only by the end of the specifier.
  test.each<[string, string, Run['rsOptions'], boolean]>([
    ['the usual extension', './t.stylex', {}, true],
    ['the extension of a file that is compiled', './t.transformed', {}, true],
    ['an extension that the config does not name', './t.theme', {}, false],
    [
      'the extension of the config',
      './t.theme',
      { unstable_moduleResolution: { type: 'commonJS', themeFileExtension: '.theme' } },
      true,
    ],
  ])('gives the token file of an import with %s', async (_name, specifier, rsOptions, isToken) => {
    const tokens = `${path.basename(specifier)}.js`;

    writeFileSync(path.join(projectDir, 'src', tokens), '');

    const { tokenFiles } = await run({
      source: SOURCE.replace('./tokens.stylex', specifier).replace('tokens.ink', "'red'"),
      rsOptions,
      tokens,
    });

    expect(tokenFiles).toEqual(isToken ? [path.join(projectDir, 'src', tokens)] : []);
  });

  test('gives the source map only to a context that asks for it', async () => {
    const client = await run({ sourceMap: false });
    const server = await run({ sourceMap: true });

    expect(client).not.toHaveProperty('map');
    expect(server.map).toBeTypeOf('string');
    expect(server.code).toBe(client.code);
  });

  // The server and the browser can have a different file for one import, but the compiler
  // makes the names of the variables from one file only.
  test('finds a token file with the conditions of the compiler, and not of the context', async () => {
    const { compiled, getResolve } = start();

    await compiled;
    expect(getResolve).toHaveBeenCalledWith({
      conditionNames: ['import', 'require', 'node', 'development', 'production'],
      mainFields: ['main'],
      aliasFields: [],
    });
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

    const names = readdirSync(path.join(projectDir, '.next', 'cache', 'stylexswc', 'compile'));

    // The check for missing styles reads the old rules from a different file.
    expect(names.filter(name => !name.startsWith('replaced-'))).toHaveLength(1);
  });

  // The compiler reads the globs of `include` and `exclude` from this directory.
  test('is compiled again in a different working directory', async () => {
    await run();
    markSavedResult();
    vi.spyOn(process, 'cwd').mockReturnValue(path.join(projectDir, 'src'));

    expect((await run()).code).not.toBe('saved');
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
    const rsOptions = { propertyValidationMode: 'warn' as const };
    const first = await run({ rsOptions });

    // The check for missing styles needs the rules, so the module has an entry.
    expect(compiledRulesWithout(path.join(projectDir, '.next'))).toEqual([
      { file: path.join(projectDir, 'src', 'button.js'), rules: first.metadata.stylex },
    ]);

    // A compile that reads no entry makes a new file.
    const directory = path.join(projectDir, '.next', 'cache', 'stylexswc', 'compile');
    const [name = ''] = readdirSync(directory);
    const { ino } = statSync(path.join(directory, name));

    await run({ rsOptions });
    expect(statSync(path.join(directory, name)).ino).not.toBe(ino);
  });

  // The compile is good, and only the check for missing styles loses the module.
  test('gives the result when the disk refuses the entry of a result that cannot be saved', async () => {
    mkdirSync(path.join(projectDir, '.next'));
    writeFileSync(path.join(projectDir, '.next', 'cache'), 'a file has the name of the directory');

    const result = await run({ rsOptions: { propertyValidationMode: 'warn' } });

    expect(result.metadata.stylex).toHaveLength(1);
    expect(result.tokenFiles).toEqual([path.join(projectDir, 'src', 'tokens.stylex.js')]);
  });

  describe('with a SWC plugin', () => {
    const swcPlugins: Array<[string, Record<string, unknown>]> = [['no-such-plugin', {}]];

    test('gives the error of a plugin that does not exist, and has no saved result', async () => {
      await expect(run({ rsOptions: { swcPlugins } })).rejects.toThrow(/swc|plugin/i);
      expect(existsSync(path.join(projectDir, '.next'))).toBe(false);
    });

    /** Saves a result, as if the plugin could run. */
    const saveResult = async (swcPluginHashes: string[]): Promise<void> => {
      await run();
      markSavedResult();

      const directory = path.join(projectDir, '.next', 'cache', 'stylexswc', 'compile');
      const [name = ''] = readdirSync(directory);
      const file = path.join(directory, name);
      const entry = JSON.parse(readFileSync(file, 'utf8')) as object;
      const { options } = start({ rsOptions: { swcPlugins }, swcPluginHashes });

      writeFileSync(
        file,
        JSON.stringify({
          ...entry,
          inputs: hashOf([SOURCE, undefined, options, process.cwd(), process.env.NODE_ENV]),
        })
      );
    };

    test('uses the saved result only while the file of the plugin is the same', async () => {
      await saveResult(['first']);

      const rsOptions = { swcPlugins };

      expect((await run({ rsOptions, swcPluginHashes: ['first'] })).code).toBe('saved');
      await expect(run({ rsOptions, swcPluginHashes: ['second'] })).rejects.toThrow(/swc|plugin/i);
      // The file was not found, so nobody knows whether it is the same.
      await expect(run({ rsOptions })).rejects.toThrow(/swc|plugin/i);
    });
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

  test('is compiled again after its package.json is not correct for a time', async () => {
    const manifest = path.join(projectDir, 'package.json');

    writeFileSync(manifest, '{ "name": ');

    const { compiled: failed, addDependency } = start();

    await expect(failed).rejects.toThrow('package.json');
    expect(addDependency).toHaveBeenCalledWith(manifest);

    writeFileSync(manifest, '{ "name": "first" }');
    expect((await run()).code).toContain('stylex');
  });

  // `git checkout` can remove a file and write it again.
  test('watches a package.json that Turbopack did not find the first time', async () => {
    await start({ isPackageReadable: false }).compiled;

    const { compiled, addDependency } = start();

    await compiled;
    expect(addDependency).toHaveBeenCalledWith(path.join(projectDir, 'package.json'));
  });

  // The root of Turbopack can be below the `package.json`.
  test('does not watch a package that Turbopack cannot read', async () => {
    const { compiled, addDependency } = start({ isPackageReadable: false });

    await compiled;
    expect(addDependency).not.toHaveBeenCalled();
  });

  test('gets new class names when a nearer package.json is new', async () => {
    const before = await run();

    writeFileSync(path.join(projectDir, 'src', 'package.json'), '{ "name": "nearer" }');

    expect((await run()).metadata.stylex).not.toEqual(before.metadata.stylex);
  });

  // In dev, the same process compiles the module again.
  test('gets new class names when its package has a new name', async () => {
    const before = await run();

    writeFileSync(path.join(projectDir, 'package.json'), '{ "name": "second" }');

    const after = await run();

    expect(after.metadata.stylex).not.toEqual(before.metadata.stylex);
  });
});
