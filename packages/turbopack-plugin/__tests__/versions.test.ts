import { writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

import { expect, test } from 'vitest';

import { hashSwcPlugins } from '../src/versions';
import { makeTemporaryDirectory } from './temporary-directory';

const compilerRequire = createRequire(require.resolve('@stylexswc/rs-compiler'));

// The version of SWC decides how a plugin runs and how its code is printed.
test('the hash of a SWC plugin changes with the version of SWC', () => {
  const projectDir = makeTemporaryDirectory('versions');
  const { version } = compilerRequire('@swc/core/package.json') as { version: string };
  const hashesWith = (swcVersion?: string): string[] | undefined =>
    hashSwcPlugins([['./macros.wasm', {}]], projectDir, swcVersion);

  writeFileSync(path.join(projectDir, 'macros.wasm'), 'plugin');

  expect(hashesWith('1.0.0')).not.toEqual(hashesWith('1.0.1'));
  // The default is the version that the compiler uses.
  expect(hashesWith()).toEqual(hashesWith(version));
  // SWC does not run if there is no plugin.
  expect(hashSwcPlugins([], projectDir)).toBeUndefined();
});
