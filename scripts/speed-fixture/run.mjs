#!/usr/bin/env node

/**
 * Makes the speed fixture, and measures it. See `README.md`.
 *
 *   pnpm speed:fixture generate --out <directory>
 *   pnpm speed:fixture measure --next 16.5.3
 */

import { existsSync, readdirSync, writeFileSync } from 'node:fs';
import { cpus, totalmem } from 'node:os';
import path from 'node:path';

import { chromium } from 'playwright';

import { writeProject } from '../lib/project-files.mjs';
import { createWorkDir } from '../lib/work-dir.mjs';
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

async function measure(options) {
  if (process.platform === 'win32') {
    throw new Error('The measurement does not run on Windows, because it needs the ps command.');
  }

  const workDir = createWorkDir('speed-fixture-', {
    keep: options.keep,
    kept: 'The application is in',
  });
  const root = path.join(workDir, 'workspace');
  const application = writeApplication(root, options);
  const install = await installApplication(root, options.version);
  const machine = [
    `next@${install.nextVersion}, react@${install.reactVersion}, Node.js ${process.versions.node}`,
    `${cpus()[0].model}, ${cpus().length} cores, ${Math.round(totalmem() / 2 ** 30)} GiB, ${process.platform}`,
    `${options.modules} modules, ${options.tokenFiles} token files, seed ${options.seed}, ${options.runs} runs`,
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
