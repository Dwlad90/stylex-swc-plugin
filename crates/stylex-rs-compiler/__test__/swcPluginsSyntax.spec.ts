// The `swcPlugins` pre-pass parses the module with `@swc/core` before the
// native transform does, so it has to pick the same syntax, or a `.ts` module
// holding a generic arrow is refused by the pre-pass alone. The rule lives in
// `admitsJsx` and is asserted here over the table `stylex_utils::swc::
// syntax_for_file` is asserted over on the Rust side (`swc_test.rs`,
// `file_syntax`), the bare `.ts` name included: `Path::extension` reads it as a
// hidden file with no extension, so both sides keep JSX for it.
//
// No wasm plugin is installed to run the pre-pass for real, and one would pin
// this suite to an ABI. A stand-in takes the place of `@swc/core` in Node's
// require cache, which `dist/index.js` reads it from. It records the options, and
// then runs the real `@swc/core` without the plugins.
import { createRequire } from 'node:module';

import { describe, expect, test } from 'vitest';

import { admitsJsx, transform } from '../dist/index.js';
import type { StyleXOptions } from '../dist/index.js';

const TYPESCRIPT_WITHOUT_JSX = [
  'styles.ts',
  'styles.mts',
  'styles.cts',
  '/abs/path/styles.ts',
  'types.d.ts',
  'Styles.TS',
  'styles.Mts',
  'STYLES.CTS',
  'C:\\dir\\styles.ts',
  '..ts',
];
const ADMITTING_JSX = [
  'App.tsx',
  '/abs/path/App.tsx',
  'App.js',
  'App.jsx',
  'App.mjs',
  'App.cjs',
  'App.TSX',
  'page',
  'page.',
  'page.vue',
  'page.ts.txt',
  '.ts',
  '/dir/.mts',
  'C:\\dir\\.ts',
];

describe('admitsJsx', () => {
  test('a `.ts`, `.mts` or `.cts` module reads an angle bracket as a type, whatever its case', () => {
    const admitting = TYPESCRIPT_WITHOUT_JSX.filter(filename => admitsJsx(filename));
    expect(admitting).toEqual([]);
  });

  test('every other name keeps admitting JSX, a name that is nothing but the extension included', () => {
    const refusing = ADMITTING_JSX.filter(filename => !admitsJsx(filename));
    expect(refusing).toEqual([]);
  });
});

describe('the swcPlugins pre-pass', () => {
  const require = createRequire(import.meta.url);
  const distEntry = require.resolve('../dist/index.js');
  const swcCore = require.resolve('@swc/core', { paths: [distEntry] });

  const COMPILER_OPTIONS: StyleXOptions = {
    dev: false,
    unstable_moduleResolution: { type: 'commonJS' },
  };

  interface PrePassOptions {
    jsc: { parser: unknown; experimental?: unknown };
  }

  const realSwc = require(swcCore) as {
    transformSync: (code: string, options: PrePassOptions) => { code: string; map?: string };
  };

  /** Runs `transform` with a plugin list, and gives its code and the parser options of the pre-pass. */
  function transformWithPlugins(
    filename: string,
    source = 'export const padding = 16;\n'
  ): { code: string; parser: unknown } {
    const handed: PrePassOptions[] = [];
    const standIn = {
      transformSync(code: string, options: PrePassOptions) {
        handed.push(options);
        const { experimental: _plugins, ...jsc } = options.jsc;
        return realSwc.transformSync(code, { ...options, jsc });
      },
    };
    const previous = require.cache[swcCore];
    require.cache[swcCore] = {
      id: swcCore,
      filename: swcCore,
      loaded: true,
      exports: standIn,
    } as NodeJS.Module;
    try {
      const { code } = transform(filename, source, {
        ...COMPILER_OPTIONS,
        swcPlugins: [['a-plugin', {}]],
      });
      expect(handed).toHaveLength(1);
      return { code, parser: handed[0]?.jsc.parser };
    } finally {
      if (previous) {
        require.cache[swcCore] = previous;
      } else {
        Reflect.deleteProperty(require.cache, swcCore);
      }
    }
  }

  test('parses a `.ts` module as TypeScript without JSX, as the native transform then does', () => {
    expect(transformWithPlugins('/abs/path/styles.ts').parser).toEqual({
      syntax: 'typescript',
      tsx: false,
    });
    expect(transformWithPlugins('/abs/path/styles.mts').parser).toEqual({
      syntax: 'typescript',
      tsx: false,
    });
  });

  test('parses every other module with JSX admitted', () => {
    const handed = ['/abs/path/App.tsx', '/abs/path/App.js', '/abs/path/.ts'].map(filename => [
      filename,
      transformWithPlugins(filename).parser,
    ]);
    expect(handed).toEqual(
      handed.map(([filename]) => [filename, { syntax: 'typescript', tsx: true }])
    );
  });

  // The bundler compiles the JSX later, with the JSX runtime of the project. The pre-pass
  // must thus keep the JSX, and also the import that the classic runtime needs.
  describe.each([
    ['the automatic runtime', ''],
    ['the classic runtime', "import React from 'react';\n"],
    ['a JSX pragma', "/** @jsx h */\nimport { h } from 'preact';\n"],
  ])('with JSX for %s', (_runtime, head) => {
    const source = `${head}import * as stylex from '@stylexjs/stylex';
const styles = stylex.create({ root: { color: 'red' } });
export const App = ({ label }) => <><div {...stylex.props(styles.root)}>{label}</div></>;
`;

    test.each(['/abs/path/App.jsx', '/abs/path/App.js', '/abs/path/App.tsx'])(
      'gives the code that %s has without plugins',
      filename => {
        const { code } = transform(filename, source, COMPILER_OPTIONS);

        expect(code).toContain('<div');
        expect(transformWithPlugins(filename, source).code).toBe(code);
      }
    );
  });

  test('keeps no import of a type in a TypeScript module', () => {
    const source =
      "import { Label } from './types';\ninterface Props { label: Label }\nexport { Props };\nexport const App = (props: Props) => <p>{props.label}</p>;\n";
    const { code } = transformWithPlugins('/abs/path/App.tsx', source);

    expect(code).toContain('<p>');
    expect(code).not.toContain('Label');
    expect(code).not.toContain('Props');
  });
});
