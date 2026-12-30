// The `swcPlugins` pre-pass parses the module with `@swc/core` before the
// native transform does, so it has to pick the same syntax, or a `.ts` module
// holding a generic arrow is refused by the pre-pass alone. The rule lives in
// `admitsJsx` and is asserted here over the table `stylex_utils::swc::
// syntax_for_file` is asserted over on the Rust side (`swc_test.rs`,
// `file_syntax`), the bare `.ts` name included: `Path::extension` reads it as a
// hidden file with no extension, so both sides keep JSX for it.
//
// Most cases need no plugin. A stand-in takes the place of `@swc/core` in Node's
// require cache, which `dist/index.js` reads it from. It records the options, and
// then runs the real `@swc/core` without the plugins. The last cases run a real
// plugin.
import { createRequire } from 'node:module';

import { describe, expect, test } from 'vitest';

import { SourceMaps, admitsJsx, transform } from '../dist/index.js';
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
    jsc: { parser: unknown; experimental?: { plugins?: unknown } };
  }

  const realSwc = require(swcCore) as {
    version: string;
    parseSync: (code: string, options: unknown) => unknown;
    transformSync: (code: string, options: PrePassOptions) => { code: string; map?: string };
  };

  /** Runs `use` while a stand-in is in the place of `@swc/core`. */
  function withStandIn<T>(standIn: typeof realSwc, use: () => T): T {
    const previous = require.cache[swcCore];
    require.cache[swcCore] = {
      id: swcCore,
      filename: swcCore,
      loaded: true,
      exports: standIn,
    } as NodeJS.Module;
    try {
      return use();
    } finally {
      if (previous) {
        require.cache[swcCore] = previous;
      } else {
        Reflect.deleteProperty(require.cache, swcCore);
      }
    }
  }

  /** Runs `transform` with a plugin list, and gives its code and the parser options of the pre-pass. */
  function transformWithPlugins(
    filename: string,
    source = 'export const padding = 16;\n',
    version = realSwc.version
  ): { code: string; parser: unknown } {
    const handed: PrePassOptions[] = [];
    const standIn = {
      ...realSwc,
      version,
      transformSync(code: string, options: PrePassOptions) {
        handed.push(options);
        const { plugins: _plugins, ...experimental } = options.jsc.experimental ?? {};
        return realSwc.transformSync(code, { ...options, jsc: { ...options.jsc, experimental } });
      },
    };

    return withStandIn(standIn, () => {
      const { code } = transform(filename, source, {
        ...COMPILER_OPTIONS,
        swcPlugins: [['a-plugin', {}]],
      });
      expect(handed).toHaveLength(1);
      return { code, parser: handed[0]?.jsc.parser };
    });
  }

  /**
   * Runs `transform` with a plugin that fails, and gives each error of the plugin. As in SWC, the
   * plugin runs only if the parser accepts the module.
   */
  function pluginErrorsOf(source: string): { errors: string[]; reported: string } {
    const errors: string[] = [];
    const standIn = {
      ...realSwc,
      transformSync(code: string, { jsc }: PrePassOptions): never {
        realSwc.parseSync(code, { ...(jsc.parser as object), target: 'es2022' });
        errors.push(`failure ${errors.length + 1}`);
        throw new Error(errors.at(-1));
      },
    };

    return withStandIn(standIn, () => {
      try {
        transform('/abs/path/a.ts', source, {
          ...COMPILER_OPTIONS,
          swcPlugins: [['a-plugin', {}]],
        });
      } catch (error) {
        return { errors, reported: (error as Error).message };
      }

      return { errors, reported: 'no error' };
    });
  }

  test.each([
    ['no at sign', 'const a = 1;'],
    ['an address in a string', "const mail = 'a@b.c';"],
    ['a decorator in a string', "const text = '\\n@A class B {}';"],
    ['a decorator in a template', 'const text = `\n@A class B {}`;'],
    ['a tag in a comment', '/** @type {number} */\nconst a = 1; // @ts-check'],
    ['an at sign in a pattern', 'const at = /@(a)/;'],
    ['a very long text', `const text = '${'@(a) '.repeat(200_000)}';`],
    ['a decorator', '@A class B {}'],
    ['a decorator in a class', 'class B { @A static x = 1; f(@A a) {} }'],
  ])('runs a plugin that fails one time for a module with %s', (_name, source) => {
    expect(pluginErrorsOf(source)).toEqual({ errors: ['failure 1'], reported: 'failure 1' });
  });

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

  test.each(['/abs/path/data.js', '/abs/path/data.ts', '/abs/path/data.tsx'])(
    'keeps the import attributes of %s',
    filename => {
      const source = `import data from './data.json' with { type: 'json' };
export { a } from './a.json' with { type: 'json' };
export * from './b.css' with { type: 'css' };
export const load = () => import('./c.json', { with: { type: 'json' } });
export default data;
`;
      const { code } = transform(filename, source, COMPILER_OPTIONS);

      expect(code.match(/type: ['"](?:json|css)['"]/g)).toHaveLength(4);
      expect(transformWithPlugins(filename, source).code).toBe(code);
    }
  );

  test('keeps no import of a type in a TypeScript module', () => {
    const source =
      "import { Label } from './types';\ninterface Props { label: Label }\nexport { Props };\nexport const App = (props: Props) => <p>{props.label}</p>;\n";
    const { code } = transformWithPlugins('/abs/path/App.tsx', source);

    expect(code).toContain('<p>');
    expect(code).not.toContain('Label');
    expect(code).not.toContain('Props');
  });

  test.each(['1.13.5', '1.13.5-nightly-20250901', '1.100.0'])('accepts @swc/core %s', version => {
    expect(() => transformWithPlugins('/abs/path/a.js', undefined, version)).not.toThrow();
  });

  test.each(['1.0.0', '1.9.3', '1.13.4'])('names the version that it needs with %s', version => {
    expect(() => transformWithPlugins('/abs/path/a.js', undefined, version)).toThrow(
      `swcPlugins needs @swc/core 1.13.5 or later. The installed version is ${version}.`
    );
  });

  describe('with a real plugin', () => {
    const removeConsole = require.resolve('@swc/plugin-remove-console');
    const source = `import React from 'react';
import * as stylex from '@stylexjs/stylex';
import data from './data.json' with { type: 'json' };
const styles = stylex.create({ root: { color: 'red' } });
export const App = () => { console.log(React); return <div {...stylex.props(styles.root)}>{data.label}</div>; };
`;

    test.each(['/abs/path/App.jsx', '/abs/path/App.tsx'])(
      'applies the plugin to %s, and then StyleX',
      filename => {
        const result = transform(filename, source, {
          ...COMPILER_OPTIONS,
          swcPlugins: [[removeConsole, {}]],
        });

        expect(result.code).not.toContain('console.log');
        expect(result.code).toContain('<div');
        expect(result.code).toMatch(/with \{\s*type: ['"]json['"]\s*\}/);
        expect(result.metadata.stylex).toHaveLength(1);
        expect(result.metadata.stylex).toStrictEqual(
          transform(filename, source, COMPILER_OPTIONS).metadata.stylex
        );
      }
    );

    // SWC always compiles the decorators that it can parse, and the bundler must do that.
    test.each(['/abs/path/App.js', '/abs/path/App.tsx'])(
      'applies the plugin to a module with decorators in %s, and keeps them',
      filename => {
        const decorated = `import { A } from './a';\n${source}export { React };
@A() export class B { @A.b c = 1; d(@A e) { console.log(e); } }
`;
        const result = transform(filename, decorated, {
          ...COMPILER_OPTIONS,
          swcPlugins: [[removeConsole, {}]],
        });

        expect(result.code).not.toContain('console.log');
        expect(result.code.match(/@A\b/g)).toHaveLength(3);
        expect(result.code).toContain('<div');
        expect(result.code).toMatch(/with \{\s*type: ['"]json['"]\s*\}/);
        expect(result.imports).toEqual(['./a', 'react', '@stylexjs/stylex', './data.json']);
        expect(result.metadata.stylex).toStrictEqual(
          transform(filename, decorated, COMPILER_OPTIONS).metadata.stylex
        );
      }
    );

    // Without the parentheses, most of these are different code, or not code at all.
    test.each([
      '@(a[0])',
      '@(a ? b : c)',
      '@(new Foo)',
      '@(await x)',
      '@(a as any)',
      '@((0, a)[0])',
      '@ (a[0])',
      '@\n(a[0])',
      '@/* ( */(a[0])',
      '@(class { @(a[0]) b; }.c)',
      "@('\u00FC\u{1F600}'[0])",
    ])('keeps the parentheses of %s', decorator => {
      const decorated = `const \u00FC = '\u{1F600}'; ${decorator} export class B {
  ${decorator} c = 1; ${decorator} [d]() {}
}
`;
      const { code } = transform('/abs/path/a.ts', decorated, COMPILER_OPTIONS);

      expect(
        transform('/abs/path/a.ts', decorated, {
          ...COMPILER_OPTIONS,
          swcPlugins: [[removeConsole, {}]],
        }).code
      ).toBe(code);
      expect(code.match(/@/g)?.length).toBeGreaterThanOrEqual(3);
    });

    test('reads a very long decorator, and doubles only the first parenthesis', () => {
      const text = "'x@ (y'.b, ".repeat(100_000);
      const [plain, double] = [`@A(${text})`, `@(a[${text}0])`];
      const { code } = transform('/abs/path/a.ts', `${plain} class B {}\n${double} class C {}`, {
        ...COMPILER_OPTIONS,
        swcPlugins: [[removeConsole, {}]],
      });

      expect(code).toMatch(/@A\('x@ \(y'/);
      expect(code).toMatch(/@\(a\[/);
      expect(code.match(/x@ \(y/g)).toHaveLength(200_000);
    });

    test('keeps the text of the user in the source map', () => {
      const decorated = '@(a[0]) class B {}\nconst c = 1;\n';
      const { map } = transform('/abs/path/a.ts', decorated, {
        ...COMPILER_OPTIONS,
        sourceMap: SourceMaps.True,
        swcPlugins: [[removeConsole, {}]],
      });

      expect(JSON.parse(map ?? '{}')).toMatchObject({ sourcesContent: [decorated] });
    });

    test('names the file of a syntax error beside such a decorator', () => {
      expect(() =>
        transform('/abs/path/a.ts', '@(a[0]) class B {}\nconst = 1;', {
          ...COMPILER_OPTIONS,
          swcPlugins: [[removeConsole, {}]],
        })
      ).toThrow('/abs/path/a.ts:2:1');
    });

    test.each([
      '#!/usr/bin/env node\n@(a[0]) class B {}',
      '\uFEFF@(a[0]) class B {}',
      '@(a[0]) class B {} // the end',
      'const B = [@(a[0]) class {}];',
    ])('keeps the parentheses in the module %j', decorated => {
      const { code } = transform('/abs/path/a.js', decorated, {
        ...COMPILER_OPTIONS,
        swcPlugins: [[removeConsole, {}]],
      });

      expect(code).toContain('@(a[0])');
    });

    test.each([
      '[@A class {}];',
      'f(1,@A class {});',
      'const b =@A class {};',
      '/* a */@A class B {}',
      '@ A class B {}',
      '@\u00FC class B {}',
      'export default @A class {}',
      'class B { a = 1;@A static b = 2 }',
      'class B { a() {}@A\nb() {} }',
      'class B { constructor(private a,@A readonly b) {} }',
    ])('finds the decorator in %s', decorated => {
      const { code } = transform('/abs/path/a.ts', decorated, {
        ...COMPILER_OPTIONS,
        swcPlugins: [[removeConsole, {}]],
      });

      expect(code).toMatch(/@[A\u00FC]/);
    });

    test('refuses a module that is not correct, with and without a decorator', () => {
      for (const incorrect of ['const = 1;', '@A class B {}\nconst = 1;', '/** @type {x} */ }']) {
        expect(() =>
          transform('/abs/path/a.ts', incorrect, {
            ...COMPILER_OPTIONS,
            swcPlugins: [[removeConsole, {}]],
          })
        ).toThrow('Syntax Error');
      }
    });

    test('gives the configuration to the plugin', () => {
      const { code } = transform('/abs/path/log.js', "console.log('a'); console.error('b');", {
        ...COMPILER_OPTIONS,
        swcPlugins: [[removeConsole, { exclude: ['error'] }]],
      });

      expect(code).not.toContain('console.log');
      expect(code).toContain('console.error');
    });

    test('reports a plugin that does not exist', () => {
      expect(() =>
        transform('/abs/path/log.js', source, {
          ...COMPILER_OPTIONS,
          swcPlugins: [['/abs/path/absent.wasm', {}]],
        })
      ).toThrow(/plugin/);
    });
  });
});
