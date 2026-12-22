#!/usr/bin/env node

/**
 * Runs the Turbopack probes against one Next.js version. See `README.md`.
 *
 *   pnpm probe:turbopack --next 16.4.6 [--probe graph] [--runtime workerThreads]
 *
 * The exit code is 1 if a check fails or if a probe cannot finish.
 */

import { appendFileSync, mkdtempSync, realpathSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { chromium } from 'playwright';

import { probeGraph } from './graph-probe.mjs';
import { probeLedger } from './ledger-probe.mjs';
import { check } from './lib/checks.mjs';
import { parseOptions } from './lib/options.mjs';
import { formatMarkdown, formatText } from './lib/report.mjs';
import { installNext } from './lib/workspace.mjs';

const PROBES = {
  graph: probeGraph,
  async ledger(context, results) {
    const browser = await chromium.launch();

    try {
      await probeLedger({ ...context, browser }, results);
    } finally {
      await browser.close();
    }
  },
};

/**
 * A probe that cannot finish gets a failed check. The checks before it stay in
 * the report, and the other probes still run.
 */
async function runProbe(probe, context) {
  const results = [];

  try {
    await PROBES[probe](context, results);
  } catch (error) {
    results.push(check('the probe finishes', false, error.stack));
  }

  return results;
}

const options = parseOptions(process.argv.slice(2), Object.keys(PROBES));

// Turbopack compares paths. The native call removes links, and on Windows it also
// expands a short name such as `RUNNER~1`.
const workDir = realpathSync.native(mkdtempSync(path.join(tmpdir(), 'turbopack-probes-')));

// The `exit` event also occurs after an error and after Ctrl+C. An error in the
// removal must not hide the result of the probes.
process.once('exit', () => {
  if (options.keep) {
    console.log(`The projects and the logs are in ${workDir}`);
    return;
  }

  try {
    rmSync(workDir, { recursive: true, force: true, maxRetries: 5 });
  } catch (error) {
    console.warn(`Could not remove ${workDir}: ${error.message}`);
  }
});

// On GitHub, this prefix puts the line on the summary page of the run.
// Not a Turbo input: only the CI job sets it, and Turbo does not run this file.
// oxlint-disable-next-line turbo/no-undeclared-env-vars
const failurePrefix = process.env.GITHUB_ACTIONS ? '::error::' : 'FAIL ';

const install = await installNext(workDir, options.version);

console.log(`Node.js ${process.versions.node}, react@${install.reactVersion}\n`);

// One at a time: the ledger probe measures time.
for (const runtime of options.runtimes) {
  for (const probe of options.probes) {
    const results = await runProbe(probe, { install, runtime });
    const group = { version: install.nextVersion, probe, runtime, results };

    console.log(`${formatText(group)}\n`);
    // Written after each group, so a job that is stopped keeps the first ones.
    if (options.summary) appendFileSync(options.summary, formatMarkdown(group));

    for (const { title } of results.filter(({ passed }) => passed === false)) {
      console.error(`${failurePrefix}next@${group.version}, ${probe} probe, ${runtime}: ${title}`);
      process.exitCode = 1;
    }
  }
}
