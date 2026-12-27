import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';

import type { StyleXTransformResult } from '@stylexswc/rs-compiler';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

import { memoizeCompile } from '../src/compile-memo';
import type { MemoRequest } from '../src/compile-memo';

// Counts the reads, which a spy on the module of Node.js cannot do.
vi.mock('node:fs', async importOriginal => {
  const fs = await importOriginal<typeof import('node:fs')>();

  return { ...fs, readFileSync: vi.fn(fs.readFileSync) };
});

let stateDir: string;

beforeEach(() => {
  stateDir = mkdtempSync(path.join(tmpdir(), 'stylex-memo-wait-'));
  vi.mocked(readFileSync).mockClear();
});

afterEach(() => {
  rmSync(stateDir, { recursive: true, force: true });
});

const memoDirectory = (): string => path.join(stateDir, 'cache', 'stylexswc', 'compile');

const resultOf = (code: string): StyleXTransformResult => ({ code, metadata: { stylex: [] } });

const request = (inputs: string, code: string): MemoRequest<string[]> => ({
  stateDir,
  file: '/project/a.js',
  inputs,
  dependenciesOf: () => Promise.resolve({ key: 'same', files: [] }),
  compile: vi.fn(() => resultOf(code)),
});

/** Saves the entry of the old source, which has eight megabytes of code, and gives its path. */
async function saveOldEntry(): Promise<string> {
  await memoizeCompile(request('old', 'a'.repeat(8 * 2 ** 20)));

  const [name = ''] = readdirSync(memoDirectory());

  return path.join(memoDirectory(), name);
}

const readsOf = (file: string): number =>
  vi.mocked(readFileSync).mock.calls.filter(([read]) => read === file).length;

describe('a loader that waits for the lock of the compile memo', () => {
  // An edit in dev leaves the entry of the old source, which can have megabytes of code.
  test('reads an entry of other inputs one time, not at each poll', async () => {
    const entry = await saveOldEntry();
    const lock = `${entry}.lock`;

    // This process runs, so the lock stays.
    writeFileSync(lock, String(process.pid));
    vi.mocked(readFileSync).mockClear();

    const waiting = request('new', 'new code');
    const result = memoizeCompile(waiting);

    // Many polls.
    await wait(200);
    expect(waiting.compile).not.toHaveBeenCalled();
    expect(readsOf(entry)).toBe(1);

    rmSync(lock);
    await expect(result).resolves.toHaveProperty('result.code', 'new code');
    expect(waiting.compile).toHaveBeenCalledOnce();
  });

  // The search for the files is a message to Turbopack.
  test('compares an entry of the same inputs one time, if a token file has a new name', async () => {
    const entry = await saveOldEntry();
    const lock = `${entry}.lock`;

    writeFileSync(lock, String(process.pid));
    vi.mocked(readFileSync).mockClear();

    const dependenciesOf = vi.fn(() => Promise.resolve({ key: 'renamed', files: [] }));
    const waiting = { ...request('old', 'new code'), dependenciesOf };
    const result = memoizeCompile(waiting);

    await wait(200);
    expect(readsOf(entry)).toBe(1);
    expect(dependenciesOf).toHaveBeenCalledOnce();

    rmSync(lock);
    await expect(result).resolves.toHaveProperty('result.code', 'new code');
    expect(waiting.compile).toHaveBeenCalledOnce();
  });

  test('gets the result of the owner without a compile', async () => {
    const entry = await saveOldEntry();
    const lock = `${entry}.lock`;

    writeFileSync(lock, String(process.pid));

    const waiting = request('new', 'not used');
    const result = memoizeCompile(waiting);

    await wait(50);

    // A second memo makes the entry that the owner of the lock writes.
    const owner = mkdtempSync(path.join(tmpdir(), 'stylex-memo-owner-'));

    try {
      await memoizeCompile({ ...request('new', 'from the owner'), stateDir: owner });

      const [name = ''] = readdirSync(path.join(owner, 'cache', 'stylexswc', 'compile'));

      writeFileSync(
        entry,
        readFileSync(path.join(owner, 'cache', 'stylexswc', 'compile', name), 'utf8')
      );
    } finally {
      rmSync(owner, { recursive: true, force: true });
    }

    await expect(result).resolves.toHaveProperty('result.code', 'from the owner');
    expect(waiting.compile).not.toHaveBeenCalled();
    rmSync(lock);
  });
});
