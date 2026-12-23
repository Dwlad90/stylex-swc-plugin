import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';

import type { StyleXRule } from '@stylexswc/rs-compiler';
import { describe, expect, test } from 'vitest';

import { buildStylesheet } from '../src/stylesheet';

const PACKAGE_ROOT = path.join(__dirname, '..');
const BUILT_ENTRY = path.join(PACKAGE_ROOT, 'dist', 'stylesheet.js');

const RED: StyleXRule = ['xred', { ltr: '.xred{color:red}', rtl: null }, 3000];
const HOVER: StyleXRule = ['xhover', { ltr: '.xhover:hover{color:blue}', rtl: null }, 3130];
const MARGIN: StyleXRule = ['xmargin', { ltr: '.xmargin{margin:0}', rtl: null }, 1000];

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
  // or the plugin core is only a cost.
  test.runIf(existsSync(BUILT_ENTRY))('loads no bundler and no plugin core', () => {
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
