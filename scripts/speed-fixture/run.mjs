#!/usr/bin/env node

/**
 * Makes the speed fixture, and measures it. See `README.md`.
 *
 *   pnpm speed:fixture generate --out <directory>
 *   pnpm speed:fixture measure --next 16.5.3
 */

import { existsSync, mkdtempSync, readdirSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { cpus, tmpdir, totalmem } from 'node:os';
import path from 'node:path';

import { chromium } from 'playwright';

import { writeProject } from '../turbopack-probes/lib/workspace.mjs';
import { createApplication } from './application.mjs';
import { installApplication } from './lib/install.mjs';
import { measureLegs, openApplication } from './lib/measure.mjs';
import { parseCommand } from './lib/options.mjs';
import { formatGate, formatReport } from './lib/report.mjs';
import { setupFiles } from './setup.mjs';

function writeApplication(dir, options) {
  const { files, ...application } = createApplication(options);

  writeProject(dir, { ...files, ...setupFiles });

  return application;
}

function generate(options) {
  const dir = path.resolve(options.out);

  // `writeProject` removes the directory first.
  if (existsSync(dir) && readdirSync(dir).length > 0) {
    throw new Error(`${dir} is not empty. Give a new directory.`);
  }

  const { routes } = writeApplication(dir, options);

  console.log(`${options.modules} StyleX modules in ${routes.length} routes are in ${dir}`);
}

/** Makes a temporary directory, and removes it at the exit. */
function createWorkDir(keep) {
  // Turbopack compares paths, so the path must have no link.
  const dir = realpathSync.native(mkdtempSync(path.join(tmpdir(), 'speed-fixture-')));

  // The `exit` event also occurs after an error and after Ctrl+C.
  process.once('exit', () => {
    if (keep) {
      console.log(`The application is in ${dir}`);
      return;
    }

    // An error in the removal must not hide the result.
    try {
      rmSync(dir, { recursive: true, force: true, maxRetries: 5 });
    } catch (error) {
      console.warn(`Could not remove ${dir}: ${error.message}`);
    }
  });

  return dir;
}

async function measure(options) {
  if (process.platform === 'win32') {
    throw new Error('The measurement does not run on Windows, because it needs the ps command.');
  }

  const root = path.join(createWorkDir(options.keep), 'workspace');
  const application = writeApplication(root, options);
  const install = await installApplication(root, options.version);
  const machine = [
    `next@${install.nextVersion}, react@${install.reactVersion}, Node.js ${process.versions.node}`,
    `${cpus()[0].model}, ${cpus().length} cores, ${Math.round(totalmem() / 2 ** 30)} GiB, ${process.platform}`,
    `${options.modules} modules, seed ${options.seed}, ${options.runs} runs`,
  ];

  console.log(machine.join('\n'));

  const browser = await chromium.launch();

  try {
    const runs = await measureLegs(
      openApplication({ install, browser, root, ...application }),
      options,
      {
        log: console.log,
        // Written after each run, so a command that stops keeps the first ones.
        save: results => {
          if (options.output === undefined) return;
          writeFileSync(options.output, `${JSON.stringify({ machine, runs: results }, null, 2)}\n`);
        },
      }
    );

    console.log(`\n${formatReport(runs)}`);

    // Runs on a busy machine are good for a test of the command, but not for a verdict.
    const gate = options.allowLoad ? undefined : formatGate(runs);

    if (gate !== undefined) console.log(`\n${gate}`);
  } finally {
    await browser.close();
  }
}

const COMMANDS = { generate, measure };
const options = parseCommand(process.argv.slice(2));

await COMMANDS[options.command](options);
