import { spawnSync } from 'node:child_process';
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  utimesSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import type { StyleXTransformResult } from '@stylexswc/rs-compiler';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

import { clearCompileMemo, memoizeCompile } from '../src/compile-memo';
import type { MemoRequest } from '../src/compile-memo';

let distDir: string;

beforeEach(() => {
  distDir = mkdtempSync(path.join(tmpdir(), 'stylex-memo-'));
});

afterEach(() => {
  rmSync(distDir, { recursive: true, force: true });
});

const memoDirectory = (): string => path.join(distDir, 'cache', 'stylexswc', 'compile');

const resultOf = (code: string): StyleXTransformResult => ({
  code,
  metadata: { stylex: [] },
  imports: ['./a'],
});

const compiler = (code = 'compiled') => vi.fn(() => resultOf(code));

const request = (changes: Partial<MemoRequest> = {}): MemoRequest => ({
  distDir,
  file: '/project/a.js',
  inputs: 'source',
  dependenciesOf: () => Promise.resolve('same'),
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
    expect(new Set(results.map(({ code }) => code))).toEqual(new Set(['compiled']));
  });

  test.each<[string, Partial<MemoRequest>]>([
    ['input', { inputs: 'new' }],
    ['file', { file: '/project/b.js' }],
    ['token file or package', { dependenciesOf: () => Promise.resolve('new') }],
  ])('compiles again for a new %s', async (_name, changes) => {
    await saveEntry();

    const compile = compiler('again');

    await expect(memoizeCompile(request({ ...changes, compile }))).resolves.toHaveProperty(
      'code',
      'again'
    );
    await expect(memoizeCompile(request(changes))).resolves.toHaveProperty('code', 'again');
  });

  test('keeps one file for a module after many edits, and no lock', async () => {
    for (let edit = 0; edit < 20; edit += 1) {
      await memoizeCompile(request({ inputs: edit, compile: compiler() }));
    }

    expect(readdirSync(memoDirectory())).toEqual([expect.stringMatching(/^[0-9a-f]{64}\.json$/)]);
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

    expect((await memoizeCompile(request())).imports).toBeUndefined();
  });

  test('keeps a result of many megabytes', async () => {
    const code = 'x\u2028"'.repeat(2_000_000);

    await memoizeCompile(request({ compile: compiler(code) }));

    expect((await memoizeCompile(request())).code === code).toBe(true);
  });

  test.each(['', '{"source":', 'null', '[]', '{"source":"a","dependencies":"","result":null}'])(
    'compiles again when the entry is damaged: %s',
    async text => {
      writeFileSync(await saveEntry(), text);

      const compile = compiler('again');

      await memoizeCompile(request({ compile }));

      expect(compile).toHaveBeenCalledOnce();
      await expect(memoizeCompile(request())).resolves.toHaveProperty('code', 'again');
    }
  );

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
    writeFileSync(path.join(distDir, 'cache'), 'a file has the name of the directory');

    const compile = compiler();

    const dependenciesOf = vi.fn(() => Promise.resolve('same'));

    await expect(memoizeCompile(request({ compile, dependenciesOf }))).resolves.toHaveProperty(
      'code',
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

    await expect(memoizeCompile(request({ compile }))).resolves.toHaveProperty('code', 'compiled');
  });

  test('clearCompileMemo removes the entries', async () => {
    await saveEntry();
    clearCompileMemo(distDir);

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

    await expect(waiting).resolves.toHaveProperty('code', 'compiled');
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

      return 'same';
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
      'code',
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

  // The second age is the lock of a clock that was wrong.
  test.each([60, -86_400])('is removed when its age is %i seconds', async age => {
    await lockEntry(age);

    const compile = compiler();

    await memoizeCompile(request({ compile }));

    expect(compile).toHaveBeenCalledOnce();
    expect(readdirSync(memoDirectory())).toEqual([expect.stringMatching(/\.json$/)]);
  });
});
