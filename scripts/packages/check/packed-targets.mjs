#!/usr/bin/env node
/**
 * Fails if the package in the current directory does not ship a file that its
 * `package.json` names. A test uses the files on the disk, so it does not see an
 * error in `files` or in `exports`.
 */

import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

import { failWithErrors } from '../../../.github/scripts/lib/ci.mjs';

/** The fields of a manifest that name files of the package. */
const ENTRY_FIELDS = ['main', 'module', 'types', 'typings', 'bin', 'exports'];

/** Lists each file name below a field, with its place. `null` closes a subpath. */
function targetsOf(value, place) {
  if (typeof value === 'string') return [{ place, target: value }];

  return Object.entries(value ?? {}).flatMap(([key, nested]) =>
    targetsOf(nested, `${place} > ${key}`)
  );
}

/** A `*` in a target stands for text that can have a `/`. */
function isShipped(target, files) {
  const file = target.replace(/^\.\//, '');

  if (!file.includes('*')) return files.includes(file);

  const pattern = new RegExp(`^${file.split('*').map(RegExp.escape).join('.*')}$`);

  return files.some(name => pattern.test(name));
}

/**
 * The entries of a manifest whose file is not in the package.
 *
 * @param {Record<string, unknown>} manifest
 * @param {string[]} files The paths in the package, with no `./` at the start.
 */
export const absentTargets = (manifest, files) =>
  ENTRY_FIELDS.flatMap(field => targetsOf(manifest[field], field))
    .filter(({ target }) => !isShipped(target, files))
    .map(({ place, target }) => `${place}: ${target}`);

/**
 * The paths that the publish would ship. The scripts of the package do not run.
 * `npm pack` gives the same list, but it reads all of `node_modules` first and is
 * approximately five times slower.
 */
function packedFiles() {
  const args = ['pack', '--dry-run', '--json', '--config.ignore-scripts=true'];
  const output = execFileSync('pnpm', args, {
    encoding: 'utf8',
    // On Windows, `pnpm` is a `.cmd` file and only a shell can start it.
    shell: process.platform === 'win32',
  });

  return JSON.parse(output).files.map(({ path }) => path);
}

if (import.meta.main) {
  const manifest = JSON.parse(readFileSync('package.json', 'utf8'));
  const absent = manifest.private ? [] : absentTargets(manifest, packedFiles());

  if (absent.length > 0) {
    failWithErrors(
      `${manifest.name} does not ship these files that its package.json names:`,
      absent
    );
  }
}
