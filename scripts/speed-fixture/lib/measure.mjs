/** Runs each scenario for each leg, and only accepts runs on a quiet machine. */

import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';

import { editLogic, editMarkerOf, editModule } from '../application.mjs';
import { measureBuild } from './build.mjs';
import { measureDev } from './dev.mjs';
import { startMonitor } from './monitor.mjs';

/**
 * The part of all CPU cores that other programs can use. An open desktop uses
 * about 10%.
 */
const MAX_OTHER_LOAD = 0.2;

const IDLE_CHECK_MS = 5_000;
const IDLE_RETRY_MS = 30_000;

/** The number of runs under load that are discarded before the command stops. */
const MAX_DISCARDED = 10;

const SCENARIOS = { build: measureBuild, dev: measureDev };

const percent = share => `${(share * 100).toFixed(0)}%`;

/**
 * The application on the disk. `edit` writes a new marker in one component, and
 * `markers` has the markers that a complete sheet has at this time. `editLogic` changes the
 * code of the same component, and no style. Both return the new value.
 */
export function openApplication({ install, browser, root, routes, edited }) {
  const file = path.join(root, edited.file);
  let marker = edited.marker;
  let edits = 0;
  let logicEdits = 0;

  const change = apply => writeFileSync(file, apply(readFileSync(file, 'utf8')));
  const current = markers => markers.map(item => (item === edited.marker ? marker : item));

  return {
    install,
    browser,
    appDir: install.appDir,
    routePaths: routes.map(route => route.path),
    markers: () => routes.flatMap(route => current(route.markers)),
    // `edited` is in the first route.
    route: { path: routes[0].path, markers: () => current(routes[0].markers) },
    edit() {
      const newMarker = editMarkerOf(edits);

      change(text => editModule(text, marker, newMarker));
      marker = newMarker;
      edits += 1;

      return marker;
    },
    editLogic() {
      logicEdits += 1;
      change(text => editLogic(text, logicEdits));

      return logicEdits;
    },
  };
}

async function waitForIdle(maxLoad, log) {
  for (;;) {
    const monitor = startMonitor();

    await sleep(IDLE_CHECK_MS);

    const load = await monitor.stop();

    if (load <= maxLoad) return;

    log(`Other programs use ${percent(load)} of the CPU. The next run waits for them.`);
    await sleep(IDLE_RETRY_MS);
  }
}

/** Runs one scenario until a run has no other heavy program beside it. */
async function runQuietly(application, { scenario, leg, maxLoad }, log) {
  for (let discarded = 0; discarded <= MAX_DISCARDED; discarded += 1) {
    await waitForIdle(maxLoad, log);

    const monitor = startMonitor();
    let values;
    let otherLoad;

    try {
      values = await SCENARIOS[scenario](application, leg, monitor);
    } finally {
      otherLoad = await monitor.stop();
    }

    if (otherLoad <= maxLoad) return { scenario, leg, values, otherLoad, discarded };

    log(`${scenario}, ${leg}: discarded, other programs used ${percent(otherLoad)} of the CPU.`);
  }

  throw new Error(`The machine was busy in ${MAX_DISCARDED + 1} runs of ${scenario}, ${leg}.`);
}

/**
 * Measures each leg `runs` times. The legs take turns, and the first leg of one
 * run is the last leg of the next run. A slow change of the machine, such as
 * its temperature, thus has the same effect on each one.
 */
export async function measureLegs(application, { legs, runs, allowLoad }, { log, save }) {
  const maxLoad = allowLoad ? Infinity : MAX_OTHER_LOAD;
  const results = [];

  // Shows a wrong path now, and not after the first run.
  save(results);

  // Run 0 is not counted. After the install, the system reads and checks each
  // new file for the first time.
  for (let run = 0; run <= runs; run += 1) {
    const order = run % 2 === 0 ? legs : legs.toReversed();

    for (const scenario of Object.keys(SCENARIOS)) {
      for (const leg of order) {
        const result = await runQuietly(application, { scenario, leg, maxLoad }, log);

        log(`${run}/${runs} ${scenario}, ${leg}: ${JSON.stringify(result.values)}`);
        if (run === 0) continue;

        results.push({ run, ...result });
        save(results);
      }
    }
  }

  return results;
}
