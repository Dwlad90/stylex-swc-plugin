import path from 'node:path';

import { describe, expect, test } from 'vitest';

import rulesVariantLoader from '../src/rules-variant-loader';
import type { StyleXTurbopackLoaderOptions } from '../src/types';

// The compiler compares `include` and `exclude` with the path from the directory
// of the process.
const DIRECTORY = path.join(process.cwd(), 'src');
const STYLES = [
  "import * as stylex from '@stylexjs/stylex';",
  "export const styles = stylex.create({ root: { color: 'red' } });",
].join('\n');

interface Variant {
  /** The code of the variant. */
  code: string;
  /** The requests that it imports. */
  requests: string[];
  rules: unknown[];
  warnings: string[];
}

interface Run {
  file?: string;
  options?: Partial<StyleXTurbopackLoaderOptions>;
  /** Files that an import resolves to, by specifier. The default adds `.js`. */
  files?: Record<string, string>;
}

/** Runs the loader with a stand-in for the loader context of Turbopack. */
async function runLoader(source: string | Buffer, run: Run = {}): Promise<Variant> {
  const { file = 'module.js', options = {}, files = {} } = run;
  const warnings: string[] = [];
  const context = {
    context: DIRECTORY,
    resourcePath: path.join(DIRECTORY, file),
    sourceMap: false,
    getOptions: () => ({
      stylexImports: ['@stylexjs/stylex'],
      rsOptions: { dev: false, runtimeInjection: false },
      ...options,
    }),
    emitWarning: (warning: Error) => warnings.push(warning.message),
    getResolve: () => (from: string, specifier: string) =>
      specifier.includes('missing')
        ? Promise.reject(new Error('not found'))
        : Promise.resolve(
            specifier.startsWith('.')
              ? path.join(from, files[specifier] ?? `${specifier}.js`)
              : path.join(DIRECTORY, 'node_modules', specifier, 'index.js')
          ),
  };

  const code = await rulesVariantLoader.call(
    context as unknown as ThisParameterType<typeof rulesVariantLoader>,
    source
  );

  return {
    code,
    warnings,
    requests: Array.from(code.matchAll(/require\(("(?:[^"\\]|\\.)*")\)/g), match =>
      String(JSON.parse(match[1] ?? ''))
    ),
    rules: JSON.parse(/^export const rules = ([^\n]*);$/m.exec(code)?.[1] ?? '') as unknown[],
  };
}

describe('the rules variant of a module', () => {
  test('has the rules of the module and none of its code', async () => {
    const { code, rules } = await runLoader(`${STYLES}\nglobalThis.sideEffect = 'user code';`);

    expect(rules).toHaveLength(1);
    expect(JSON.stringify(rules)).toContain('color:red');
    expect(code).not.toContain('sideEffect');
    expect(code).not.toContain('@stylexjs/stylex');
  });

  test('reads a source that is a buffer', async () => {
    expect((await runLoader(Buffer.from(STYLES))).rules).toHaveLength(1);
  });

  test('requests the variant of the file of each relative import, one time', async () => {
    const { requests } = await runLoader(
      [
        "import './a';",
        "import a from './a';",
        "import '../b';",
        "export * from './directory';",
        "import '..';",
        "export const lazy = () => import('./lazy');",
        "import 'package';",
        "import '@scope/package/file';",
      ].join('\n'),
      { files: { './directory': 'directory/index.js', '..': '../index.js' } }
    );

    expect(requests.sort()).toEqual([
      '../b.js?stylexswc-rules',
      '../index.js?stylexswc-rules',
      './a.js?stylexswc-rules',
      './directory/index.js?stylexswc-rules',
      './lazy.js?stylexswc-rules',
    ]);
  });

  test('requests no file that cannot have StyleX', async () => {
    const { requests, warnings } = await runLoader("import './icon.svg'; import './style.css';", {
      files: { './icon.svg': 'icon.svg', './style.css': 'style.css' },
    });

    expect(requests).toEqual([]);
    expect(warnings).toEqual([]);
  });

  // The user can write a query. The request must still have the query of the plugin.
  test('replaces the query of an import', async () => {
    const { requests } = await runLoader("import './a?raw';", { files: { './a?raw': 'a.js' } });

    expect(requests).toEqual(['./a.js?stylexswc-rules']);
  });

  test('keeps a name with a quote and a line separator in one string', async () => {
    const name = `a"'\u2028\`$\{x}.js`;
    const { requests } = await runLoader("import './a';", { files: { './a': name } });

    expect(requests).toEqual([`./${name}?stylexswc-rules`]);
  });

  test('gives a warning for an import that it cannot find', async () => {
    const { requests, rules, warnings } = await runLoader(`${STYLES}\nimport './missing';`);

    expect(requests).toEqual([]);
    expect(rules).toHaveLength(1);
    expect(warnings).toEqual([expect.stringMatching(/\.\/missing.*module\.js/)]);
  });

  test('stops at a file whose path has a # or a ?', async () => {
    await expect(runLoader("import './a';", { files: { './a': 'c#d.js' } })).rejects.toThrow(
      /c#d\.js, because the path has a # or a \?/
    );
    await expect(runLoader("import './a';", { files: { './a': 'c?/d.js' } })).rejects.toThrow(
      'Change the name'
    );
  });

  test('is empty with a warning for a file with a different extension', async () => {
    const { requests, rules, warnings } = await runLoader('# Title', { file: 'page.mdx' });

    expect(requests).toEqual([]);
    expect(rules).toEqual([]);
    expect(warnings).toEqual([expect.stringContaining('page.mdx')]);
  });

  test('is empty for an empty file', async () => {
    expect(await runLoader('')).toMatchObject({ requests: [], rules: [], warnings: [] });
  });

  test('handles a module with thousands of styles and imports', async () => {
    const count = 3000;
    const numbers = Array.from({ length: count }, (_value, index) => index);
    const { requests, rules } = await runLoader(
      [
        "import * as stylex from '@stylexjs/stylex';",
        ...numbers.map(index => `import './m${index}';`),
        `export const s = stylex.create({ ${numbers.map(index => `k${index}: { zIndex: ${index} }`).join()} });`,
      ].join('\n')
    );

    expect(requests).toHaveLength(count);
    expect(rules).toHaveLength(count);
  });
});

describe('the rules variant of a file that include or exclude skips', () => {
  const skip = { rsOptions: { dev: false, exclude: ['**/skipped.js'] } };

  test('has no rules, and has the imports', async () => {
    const { requests, rules } = await runLoader(`import './a';\n${STYLES}`, {
      file: 'skipped.js',
      options: skip,
    });

    expect(rules).toEqual([]);
    expect(requests).toEqual(['./a.js?stylexswc-rules']);
  });

  test('is empty with a warning when the compiler cannot read the file', async () => {
    const { requests, rules, warnings } = await runLoader('template { }', {
      file: 'skipped.js',
      options: skip,
    });

    expect({ requests, rules }).toEqual({ requests: [], rules: [] });
    expect(warnings).toEqual([expect.stringContaining('skipped.js')]);
  });
});

test('an error in the styles of a module goes to Turbopack', async () => {
  await expect(
    runLoader(
      "import * as stylex from '@stylexjs/stylex';\nexport const s = stylex.create(globalThis.unknown);"
    )
  ).rejects.toThrow(/stylex/i);
});
