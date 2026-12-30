// `moduleImports` promises the list that `transform` gives, for less work. So each case
// compares the two functions. Which specifiers are in the list is pinned in Rust, in
// `src/utils/tests/imports_tests.rs`.
import { describe, expect, test } from 'vitest';

import { moduleImports, transform } from '../dist/index.js';
import type { StyleXOptions } from '../dist/index.js';

const importsOfTransform = (filename: string, source: string) =>
  transform(filename, source, { unstable_moduleResolution: { type: 'commonJS' } }).imports;

function errorOf(read: () => unknown): string {
  try {
    read();
  } catch (error) {
    return error instanceof Error ? error.message : String(error);
  }
  throw new Error('The source must have a syntax error.');
}

const TYPESCRIPT_FILES = ['page.ts', 'page.mts', 'page.cts', 'page.tsx', 'page.d.ts', 'PAGE.TS'];
const JAVASCRIPT_FILES = ['page.js', 'page.jsx', 'page.mjs', 'page.cjs'];
const OTHER_FILES = ['page', '.ts', 'page.vue', 'dossier é/ページ🎨.tsx'];
const EVERY_FILE = [...TYPESCRIPT_FILES, ...JAVASCRIPT_FILES, ...OTHER_FILES].map(
  name => `/abs/path/${name}`
);

const SHAPES: Array<[name: string, source: string, expected: string[]]> = [
  ['an empty module', '', []],
  ['only a comment', "// import './comment';", []],
  ['no import', 'export const x = 1;', []],
  ['a side effect', "import './a.css';", ['./a.css']],
  ['a re-export', "export { a, default as b } from './a';", ['./a']],
  ['each `export *`', "export * from './a'; export * as b from './b';", ['./a', './b']],
  ['a dynamic import', "const n = './n'; import('./a'); import(`./b`); import(n);", ['./a', './b']],
  ['import attributes', "import a from './a.json' with { type: 'json' }; use(a);", ['./a.json']],
  ['a type-only import', "import type { A } from './a'; export type { B } from './b';", []],
  ['an inline type', "import { type A, b } from './a'; b();", ['./a']],
  ['duplicates', "import './b'; import './a'; export * from './b'; import('./a');", ['./b', './a']],
  ['unicode', "import './ñ/日本/🎨'; import './\\u0061';", ['./ñ/日本/🎨', './a']],
  [
    'decorators',
    "import { A } from './a'; @A(() => import('./b')) export class B { @A c; d(@A e) {} }",
    ['./a', './b'],
  ],
  ['a `require` call', "const a = require('./a'); import('./b');", ['./a', './b']],
  ['a local `require`', "use(function (require) { require('./a'); });", []],
  ['a condition', "import(dark ? './dark' : './light');", ['./dark', './light']],
  ['Windows line ends and a shebang', "#!/usr/bin/env node\r\nimport './a';\r\n", ['./a']],
];

describe('moduleImports', () => {
  test.each(SHAPES)('gives the list of `transform` for %s', (_name, source, expected) => {
    for (const filename of EVERY_FILE) {
      expect([filename, moduleImports(filename, source)]).toStrictEqual([filename, expected]);
      expect([filename, importsOfTransform(filename, source)]).toStrictEqual([filename, expected]);
    }
  });

  test('removes an unused import from a TypeScript module only', () => {
    const source = "import { A } from './a'; import * as b from './b'; import c from './c'; c();";

    for (const filename of EVERY_FILE) {
      const expected = JAVASCRIPT_FILES.some(name => filename.endsWith(`/${name}`))
        ? ['./a', './b', './c']
        : ['./c'];
      expect([filename, moduleImports(filename, source)]).toStrictEqual([filename, expected]);
      expect([filename, importsOfTransform(filename, source)]).toStrictEqual([filename, expected]);
    }
  });

  test('gives the list of `transform` for a module with JSX', () => {
    const source =
      "import React from 'react'; import { A } from './a'; export default () => <A b={import('./b')} />;";

    for (const filename of ['page.tsx', 'page.jsx', 'page.js']) {
      expect(moduleImports(filename, source)).toStrictEqual(importsOfTransform(filename, source));
    }
    expect(moduleImports('page.jsx', source)).toStrictEqual(['react', './a', './b']);
  });

  // The function does not need a valid StyleX call, because it runs no StyleX transform.
  test('reads a StyleX module that `transform` refuses', () => {
    const source =
      "import * as stylex from '@stylexjs/stylex'; import { a } from './a'; export const s = stylex.create(a());";

    expect(() => importsOfTransform('page.ts', source)).toThrow('can only accept an object');
    expect(moduleImports('page.ts', source)).toStrictEqual(['@stylexjs/stylex', './a']);
  });

  test('reads a very large module', () => {
    const lines = Array.from(
      { length: 20_000 },
      (_, index) =>
        `import { a${index} } from './static-${index}'; export const b${index} = [a${index}, import('./lazy-${index}')];`
    );
    const source = lines.join('\n');
    const imports = moduleImports('/abs/path/large.ts', source);

    expect(imports).toHaveLength(40_000);
    expect(imports).toStrictEqual(importsOfTransform('/abs/path/large.ts', source));
  });

  test.each([
    ['page.tsx', 'import {'],
    ['page.ts', 'const a = <p>text</p>;'],
    ['page.tsx', 'const same = <T>(value: T) => value;'],
    ['ページ.js', "import './a'; const = 1;"],
  ])('gives the syntax error of `transform` for %s: %s', (filename, source) => {
    const message = errorOf(() => moduleImports(filename, source));

    expect(message).toContain(`Failed to parse file \`${filename}\``);
    expect(message).toBe(errorOf(() => importsOfTransform(filename, source)));
  });

  test('gives the list of `transform` after the SWC plugins', () => {
    const swcPlugins: StyleXOptions['swcPlugins'] = [
      [require.resolve('@swc/plugin-remove-console'), {}],
    ];
    const source = "import { a } from './a'; import { b } from './b'; console.log(a); b();";

    // The plugin removes the only use of `a`, so TypeScript removes the import.
    expect(moduleImports('page.ts', source, { swcPlugins })).toStrictEqual(['./b']);
    expect(transform('page.ts', source, { swcPlugins }).imports).toStrictEqual(['./b']);
    expect(moduleImports('page.ts', source, { swcPlugins: [] })).toStrictEqual(['./a', './b']);
  });

  test('gives the error of a SWC plugin that is absent', () => {
    expect(() =>
      moduleImports('page.ts', "import './a';", { swcPlugins: [['no-such', {}]] })
    ).toThrow(/no-such/);
  });
});
