/** Installs the application outside the repository, with the packages of this branch. */

import { copyFileSync, globSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import { run } from '../../turbopack-probes/lib/process.mjs';

const REPOSITORY = path.join(import.meta.dirname, '..', '..', '..');
const COMPILER = path.join(REPOSITORY, 'crates', 'stylex-rs-compiler');
const COMPILER_NAME = '@stylexswc/rs-compiler';

/** The packages that the two setups load, and the packages that these need. */
const PACKAGE_DIRS = {
  [COMPILER_NAME]: COMPILER,
  ...Object.fromEntries(
    [
      'nextjs-plugin',
      'plugin-shared',
      'postcss-plugin',
      'rspack-plugin',
      'turbopack-plugin',
      'webpack-plugin',
    ].map(name => [`@stylexswc/${name}`, path.join(REPOSITORY, 'packages', name)])
  ),
};

const COMMAND_TIMEOUT_MS = 300_000;

const versionOf = dir => JSON.parse(readFileSync(path.join(dir, 'package.json'), 'utf8')).version;

async function pnpm(args, cwd) {
  const { code, output } = await run('pnpm', args, { cwd, timeoutMs: COMMAND_TIMEOUT_MS });

  if (code !== 0) throw new Error(`pnpm ${args[0]} failed in ${cwd}.\n${output}`);
}

/** The addon of this machine. The package of the compiler does not contain it. */
function findAddons() {
  const addons = globSync('dist/*.node', { cwd: COMPILER });

  if (addons.length === 0) {
    throw new Error('The compiler has no built addon. Run "pnpm build" first.');
  }

  return addons;
}

/**
 * Packs our packages as the publish does, and installs them with Next.js. The
 * fixture then measures what a user gets, and no other file of the repository
 * has an effect on the time.
 *
 * @param {string} root The directory that has the files of the application.
 * @param {string} version A version of Next.js, or a dist-tag.
 */
export async function installApplication(root, version) {
  const addons = findAddons();
  const tarballs = path.join(root, 'tarballs');
  const packed = {};

  mkdirSync(tarballs);

  for (const [name, dir] of Object.entries(PACKAGE_DIRS)) {
    const file = path.join(tarballs, `${path.basename(name)}.tgz`);

    await pnpm(['pack', '--out', file], dir);
    packed[name] = `file:${file}`;
  }

  // The repository root has no StyleX. This is the version that the examples use.
  const stylex = path.join(REPOSITORY, 'apps/nextjs-example/node_modules/@stylexjs/stylex');

  writeFileSync(
    path.join(root, 'package.json'),
    JSON.stringify({
      private: true,
      dependencies: {
        ...packed,
        '@stylexjs/stylex': versionOf(stylex),
        '@types/node': '24',
        '@types/react': '19',
        next: version,
        react: '19',
        'react-dom': '19',
        typescript: '5',
      },
    })
  );
  // JSON is also YAML. The overrides make our packages use each other from the
  // tarballs, and not from the registry.
  writeFileSync(
    path.join(root, 'pnpm-workspace.yaml'),
    JSON.stringify({
      packages: ['app', 'packages/*'],
      minimumReleaseAge: 4320,
      // pnpm stops for a build script that has no decision. This one only
      // checks that the binary package is there.
      allowBuilds: { '@swc/core': false },
      overrides: packed,
    })
  );

  await pnpm(['install'], root);

  const packageDir = name => path.join(root, 'node_modules', name);

  for (const addon of addons) {
    copyFileSync(path.join(COMPILER, addon), path.join(packageDir(COMPILER_NAME), addon));
  }

  return {
    appDir: path.join(root, 'app'),
    nextVersion: versionOf(packageDir('next')),
    reactVersion: versionOf(packageDir('react')),
    nextBin: path.join(packageDir('next'), 'dist', 'bin', 'next'),
  };
}
