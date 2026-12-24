/** The directory outside the repository that holds Next.js and the fixtures. */

import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import { run } from './process.mjs';

const LOADERS = path.join(import.meta.dirname, '..', 'loaders');

const INSTALL_TIMEOUT_MS = 180_000;

/**
 * The generated settings of the install. They make the directory its own pnpm
 * workspace root. The release age is the one of this repository, because the
 * install has no lockfile. A dist-tag can thus give a version that is some days
 * old.
 */
const WORKSPACE_SETTINGS = 'packages: []\nminimumReleaseAge: 4320\n';

/**
 * Installs one Next.js version in `root`.
 *
 * The install is outside the repository, so the catalog and the lockfile of the
 * repository do not decide the version under test.
 *
 * @param {string} root An empty directory. It becomes the Turbopack root.
 * @param {string} version An exact version or a dist-tag, for example `canary`.
 */
export async function installNext(root, version) {
  writeFileSync(path.join(root, 'package.json'), '{ "private": true }\n');
  writeFileSync(path.join(root, 'pnpm-workspace.yaml'), WORKSPACE_SETTINGS);

  const { code, output } = await run(
    'pnpm',
    ['add', `next@${version}`, 'react@19', 'react-dom@19'],
    // On Windows, `pnpm` is a `.cmd` file and only a shell can start it. No
    // argument needs a quote: `parseOptions` limits the version to safe text.
    { cwd: root, shell: process.platform === 'win32', timeoutMs: INSTALL_TIMEOUT_MS }
  );

  if (code !== 0) throw new Error(`Could not install next@${version}.\n${output}`);

  // Turbopack resolves a loader from its root. On Windows, the repository and
  // the temporary directory can be on different drives, and no relative path
  // goes from one to the other.
  cpSync(LOADERS, loadersDir(root), { recursive: true });

  const packageDir = name => path.join(root, 'node_modules', name);
  const versionOf = name =>
    JSON.parse(readFileSync(path.join(packageDir(name), 'package.json'), 'utf8')).version;

  return {
    root,
    nextVersion: versionOf('next'),
    reactVersion: versionOf('react'),
    nextBin: path.join(packageDir('next'), 'dist', 'bin', 'next'),
  };
}

/** The copy of the probe loaders below a Turbopack root. */
export const loadersDir = root => path.join(root, 'loaders');

/** The directory of one fixture project, below the install that it uses. */
export function projectDir(install, name) {
  return path.join(install.root, 'fixtures', name);
}

/**
 * Writes a fixture project, and removes an older project in the same directory.
 *
 * @param {string} dir
 * @param {Record<string, string>} files File text by path, with `/` separators.
 */
export function writeProject(dir, files) {
  // Windows can keep a file of a stopped server open for a moment.
  rmSync(dir, { recursive: true, force: true, maxRetries: 5 });

  writeFiles(dir, files);
}

/**
 * Writes files into a project that exists.
 *
 * @param {string} dir
 * @param {Record<string, string>} files File text by path, with `/` separators.
 */
export function writeFiles(dir, files) {
  for (const [file, text] of Object.entries(files)) {
    const target = path.join(dir, ...file.split('/'));

    mkdirSync(path.dirname(target), { recursive: true });
    writeFileSync(target, text);
  }
}
