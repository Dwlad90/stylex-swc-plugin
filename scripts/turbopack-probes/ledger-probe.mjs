/** Ledger transport probe: a ledger and a change stamp, in `next dev`. */

import { existsSync, globSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';

import {
  EDITED_FILE,
  HOME_DATA,
  MANY_DATA,
  MANY_MODULES,
  editedModule,
  ledgerFiles,
} from './ledger-fixture.mjs';
import { check, observe } from './lib/checks.mjs';
import { openPage } from './lib/dev-page.mjs';
import { buildProject, withDevServer } from './lib/next.mjs';
import { RUNTIMES } from './lib/runtimes.mjs';
import { projectDir, writeProject } from './lib/workspace.mjs';

/** The time in which a stamp write that must not occur would become visible. */
const QUIET_MS = 1_000;

/** Turbopack writes its disk cache some seconds after the last change. */
const CACHE_TIMEOUT_MS = 20_000;

/** A cache write this long after the last loader run contains that run. */
const CACHE_MARGIN_MS = 1_000;

const TIMED_EDITS = 7;

/** Where the change stamp can be. The design uses the project root. */
const STAMP_FILES = {
  'project root': '.probe/stamp',
  node_modules: 'node_modules/.probe/stamp',
};

/**
 * Runs the ledger checks for one Next.js install and one loader runtime. The
 * steps are in order: each one uses the ledger and the cache of the one before.
 */
export async function probeLedger(context, results) {
  const project = createProject(context, 'project root');
  const cold = await checkColdStart(context, project, results);

  results.push(checkRuntime(cold, context.runtime));

  const warm = await checkWarmStart(context, project, results);

  // Two servers give at least two evaluations, so there is always a comparison.
  results.push(checkSameId('until the ledger is deleted', [...cold, ...warm]));

  const lost = await checkLostLedger(context, project, results, {
    oldId: ledgerIds(cold)[0],
    warmRuns: sourceRuns(warm).length,
  });
  const built = await buildEvents(context, project);

  results.push(
    checkSameId('in the next server and in a build', [...lost, ...built]),
    observe(
      'evaluations of the config in one run',
      `${ledgerIds(cold).length} in next dev, ${ledgerIds(built).length} in next build`
    )
  );
  results.push(await timeNodeModulesStamp(context));
}

function createProject({ install, runtime }, stampPlace) {
  const dir = projectDir(install, `ledger-${stampPlace.replace(' ', '-')}-${runtime}`);
  const settings = {
    root: install.root,
    strategy: RUNTIMES[runtime].strategy,
    ledgerDir: path.join(dir, '.next', 'dev', 'cache', 'probe-ledger'),
    stampFile: path.join(dir, ...STAMP_FILES[stampPlace].split('/')),
    // Beside the project, so that a log write is not a change in the project.
    logFile: `${dir}.log`,
  };

  writeProject(dir, ledgerFiles(settings));

  const project = {
    dir,
    ...settings,
    editedData: 'edit-0',
    /** The data that the home page puts in the sheet. An edit changes it. */
    homeData: () => [...HOME_DATA, project.editedData],
    edit(content) {
      writeFileSync(path.join(dir, EDITED_FILE), editedModule(content));
      project.editedData = content.data;
    },
    readStamp: () => readFileSync(settings.stampFile, 'utf8'),
    readEvents: () =>
      existsSync(settings.logFile)
        ? readFileSync(settings.logFile, 'utf8')
            .trimEnd()
            .split('\n')
            .map(line => JSON.parse(line))
        : [],
  };

  return project;
}

/** Runs `use` on the home page of a new dev server. Returns the new events. */
async function session({ install, browser }, project, use) {
  const before = project.readEvents().length;

  await withDevServer(install, project.dir, async url => {
    const page = await openPage(browser, url, project.homeData());

    try {
      await use(page, url);
    } finally {
      await page.close();
    }
  });

  return project.readEvents().slice(before);
}

const count = (events, name) => events.filter(({ event }) => event === name).length;

const sourceRuns = events =>
  events.filter(({ event }) => event === 'source').map(({ data }) => data);

const ledgerIds = events =>
  events.filter(({ event }) => event === 'config').map(({ ledgerId }) => ledgerId);

const checkSheet = (title, missing) =>
  check(title, missing.length === 0, missing.length === 0 ? '' : `missing: ${missing.join(', ')}`);

const checkColdStart = (context, project, results) =>
  session(context, project, async (page, url) => {
    results.push(checkSheet('the first page load gets the data of its modules', page.missing));
    results.push(await checkEdit(project, page));
    results.push(await checkQuietEdit(project, page));

    const many = await openPage(context.browser, `${url}/many`, MANY_DATA);

    await many.close();
    results.push(
      checkSheet(`${MANY_MODULES} modules that compile together all reach the sheet`, many.missing)
    );

    const times = await timeUpdates(project, page);

    results.push(
      times
        ? observe(`${TIME_TITLE} at the project root`, describeTimes(times))
        : check('each timed edit reaches the sheet', false)
    );
    results.push(check('the dev server writes its disk cache', await waitForDiskCache(project)));
  });

/** An edit of the data must replace the old data, in the same document. */
async function checkEdit(project, page) {
  const old = project.editedData;

  project.edit({ data: 'edit-1', label: 'label-1' });

  const { missing } = await page.waitForData(['edit-1']);
  const isOldDataLeft = (await page.readData()).includes(old);
  const problems = [
    ...(missing.length === 0 ? [] : ['the new data did not arrive']),
    ...(isOldDataLeft ? ['the old data is still in the sheet'] : []),
    ...(page.wasReloaded() ? ['the page was reloaded'] : []),
  ];

  return check(
    'an edit changes the CSS in the browser with no full reload',
    problems.length === 0,
    problems.join('; ')
  );
}

/** An edit that keeps the data must reach the browser and not the carrier. */
async function checkQuietEdit(project, page) {
  await sleep(QUIET_MS);

  const stamp = project.readStamp();
  const before = project.readEvents().length;

  project.edit({ data: 'edit-1', label: 'label-2' });

  const isApplied = await page.waitForLabel('label-2');

  await sleep(QUIET_MS);

  const events = project.readEvents().slice(before);
  const carrierRuns = count(events, 'carrier');

  return check(
    'an edit that keeps the data writes no stamp and does not run the carrier loader',
    isApplied && project.readStamp() === stamp && carrierRuns === 0,
    `${count(events, 'source')} JavaScript loader runs, ${carrierRuns} carrier runs`
  );
}

/**
 * Edits the module many times, and measures from the stamp to the browser.
 * Returns the times in order, or `undefined` if an edit does not arrive.
 */
async function timeUpdates(project, page) {
  const times = [];

  for (let index = 1; index <= TIMED_EDITS; index += 1) {
    const data = `timed-${index}`;

    project.edit({ data, label: data });

    const { appliedAt, stamp } = await page.waitForData([data]);

    if (appliedAt === undefined) return undefined;

    // The stamp starts with the time at which the loader wrote it. It comes from
    // the sheet, because a later loader run can already have changed the file.
    times.push(appliedAt - Number.parseInt(stamp, 10));
  }

  return times.toSorted((a, b) => a - b);
}

const TIME_TITLE = 'time from the stamp write to the browser, stamp';

const describeTimes = times =>
  `median ${times[Math.floor(times.length / 2)]} ms, range ${times[0]} to ${times.at(-1)} ms, ${times.length} edits`;

/**
 * Waits until the disk cache of the dev server contains the last loader run.
 *
 * A server that stops earlier leaves an old cache or none, and the next start
 * then runs each loader. That start would say nothing about the ledger id.
 * Turbopack replaces the file `CURRENT` at the end of each cache write.
 */
async function waitForDiskCache(project) {
  const cacheDir = path.join(project.dir, '.next', 'dev', 'cache', 'turbopack');
  const deadline = Date.now() + CACHE_TIMEOUT_MS;
  const lastRun = statSync(project.logFile).mtimeMs;
  const isWritten = () =>
    globSync('*/CURRENT', { cwd: cacheDir }).some(
      file => statSync(path.join(cacheDir, file)).mtimeMs > lastRun + CACHE_MARGIN_MS
    );

  while (!isWritten()) {
    if (Date.now() > deadline) return false;
    await sleep(100);
  }

  return true;
}

function checkRuntime(events, runtime) {
  const observed = new Set(
    events.filter(({ event }) => event !== 'config').map(event => event.runtime)
  );

  return check(
    'the loaders run in the runtime that the config asks for',
    observed.size === 1 && observed.has(RUNTIMES[runtime].observed),
    `observed: ${[...observed].join(', ')}`
  );
}

function checkSameId(when, events) {
  const ids = ledgerIds(events);

  return check(
    `each evaluation of the config gets the same ledger id ${when}`,
    ids.length > 1 && new Set(ids).size === 1,
    `evaluations: ${ids.length}`
  );
}

async function checkWarmStart(context, project, results) {
  const events = await session(context, project, page => {
    results.push(checkSheet('a warm start keeps the sheet', page.missing));
  });

  results.push(
    observe(
      'loader runs on a warm start with the same id',
      `${sourceRuns(events).length} JavaScript, ${count(events, 'carrier')} carrier`
    )
  );

  return events;
}

async function checkLostLedger(context, project, results, { oldId, warmRuns }) {
  rmSync(project.ledgerDir, { recursive: true });

  let loads;
  let missing;
  const events = await session(context, project, async (page, url) => {
    const many = await openPage(context.browser, `${url}/many`, MANY_DATA);

    await many.close();
    loads = page.loads;
    missing = [...page.missing, ...many.missing];
  });
  const runs = new Set(sourceRuns(events));
  const notRun = [...project.homeData(), ...MANY_DATA].filter(name => !runs.has(name));
  const problems = [
    // Loaders that run on a warm start can run here for the same reason, and
    // then these runs do not show that the new id caused them.
    ...(warmRuns === 0 ? [] : ['the disk cache was cold, so the id is not tested']),
    ...(ledgerIds(events)[0] === oldId ? ['the id is the old one'] : []),
    ...(notRun.length === 0 ? [] : [`no run for: ${notRun.join(', ')}`]),
  ];

  results.push(
    check(
      'a deleted ledger gets a new id, and each JavaScript loader runs again',
      problems.length === 0,
      problems.join('; ')
    ),
    checkSheet('the sheet is complete again after a deleted ledger', missing),
    observe('page loads until the page is ready after a deleted ledger', String(loads))
  );

  return events;
}

async function buildEvents({ install }, project) {
  const before = project.readEvents().length;
  const { code, output } = await buildProject(install, project.dir);

  if (code !== 0) throw new Error(`next build of the ledger fixture failed.\n${output}`);

  return project.readEvents().slice(before);
}

/** The design does not put the stamp here, so a missing update is no failure. */
async function timeNodeModulesStamp(context) {
  const project = createProject(context, 'node_modules');
  let times;

  await session(context, project, async page => {
    times = await timeUpdates(project, page);
  });

  return observe(
    `${TIME_TITLE} under node_modules`,
    times ? describeTimes(times) : 'an edit did not arrive'
  );
}
