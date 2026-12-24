/**
 * What the options of each loader say about the code that makes a result. This file loads no
 * compiler, because a Next.js config reads it.
 */

import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

import type { StyleXOptions } from '@stylexswc/rs-compiler';

import type { LoaderVersions } from './types';

const versionIn = (manifest: string): string =>
  // A JSON import of a workspace package would add its files to this build.
  // oxlint-disable-next-line typescript/no-require-imports
  (require(manifest) as { version: string }).version;

/** The version of this package, and of the compiler that its loaders run. */
export const loaderVersions = (): Required<LoaderVersions> => ({
  pluginVersion: versionIn('../package.json'),
  compilerVersion: versionIn('@stylexswc/rs-compiler/package.json'),
});

/**
 * Makes a hash of the file of each SWC plugin. SWC searches for a plugin from the directory
 * of the project.
 *
 * @returns `undefined` if there is no plugin, or if one of them is not found. The loader
 *   then reports the error with the name of the plugin.
 */
export function hashSwcPlugins(
  plugins: StyleXOptions['swcPlugins'],
  projectDir: string
): string[] | undefined {
  if (!plugins?.length) {
    return undefined;
  }

  try {
    return plugins.map(([name]) =>
      createHash('sha256')
        .update(readFileSync(require.resolve(name, { paths: [projectDir] })))
        .digest('hex')
    );
  } catch {
    return undefined;
  }
}
