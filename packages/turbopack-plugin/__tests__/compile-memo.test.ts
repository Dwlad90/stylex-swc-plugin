import { spawnSync } from 'node:child_process';
import {
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  utimesSync,
  writeFileSync,
} from 'node:fs';
import path from 'node:path';

import { buildStylesheet } from '@stylexswc/plugin-shared/stylesheet';
import type { StyleXRule, StyleXTransformResult } from '@stylexswc/rs-compiler';
import { beforeEach, describe, expect, onTestFinished, test, vi } from 'vitest';

import { clearCompileMemo, memoizeCompile } from '../src/compile-memo';
import type { MemoRequest } from '../src/compile-memo';
import { makeTemporaryDirectory } from './temporary-directory';

let stateDir: string;

beforeEach(() => {
  stateDir = makeTemporaryDirectory('memo');
});

const memoDirectory = (): string => path.join(stateDir, 'cache', 'stylexswc', 'compile');

const resultOf = (code: string): StyleXTransformResult => ({
  code,
  metadata: { stylex: [] },
  imports: ['./a'],
});

const compiler = (code = 'compiled') => vi.fn(() => resultOf(code));

/** The other files of each result, which `key` names. */
const dependencies = (key: string) => () => Promise.resolve({ key, files: ['/project/t.js'] });

const request = (changes: Partial<MemoRequest<string[]>> = {}): MemoRequest<string[]> => ({
  stateDir,
  file: '/project/a.js',
  inputs: 'source',
  dependenciesOf: dependencies('same'),
  compile: () => {
    throw new Error('The test expects no compile here.');
  },
  ...changes,
});

/** Saves one entry and gives the path of its file. */
async function saveEntry(): Promise<string> {
  await memoizeCompile(request({ compile: compiler() }));

  const [name = ''] = readdirSync(memoDirectory());

  return path.join(memoDirectory(), name);
}

describe('the compile memo', () => {
  test('gives the saved result and does not compile again', async () => {
    const first = await memoizeCompile(request({ compile: compiler() }));

    await expect(memoizeCompile(request())).resolves.toEqual(first);
  });

  test('compiles one time for many loaders at the same time', async () => {
    const compile = compiler();
    const results = await Promise.all(
      Array.from({ length: 50 }, () => memoizeCompile(request({ compile })))
    );

    expect(compile).toHaveBeenCalledOnce();
    expect(new Set(results.map(({ result }) => result.code))).toEqual(new Set(['compiled']));
  });

  test('gives the other files of the result that it gives', async () => {
    const files = ['/project/t.js'];

    await expect(memoizeCompile(request({ compile: compiler() }))).resolves.toMatchObject({
      files,
    });
    await expect(memoizeCompile(request())).resolves.toMatchObject({ files });
  });

  // The entry comes between the first read and the lock.
  test('reads the entry again after it takes the lock', async () => {
    const file = await saveEntry();
    const entry = readFileSync(file);

    writeFileSync(file, JSON.stringify({ ...JSON.parse(entry.toString()), dependencies: 'old' }));

    const dependenciesOf = vi.fn(() => {
      writeFileSync(file, entry);

      return dependencies('same')();
    });

    await expect(memoizeCompile(request({ dependenciesOf }))).resolves.toHaveProperty(
      'result.code',
      'compiled'
    );
    expect(dependenciesOf).toHaveBeenCalledTimes(2);
  });

  test.each<[string, Partial<MemoRequest<string[]>>]>([
    ['input', { inputs: 'new' }],
    ['file', { file: '/project/b.js' }],
    ['token file or package', { dependenciesOf: dependencies('new') }],
  ])('compiles again for a new %s', async (_name, changes) => {
    await saveEntry();

    const compile = compiler('again');

    await expect(memoizeCompile(request({ ...changes, compile }))).resolves.toHaveProperty(
      'result.code',
      'again'
    );
    await expect(memoizeCompile(request(changes))).resolves.toHaveProperty('result.code', 'again');
  });

  test('keeps one file for a module after many edits, and no lock', async () => {
    for (let edit = 0; edit < 20; edit += 1) {
      await memoizeCompile(request({ inputs: edit, compile: compiler() }));
    }

    expect(readdirSync(memoDirectory())).toEqual([expect.stringMatching(/^[0-9a-f]{64}\.json$/)]);
  });

  test('keeps the rules of only one replaced text, and not its code', async () => {
    for (let edit = 0; edit < 20; edit += 1) {
      const rule: StyleXRule = [`x${edit}`, { ltr: `.x${edit}{color:red}`, rtl: null }, 3000];
      const result = { code: `code ${edit}`, metadata: { stylex: [rule] } };

      await memoizeCompile(request({ inputs: edit, compile: () => result }));
    }

    const texts = readdirSync(memoDirectory()).map(name =>
      readFileSync(path.join(memoDirectory(), name), 'utf8')
    );

    expect(texts).toHaveLength(2);
    expect(texts.filter(text => text.includes('.x18{'))).toHaveLength(1);
    expect(texts.join('')).not.toContain('code 18');
  });

  // A write into the old file would keep its inode, and a reader could see a part.
  test('replaces an entry with a new file', async () => {
    const file = await saveEntry();
    const { ino } = statSync(file);

    await memoizeCompile(request({ inputs: 'new', compile: compiler() }));

    expect(statSync(file).ino).not.toBe(ino);
  });

  test('keeps an absent import list absent', async () => {
    const skipped: StyleXTransformResult = { code: 'skipped', metadata: { stylex: [] } };

    await memoizeCompile(request({ compile: () => skipped }));

    expect((await memoizeCompile(request())).result.imports).toBeUndefined();
  });

  // JSON has no `Infinity`, and the sheet would then have no value for the constant.
  test('keeps the value of a constant that is not finite', async () => {
    const constant: StyleXRule = [
      'x1',
      { ltr: '', rtl: null, constKey: 'x1', constVal: Infinity },
      0,
    ];
    const user: StyleXRule = ['x2', { ltr: '.x2{z-index:var(--x1)}', rtl: null }, 3000];
    const result = { code: '', metadata: { stylex: [constant, user] } };
    const sheets = [];

    for (const compile of [() => result, request().compile]) {
      const saved = await memoizeCompile(request({ compile }));

      sheets.push(buildStylesheet([saved.result.metadata.stylex], {}));
    }

    expect(sheets[0]).toContain('z-index:Infinity');
    expect(sheets[1]).toBe(sheets[0]);
  });

  test('keeps a result of many megabytes', async () => {
    const code = 'x\u2028"'.repeat(2_000_000);

    await memoizeCompile(request({ compile: compiler(code) }));

    expect((await memoizeCompile(request())).result.code === code).toBe(true);
  });

  test.each<[name: string, damage: (entry: string) => string]>([
    ['an empty file', () => ''],
    ['one half of the text', entry => entry.slice(0, entry.length / 2)],
    ['null', () => 'null'],
    ['a list', () => '[]'],
    ['no result', entry => entry.replace(/"result":.*/, '"result":null}')],
    ['no metadata', entry => entry.replace(/"metadata":.*/, '"metadata":null}}')],
    ['rules that are not a list', entry => entry.replace(/"stylex":\[.*\]/, '"stylex":1')],
  ])('compiles again when the entry is damaged: %s', async (_name, damage) => {
    const saved = await saveEntry();
    const damaged = damage(readFileSync(saved, 'utf8'));

    expect(damaged).not.toBe(readFileSync(saved, 'utf8'));
    writeFileSync(saved, damaged);

    const compile = compiler('again');

    await memoizeCompile(request({ compile }));

    expect(compile).toHaveBeenCalledOnce();
    await expect(memoizeCompile(request())).resolves.toHaveProperty('result.code', 'again');
  });

  test('an error of the compiler gets to each loader, and leaves no lock', async () => {
    const compile = vi.fn(() => {
      throw new Error('bad style');
    });
    const loaders = [1, 2, 3].map(() => memoizeCompile(request({ compile })));

    for (const outcome of await Promise.allSettled(loaders)) {
      expect(outcome).toMatchObject({ status: 'rejected', reason: { message: 'bad style' } });
    }

    expect(readdirSync(memoDirectory())).toEqual([]);
  });

  test('compiles without the memo when the disk refuses it', async () => {
    writeFileSync(path.join(stateDir, 'cache'), 'a file has the name of the directory');

    const compile = compiler();

    const dependenciesOf = vi.fn(dependencies('same'));

    await expect(memoizeCompile(request({ compile, dependenciesOf }))).resolves.toHaveProperty(
      'result.code',
      'compiled'
    );
    expect(compile).toHaveBeenCalledOnce();
    // Turbopack must know the token files here too.
    expect(dependenciesOf).toHaveBeenCalledOnce();
  });

  test('gives the result when the lock cannot be removed', async () => {
    const compile = vi.fn(() => {
      // A directory with a file in it takes the place of the lock.
      const [lock = ''] = readdirSync(memoDirectory());

      rmSync(path.join(memoDirectory(), lock));
      mkdirSync(path.join(memoDirectory(), lock, 'full'), { recursive: true });

      return resultOf('compiled');
    });

    await expect(memoizeCompile(request({ compile }))).resolves.toHaveProperty(
      'result.code',
      'compiled'
    );
  });

  test('clearCompileMemo removes the entries', async () => {
    await saveEntry();
    clearCompileMemo(stateDir);

    const compile = compiler();

    await memoizeCompile(request({ compile }));

    expect(compile).toHaveBeenCalledOnce();
  });
});

describe('the lock of the compile memo', () => {
  /** The number of a process that ran before and does not run now. */
  const stoppedProcess = (): string => String(spawnSync(process.execPath, ['--version']).pid);

  /** Makes the lock that a different process could hold. */
  async function lockEntry(
    ageInSeconds: number,
    owner = String(process.pid)
  ): Promise<{ finish: () => void }> {
    const file = await saveEntry();
    const entry = readFileSync(file);
    const lock = `${file}.lock`;
    const time = Date.now() / 1000 - ageInSeconds;

    rmSync(file);
    writeFileSync(lock, owner);
    utimesSync(lock, time, time);

    return {
      finish: () => {
        writeFileSync(file, entry);
        rmSync(lock);
      },
    };
  }

  // A busy system can stop a process for some seconds. An empty lock is a lock whose
  // process did not write its number yet.
  test.each([
    ['new', 0, undefined],
    ['some seconds old', 5, undefined],
    ['empty', 0, ''],
  ])('makes a loader wait for the entry when the lock is %s', async (_name, age, owner) => {
    const otherProcess = await lockEntry(age, owner);
    // This request throws if it compiles.
    const waiting = memoizeCompile(request());

    setTimeout(otherProcess.finish, 50);

    await expect(waiting).resolves.toHaveProperty('result.code', 'compiled');
  });

  test('stays in place while its loader is slow, so the module compiles one time', async () => {
    const compile = compiler();
    const dependenciesOf = vi.fn(async () => {
      const lock = readdirSync(memoDirectory()).find(name => name.endsWith('.lock'));

      if (lock !== undefined) {
        // The other loaders now see a lock that is some seconds old.
        const time = Date.now() / 1000 - 5;

        utimesSync(path.join(memoDirectory(), lock), time, time);
        await new Promise(resolve => {
          setTimeout(resolve, 50);
        });
      }

      return { key: 'same', files: [] };
    });

    await Promise.all(
      Array.from({ length: 4 }, () => memoizeCompile(request({ compile, dependenciesOf })))
    );

    expect(compile).toHaveBeenCalledOnce();
  });

  test('has the number of its process', async () => {
    const compile = vi.fn(() => {
      const [lock = ''] = readdirSync(memoDirectory());

      return resultOf(readFileSync(path.join(memoDirectory(), lock), 'utf8'));
    });

    await expect(memoizeCompile(request({ compile }))).resolves.toHaveProperty(
      'result.code',
      String(process.pid)
    );
  });

  // If the loader waited for the lifetime of the lock, this test would get no answer.
  test('is removed immediately when its process does not run', async () => {
    await lockEntry(0, stoppedProcess());

    const compile = compiler();

    await memoizeCompile(request({ compile }));

    expect(compile).toHaveBeenCalledOnce();
  });

  // The system refuses a signal to the process of a different user, which can still run.
  test('stays in place when its process belongs to a different user', async () => {
    const otherProcess = await lockEntry(0, '1');
    const kill = vi.spyOn(process, 'kill').mockImplementation(() => {
      throw Object.assign(new Error('kill EPERM'), { code: 'EPERM' });
    });

    onTestFinished(() => {
      kill.mockRestore();
    });

    // This request throws if it compiles.
    const waiting = memoizeCompile(request());

    setTimeout(otherProcess.finish, 50);
    await expect(waiting).resolves.toHaveProperty('result.code', 'compiled');
    expect(kill).toHaveBeenCalledWith(1, 0);
  });

  // The second age is the lock of a clock that was wrong.
  test.each([60, -86_400])('is removed when its age is %i seconds', async age => {
    await lockEntry(age);

    const compile = compiler();

    await memoizeCompile(request({ compile }));

    expect(compile).toHaveBeenCalledOnce();
    expect(readdirSync(memoDirectory())).toEqual([expect.stringMatching(/\.json$/)]);
  });
});
