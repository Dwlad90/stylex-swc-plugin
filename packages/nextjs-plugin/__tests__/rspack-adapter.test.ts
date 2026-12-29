import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { afterEach, beforeEach, expect, test } from 'vitest';

let project: string;

beforeEach(() => {
  project = mkdtempSync(path.join(tmpdir(), 'stylex-adapter-'));
});

afterEach(() => {
  rmSync(project, { recursive: true, force: true });
});

/**
 * Uses the built `/rspack` entry in a new process, and gives its error. Node.js searches for
 * the adapter only in `project`, as if the entry was installed there.
 */
function errorOfEntry(): { message?: string; causeCode?: string } {
  const script = `
    const Module = require('node:module');
    const resolve = Module._resolveFilename;

    Module._resolveFilename = (request, parent, isMain, options) =>
      request === 'next-rspack'
        ? resolve(request, parent, isMain, { paths: [${JSON.stringify(project)}] })
        : resolve(request, parent, isMain, options);

    let result = {};

    try {
      require('../dist/rspack')()({});
    } catch (error) {
      result = { message: error.message, causeCode: error.cause?.code };
    }

    process.stdout.write(JSON.stringify(result));
  `;

  return JSON.parse(
    execFileSync(process.execPath, ['-e', script], {
      cwd: __dirname,
      encoding: 'utf8',
      // pnpm puts its own directory of packages in `NODE_PATH`.
      env: { ...process.env, NODE_PATH: '', NEXT_RSPACK: 'true' },
    })
  ) as { message?: string; causeCode?: string };
}

function installAdapter(source: string): void {
  const directory = path.join(project, 'node_modules', 'next-rspack');

  mkdirSync(directory, { recursive: true });
  writeFileSync(path.join(directory, 'index.js'), source);
}

test('names the remedy when the adapter is not installed, and keeps the error of Node.js', () => {
  const { message, causeCode } = errorOfEntry();

  expect(message).toContain('Install `next-rspack` in the version of your Next.js');
  expect(causeCode).toBe('MODULE_NOT_FOUND');
});

test.each([
  ['a missing dependency', "require('absent-core');", "Cannot find module 'absent-core'"],
  ['an error of its own', "throw new Error('broken binding');", 'broken binding'],
])('does not hide %s of an installed adapter', (_name, source, message) => {
  installAdapter(source);

  expect(errorOfEntry().message).toContain(message);
});

test('uses an installed adapter', () => {
  installAdapter('module.exports = config => config;');

  expect(errorOfEntry()).toEqual({});
});
