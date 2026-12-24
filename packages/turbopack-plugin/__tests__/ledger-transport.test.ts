/** The ledger transport: the JavaScript loader and the loader of the carrier stylesheet in dev. */

import {
  mkdirSync,
  mkdtempSync,
  readFile,
  readFileSync,
  readdirSync,
  realpathSync,
  rmSync,
  utimesSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { afterEach, beforeEach, describe, expect, test } from 'vitest';

import carrierLoader from '../src/carrier-loader';
import { openLedger } from '../src/rule-ledger';
import stylexTurbopackLoader from '../src/turbopack-loader';

let projectDir: string;
let distDir: string;
let changeStamp: string;
/** A file that the disk refuses to read. */
let refusedFile: string | undefined;
/** The files outside this directory are not in the root of Turbopack. */
let turbopackRoot: string;
let editTime: number;

beforeEach(() => {
  refusedFile = undefined;
  watchedByLoaders.clear();
  editTime = Date.now() + 10_000;
  projectDir = realpathSync(mkdtempSync(path.join(tmpdir(), 'stylex-ledger-')));
  turbopackRoot = projectDir;
  distDir = path.join(projectDir, '.next', 'dev');
  ({ changeStamp } = openLedger(projectDir, distDir));
  writeFileSync(path.join(projectDir, 'package.json'), '{ "name": "app" }');
  writeFileSync(path.join(projectDir, 'carrier.css'), '.own {}');
});

afterEach(() => {
  rmSync(projectDir, { recursive: true, force: true });
});

const loaderOptions = (rsOptions: object = {}) => ({
  stylexImports: ['@stylexjs/stylex'],
  rsOptions: { dev: true, runtimeInjection: false, ...rsOptions },
  transport: 'ledger' as const,
  distDir,
  changeStamp,
});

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

/**
 * Writes a module, and runs the JavaScript loader on it.
 *
 * @param fileText - The text on the disk, if it is not `source`. With `null`, there is no file.
 */
function load(
  name: string,
  source: string,
  rsOptions?: object,
  fileText: string | null = source
): Promise<string> {
  const file = fileText === null ? path.join(projectDir, name) : write(name, fileText);

  return new Promise((done, fail) => {
    const context = {
      context: path.dirname(file),
      resourcePath: file,
      sourceMap: false,
      addDependency: (dependency: string) => watchedByLoaders.add(dependency),
      getLogger: () => ({ warn: () => undefined }),
      getOptions: () => loaderOptions(rsOptions),
      getResolve: () => resolve,
      async: () => (error: Error | null, code: string) => {
        if (error) {
          fail(error);
        } else {
          done(code);
        }
      },
    };

    void stylexTurbopackLoader.call(
      context as unknown as ThisParameterType<typeof stylexTurbopackLoader>,
      source,
      undefined
    );
  });
}

/** Runs the loader of the carrier. Returns the sheet, and the files that it reads or looks for. */
async function makeSheet(rsOptions?: object): Promise<{ css: string; watched: string[] }> {
  const carrierPath = path.join(projectDir, 'carrier.css');
  const watchedFiles = new Set<string>();
  const watch = (file: string): void => {
    watchedFiles.add(path.relative(projectDir, file).replaceAll(path.sep, '/'));
  };
  const context = {
    context: projectDir,
    resourcePath: carrierPath,
    addDependency: () => undefined,
    sourceMap: false,
    fs: {
      readFile: (file: string, done: Parameters<typeof readFile>[1]) => {
        watch(file);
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
      watch(path.join(directory, specifier));

      return resolve(directory, specifier);
    },
    getOptions: () => ({ carrierPath, sheetOptions: {}, moduleLoader: loaderOptions(rsOptions) }),
  };
  const css = await carrierLoader.call(
    context as unknown as ThisParameterType<typeof carrierLoader>,
    '.own {}'
  );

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

const marksIn = (css: string): number[] =>
  Array.from(css.matchAll(/z-index:(\d+)/g), ([, mark]) => Number(mark)).sort((a, b) => a - b);

const ledgerDirectory = (): string => path.join(distDir, 'cache', 'stylexswc', 'ledger');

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

    await load('a.js', styled(1), undefined, styled(1, '// newer'));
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

    openLedger(projectDir, distDir);

    const atStart = readStamp();

    expect(atStart).not.toBe(beforeEntry);

    // The next start has nothing to correct.
    openLedger(projectDir, distDir);
    expect(readStamp()).toBe(atStart);
  });

  test('comes back when its directory is deleted while the server runs', async () => {
    rmSync(path.dirname(changeStamp), { recursive: true });

    await load('a.js', styled(1));
    expect(readStamp()).not.toBe('');
    expect(readdirSync(path.dirname(changeStamp)).sort()).toEqual(['.gitignore', 'stamp']);
  });
});

describe('the ledger id', () => {
  const start = (): string => {
    openLedger(projectDir, distDir);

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
    expect([readId(), start(), start()]).toEqual([id, id, id]);
  });

  test('is new after the ledger is lost, and the next starts keep it', () => {
    const lostId = readId();
    const lostStamp = readStamp();

    rmSync(ledgerDirectory(), { recursive: true });
    // The clock can have large steps, so a new ledger is not always newer than the stamp.
    utimesSync(changeStamp, new Date(editTime), new Date(editTime));

    const id = start();

    expect(id).not.toBe(lostId);
    // The stylesheet in the cache of Turbopack is from the lost ledger.
    expect(readStamp()).not.toBe(lostStamp);
    expect(start()).toBe(id);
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
    expect(start()).toBe(id);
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

    const id = start();

    expect(['', lostId]).not.toContain(id);
    expect(start()).toBe(id);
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

      expect(start()).toBe(id);
    }
  );

  // Two servers can run in one project with different output directories.
  test('does not change for a new rule when a different server wrote its id', async () => {
    openLedger(projectDir, path.join(projectDir, 'other', 'dev'));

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
    expect(savedEntries()).toEqual([]);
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

  test('keeps the rules of a module after an edit that changes no rule', async () => {
    await load('a.js', styled(1));

    for (const text of ['// one', '// two']) {
      editLater('a.js', styled(1, text));
      expect(await makeSheet()).toMatchObject({ watched: ['.stylexswc/stamp'] });
      expect(marksIn((await makeSheet()).css)).toEqual([1]);
    }
  });

  // A rule of the user can make JavaScript with a new name from a different file.
  test('keeps the rules of a module that is not on the disk', async () => {
    await load('icon.svg.js', styled(1), undefined, null);

    expect(marksIn((await makeSheet()).css)).toEqual([1]);
  });

  // Turbopack can run the loader on the old text after the file is deleted.
  test('has no rules of a deleted module whose loader ran later', async () => {
    await load('a.js', styled(1));
    rmSync(path.join(projectDir, 'a.js'));
    await load('a.js', styled(2), undefined, null);

    expect(marksIn((await makeSheet()).css)).toEqual([]);
  });

  // It takes less than one second, but a busy system can need more than the default limit.
  test('has all rules when one process compiles many modules together', async () => {
    const marks = Array.from({ length: 300 }, (_, index) => index + 1);

    await Promise.all(marks.map(mark => load(`m/${mark}.js`, styled(mark))));

    expect(marksIn((await makeSheet()).css)).toEqual(marks);
    expect(savedEntries().every(name => name.endsWith('.json'))).toBe(true);
  }, 30_000);

  test.each(['{"file":', '{}', 'null'])(
    'gives an error that names a damaged entry: %s',
    async text => {
      await load('a.js', styled(1));

      const [name = ''] = savedEntries();

      writeFileSync(path.join(ledgerDirectory(), name), text);
      await expect(makeSheet()).rejects.toThrow(new RegExp(`cannot read its saved file .*${name}`));
    }
  );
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
    expect(watched).toEqual(['.stylexswc/stamp', 't.stylex.js', 'deep/u.stylex.js']);
  });

  test('is read one time when many modules or a cycle import it', async () => {
    write('t.stylex.js', tokens('red', "import { t as u } from './u.stylex.js';"));
    write('u.stylex.js', tokens('blue', "import { t as v } from './t.stylex.js';"));

    for (const name of ['a.js', 'b.js', 'c.js']) {
      await load(name, styled(1, "import { t } from './t.stylex.js';"));
    }

    const { css, watched } = await makeSheet();

    expect(watched).toEqual(['.stylexswc/stamp', 't.stylex.js', 'u.stylex.js']);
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
    await load('a.js', styled(1, "import { t } from './t.stylex.js';"), rsOptions);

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
    await load('a.js', styled(1, "import { t } from './t.stylex.js';"), rsOptions);

    expect((await makeSheet(rsOptions)).css).toContain(':red');
  });
});
