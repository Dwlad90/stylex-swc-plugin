import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { afterEach, beforeEach, expect, test } from 'vitest';

import { writeFileAtomic } from '../src/generated-files';

let directory: string;

beforeEach(() => {
  directory = mkdtempSync(path.join(tmpdir(), 'stylex-generated-'));
});

afterEach(() => {
  rmSync(directory, { recursive: true, force: true });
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
