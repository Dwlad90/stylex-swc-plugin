import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

import { hashOf, ignoreDiskError, writeFileAtomic } from '../src/generated-files';

const locks = vi.hoisted(() => ({ code: '', left: 0 }));

// Only Windows refuses to replace a file that a different process has open.
vi.mock('node:fs', async importOriginal => {
  const fs = await importOriginal<typeof import('node:fs')>();

  return {
    ...fs,
    renameSync: (from: string, to: string) => {
      if (locks.left > 0) {
        locks.left -= 1;
        throw Object.assign(new Error(`${locks.code}: rename`), { code: locks.code });
      }

      fs.renameSync(from, to);
    },
  };
});

let directory: string;

beforeEach(() => {
  directory = mkdtempSync(path.join(tmpdir(), 'stylex-generated-'));
});

afterEach(() => {
  locks.left = 0;
  vi.restoreAllMocks();
  rmSync(directory, { recursive: true, force: true });
});

// JSON writes each regular expression as `{}`.
test('the hash of a value changes with a regular expression in it', () => {
  const hashes = [/a/, /b/, /a/i, {}].map(pattern => hashOf({ include: [pattern] }));

  expect(new Set(hashes).size).toBe(hashes.length);
  expect(hashOf({ include: [/a/] })).toBe(hashes[0]);
});

test('a change that the disk refuses does not stop the build', () => {
  const file = path.join(directory, 'file');

  ignoreDiskError(() => {
    writeFileAtomic(path.join(directory, 'absent', 'file'), 'text');
  });
  ignoreDiskError(() => {
    writeFileAtomic(file, 'text');
  });

  expect(readFileSync(file, 'utf8')).toBe('text');
});

test('a write replaces the file and leaves no temporary file', () => {
  const file = path.join(directory, 'file');

  writeFileAtomic(file, 'first');
  writeFileAtomic(file, 'second');

  expect(readFileSync(file, 'utf8')).toBe('second');
  expect(readdirSync(directory)).toEqual(['file']);
});

test('a write that fails gives the error and leaves no temporary file', () => {
  const file = path.join(directory, 'file');

  // A file cannot replace a directory, so only the rename fails.
  mkdirSync(path.join(file, 'content'), { recursive: true });

  expect(() => {
    writeFileAtomic(file, 'text');
  }).toThrow(/rename/);
  expect(readdirSync(directory)).toEqual(['file']);
});

describe('a file that a different process has open', () => {
  const write = (platform: NodeJS.Platform, code: string, failures: number) => {
    vi.spyOn(process, 'platform', 'get').mockReturnValue(platform);
    Object.assign(locks, { code, left: failures });
    writeFileAtomic(path.join(directory, 'file'), 'text');
  };

  test.each(['EPERM', 'EACCES', 'EBUSY'])('is replaced on Windows after %s', code => {
    write('win32', code, 3);

    expect(readFileSync(path.join(directory, 'file'), 'utf8')).toBe('text');
    expect(readdirSync(directory)).toEqual(['file']);
  });

  test.each([
    ['win32', 'ENOSPC', 1],
    ['linux', 'EPERM', 1],
    ['win32', 'EPERM', Infinity],
  ] as const)('gives the error on %s after %s, %d times', (platform, code, failures) => {
    expect(() => {
      write(platform, code, failures);
    }).toThrow(code);
    expect(readdirSync(directory)).toEqual([]);
  });
});
