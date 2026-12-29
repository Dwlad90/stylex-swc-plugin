import { rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import type { StyleXRule } from '@stylexswc/rs-compiler';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

import { openCompileMemo, recordRules } from '../src/compile-memo';
import { findMissingStyles } from '../src/missing-styles';
import type { MissingStyles } from '../src/missing-styles';
import { saveSheetRecord } from '../src/sheet-record';
import { writeFiles } from './run-rules-graph';
import { makeTemporaryDirectory } from './temporary-directory';

let projectDir: string;
let stateDir: string;

beforeEach(() => {
  projectDir = makeTemporaryDirectory('missing');
  stateDir = path.join(projectDir, '.next');
  openCompileMemo(stateDir);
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

/** Writes a page of the App Router that names each of these files. */
const page = (name: string, files: string[]): Record<string, string> => ({
  [`server/app/${name}.js`]: `load(${JSON.stringify(files.filter(file => !file.endsWith('.css')))})`,
  [`server/app/${name}_client-reference-manifest.js`]: `globalThis.__RSC_MANIFEST = ${JSON.stringify(files.filter(file => file.endsWith('.css')))}`,
});

type Answer = Exclude<MissingStyles, { kind: 'unknown-output' }>;

/** Writes an output with these pages, and looks for missing styles. */
const checkPages = (
  pages: Record<string, string[]>,
  output: Record<string, string>,
  outputDir = stateDir
): Answer => {
  const names = Object.keys(pages);

  writeFiles(outputDir, {
    'server/app-paths-manifest.json': JSON.stringify(
      Object.fromEntries(names.map(name => [`/${name}`, `app/${name}.js`]))
    ),
    ...Object.assign({}, ...names.map(name => page(name, pages[name] ?? []))),
    ...output,
  });

  const result = findMissingStyles({ stateDir, outputDir });

  if (result.kind === 'unknown-output') {
    throw new Error('The format of the output is not known.');
  }

  return result;
};

/** Looks for missing styles in an output with one page, which uses each of the files. */
const check = (output: Record<string, string> = {}): Answer =>
  checkPages({ page: Object.keys(output) }, output);

/** The name of each page that uses the stylesheet and does not have it. */
const barePagesOf = (...output: Parameters<typeof checkPages>): readonly string[] => {
  const answer = checkPages(...output);

  return answer.kind === 'checked' ? answer.pages : [];
};

const missing = (...names: string[]): Answer => ({
  kind: 'checked',
  files: names.map(inProject),
  pages: [],
});

const withoutCarrier = (...names: string[]): Answer => ({
  kind: 'no-sheet',
  files: names.map(inProject),
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('the check for missing styles', () => {
  beforeEach(() => {
    compiled('page.js', rule('x1'));
    compiled('widget.js', rule('x2'));
    inSheet(['page.js'], rule('x1'));
  });

  test.each([
    'server/chunks/ssr/a.js',
    'server/chunks/(group)_[id]_a~1._.js',
    'static/chunks/a.js',
  ])('names a module when %s uses its style and no stylesheet has it', script => {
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
  ])('names no module when %s', (_name, output) => {
    expect(check({ 'static/a.css': '.x1{color:red}', ...output }).files).toEqual([]);
  });

  test('names no module when the output has no scripts', () => {
    expect(check({ 'static/a.css': '.x1{color:red}' }).files).toEqual([]);
  });

  test('names each module that has the style, sorted', () => {
    compiled('b.js', rule('x2'), rule('x3'));
    compiled('a.js', rule('x3'));
    compiled('unused.js', rule('x4'));

    expect(check({ 'static/a.css': '.x1{}', 'server/a.js': '["x2","x3"]' })).toEqual(
      missing('a.js', 'b.js', 'widget.js')
    );
  });

  test('does not name a module by its old name', () => {
    writeFiles(projectDir, { 'old.js': '', 'renamed.js': '' });
    compiled('old.js', rule('x2'));
    compiled('renamed.js', rule('x2'));
    rmSync(inProject('old.js'));
    // Its entry stays, because the module can come back.
    compiled('widget.js');

    expect(check({ 'static/a.css': '.x1{}', 'server/a.js': '"x2"' })).toEqual(
      missing('renamed.js')
    );
  });

  // If it were a suspect, each later build would search all scripts.
  test('does not name a module that is deleted', () => {
    writeFiles(projectDir, { 'widget.js': '' });
    compiled('widget.js', rule('x2'));
    rmSync(inProject('widget.js'));

    expect(check({ 'static/a.css': '.x1{}', 'server/a.js': '"x2"' }).files).toEqual([]);
  });

  test('does not name a module that has no styles now', () => {
    compiled('widget.js');

    expect(check({ 'static/a.css': '.x1{}', 'server/a.js': '"x2"' }).files).toEqual([]);
  });
});

// The user can edit a module between the last look of the carrier loader and the end of its run.
// The code then has a style of a text that the stylesheet does not have.
test('a style is missing when a module of the sheet was compiled again later', () => {
  compiled('page.js', rule('x1'));
  inSheet(['page.js'], rule('x1'));
  compiled('page.js', rule('x1'), rule('x2'));

  expect(check({ 'static/a.css': '.x1{color:red}', 'server/a.js': '"x1 x2"' })).toEqual(
    missing('page.js')
  );
});

// The two loaders can read a module at two times, and the user can edit it between them.
test.each([
  ['before', [rule('x1'), rule('x2')], [rule('x1')]],
  ['after', [rule('x1')], [rule('x1'), rule('x2')]],
])('a style is missing when its text was compiled %s the one of the sheet', (_name, ...texts) => {
  for (const rules of texts) {
    compiled('page.js', ...rules);
  }

  inSheet(['page.js'], rule('x1'));

  expect(check({ 'static/a.css': '.x1{color:red}', 'server/a.js': '"x1 x2"' })).toEqual(
    missing('page.js')
  );
});

describe('a style is not missing', () => {
  test('when a different module gives the same rule', () => {
    compiled('widget.js', rule('x1'));
    inSheet(['page.js'], rule('x1'));

    expect(check({ 'static/a.css': '.x1{}', 'server/a.js': '"x1"' }).files).toEqual([]);
  });

  // If this were an error, the user could not correct it with an option.
  test('when Lightning CSS removes its rule', () => {
    compiled('widget.js', rule('x3'));
    inSheet(['page.js'], rule('x1'), rule('x2'), rule('x3'));

    expect(check({ 'static/a.css': '.x1{}.x2{}', 'server/a.js': '"x3"' }).files).toEqual([]);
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
  expect(check({ 'server/a.js': 'a="primary"' }).files).toEqual([]);

  compiled('page.js', rule('x1'));
  inSheet(['page.js'], rule('x1'));
  expect(check({ 'static/a.css': '.x1{}' }).files).toEqual([]);
});

describe('the answer when the carrier stylesheet is absent', () => {
  test('names the module when the carrier loader did not run', () => {
    compiled('page.js', rule('x1'));

    expect(check({ 'server/a.js': '"x1"' })).toEqual(withoutCarrier('page.js'));
  });

  test('names the module when only an older build had the stylesheet', () => {
    compiled('page.js', rule('x1'), rule('x2'), rule('x3'));
    inSheet(['page.js'], rule('x1'), rule('x2'), rule('x3'));

    // A package can have its own stylesheet with some of the same rules.
    expect(check({ 'static/a.css': '.x1{}', 'server/a.js': '"x1 x2"' })).toEqual(
      withoutCarrier('page.js')
    );
  });

  test('names the module when the record of the sheet is damaged', () => {
    compiled('page.js', rule('x1'));
    writeFiles(stateDir, { 'cache/stylexswc/compile/sheet.json': '{"files":' });

    expect(check({ 'server/a.js': '"x1"' })).toEqual(withoutCarrier('page.js'));
    expect(check({ 'static/a.css': '.x1{}' }).files).toEqual([]);
  });

  test('names no module when the application has no styles now', () => {
    compiled('page.js', rule('x1'));
    inSheet(['page.js'], rule('x1'));

    expect(check({ 'server/a.js': 'a="text"' }).files).toEqual([]);
  });

  test('names no module when the application never had styles', () => {
    expect(check().files).toEqual([]);
  });
});

test('a key with the characters of a pattern is found', () => {
  compiled('widget.js', rule('a.b$c(d'), rule('--x1'));
  inSheet([]);

  const css = { 'static/a.css': '' };

  expect(check({ ...css, 'server/a.js': '"a.b$c(d"' })).toEqual(missing('widget.js'));
  expect(check({ ...css, 'server/a.js': '"axb$c(d"' }).files).toEqual([]);
  expect(check({ ...css, 'server/a.js': '"--x1"' })).toEqual(missing('widget.js'));
});

test('a key can have letters that are not in ASCII', () => {
  compiled('page.js', rule('\u00FCx1'));
  compiled('widget.js', rule('\u00FCx2'));
  inSheet(['page.js'], rule('\u00FCx1'));

  const css = { 'static/a.css': '.\u00FCx1{color:red}' };

  expect(check({ ...css, 'server/a.js': '"\u00FCx1 \u00FCx23 x2"' }).files).toEqual([]);
  expect(check({ ...css, 'server/a.js': '"\u00FCx2"' })).toEqual(missing('widget.js'));
});

test('a damaged entry and a file of a different kind are not modules', () => {
  inSheet([]);
  writeFiles(path.join(stateDir, 'cache', 'stylexswc', 'compile'), {
    [`${'a'.repeat(64)}.json`]: '{',
    [`${'b'.repeat(64)}.json.lock`]: '1',
    [`${'c'.repeat(64)}.json`]: JSON.stringify({
      file: path.join(stateDir, 'c.js'),
      wasOnDisk: false,
      inputs: '',
      dependencies: '',
      result: { code: '', metadata: null },
    }),
    'imports.json': '{}',
  });

  expect(check({ 'server/a.js': '"x1"' }).files).toEqual([]);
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

  const scripts = Object.fromEntries(
    Array.from({ length: 40 }, (_value, index) => [`server/${index}.js`, script])
  );
  const css = rules
    .slice(1)
    .map(([, { ltr }]) => ltr)
    .join('');

  expect(check({ 'static/a.css': css, ...scripts })).toEqual(missing('m0.js'));

  // With no stylesheet, each key is in the search.
  const { kind, files } = check({ ...scripts, 'static/a.css': '' });

  expect(kind).toBe('no-sheet');
  expect(files).toHaveLength(COUNT);
}, 30_000);

test('the output can be in a different directory than the saved files', () => {
  compiled('widget.js', rule('x1'));
  inSheet([]);

  const output = { 'server/a.js': '"x1"', 'static/a.css': '' };

  expect(checkPages({ page: Object.keys(output) }, output, path.join(projectDir, 'other'))).toEqual(
    missing('widget.js')
  );
});

describe('the pages of the output', () => {
  const SHEET = { 'static/sheet.css': '.x1{}.x2{}' };

  beforeEach(() => {
    compiled('page.js', rule('x1'), rule('x2'));
    inSheet(['page.js'], rule('x1'), rule('x2'));
  });

  test('are named if they use a style and do not have the stylesheet', () => {
    const output = { ...SHEET, 'server/a.js': '"x1"', 'server/b.js': '"text"' };

    expect(
      checkPages(
        {
          'good/page': ['static/sheet.css', 'server/a.js'],
          'z/page': ['server/a.js'],
          'a/page': ['server/a.js'],
          'plain/page': ['server/b.js'],
          // A handler has no stylesheet.
          'api/route': ['server/a.js'],
        },
        output
      )
    ).toEqual({ kind: 'checked', files: [], pages: ['app/a/page', 'app/z/page'] });
  });

  test('are not named if a different stylesheet has the style', () => {
    const output = { ...SHEET, 'server/a.js': '"x1"', 'static/package.css': '.x1{}' };

    expect(
      barePagesOf(
        {
          'good/page': ['static/sheet.css'],
          // This stylesheet has half of the sheet, or less.
          'other/page': ['static/package.css', 'server/a.js'],
        },
        output
      )
    ).toEqual([]);
  });

  test('have the scripts that a script loads later, also in a cycle', () => {
    const output = {
      ...SHEET,
      'server/a.js': 'load("server/b.js")',
      'server/b.js': 'load("server/a.js"); load("static/c.js")',
      'static/c.js': '"x2"',
    };

    expect(
      barePagesOf({ 'good/page': ['static/sheet.css'], 'lazy/page': ['server/a.js'] }, output)
    ).toEqual(['app/lazy/page']);
  });

  test('do not have a file that only an older build made', () => {
    compiled('removed.js', rule('x3'));

    expect(
      checkPages(
        { page: ['static/sheet.css'] },
        { ...SHEET, 'server/old.js': '"x3"', 'server/app/old/page.js': '"x3"' }
      ).files
    ).toEqual([]);
    // A stylesheet of an older build does not hide a missing style.
    expect(
      checkPages(
        { page: ['static/sheet.css', 'server/old.js'] },
        { ...SHEET, 'static/old.css': '.x3{}' }
      )
    ).toEqual(missing('removed.js'));
  });

  test('of the Pages Router have the files of _app', () => {
    const output = {
      ...SHEET,
      'server/pages-manifest.json': JSON.stringify({
        '/_app': '',
        '/_document': '',
        '/': '',
        '/legacy/[id]': '',
        '/api/hello': '',
      }),
      'server/pages/index.js': '"x1"',
      'server/pages/legacy/[id].js': '"x2"',
      'server/pages/api/hello.js': '"x1"',
    };

    expect(barePagesOf({ page: ['static/sheet.css'] }, output)).toEqual([
      'pages/index',
      'pages/legacy/[id]',
    ]);
    expect(
      barePagesOf(
        { page: ['static/sheet.css'] },
        { ...output, 'server/pages/_app/build-manifest.json': '["static/sheet.css"]' }
      )
    ).toEqual([]);
  });

  test('of the Pages Router can have a route that starts with index', () => {
    const output = {
      ...SHEET,
      'server/pages-manifest.json': JSON.stringify({
        '/index': '',
        '/index/a': '',
        '/indexes': '',
      }),
      'server/pages/index/index.js': '"x1"',
      'server/pages/index/index/a.js': '"x1"',
      'server/pages/indexes.js': '"x1"',
    };

    expect(barePagesOf({ page: ['static/sheet.css'] }, output)).toEqual([
      'pages/index',
      'pages/index/a',
      'pages/indexes',
    ]);
  });

  test.each([
    ['_document', { 'server/pages/_document.js': '"x3"' }],
    [
      'a script that is on each page',
      { 'build-manifest.json': '["static/main.js"]', 'static/main.js': '"x3"' },
    ],
    [
      'a script with an apostrophe in its name',
      { 'server/app/page.js': 'load("server/it\'s.js")', "server/it's.js": '"x3"' },
    ],
    [
      'a script whose name has a deployment id',
      { 'server/app/page.js': 'load("static/a.js?dpl=dpl_1")', 'static/a.js': '"x3"' },
    ],
    [
      'a script with an assetPrefix that has the name of a directory',
      {
        'server/app/page.js': 'load("https://cdn.example.com/static/app/_next/static/a.js?dpl=1")',
        'static/a.js': '"x3"',
      },
    ],
  ])('a style is missing if only %s uses it', (_name, output) => {
    compiled('other.js', rule('x3'));

    expect(checkPages({ page: ['static/sheet.css'] }, { ...SHEET, ...output })).toEqual(
      missing('other.js')
    );
  });

  test('have a stylesheet whose name has an assetPrefix and a deployment id', () => {
    const prefix = 'https://cdn.example.com/server/static/_next';
    const pages = {
      'good/page': [`${prefix}/static/sheet.css?dpl=1`, 'server/a.js'],
      'bare/page': ['server/a.js'],
    };

    expect(barePagesOf(pages, { ...SHEET, 'server/a.js': '"x1"' })).toEqual(['app/bare/page']);
  });

  test('can be many, and a long text with no quotes is not slow', () => {
    const names = Array.from({ length: 500 }, (_value, index) => `p${index}/page`);
    const output = {
      ...SHEET,
      'server/a.js': `"x1"${'static/ '.repeat(100_000)}${'a="text";'.repeat(500_000)}`,
    };
    // One search of the shared script takes less than one second. A search for each page,
    // or a slow pattern, takes longer than the limit of this test.
    const pages = barePagesOf(
      {
        'good/page': ['static/sheet.css'],
        ...Object.fromEntries(names.map(name => [name, ['server/a.js']])),
      },
      output
    );

    expect(pages).toHaveLength(500);
  }, 60_000);

  test('can have a client manifest that puts the names together', () => {
    vi.stubEnv('NEXT_DEPLOYMENT_ID', 'x7');

    const output = {
      ...SHEET,
      'server/app/page_client-reference-manifest.js': `(() => {
        const p0 = "static/";
        const s = [p0 + "sheet.css?dpl=" + process.env.NEXT_DEPLOYMENT_ID, p0 + "sheet.css"];
        globalThis.__RSC_MANIFEST = globalThis.__RSC_MANIFEST || {};
        globalThis.__RSC_MANIFEST["/page"] = { entryCSSFiles: { layout: [{ path: s[1] }] } };
      })()`,
      'server/a.js': '"x1"',
    };

    expect(checkPages({ page: ['server/a.js'] }, output)).toEqual(missing());
  });

  // Next.js adds each manifest to the global object that the one before it made.
  test('does not get the files of a different page from its client manifest', () => {
    const manifestOf = (route: string, chunk: string): string =>
      `globalThis.__RSC_MANIFEST = globalThis.__RSC_MANIFEST || {};
       globalThis.__RSC_MANIFEST["${route}"] = ["static/${chunk}"];`;
    const output = {
      ...SHEET,
      'server/app/styled/page_client-reference-manifest.js': manifestOf('/styled/page', 'a.js'),
      'server/app/text/page_client-reference-manifest.js': manifestOf('/text/page', 'b.js'),
      'static/a.js': '"x1"',
      'static/b.js': '',
    };

    // The page `styled` has the only style, and the page `text` needs no stylesheet.
    expect(
      barePagesOf({ page: ['static/sheet.css'], 'styled/page': [], 'text/page': [] }, output)
    ).toEqual(['app/styled/page']);
  });

  test('can have a client manifest that changes its global objects', () => {
    const output = {
      ...SHEET,
      'server/app/page_client-reference-manifest.js': `
        globalThis.__RSC_MANIFEST = ["static/sheet.css"];
        Array.prototype.changed = true;
        process.env.CHANGED = 'yes';`,
      // It does not get the content of the first one.
      'server/app/z/page_client-reference-manifest.js': 'globalThis.__RSC_MANIFEST = [];',
      'server/app/z/page.js': '"x1"',
    };

    expect(checkPages({ page: [], 'z/page': [] }, output)).toEqual({
      ...missing(),
      pages: ['app/z/page'],
    });
    expect(globalThis).not.toHaveProperty('__RSC_MANIFEST');
    expect([]).not.toHaveProperty('changed');
    expect(process.env).not.toHaveProperty('CHANGED');
  });

  test('of the edge runtime have the files in the middleware manifest', () => {
    const output = {
      ...SHEET,
      'server/middleware-manifest.json': JSON.stringify({
        functions: {
          '/edge/page': {
            files: ['server/middleware-build-manifest.js', 'server/edge/chunks/a.js'],
          },
        },
      }),
      // This file has the files of all pages, so it says nothing about the edge page.
      'server/middleware-build-manifest.js': 'pages = ["static/sheet.css"]',
      'server/edge/chunks/a.js': '"x1"',
    };

    expect(barePagesOf({ page: ['static/sheet.css'], 'edge/page': [] }, output)).toEqual([
      'app/edge/page',
    ]);
  });
});

describe('the sheet is in the output and no page has it', () => {
  const OUTPUT = { 'static/chunks/a.css': '.x1{}', 'server/app/page.js': '"x1"' };
  const APP_PAGE = { 'server/app-paths-manifest.json': '{"/page":""}' };

  beforeEach(() => {
    compiled('page.js', rule('x1'));
    inSheet(['page.js'], rule('x1'));
  });

  test.each<[string, Record<string, string>]>([
    ['no page names a stylesheet', APP_PAGE],
    [
      'only the other router names one',
      {
        ...APP_PAGE,
        'server/pages-manifest.json': '{"/":""}',
        'server/pages/_app/build-manifest.json': '["static/reset.css"]',
        'static/reset.css': 'p{}',
      },
    ],
  ])('so there is no answer if %s', (_name, output) => {
    writeFiles(stateDir, { ...OUTPUT, ...output });

    expect(findMissingStyles({ stateDir, outputDir: stateDir })).toEqual({
      kind: 'unknown-output',
    });
  });

  test('but a different stylesheet that no page names does not prevent the answer', () => {
    writeFiles(stateDir, { ...OUTPUT, ...APP_PAGE, 'static/chunks/a.css': '.lazy{}' });

    expect(findMissingStyles({ stateDir, outputDir: stateDir })).toEqual(withoutCarrier('page.js'));
  });
});

// An error would stop a correct build when Next.js changes its files.
describe('an output that the check cannot read', () => {
  const CLIENT_MANIFEST = 'server/app/page_client-reference-manifest.js';

  beforeEach(() => {
    compiled('page.js', rule('x1'));
    inSheet(['page.js'], rule('x1'));
    writeFiles(stateDir, {
      'static/a.css': '.x1{}',
      'server/app-paths-manifest.json': '{"/page":""}',
      [CLIENT_MANIFEST]: 'globalThis.__RSC_MANIFEST = ["static/a.css"]',
      'server/app/page.js': '"x1"',
    });
  });

  test.each([
    [CLIENT_MANIFEST, 'self.__RSC_MANIFEST = {}'],
    [CLIENT_MANIFEST, 'export default {}'],
    [CLIENT_MANIFEST, 'globalThis.a = 1n'],
    [CLIENT_MANIFEST, 'throw null'],
    ['server/app-paths-manifest.json', '{"/page":'],
    ['server/app-paths-manifest.json', ''],
    ['server/pages-manifest.json', 'null'],
    ['server/middleware-manifest.json', '[]'],
  ])('gives no answer and names the file: %s with %j', (name, text) => {
    writeFiles(stateDir, { [name]: text });

    const answer = findMissingStyles({ stateDir, outputDir: stateDir });

    expect(answer.kind).toBe('unknown-output');
    expect(answer).toHaveProperty(
      'cause.message',
      expect.stringContaining(`cannot read ${path.join(stateDir, name)}`)
    );
  });

  test('gives no answer if the compile memo is lost', () => {
    rmSync(path.join(stateDir, 'cache'), { recursive: true });

    expect(findMissingStyles({ stateDir, outputDir: stateDir })).toHaveProperty(
      'cause.message',
      expect.stringContaining(path.join('stylexswc', 'compile'))
    );
  });

  test.each(['{}', '{"functions":[]}', '{"functions":{"/page":{"files":"a"}}}'])(
    'can have a middleware manifest that names no script: %s',
    text => {
      writeFiles(stateDir, { 'server/middleware-manifest.json': text });

      expect(findMissingStyles({ stateDir, outputDir: stateDir })).toEqual(missing());
    }
  );

  test.each(['{}', 'null', '{"files":[],"keys":[1]}', '{"files":"a","keys":[]}'])(
    'can have a damaged sheet record: %s',
    text => {
      writeFileSync(path.join(stateDir, 'cache', 'stylexswc', 'compile', 'sheet.json'), text);

      expect(findMissingStyles({ stateDir, outputDir: stateDir })).toEqual(withoutCarrier());
    }
  );
});

test('an empty sheet is in the output only if there is a stylesheet', () => {
  compiled('widget.js', rule('x1'));
  inSheet([]);

  expect(check({ 'server/a.js': '"x1"' }).kind).toBe('no-sheet');
  expect(check({ 'server/a.js': '"x1"', 'static/a.css': '' }).kind).toBe('checked');
});
