#!/usr/bin/env node

/**
 * Runs the suites of `@stylexswc/nextjs-plugin` on one Next.js version.
 *
 *   pnpm test:next-version --next latest [--suite test:browser] [--keep]
 *
 * The run uses a copy of the workspace, so the catalog and the lockfile of this
 * checkout do not change. Turbopack must find Next.js below its root, so a link to
 * a different install does not work. The exit code is 1 if a suite fails.
 */

import { mkdtempSync, readFileSync, realpathSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { run } from '../turbopack-probes/lib/process.mjs';
import { parseOptions } from './options.mjs';
import { copyWorkspace } from './workspace-copy.mjs';

const REPOSITORY = path.join(import.meta.dirname, '..', '..');

const STEP_TIMEOUT_MS = 30 * 60_000;

/** Runs pnpm, shows its output, and tells if it passed. */
async function pnpm(args, cwd) {
  console.log(`\n$ pnpm ${args.join(' ')}`);

  const { code, timedOut } = await run('pnpm', args, {
    cwd,
    stdio: ['ignore', 'inherit', 'inherit'],
    timeoutMs: STEP_TIMEOUT_MS,
  });

  if (timedOut) console.error(`The command was stopped after ${STEP_TIMEOUT_MS / 60_000} minutes.`);

  return code === 0;
}

async function mustPass(args, cwd) {
  if (!(await pnpm(args, cwd))) throw new Error(`"pnpm ${args.join(' ')}" failed.`);
}

const options = parseOptions(process.argv.slice(2));

// The suites load the built packages.
await mustPass(['run', 'build', '--filter=@stylexswc/nextjs-plugin...'], REPOSITORY);

const workspace = realpathSync(mkdtempSync(path.join(tmpdir(), 'next-suites-')));

// The `exit` event also occurs after an error and after Ctrl+C.
process.once('exit', () => {
  if (options.keep) console.log(`The copy of the workspace is in ${workspace}`);
  else rmSync(workspace, { recursive: true, force: true, maxRetries: 5 });
});

copyWorkspace(REPOSITORY, workspace, options.version);

// The full workspace: with a filter, pnpm does not link all the packages that the
// suites need. The install scripts are for the git hooks and for tools not used here.
await mustPass(['install', '--no-frozen-lockfile', '--ignore-scripts'], workspace);

const plugin = path.join(workspace, 'packages', 'nextjs-plugin');
const { version } = JSON.parse(
  readFileSync(path.join(plugin, 'node_modules', 'next', 'package.json'), 'utf8')
);

console.log(`\nThe suites run on next@${version}`);

for (const suite of options.suites) {
  if (!(await pnpm(['run', suite], plugin))) {
    console.error(`FAIL next@${version}: ${suite}`);
    process.exitCode = 1;
  }
}
