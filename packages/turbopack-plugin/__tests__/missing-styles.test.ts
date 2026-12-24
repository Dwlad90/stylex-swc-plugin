import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import type { StyleXRule } from '@stylexswc/rs-compiler';
import { afterEach, beforeEach, describe, expect, test } from 'vitest';

import { openCompileMemo, recordRules } from '../src/compile-memo';
import { findMissingStyles, saveSheetRecord } from '../src/missing-styles';
import type { MissingStyles } from '../src/missing-styles';
import { writeFiles } from './run-rules-graph';

let projectDir: string;
let stateDir: string;

beforeEach(() => {
  projectDir = mkdtempSync(path.join(tmpdir(), 'stylex-missing-'));
  stateDir = path.join(projectDir, '.next');
  openCompileMemo(stateDir);
});

afterEach(() => {
  rmSync(projectDir, { recursive: true, force: true });
});

const rule = (key: string, ltr = `.${key}{color:red}`): StyleXRule => [
  key,
  { ltr, rtl: null },
  3000,
];

const inProject = (name: string): string => path.join(projectDir, name);

/** Records a module that a loader compiled. */
const compiled = (name: string, ...rules: StyleXRule[]): void => {
  recordRules(stateDir, { file: inProject(name), rules });
};

/** Records the modules and the rules of the carrier stylesheet. */
const inSheet = (names: string[], ...rules: StyleXRule[]): void => {
  saveSheetRecord(stateDir, names.map(inProject), rules);
};

/** Writes files of the output, and looks for missing styles. */
const check = (output: Record<string, string> = {}): MissingStyles | undefined => {
  writeFiles(stateDir, output);

  return findMissingStyles({ stateDir, outputDir: stateDir });
};

const missing = (...names: string[]): MissingStyles => ({
  hasCarrier: true,
  files: names.map(inProject),
});

const withoutCarrier = (...names: string[]): MissingStyles => ({
  ...missing(...names),
  hasCarrier: false,
});

describe('a style is missing', () => {
  beforeEach(() => {
    compiled('page.js', rule('x1'));
    compiled('widget.js', rule('x2'));
    inSheet(['page.js'], rule('x1'));
  });

  test.each([
    'server/chunks/ssr/a.js',
    'server/edge/chunks/a.js',
    'server/pages/a.js',
    'static/chunks/a.js',
  ])('when %s uses it and no stylesheet has it', script => {
    expect(check({ 'static/a.css': '.x1{color:red}', [script]: 'a="x1 x2"' })).toEqual(
      missing('widget.js')
    );
  });

  test.each<[string, Record<string, string>]>([
    ['no script uses it', { 'server/a.js': 'a="x1"' }],
    ['the key is only a part of a word', { 'server/a.js': 'a="x23 ax2 x2-B color-x2 _x2"' }],
    ['only a source map has it', { 'server/a.js.map': '"x2"' }],
    ['only a cache has it', { 'cache/a.js': '"x2"' }],
    ['a stylesheet of a package has it', { 'server/a.js': '"x2"', 'static/b.css': '.x2{}' }],
  ])('but not when %s', (_name, output) => {
    expect(check({ 'static/a.css': '.x1{color:red}', ...output })).toBeUndefined();
  });

  test('but not when the output has no scripts', () => {
    expect(check({ 'static/a.css': '.x1{color:red}' })).toBeUndefined();
  });

  test('and each module that has it is named, sorted', () => {
    compiled('b.js', rule('x2'), rule('x3'));
    compiled('a.js', rule('x3'));
    compiled('unused.js', rule('x4'));

    expect(check({ 'static/a.css': '.x1{}', 'server/a.js': '["x2","x3"]' })).toEqual(
      missing('a.js', 'b.js', 'widget.js')
    );
  });

  test('and a module with an old name is not named', () => {
    compiled('renamed.js', rule('x2'));
    writeFiles(projectDir, { 'renamed.js': '' });

    expect(check({ 'static/a.css': '.x1{}', 'server/a.js': '"x2"' })).toEqual(
      missing('renamed.js')
    );
  });

  test('but not when the module has no styles now', () => {
    compiled('widget.js');

    expect(check({ 'static/a.css': '.x1{}', 'server/a.js': '"x2"' })).toBeUndefined();
  });
});

describe('a style is in the stylesheet', () => {
  test('when a different module gives the same rule', () => {
    compiled('widget.js', rule('x1'));
    inSheet(['page.js'], rule('x1'));

    expect(check({ 'static/a.css': '.x1{}', 'server/a.js': '"x1"' })).toBeUndefined();
  });

  // If this were an error, the user could not correct it with an option.
  test('when Lightning CSS removes its rule', () => {
    compiled('widget.js', rule('x3'));
    inSheet(['page.js'], rule('x1'), rule('x2'), rule('x3'));

    expect(check({ 'static/a.css': '.x1{}.x2{}', 'server/a.js': '"x3"' })).toBeUndefined();
  });

  test('when most of its rules are constants, which have no text', () => {
    const constants = Array.from({ length: 50 }, (_value, index) => rule(`c${index}`, ''));

    compiled('page.js', rule('x1'), ...constants);
    compiled('widget.js', rule('x2'));
    inSheet(['page.js'], rule('x1'), ...constants);

    expect(check({ 'static/a.css': '.x1{}', 'server/a.js': '"x1 x2"' })).toEqual(
      missing('widget.js')
    );
  });
});

// The key of the constant `--primary` is `primary`, which a script can have as a usual word.
test('a constant is not a missing style, with and without a stylesheet', () => {
  compiled('constants.stylex.js', rule('primary', ''));
  expect(check({ 'server/a.js': 'a="primary"' })).toBeUndefined();

  compiled('page.js', rule('x1'));
  inSheet(['page.js'], rule('x1'));
  expect(check({ 'static/a.css': '.x1{}' })).toBeUndefined();
});

describe('the carrier stylesheet is absent', () => {
  test('when its loader did not run', () => {
    compiled('page.js', rule('x1'));

    expect(check({ 'server/a.js': '"x1"' })).toEqual(withoutCarrier('page.js'));
  });

  test('when only an older build had it', () => {
    compiled('page.js', rule('x1'), rule('x2'), rule('x3'));
    inSheet(['page.js'], rule('x1'), rule('x2'), rule('x3'));

    // A package can have its own stylesheet with some of the same rules.
    expect(check({ 'static/a.css': '.x1{}', 'server/a.js': '"x1 x2"' })).toEqual(
      withoutCarrier('page.js')
    );
  });

  test('when its record is damaged', () => {
    compiled('page.js', rule('x1'));
    writeFiles(stateDir, { 'cache/stylexswc/compile/sheet.json': '{"files":' });

    expect(check({ 'server/a.js': '"x1"' })).toEqual(withoutCarrier('page.js'));
    expect(check({ 'static/a.css': '.x1{}' })).toBeUndefined();
  });

  test('and that is correct when the application has no styles now', () => {
    compiled('page.js', rule('x1'));
    inSheet(['page.js'], rule('x1'));

    expect(check({ 'server/a.js': 'a="text"' })).toBeUndefined();
  });

  test('and that is correct when the application never had styles', () => {
    expect(check()).toBeUndefined();
  });
});

test('a key with the characters of a pattern is found', () => {
  compiled('widget.js', rule('a.b$c(d'), rule('--x1'));
  inSheet([]);

  expect(check({ 'server/a.js': '"a.b$c(d"' })).toEqual(missing('widget.js'));
  expect(check({ 'server/a.js': '"axb$c(d"' })).toBeUndefined();
  expect(check({ 'server/a.js': '"--x1"' })).toEqual(missing('widget.js'));
});

test('a key can have letters that are not in ASCII', () => {
  compiled('page.js', rule('\u00FCx1'));
  compiled('widget.js', rule('\u00FCx2'));
  inSheet(['page.js'], rule('\u00FCx1'));

  const css = { 'static/a.css': '.\u00FCx1{color:red}' };

  expect(check({ ...css, 'server/a.js': '"\u00FCx1 \u00FCx23 x2"' })).toBeUndefined();
  expect(check({ ...css, 'server/a.js': '"\u00FCx2"' })).toEqual(missing('widget.js'));
});

test('a damaged entry and a file of a different kind are not modules', () => {
  inSheet([]);
  writeFiles(path.join(stateDir, 'cache', 'stylexswc', 'compile'), {
    [`${'a'.repeat(64)}.json`]: '{',
    [`${'b'.repeat(64)}.json.lock`]: '1',
    'imports.json': '{}',
  });

  expect(check({ 'server/a.js': '"x1"' })).toBeUndefined();
});

test('many modules and a large output give an answer in a short time', () => {
  const COUNT = 3000;
  const names = Array.from({ length: COUNT }, (_value, index) => `m${index}.js`);
  const rules = names.map((_name, index) => rule(`x${index}a`));

  names.forEach((name, index) => {
    compiled(name, ...rules.slice(index, index + 1));
  });
  inSheet(names.slice(1), ...rules.slice(1));

  // About 20 MB, with each key.
  const script = `${'const padding="text of the application";'.repeat(12_000)}${rules.map(([key]) => key).join(' ')}`;

  expect(
    check({
      'static/a.css': rules
        .slice(1)
        .map(([, { ltr }]) => ltr)
        .join(''),
      ...Object.fromEntries(
        Array.from({ length: 40 }, (_value, index) => [`server/${index}.js`, script])
      ),
    })
  ).toEqual(missing('m0.js'));

  // With no stylesheet, each key is in the search.
  rmSync(path.join(stateDir, 'static'), { recursive: true });
  expect(check()).toMatchObject({ hasCarrier: false });
  expect(check()?.files).toHaveLength(COUNT);
}, 30_000);

test('the output can be in a different directory than the saved files', () => {
  const outputDir = path.join(projectDir, 'other');

  compiled('widget.js', rule('x1'));
  inSheet([]);
  writeFiles(outputDir, { 'server/a.js': '"x1"' });

  expect(findMissingStyles({ stateDir, outputDir })).toEqual(missing('widget.js'));
});
