import { describe, expect, test } from 'vitest';

import { selectionPattern, shouldProcessSource } from '../src/module-selection';
import type { ModuleSelectionOptions } from '../src/module-selection';

const OPTIONS: [name: string, options: ModuleSelectionOptions][] = [
  ['the default options', {}],
  ['a specifier', { importSources: ['design-system'] }],
  ['a padded specifier', { importSources: ['  design-system '] }],
  ['a from/as pair', { importSources: [{ from: 'react-strict-dom', as: 'css' }] }],
  ['a pair as JSON text', { importSources: ['{"from":"react-strict-dom","as":"css"}'] }],
  ['a pair with no name', { importSources: [{ from: 'design-system' }] }],
  ['blank entries', { importSources: ['', '  ', { from: '', as: ' ' }] }],
  ['pattern characters', { importSources: ['@a/b.c+d', '#css$', 'x|y', 'a\\b', '(', '[a-z]'] }],
  [
    'no list, from a config with no type check',
    JSON.parse('{ "importSources": null }') as ModuleSelectionOptions,
  ],
  ['no sx prop', { sxPropName: false }],
  ['a blank sx prop', { sxPropName: ' ' }],
  ['another sx prop', { sxPropName: 'css' }],
  ['an sx prop with pattern characters', { sxPropName: '$x.' }],
  ['an sx prop outside the Latin alphabet', { sxPropName: 'стиль' }],
  ['an sx prop that is an emoji', { sxPropName: '🎨' }],
];

const SOURCES = [
  '',
  'export const answer = 42;',
  "import * as stylex from '@stylexjs/stylex';",
  '// stylex',
  "import * as c from 'design-system';",
  "import { css } from 'react-strict-dom';",
  "import '@a/b.c+d';",
  "import '@a/bXccd';",
  "import '#css$';",
  "import 'x|y';",
  'const x = 1;',
  "import 'a\\b';",
  'f(',
  '[a-z]',
  // Each form of the prop, for each name of the options above.
  ...['sx', 'css', '$x.', 'стиль', '🎨'].flatMap(name => [
    `<div ${name}={a} />`,
    `<div ${name} = "a" />`,
    `({ ${name} })`,
    `({ ${name}, a })`,
    `({ ${name}: a })`,
    `({ "${name}": a })`,
    `({ ['${name}']: a })`,
    `({ [\`${name}\` ]: a })`,
    `attr(el, "${name}", a)`,
    `${name}=`,
    `${name}:`,
    `${name} => a`,
    `${name} === a`,
    name,
    `j${name}: a`,
    `$${name}: a`,
    `é${name}: a`,
    `"${name}\`: a`,
    `a.${name}:`,
    `{\n${name}\n:\ta }`,
  ]),
];

describe('selectionPattern', () => {
  // The bundler reads the pattern and the loader reads `shouldProcessSource`. A
  // module that only the pattern drops would have no styles, with no message.
  describe.each(OPTIONS)('with %s', (_name, options) => {
    const pattern = selectionPattern(options);

    test.each(SOURCES)('gives the answer of the text scan for %j', source => {
      expect(pattern.test(source)).toBe(shouldProcessSource(source, options));
    });
  });

  test('drops a module that names no import source and does not use the prop', () => {
    expect(selectionPattern({}).test('export const answer = 42;')).toBe(false);
  });

  // The regular expressions of Rust have none of these. Turbopack then uses a
  // slower engine, or reads the escape as an error.
  test.each(OPTIONS)('has no lookaround and no back reference with %s', (_name, options) => {
    expect(selectionPattern(options).source).not.toMatch(/\(\?[<!=]|\\k|\\[1-9]/);
  });

  test('has no state that one module could leave for the next', () => {
    const { global, sticky } = selectionPattern({});

    expect({ global, sticky }).toEqual({ global: false, sticky: false });
  });

  test('answers for a large module that almost matches', () => {
    const pattern = selectionPattern({ importSources: ['design-system'] });
    const source = `${'"sx" '.repeat(100_000)}${' '.repeat(500_000)}`;

    expect(pattern.test(source)).toBe(false);
    expect(pattern.test(`${source}\nsx: a`)).toBe(true);
  });

  test('accepts a long list of import sources', () => {
    const importSources = Array.from({ length: 2_000 }, (_unused, index) => `ui-${index}!`);
    const pattern = selectionPattern({ importSources });

    expect(pattern.test("from 'ui-1999!'")).toBe(true);
    expect(pattern.test("from 'ui-2000!'")).toBe(false);
  });
});
