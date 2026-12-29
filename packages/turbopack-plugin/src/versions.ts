/**
 * What the options of each loader say about the code that makes a result. This file loads no
 * compiler, because a Next.js config reads it.
 */

import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

import { SWC_PLUGIN_RECORD } from '@stylexswc/plugin-shared/constants';
import type { StyleXOptions } from '@stylexswc/rs-compiler';

import { createGeneratedDirectory, ignoreDiskError, writeGeneratedFile } from './generated-files';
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

/** The version of the SWC that the compiler uses for the plugins, or `undefined` if it is absent. */
function installedSwcVersion(): string | undefined {
  // The compiler can find a different SWC than this package.
  const compilerRequire = createRequire(require.resolve('@stylexswc/rs-compiler/package.json'));

  try {
    return (compilerRequire('@swc/core/package.json') as { version: string }).version;
  } catch {
    // The compiler gives the error, which tells the user what to install.
    return undefined;
  }
}

/**
 * Makes a hash of the file of each SWC plugin and of the version of SWC, which runs the plugin
 * and prints the code. SWC searches for a plugin from the directory of the project.
 *
 * @returns `undefined` if there is no plugin, or if one of them is not found. The loader
 *   then reports the error with the name of the plugin.
 */
export function hashSwcPlugins(
  plugins: StyleXOptions['swcPlugins'],
  projectDir: string,
  swcVersion?: string
): string[] | undefined {
  if (!plugins?.length) {
    return undefined;
  }

  const version = swcVersion ?? installedSwcVersion() ?? '';

  try {
    return plugins.map(([name]) =>
      createHash('sha256')
        .update(`${version}\n`)
        .update(readFileSync(require.resolve(name, { paths: [projectDir] })))
        .digest('hex')
    );
  } catch {
    return undefined;
  }
}

/** Writes the hashes into the file that the PostCSS plugin watches. */
export function recordSwcPlugins(hashes: readonly string[], projectDir: string): void {
  // `next start` also loads the config, and its disk can be read-only.
  ignoreDiskError(() => {
    createGeneratedDirectory(projectDir);
    writeGeneratedFile(path.join(projectDir, SWC_PLUGIN_RECORD), hashes.join('\n'));
  });
}
