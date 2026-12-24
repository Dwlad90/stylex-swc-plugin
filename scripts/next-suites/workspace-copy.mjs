/** The copy of the workspace that has a different version of Next.js. */

import { execFileSync } from 'node:child_process';
import { cpSync, globSync, lstatSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const SETTINGS = 'pnpm-workspace.yaml';

/** The packages of the catalog that must have the version of Next.js. */
const NEXT_PACKAGES = ['next', 'next-rspack'];

/**
 * Sets the version of Next.js in the `frameworks` catalog. The range in the
 * `peers` catalog stays, because it is the range that users see.
 *
 * @param {string} settings The text of `pnpm-workspace.yaml`.
 * @param {string} version An exact version or a dist-tag.
 */
export function withNextVersion(settings, version) {
  const [catalog = ''] = /^ {2}frameworks:\n(?: {4}.*\n)*/m.exec(settings) ?? [];

  const changed = NEXT_PACKAGES.reduce((text, name) => {
    const entry = new RegExp(`^( {4}'${name}': ).*$`, 'm');

    if (!entry.test(text)) throw new Error(`The frameworks catalog has no entry for ${name}.`);

    return text.replace(entry, `$1'${version}'`);
  }, catalog);

  return settings.replace(catalog, () => changed);
}

/** Copies the listed files. A link stays a link, and an absent file is ignored. */
export function copyFiles(source, target, files) {
  for (const file of files) {
    const from = path.join(source, file);

    // `git ls-files` also lists a file that is deleted and not yet committed.
    if (lstatSync(from, { throwIfNoEntry: false }) === undefined) continue;

    cpSync(from, path.join(target, file), { recursive: true, verbatimSymlinks: true });
  }
}

/** The files that git knows or could add. This includes work that is not committed. */
const sourceFiles = root =>
  execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], {
    cwd: root,
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
  })
    .split('\0')
    .filter(Boolean);

/**
 * Copies the source files and the built packages, and sets the version of Next.js.
 * It does not copy `node_modules`.
 */
export function copyWorkspace(root, target, version) {
  copyFiles(root, target, sourceFiles(root));
  copyFiles(root, target, globSync('{packages,crates}/*/dist', { cwd: root }));

  const settings = path.join(target, SETTINGS);

  writeFileSync(settings, withNextVersion(readFileSync(settings, 'utf8'), version));
}
