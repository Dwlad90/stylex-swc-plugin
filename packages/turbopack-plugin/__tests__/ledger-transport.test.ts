/** The ledger transport: the JavaScript loader and the loader of the carrier stylesheet in dev. */

import {
  chmodSync,
  cpSync,
  mkdirSync,
  readFile,
  readFileSync,
  readdirSync,
  renameSync,
  rmSync,
  utimesSync,
  writeFileSync,
} from 'node:fs';
import path from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';

import { beforeEach, describe, expect, onTestFinished, test, vi } from 'vitest';
import type { LoaderContext } from 'webpack';

import carrierLoader from '../src/carrier-loader';
import { rulesOfLedger } from '../src/ledger-rules';
import { openLedger, readEntries, recordEntry } from '../src/rule-ledger';
import stylexTurbopackLoader from '../src/turbopack-loader';
import { loaderContext } from './loader-context';
import { marksIn } from './run-rules-graph';
import { makeTemporaryDirectory } from './temporary-directory';

let projectDir: string;
let stateDir: string;
let changeStamp: string;
let optionsHash: string;
/** A file that the disk refuses to read. */
let refusedFile: string | undefined;
/** The files outside this directory are not in the root of Turbopack. */
let turbopackRoot: string;
let editTime: number;
/** How many messages the loader of the carrier sent to Turbopack to read or find a file. */
let messages = 0;
/** The warnings of the loader of the carrier. */
let warnings: string[] = [];

/** Runs when the loader of the carrier reads a file. */
let onRead: ((file: string) => void) | undefined;

beforeEach(() => {
  onRead = undefined;
  warnings = [];
  refusedFile = undefined;
  watchedByLoaders.clear();
  editTime = Date.now() + 10_000;
  projectDir = makeTemporaryDirectory('ledger');
  turbopackRoot = projectDir;
  stateDir = path.join(projectDir, '.next', 'dev');
  start();
  writeFileSync(path.join(projectDir, 'package.json'), '{ "name": "app" }');
  writeFileSync(path.join(projectDir, 'carrier.css'), '.own {}');
});

const compileOptions = (rsOptions: object = {}) => ({
  stylexImports: ['@stylexjs/stylex'],
  rsOptions: { dev: true, runtimeInjection: false, ...rsOptions },
});

const loaderOptions = (rsOptions?: object) => ({
  ...compileOptions(rsOptions),
  transport: 'ledger' as const,
  stateDir,
  changeStamp,
  optionsHash,
});

/** Opens the ledger, as the start of the dev server does. */
function start(rsOptions?: object): void {
  ({ changeStamp, optionsHash } = openLedger(projectDir, stateDir, compileOptions(rsOptions)));
}

const isInRoot = (file: string): boolean => !path.relative(turbopackRoot, file).startsWith('..');

/** Finds a relative import, as Turbopack does for a file with its full name. */
const resolve = (directory: string, specifier: string): Promise<string> => {
  const file = path.join(directory, specifier);

  if (!isInRoot(file)) {
    return Promise.reject(new Error('outside'));
  }

  return new Promise((found, fail) => {
    readFile(file, error => {
      if (error) {
        fail(error);
      } else {
        found(file);
      }
    });
  });
};

const write = (name: string, source: string): string => {
  const file = path.join(projectDir, name);

  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, source);

  return file;
};

/** The files that the JavaScript loaders watch. */
const watchedByLoaders = new Set<string>();

interface Load {
  readonly rsOptions?: object;
  /** The text on the disk, if it is not the source. With `null`, there is no file. */
  readonly fileText?: string | null;
}

/** Writes a module, and runs the JavaScript loader on it. */
function load(
  name: string,
  source: string,
  { rsOptions, fileText = source }: Load = {}
): Promise<string> {
  const file = fileText === null ? path.join(projectDir, name) : write(name, fileText);

  return new Promise((done, fail) => {
    const context = loaderContext<ThisParameterType<typeof stylexTurbopackLoader>>({
      context: path.dirname(file),
      resourcePath: file,
      sourceMap: false,
      addDependency: (dependency: string) => {
        watchedByLoaders.add(dependency);
      },
      addMissingDependency: (dependency: string) => {
        watchedByLoaders.add(dependency);
      },
      getLogger: () =>
        loaderContext<ReturnType<LoaderContext<unknown>['getLogger']>>({ warn: () => undefined }),
      getOptions: () => loaderOptions(rsOptions),
      getResolve: () => resolve,
      async: () => (error, code) => {
        if (error) {
          fail(error);
        } else {
          done(String(code));
        }
      },
    });

    void stylexTurbopackLoader.call(context, source, undefined);
  });
}

/** Runs the loader of the carrier. Returns the sheet, and the files that it reads or looks for. */
async function makeSheet(rsOptions?: object): Promise<{ css: string; watched: string[] }> {
  const carrierPath = path.join(projectDir, 'carrier.css');
  const watchedFiles = new Set<string>();
  // Turbopack watches this path, also if a file is there again.
  const watch = (file: string): void => {
    watchedFiles.add(path.relative(projectDir, file).replaceAll(path.sep, '/'));
  };
  const context = loaderContext<ThisParameterType<typeof carrierLoader>>({
    resourcePath: carrierPath,
    addDependency: watch,
    addMissingDependency: watch,
    emitWarning: warning => {
      warnings.push(String(warning));
    },
    sourceMap: false,
    fs: {
      readFile: (file: string, done: Parameters<typeof readFile>[1]) => {
        messages += 1;
        watch(file);
        onRead?.(file);
        if (!isInRoot(file)) {
          // Turbopack stops the loader here, and does not call `done`.
          throw new Error(`webpack loader path "${file}" is outside configured roots`);
        } else if (file === refusedFile) {
          done(new Error('refused'), Buffer.alloc(0));
        } else {
          readFile(file, done);
        }
      },
    },
    // Turbopack also watches a file that it does not find.
    getResolve: () => (directory: string, specifier: string) => {
      messages += 1;
      watch(path.join(directory, specifier));

      return resolve(directory, specifier);
    },
    getOptions: () => ({
      carrierPaths: [carrierPath],
      sheetOptions: {},
      moduleLoader: loaderOptions(rsOptions),
    }),
  });
  const css = await carrierLoader.call(context, '.own {}');

  return { css, watched: Array.from(watchedFiles) };
}

/** Writes a file at a time after each entry, and runs no loader. */
function editLater(name: string, source: string): void {
  editTime += 1000;
  utimesSync(write(name, source), new Date(editTime), new Date(editTime));
}

const STYLEX = "import * as stylex from '@stylexjs/stylex';";

const styled = (mark: number, head = ''): string =>
  `${STYLEX}\n${head}\nexport const s = stylex.create({ r: { zIndex: ${mark} } });`;

const tokens = (value: string, head = ''): string =>
  `${STYLEX}\n${head}\nexport const t = stylex.defineVars({ a: '${value}' });`;

const readStamp = (): string => readFileSync(changeStamp, 'utf8');

const ledgerDirectory = (): string => path.join(stateDir, 'cache', 'stylexswc', 'ledger');

/** The id that each JavaScript loader watches. A new text runs each loader again. */
const watchedId = (): string => path.join(projectDir, '.stylexswc', 'id');

const readId = (): string => readFileSync(watchedId(), 'utf8');

/** The names of the saved entries. No other file than the id stays behind. */
const savedEntries = (): string[] => readdirSync(ledgerDirectory()).filter(name => name !== 'id');

describe('the change stamp', () => {
  test('is new after a new rule, and the same after an edit that changes no rule', async () => {
    const stamps = [readStamp()];

    for (const source of [styled(1), styled(1, 'export const other = 1;'), styled(2)]) {
      await load('a.js', source);
      stamps.push(readStamp());
    }

    const [atStart, first, sameRules, second] = stamps;

    expect(first).not.toBe(atStart);
    expect(sameRules).toBe(first);
    expect(second).not.toBe(first);
  });

  // During an edit, the file can have a newer text than the loader.
  test('is the same when the file is newer than the text of the loader', async () => {
    await load('a.js', styled(1));

    const before = readStamp();

    await load('a.js', styled(1), { fileText: styled(1, '// newer') });
    expect(readStamp()).toBe(before);
  });

  test('is the same after a module with StyleX and no rules', async () => {
    const before = readStamp();

    await load('a.js', `${STYLEX}\nexport const p = s => stylex.props(s);`);
    expect(readStamp()).toBe(before);
  });

  test('is new after a module imports one more token file, whose rules it needs', async () => {
    write('t.stylex.js', tokens('red'));
    await load('a.js', styled(1));

    const before = readStamp();

    await load('a.js', styled(1, "import { t } from './t.stylex.js';"));
    expect(readStamp()).not.toBe(before);
    expect((await makeSheet()).css).toContain(':red');
  });

  test('is new at the start of the server if the last run saved an entry and no stamp', async () => {
    const beforeEntry = readStamp();

    await load('a.js', styled(1));
    // The process stops here: the entry is on the disk, and the stamp is the old one.
    writeFileSync(changeStamp, beforeEntry);
    utimesSync(changeStamp, new Date(0), new Date(0));

    start();

    const atStart = readStamp();

    expect(atStart).not.toBe(beforeEntry);

    // The next start has nothing to correct.
    start();
    expect(readStamp()).toBe(atStart);
  });

  test('is the same at the start of the server after an edit that changes no rule', async () => {
    await load('a.js', styled(1));

    const before = readStamp();

    // The disk can give one time to two writes that are near.
    await wait(20);
    await load('a.js', styled(1, 'export const other = 1;'));
    start();

    expect(readStamp()).toBe(before);
  });

  test('comes back when its directory is deleted while the server runs', async () => {
    rmSync(path.dirname(changeStamp), { recursive: true });

    await load('a.js', styled(1));
    expect(readStamp()).not.toBe('');
    expect(readdirSync(path.dirname(changeStamp)).sort()).toEqual(['.gitignore', 'id', 'stamp']);
  });
});

describe('the ledger id', () => {
  const idAtStart = (): string => {
    start();

    return readId();
  };

  test('is a file that the loader of each module watches', async () => {
    await load('a.js', styled(1));

    expect(readId()).not.toBe('');
    expect(watchedByLoaders).toContain(watchedId());
  });

  test('is the same for each start and each new rule while the ledger exists', async () => {
    const id = readId();

    await load('a.js', styled(1));
    await load('a.js', styled(2));
    expect([readId(), idAtStart(), idAtStart()]).toEqual([id, id, id]);
  });

  test('is new after the ledger is lost, and the next starts keep it', () => {
    const lostId = readId();
    const lostStamp = readStamp();

    rmSync(ledgerDirectory(), { recursive: true });
    // The clock can have large steps, so a new ledger is not always newer than the stamp.
    utimesSync(changeStamp, new Date(editTime), new Date(editTime));

    const id = idAtStart();

    expect(id).not.toBe(lostId);
    // The stylesheet in the cache of Turbopack is from the lost ledger.
    expect(readStamp()).not.toBe(lostStamp);
    expect(idAtStart()).toBe(id);
  });

  test('is new one time when the ledger is deleted while the server runs', async () => {
    const lostId = readId();

    await load('a.js', styled(1));
    await load('b.js', styled(2));
    rmSync(ledgerDirectory(), { recursive: true });
    // An edit with no new rule is sufficient, because its entry is lost too.
    await load('a.js', styled(1, '// edit'));

    const id = readId();

    expect(id).not.toBe(lostId);

    // Turbopack now runs each loader again. This must not give one more id.
    await load('a.js', styled(1, '// edit'));
    await load('b.js', styled(2));
    expect(readId()).toBe(id);
    expect(marksIn((await makeSheet()).css)).toEqual([1, 2]);
    expect(idAtStart()).toBe(id);
  });

  // Each loader watches this file, so a loader that runs must make it again.
  test('stays when only the watched file is deleted while the server runs', async () => {
    const id = readId();

    await load('a.js', styled(1));
    rmSync(path.dirname(changeStamp), { recursive: true });
    await load('a.js', styled(1));

    expect(readId()).toBe(id);
  });

  // An edit of the carrier or of a token file runs only the loader of the carrier.
  test('is new when only the stylesheet is made after the ledger is deleted', async () => {
    const lostId = readId();

    await load('a.js', styled(1));
    rmSync(ledgerDirectory(), { recursive: true });
    await makeSheet();

    const id = readId();

    expect(id).not.toBe(lostId);

    await load('a.js', styled(1));
    expect(marksIn((await makeSheet()).css)).toEqual([1]);
    expect(readId()).toBe(id);
  });

  test('is new after the ledger is deleted and a module loses all its rules', async () => {
    const lostId = readId();

    await load('a.js', styled(1));
    rmSync(ledgerDirectory(), { recursive: true });
    await load('a.js', `${STYLEX}\nexport const p = 1;`);
    expect(readId()).not.toBe(lostId);
  });

  // The process can stop between the two writes, and a system can leave an empty file.
  test('is new when the copy in the ledger is empty', () => {
    const lostId = readId();

    writeFileSync(path.join(ledgerDirectory(), 'id'), '');

    const id = idAtStart();

    expect(['', lostId]).not.toContain(id);
    expect(idAtStart()).toBe(id);
  });

  // The ledger is complete, so its id is the correct one and no loader must run again.
  test.each(['', 'different', undefined])(
    'comes from the ledger when the watched file has the text %j',
    text => {
      const id = readId();

      if (text === undefined) {
        rmSync(path.dirname(watchedId()), { recursive: true });
      } else {
        writeFileSync(watchedId(), text);
      }

      expect(idAtStart()).toBe(id);
    }
  );

  // Two servers can run in one project with different output directories.
  test('does not change for a new rule when a different server wrote its id', async () => {
    openLedger(projectDir, path.join(projectDir, 'other', 'dev'), compileOptions());

    const id = readId();

    await load('a.js', styled(1));
    await makeSheet();
    expect(readId()).toBe(id);
  });

  test('is watched also when the disk refuses the entry', async () => {
    rmSync(ledgerDirectory(), { recursive: true });
    writeFileSync(ledgerDirectory(), 'not a directory');

    await expect(load('a.js', styled(1))).rejects.toThrow('ledger');
    expect(watchedByLoaders).toContain(watchedId());
  });
});

describe('the stylesheet in dev', () => {
  test('has only its own content before a module is compiled', async () => {
    const { css, watched } = await makeSheet();

    expect(css.trim()).toBe('.own {}');
    expect(watched).toEqual(['.stylexswc/stamp']);
  });

  test('has the rules of each module, and not the rules from before an edit', async () => {
    await load('a.js', styled(1));
    await load('b.js', styled(2));
    expect(marksIn((await makeSheet()).css)).toEqual([1, 2]);

    // The new text has the same length, so only the file itself is different.
    await load('a.js', styled(3));
    expect(marksIn((await makeSheet()).css)).toEqual([2, 3]);
    expect(savedEntries()).toHaveLength(2);
  });

  test('loses the rules of a module that imports StyleX and has no styles now', async () => {
    await load('a.js', styled(1));
    await makeSheet();

    const before = readStamp();

    await load('a.js', `${STYLEX}\nexport const p = 1;`);
    expect(readStamp()).not.toBe(before);
    expect(marksIn((await makeSheet()).css)).toEqual([]);
  });

  // Turbopack runs no StyleX loader on a text with no StyleX, so the entry stays.
  test('has no rules of a module that was deleted or lost all StyleX, until it is back', async () => {
    await load('a.js', styled(1));
    await load('b.js', styled(2));
    await load('c.js', styled(3));
    rmSync(path.join(projectDir, 'a.js'));
    editLater('b.js', 'export const b = 1;');

    const { css, watched } = await makeSheet();

    expect(marksIn(css)).toEqual([3]);
    // No loader runs if the same text comes back, so Turbopack must watch these files.
    expect(watched).toEqual(expect.arrayContaining(['a.js', 'b.js']));
    expect(watched).not.toContain('c.js');

    editLater('a.js', styled(1));
    editLater('b.js', styled(2));
    expect(marksIn((await makeSheet()).css)).toEqual([1, 2, 3]);
  });

  // After a change of the branch, thousands of modules can be absent at the same time.
  test('sends no message for each deleted module', async () => {
    const names = Array.from({ length: 50 }, (_, index) => `m/${index}.js`);

    await Promise.all(names.map((name, index) => load(name, styled(index))));
    rmSync(path.join(projectDir, 'm'), { recursive: true });
    messages = 0;

    const { css, watched } = await makeSheet();

    expect(marksIn(css)).toEqual([]);
    expect(watched).toEqual(expect.arrayContaining(names));
    // Only the read of the change stamp, and the search for it before.
    expect(messages).toBeLessThanOrEqual(2);
  });

  // A change of the branch can bring many files back. Turbopack starts to watch them only at
  // the end of the loader.
  test('has the rules of a module that comes back while the loader runs', async () => {
    write('t.stylex.js', tokens('red'));
    await load('a.js', styled(1, "import { t } from './t.stylex.js';"));
    await load('b.js', styled(2));
    rmSync(path.join(projectDir, 'b.js'));

    const sheet = makeSheet();

    // The loader reads the state of `b.js` before the token file, and both after the stamp.
    onRead = file => {
      if (file.endsWith('t.stylex.js')) {
        write('b.js', styled(2));
      }
    };

    expect(marksIn((await sheet).css)).toEqual([1, 2]);
  });

  // In a monorepo, the packages are outside the project and in the root of Turbopack.
  test('sends no message for each deleted module of a different package', async () => {
    const workspace = path.dirname(projectDir);
    const packageName = `${path.basename(projectDir)}-ui`;
    const names = Array.from({ length: 50 }, (_, index) => `../${packageName}/src/${index}.js`);
    const manifest = write(`../${packageName}/package.json`, '{}');

    try {
      await Promise.all(names.map((name, index) => load(name, styled(index))));
      rmSync(path.join(workspace, packageName, 'src'), { recursive: true });
      turbopackRoot = workspace;
      messages = 0;

      const { css, watched } = await makeSheet();

      expect(marksIn(css)).toEqual([]);
      expect(watched).toEqual(expect.arrayContaining(names));
      expect(messages).toBeLessThanOrEqual(3);
    } finally {
      turbopackRoot = projectDir;
      rmSync(path.dirname(manifest), { recursive: true });
    }
  });

  // Turbopack stops the loader if it gets a path outside its root.
  test('has no rules of a deleted module outside the project', async () => {
    const name = '../stylex-outside-the-project.js';

    await load('a.js', styled(1));
    await load(name, styled(2));
    rmSync(path.join(projectDir, name));

    expect(marksIn((await makeSheet()).css)).toEqual([1]);
  });

  // For example `/app` and `/packages/ui` in a container.
  test('has the rules of a module that shares only the root of the disk when it is back', async () => {
    const { root } = path.parse(projectDir);
    // `false` for a relative path, as on Windows with two drives.
    const isOtherTree = path.relative(projectDir, __dirname).startsWith('..');
    const file = path.join(__dirname, 'absent', 'a.js');

    await load('a.js', styled(1));

    // The test must write no file outside its directory, so the entry gets a different path.
    const [name = ''] = savedEntries();
    const entry = path.join(ledgerDirectory(), name);

    writeFileSync(entry, JSON.stringify({ ...JSON.parse(readFileSync(entry, 'utf8')), file }));
    turbopackRoot = root;

    const { css, watched } = await makeSheet();

    expect(marksIn(css)).toEqual([]);
    expect(watched.includes(path.relative(projectDir, file).replaceAll(path.sep, '/'))).toBe(
      isOtherTree
    );
  });

  test('keeps the rules of a module after an edit that changes no rule', async () => {
    await load('a.js', styled(1));

    for (const text of ['// one', '// two']) {
      await load('a.js', styled(1, text));
      // For example, a checkout writes the same text again.
      editLater('a.js', styled(1, text));
      expect(await makeSheet()).toMatchObject({ watched: ['.stylexswc/stamp'] });
      expect(marksIn((await makeSheet()).css)).toEqual([1]);
    }
  });

  // The dev server can stop before Turbopack saves its cache. If the user then restores the
  // text of the last saved cache, no loader runs, and the ledger has the rules of a different text.
  test.each([
    ['has other rules', styled(2)],
    ['has no rules', `${STYLEX}\nexport const p = 1;`],
    ['has no StyleX', 'export const p = 1;'],
  ])('has the rules of the text on the disk after a revert from one that %s', async (_, edited) => {
    await load('a.js', styled(1));
    await load('a.js', edited);
    editLater('a.js', styled(1));

    expect(marksIn((await makeSheet()).css)).toEqual([1]);
  });

  // The user can then make the same edit again. Its rules are in the entry, so the loader of the
  // module writes no stamp.
  test('watches a module whose entry is from a different text', async () => {
    await load('a.js', styled(2));
    editLater('a.js', styled(1));
    await makeSheet();
    expect((await makeSheet()).watched).toContain('a.js');

    const before = readStamp();

    await load('a.js', styled(2));
    expect(readStamp()).toBe(before);
    expect(marksIn((await makeSheet()).css)).toEqual([2]);
  });

  test('has the rules of an old text that comes back with its old time', async () => {
    await load('a.js', styled(1));

    const file = path.join(projectDir, 'a.js');
    const copy = write('copy.js', styled(1));

    utimesSync(copy, new Date(0), new Date(0));
    await load('a.js', styled(2));
    await wait(20);
    renameSync(copy, file);

    expect(marksIn((await makeSheet()).css)).toEqual([1]);
  });

  test('has the token file that only the restored text imports', async () => {
    const withTokens = styled(1, "import { t } from './t.stylex.js';");

    write('t.stylex.js', tokens('red'));
    await load('a.js', withTokens);
    await load('a.js', styled(1));
    editLater('a.js', withTokens);

    expect((await makeSheet()).css).toContain(':red');
  });

  // The page shows the error, if it uses the module. The other pages must keep their styles.
  test('keeps the old rules of a changed module that does not compile', async () => {
    await load('a.js', styled(1));
    await load('b.js', styled(2));
    editLater('a.js', `${STYLEX} (`);

    const { css, watched } = await makeSheet();

    expect(marksIn(css)).toEqual([1, 2]);
    expect(watched).toContain('a.js');
  });

  // After a change of the branch, many modules can have a new text before a page opens them.
  test('sends few messages for many changed modules', async () => {
    const marks = Array.from({ length: 50 }, (_, index) => index + 1);
    const withTokens = (mark: number): string => styled(mark, "import { t } from './t.stylex.js';");

    write('m/t.stylex.js', tokens('red'));
    await Promise.all(marks.map(mark => load(`m/${mark}.js`, withTokens(mark))));

    for (const mark of marks) {
      editLater(`m/${mark}.js`, withTokens(mark + 100));
    }

    messages = 0;

    const { css, watched } = await makeSheet();

    expect(marksIn(css)).toEqual(marks.map(mark => mark + 100));
    expect(watched).toEqual(expect.arrayContaining(marks.map(mark => `m/${mark}.js`)));
    // The change stamp, the token file, and the checks of the `package.json`.
    expect(messages).toBeLessThan(marks.length);
  });

  // Turbopack starts to watch such a module only at the end of the loader.
  test('has the last text of a changed module that changes again while the loader runs', async () => {
    write('t.stylex.js', tokens('red'));
    await load('a.js', styled(1, "import { t } from './t.stylex.js';"));
    await load('b.js', styled(2));
    editLater('b.js', styled(3));

    const sheet = makeSheet();

    onRead = file => {
      if (file.endsWith('t.stylex.js') && onRead !== undefined) {
        onRead = undefined;
        editLater('b.js', styled(4));
      }
    };

    expect(marksIn((await sheet).css)).toEqual([1, 4]);
  });

  test('gives a warning for a module that changes again and again', async () => {
    let edits = 0;

    write('t.stylex.js', tokens('red'));
    await load('a.js', styled(1, "import { t } from './t.stylex.js';"));
    await load('b.js', styled(2));
    editLater('b.js', styled(3));

    onRead = file => {
      if (file.endsWith('t.stylex.js') && edits < 100) {
        edits += 1;
        editLater('b.js', styled(3 + edits));
      }
    };

    expect(marksIn((await makeSheet()).css)).toContain(1);
    expect(edits).toBeLessThan(20);
    expect(warnings).toEqual([expect.stringContaining(path.join(projectDir, 'b.js'))]);
  });

  test('has a summary of its work for debugging', async () => {
    const log = vi.spyOn(console, 'log').mockReturnValue(undefined);

    onTestFinished(() => {
      log.mockRestore();
    });
    await load('a.js', styled(1));
    await load('b.js', styled(2));
    editLater('b.js', styled(3));
    await makeSheet();
    expect(log).not.toHaveBeenCalled();

    start({ debug: true });
    await load('a.js', styled(1), { rsOptions: { debug: true } });
    await makeSheet({ debug: true });
    expect(log).toHaveBeenCalledExactlyOnceWith(
      expect.stringMatching(
        /1 modules for the stylesheet \(0 compiled, 0 from the cache, \d+ searches, \d+ ms\)/
      )
    );
  });

  test('has the rules of a module whose damaged entry its loader replaces', async () => {
    await load('a.js', styled(1));

    const [name = ''] = savedEntries();

    writeFileSync(path.join(ledgerDirectory(), name), '{"file":');
    await load('a.js', styled(1));
    expect(marksIn((await makeSheet()).css)).toEqual([1]);
  });

  // A rule of the user can make JavaScript with a new name from a different file.
  test('keeps the rules of a module that is not on the disk', async () => {
    await load('icon.svg.js', styled(1), { fileText: null });

    expect(marksIn((await makeSheet()).css)).toEqual([1]);
  });

  // Turbopack can run the loader on the old text after the file is deleted.
  test('has no rules of a deleted module whose loader ran later', async () => {
    await load('a.js', styled(1));
    rmSync(path.join(projectDir, 'a.js'));
    await load('a.js', styled(2), { fileText: null });

    expect(marksIn((await makeSheet()).css)).toEqual([]);
  });

  // It takes less than one second, but a busy system can need more than the default limit.
  test('has all rules when one process compiles many modules together', async () => {
    const marks = Array.from({ length: 300 }, (_, index) => index + 1);

    await Promise.all(marks.map(mark => load(`m/${mark}.js`, styled(mark))));

    expect(marksIn((await makeSheet()).css)).toEqual(marks);
    expect(savedEntries().every(name => name.endsWith('.json'))).toBe(true);
  }, 30_000);

  test.each([
    '{"file":',
    '{}',
    'null',
    '[]',
    '{"file":"/a.js","wasOnDisk":true,"rules":[42],"tokenFiles":[],"source":""}',
    '{"file":"/a.js","wasOnDisk":true,"rules":[],"tokenFiles":[7],"source":""}',
    '{"file":"/a.js","wasOnDisk":"yes","rules":[],"tokenFiles":[],"source":""}',
    '{"file":"/a.js","wasOnDisk":true,"rules":[],"tokenFiles":[]}',
  ])('gives an error that names a damaged entry: %s', async text => {
    await load('a.js', styled(1));

    const [name = ''] = savedEntries();

    writeFileSync(path.join(ledgerDirectory(), name), text);
    await expect(makeSheet()).rejects.toThrow(new RegExp(`cannot read its saved file .*${name}`));
  });
});

describe('a ledger from different options', () => {
  // The option changes the text for right-to-left pages and keeps the class name, so the rule
  // of a page that is not open could win.
  test('gives no rules', async () => {
    const source = `${STYLEX}\nexport const s = stylex.create({ r: { textShadow: '4px 0 red' } });`;
    const flipped = { enableLegacyValueFlipping: true };

    await load('a.js', source);
    await load('z.js', source);
    start(flipped);
    await load('m.js', source, { rsOptions: flipped });

    expect((await makeSheet(flipped)).css).toContain('-4px 0 red');
  });

  // Turbopack has the results for the first options in its cache, and they watch the id.
  test('gets a new id for each change, also back to the first options', () => {
    const ids = [undefined, { debug: true }, undefined].map(rsOptions => {
      start(rsOptions);

      return readId();
    });

    expect(new Set(ids).size).toBe(3);
  });

  // The id of an older version of this plugin has no hash of the options.
  test('is removed if its id has only the project', async () => {
    await load('a.js', styled(1));
    writeFileSync(path.join(ledgerDirectory(), 'id'), `0-0-0 ${projectDir}`);
    start();

    expect(savedEntries()).toEqual([]);
  });

  // The id is deleted first. If the process stops there, nothing tells which options made the
  // entries that remain. The system can also leave an empty file.
  test.each(['absent', 'empty'])(
    'a ledger with entries is removed if its id is %s',
    async state => {
      const idFile = path.join(ledgerDirectory(), 'id');

      await load('a.js', styled(1));
      await load('b.js', styled(2));

      if (state === 'absent') {
        rmSync(idFile);
      } else {
        writeFileSync(idFile, '');
      }

      start({ debug: true });
      expect(savedEntries()).toEqual([]);
      expect(marksIn((await makeSheet({ debug: true })).css)).toEqual([]);

      // The next start finds a complete ledger.
      await load('a.js', styled(1), { rsOptions: { debug: true } });
      start({ debug: true });
      expect(savedEntries()).toHaveLength(1);
    }
  );
});

// Windows refuses to read a directory that a different process deletes at that moment. The dev
// server must start then. The other systems need a directory with no permission for this.
test.skipIf(process.getuid?.() === 0 || process.platform === 'win32')(
  'the dev server starts if the disk refuses to read the ledger',
  async () => {
    await load('a.js', styled(1));
    chmodSync(ledgerDirectory(), 0o311);

    try {
      expect(() => start()).not.toThrow();
    } finally {
      chmodSync(ledgerDirectory(), 0o755);
    }

    expect(marksIn((await makeSheet()).css)).toEqual([1]);
  }
);

// A directory has the name of the entry, so the read fails on each system and for each user.
test('an entry that the disk refuses to read gives an error that names it', async () => {
  await load('a.js', styled(1));

  const [name = ''] = savedEntries();
  const entry = path.join(ledgerDirectory(), name);

  rmSync(entry);
  mkdirSync(entry);
  await expect(makeSheet()).rejects.toThrow(new RegExp(`cannot read its saved file .*${name}`));
});

describe('the rules of the ledger', () => {
  /** Reads the rules as the loader of the carrier does, with the bytes that `bytesOf` gives. */
  const readRules = (bytesOf: (text: Buffer) => Uint8Array = text => text) =>
    rulesOfLedger(
      loaderContext<Parameters<typeof rulesOfLedger>[0]>({
        addDependency: () => undefined,
        addMissingDependency: () => undefined,
        sourceMap: false,
        getResolve: () => resolve,
        fs: {
          readFile: (file: string, done: (error: Error | null, text?: Uint8Array) => void) => {
            readFile(file, (error, text) => {
              done(error, error ? undefined : bytesOf(text));
            });
          },
        },
      }),
      loaderOptions()
    );

  // A build sorts the modules by path. Two token files can give one constant, and the
  // two commands must then agree on the value.
  test('are in the order of the paths of their modules, not of the names of the entries', async () => {
    const names = Array.from({ length: 40 }, (_, index) => `m/${(index * 7) % 40}/a.js`);

    for (const [index, name] of names.entries()) {
      await load(name, styled(index + 1));
    }

    const marks = (await readRules()).map(rules => marksIn(JSON.stringify(rules))[0]);
    const sorted = names.map(name => path.join(projectDir, name)).sort();

    expect(marks).toEqual(
      sorted.map(
        file => names.indexOf(path.relative(projectDir, file).replaceAll(path.sep, '/')) + 1
      )
    );
  });

  test('are complete and in order for 5,000 modules', async () => {
    const places = Array.from({ length: 5000 }, (_, index) => String(index).padStart(4, '0'));

    // The last module is the first one that a loader records.
    for (const place of Array.from(places).reverse()) {
      recordEntry(
        { stateDir, changeStamp, optionsHash },
        {
          file: path.join(projectDir, `m/${place}.js`),
          rules: [[`x${place}`, { ltr: '' }, 0]],
          tokenFiles: [],
          source: '',
        }
      );
    }

    const names = (await readRules()).map(([rule]) => rule?.[0]);

    expect(names).toEqual(places.map(place => `x${place}`));
    // Some seconds alone, and more on a busy system.
  }, 60_000);

  // The type of Turbopack permits each array of bytes, and only a `Buffer` is a text by itself.
  test('have the variables of a token file that comes as plain bytes', async () => {
    write('t.stylex.js', tokens('red'));
    await load('a.js', styled(1, "import { t } from './t.stylex.js';"));

    const asBuffer = JSON.stringify(await readRules());
    // A view into larger memory, as a pool gives.
    const asView = JSON.stringify(
      await readRules(text => {
        const memory = new Uint8Array(text.length + 4).fill(120);

        memory.set(text, 2);

        return memory.subarray(2, 2 + text.length);
      })
    );

    expect(asBuffer).toContain(':red');
    expect(asView).toBe(asBuffer);
  });
});

describe('a ledger that came with a copy of the project', () => {
  // The files of the first project still exist, so their old rules would be in the sheet.
  test('is removed, and the ledger of the first project stays', async () => {
    await load('a.js', styled(1));

    const copyDir = makeTemporaryDirectory('copy');

    cpSync(projectDir, copyDir, { recursive: true });

    const firstProject = { projectDir, stateDir, changeStamp };

    projectDir = copyDir;
    turbopackRoot = copyDir;
    stateDir = path.join(copyDir, '.next', 'dev');
    start();

    const copy = { css: (await makeSheet()).css, entries: savedEntries() };

    ({ projectDir, stateDir, changeStamp } = firstProject);
    turbopackRoot = projectDir;
    start();

    expect(marksIn(copy.css)).toEqual([]);
    expect(copy.entries).toEqual([]);
    expect(savedEntries()).toHaveLength(1);
    expect(marksIn((await makeSheet()).css)).toEqual([1]);
  });
});

test('a ledger directory that the system cannot list gives an error', () => {
  rmSync(ledgerDirectory(), { recursive: true });
  writeFileSync(ledgerDirectory(), 'not a directory');

  expect(() => readEntries(stateDir)).toThrow(/ENOTDIR/);
});

describe('a token file that no loader compiles', () => {
  test('gives its rules, and those of the token files that it imports', async () => {
    write('t.stylex.js', tokens('red', "import { t as deep } from './deep/u.stylex.js';"));
    write('deep/u.stylex.js', tokens('blue'));
    await load('a.js', styled(1, "import { t } from './t.stylex.js';"));

    const { css, watched } = await makeSheet();

    expect(css).toContain(':red');
    expect(css).toContain(':blue');
    // The stamp is first, so that a change during the reads is not lost.
    expect(watched).toEqual([
      '.stylexswc/stamp',
      't.stylex.js',
      'package.json',
      'deep/u.stylex.js',
    ]);
  });

  test('is read one time when many modules or a cycle import it', async () => {
    write('t.stylex.js', tokens('red', "import { t as u } from './u.stylex.js';"));
    write('u.stylex.js', tokens('blue', "import { t as v } from './t.stylex.js';"));

    for (const name of ['a.js', 'b.js', 'c.js']) {
      await load(name, styled(1, "import { t } from './t.stylex.js';"));
    }

    const { css, watched } = await makeSheet();

    expect(watched).toEqual(['.stylexswc/stamp', 't.stylex.js', 'package.json', 'u.stylex.js']);
    expect(css.split(':red')).toHaveLength(2);
    expect(css.split(':blue')).toHaveLength(2);
  });

  // The loader ran on the token file at a time when the application used its import.
  test('replaces the old entry of the same file', async () => {
    await load('t.stylex.js', tokens('red'));
    await load('a.js', styled(1, "import { t } from './t.stylex.js';"));
    write('t.stylex.js', tokens('blue'));

    const { css } = await makeSheet();

    expect(css).toContain(':blue');
    expect(css).not.toContain(':red');
  });

  test('gives an error when the disk refuses a read, and is not left out', async () => {
    write('t.stylex.js', tokens('red'));
    await load('a.js', styled(1, "import { t } from './t.stylex.js';"));
    refusedFile = path.join(projectDir, 't.stylex.js');

    await expect(makeSheet()).rejects.toThrow('refused');
  });

  test('is left out when it does not exist now, or has no StyleX', async () => {
    const gone = write('gone.stylex.js', tokens('red'));

    write('plain.stylex.js', 'export const t = 1;');
    await load(
      'a.js',
      styled(1, "import { t } from './gone.stylex.js';\nimport './plain.stylex.js';")
    );
    rmSync(gone);

    const { css, watched } = await makeSheet();

    expect(marksIn(css)).toEqual([1]);
    // Turbopack must see when the file comes back.
    expect(watched).toContain('gone.stylex.js');
  });

  // Each style edit makes the stylesheet again, and a large application has hundreds of
  // token files.
  test('takes one message after the first stylesheet, and is seen when it is back', async () => {
    const names = Array.from({ length: 20 }, (_, index) => `t${index}.stylex.js`);
    const messagesOfSheet = async (): Promise<number> => {
      messages = 0;
      await makeSheet();

      return messages;
    };

    for (const name of names) {
      write(name, tokens('red'));
    }

    await load('a.js', styled(1, names.map(name => `import './${name}';`).join('\n')));
    await messagesOfSheet();
    // The change stamp is one more file.
    expect(await messagesOfSheet()).toBe(names.length + 1);

    rmSync(path.join(projectDir, 't3.stylex.js'));

    const { css, watched } = await makeSheet();

    expect(css.split(':red')).toHaveLength(names.length);
    expect(watched).toContain('t3.stylex.js');

    write('t3.stylex.js', tokens('blue'));
    expect((await makeSheet()).css).toContain(':blue');
  });

  test('is left out when it is deleted between the search and the read', async () => {
    const file = write('t.stylex.js', tokens('red'));

    await load('a.js', styled(1, "import { t } from './t.stylex.js';"));
    onRead = read => {
      if (read === file) {
        rmSync(file);
      }
    };

    expect(marksIn((await makeSheet()).css)).toEqual([1]);
  });

  // The user can set `turbopack.root` to a smaller directory and start again. The ledger
  // still has the modules from before.
  test('is left out when it is outside the root of Turbopack', async () => {
    write('outside/t.stylex.js', tokens('red'));
    await load('app/a.js', styled(1, "import { t } from '../outside/t.stylex.js';"));
    turbopackRoot = path.join(projectDir, 'app');
    changeStamp = write('app/.stylexswc/stamp', 'stamp');

    const { css } = await makeSheet();

    expect(marksIn(css)).toEqual([1]);
    expect(css).not.toContain(':red');
  });

  test('gives no rules when `exclude` skips it', async () => {
    const rsOptions = { exclude: [{ source: 't\\.stylex' }] };

    write('t.stylex.js', tokens('red'));
    await load('a.js', styled(1, "import { t } from './t.stylex.js';"), { rsOptions });

    const { css } = await makeSheet(rsOptions);

    expect(marksIn(css)).toEqual([1]);
    expect(css).not.toContain(':red');
  });

  test('stops the stylesheet with an error that names the file if it is not correct', async () => {
    write('t.stylex.js', `${STYLEX} (`);
    await load('a.js', styled(1, "import { t } from './t.stylex.js';"));

    await expect(makeSheet()).rejects.toThrow('t.stylex.js');
  });

  // The compiler gives warnings here, so no result is saved, but the rules must be the same.
  test('gives its rules when the compile memo is off', async () => {
    const rsOptions = { propertyValidationMode: 'warn' };

    write('t.stylex.js', tokens('red'));
    await load('a.js', styled(1, "import { t } from './t.stylex.js';"), { rsOptions });

    expect((await makeSheet(rsOptions)).css).toContain(':red');
  });
});
