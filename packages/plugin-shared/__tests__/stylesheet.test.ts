import { execFileSync } from 'node:child_process';
import path from 'node:path';

import type { StyleXRule } from '@stylexswc/rs-compiler';
import * as compiler from '@stylexswc/rs-compiler';
import { describe, expect, test, vi } from 'vitest';

import { buildStylesheet } from '../src/stylesheet';

const PACKAGE_ROOT = path.join(__dirname, '..');
const BUILT_ENTRY = path.join(PACKAGE_ROOT, 'dist', 'stylesheet.js');

const RED: StyleXRule = ['xred', { ltr: '.xred{color:red}', rtl: null }, 3000];
const HOVER: StyleXRule = ['xhover', { ltr: '.xhover:hover{color:blue}', rtl: null }, 3130];
const MARGIN: StyleXRule = ['xmargin', { ltr: '.xmargin{margin:0}', rtl: null }, 1000];

const CONSTANT: StyleXRule = [
  'xconst',
  { ltr: '', rtl: null, constKey: 'xconst', constVal: 111 },
  0,
];

vi.mock('@stylexswc/rs-compiler', { spy: true });

const processRules = vi.mocked(compiler.processStylexRules);

describe('buildStylesheet', () => {
  test('sorts the rules of all modules together', () => {
    const css = buildStylesheet([[HOVER], [RED, MARGIN]], { legacyDisableLayers: true });

    expect(css.split('\n')).toEqual([
      '.xmargin{margin:0}',
      '.xred{color:red}',
      '.xhover:hover{color:blue}',
    ]);
  });

  test('writes a rule that many modules have one time', () => {
    const modules = Array.from({ length: 5_000 }, () => [RED]);

    expect(buildStylesheet(modules, { legacyDisableLayers: true })).toBe('.xred{color:red}');
  });

  // Most rules are in many modules, and the compiler reads each one that it gets.
  test('gives an equal rule to the compiler one time', () => {
    const copyOf = (rule: StyleXRule): StyleXRule => structuredClone(rule);

    const modules = Array.from({ length: 1_000 }, () => [RED, MARGIN, CONSTANT].map(copyOf));

    buildStylesheet(modules, {});
    expect(processRules.mock.lastCall?.[0]).toEqual([RED, MARGIN, CONSTANT]);
  });

  // Two versions of a package can give one key two meanings. The compiler decides then,
  // and its answer depends on the last rule with the key.
  test.each<[string, StyleXRule]>([
    ['text', ['xred', { ltr: '.xred{color:#f00}', rtl: null }, 3000]],
    ['text for the other direction', ['xred', { ltr: '.xred{color:red}', rtl: '.xred{}' }, 3000]],
    ['priority', ['xred', { ltr: '.xred{color:red}', rtl: null }, 1000]],
    ['key', ['xother', { ltr: '.xred{color:red}', rtl: null }, 3000]],
  ])('keeps each rule that has a different %s, in its order', (_name, other) => {
    const css = buildStylesheet([[RED, RED], [other, other], [RED]], {});

    expect(processRules.mock.lastCall?.[0]).toEqual([
      RED,
      other,
      ...(other[0] === 'xred' ? [RED] : []),
    ]);
    expect(css).toBe(compiler.processStylexRules([RED, RED, other, other, RED], {}));
  });

  test.each([222, Infinity, Number.NaN, '111'])('keeps a constant with the new value %s', value => {
    const other: StyleXRule = [
      'xconst',
      { ltr: '', rtl: null, constKey: 'xconst', constVal: value },
      0,
    ];
    const user: StyleXRule = ['xuser', { ltr: '.xuser{z-index:var(--xconst)}', rtl: null }, 3000];

    expect(
      buildStylesheet(
        [
          [CONSTANT, user],
          [other, other],
        ],
        {}
      )
    ).toContain(`z-index:${value}`);
    expect(processRules.mock.lastCall?.[0]).toHaveLength(3);
  });

  test('puts the rules in layers when the options ask for them', () => {
    expect(buildStylesheet([[RED]], { useLayers: true })).toContain('@layer');
    expect(buildStylesheet([[RED]], { useLayers: false })).not.toContain('@layer');
  });

  test.each([
    ['no module', []],
    ['modules with no rule', [[], []]],
  ])('gives an empty sheet for %s', (_name, modules) => {
    expect(buildStylesheet(modules, { useLayers: true })).toBe('');
  });

  test('reads modules from an iterator, such as the values of a map', () => {
    const modules = new Map([
      ['a.js', [RED]],
      ['b.js', [MARGIN]],
    ]);

    expect(buildStylesheet(modules.values(), { legacyDisableLayers: true })).toBe(
      '.xmargin{margin:0}\n.xred{color:red}'
    );
  });

  // A loader calls this in each worker process of Turbopack, where a bundler
  // or the plugin core is only a cost. This test uses `dist`, so build the package first.
  test('loads no bundler and no plugin core', () => {
    const script = [
      "require('@stylexswc/plugin-shared/stylesheet');",
      'process.stdout.write(JSON.stringify(Object.keys(require.cache)));',
    ].join('\n');
    const loaded = JSON.parse(
      execFileSync(process.execPath, ['-e', script], { cwd: PACKAGE_ROOT, encoding: 'utf8' })
    ) as string[];

    expect(loaded).toContain(BUILT_ENTRY);
    expect(loaded.filter(id => /webpack|rspack|loader-utils|plugin-core/.test(id))).toEqual([]);
  });
});
