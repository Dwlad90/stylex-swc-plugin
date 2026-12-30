/** Times `next dev`: the start, the first load of a route, and style edits. */

import { setTimeout as sleep } from 'node:timers/promises';

import { withDevServer } from '../../lib/next.mjs';
import { missingMarkers } from '../application.mjs';
import { READY_FILE, canCompileAllRoutes, commandOf } from '../setup.mjs';
import { prepareLeg } from './prepare.mjs';
import { summarize } from './statistics.mjs';

const LOAD_TIMEOUT_MS = 600_000;
const EDIT_TIMEOUT_MS = 120_000;

const TIMED_EDITS = 7;

/** The time between an update and the next edit, so that no work is left. */
const QUIET_MS = 1_000;

/**
 * Tells if the page shows each marker with its own rule. It runs in the page.
 * Returns the time at which it saw that, or `false`.
 */
function hasStyles(markers) {
  const elements = new Map(
    [...document.querySelectorAll('[data-marker]')].map(element => [
      element.dataset.marker,
      element,
    ])
  );

  return (
    markers.every(marker => {
      const element = elements.get(String(marker));

      return element !== undefined && getComputedStyle(element).order === String(marker);
    }) && Date.now()
  );
}

const waitForStyles = async (page, markers, timeout) => {
  const handle = await page.waitForFunction(hasStyles, markers, { polling: 'raf', timeout });

  return handle.jsonValue();
};

/**
 * Waits for the first answer of the server. Next.js writes "Ready" before it
 * loads the config, so that message does not include the start of the plugin.
 * The file is static, so no route is compiled for the answer.
 */
async function waitForAnswer(url) {
  const response = await fetch(url + READY_FILE, { signal: AbortSignal.timeout(LOAD_TIMEOUT_MS) });

  if (!response.ok) throw new Error(`The dev server answered with status ${response.status}.`);
}

/** Opens the route and waits for all its styles and for the HMR connection. */
async function openRoute(browser, url, markers) {
  const page = await browser.newPage();
  const connected = page.waitForEvent('console', {
    predicate: message => message.text().includes('[HMR] connected'),
    timeout: LOAD_TIMEOUT_MS,
  });
  // The load can fail first. Then nothing awaits this promise, and its error
  // would end the process before the dev server is stopped.
  connected.catch(() => {});

  const startedAt = Date.now();

  await page.goto(url, { waitUntil: 'commit', timeout: LOAD_TIMEOUT_MS });

  const appliedAt = await waitForStyles(page, markers, LOAD_TIMEOUT_MS);

  await connected;

  return { page, firstLoadMs: appliedAt - startedAt };
}

/** Waits until the new JavaScript runs, also if its style is not there yet. */
const waitForElement = async (page, selector) => {
  const handle = await page.waitForFunction(
    value => document.querySelector(value) && Date.now(),
    selector,
    { polling: 'raf', timeout: EDIT_TIMEOUT_MS }
  );

  return handle.jsonValue();
};

/**
 * Times one edit of a style. `styleEditMs` is from the write of the file until the browser
 * shows the style. `unstyledMs` is the part of it in which the browser has the
 * new JavaScript and not the new CSS.
 */
async function timeStyleEdit(application, page) {
  await sleep(QUIET_MS);

  const startedAt = Date.now();
  const marker = application.edit();
  const [renderedAt, styledAt] = await Promise.all([
    waitForElement(page, `[data-marker="${marker}"]`),
    waitForStyles(page, [marker], EDIT_TIMEOUT_MS),
  ]);

  return { styleEditMs: styledAt - startedAt, unstyledMs: Math.max(0, styledAt - renderedAt) };
}

/** Times one edit that changes the code and no style, until the browser runs the new code. */
async function timeLogicEdit(application, page) {
  await sleep(QUIET_MS);

  const startedAt = Date.now();
  const number = application.editLogic();

  return { logicEditMs: (await waitForElement(page, `[data-logic="${number}"]`)) - startedAt };
}

/** Repeats an edit, and returns the median of each of its times. */
async function repeatEdit(timeEdit, application, page) {
  // The first edit also loads code that only an update needs. It is not timed.
  await timeEdit(application, page);
  await page.evaluate(() => {
    globalThis.isSameDocument = true;
  });

  const times = [];

  while (times.length < TIMED_EDITS) times.push(await timeEdit(application, page));

  if (!(await page.evaluate(() => globalThis.isSameDocument))) {
    throw new Error('An edit loaded the page again, so its time is not the time of an update.');
  }

  return Object.fromEntries(
    Object.keys(times[0]).map(name => [name, summarize(times.map(time => time[name])).median])
  );
}

const timeEdits = async (application, page) => ({
  ...(await repeatEdit(timeStyleEdit, application, page)),
  ...(await repeatEdit(timeLogicEdit, application, page)),
});

/** Compiles each route, as a long dev session does. The page of the edits stays open. */
async function compileRoutes(url, paths) {
  for (const path of paths) {
    const response = await fetch(url + path, { signal: AbortSignal.timeout(LOAD_TIMEOUT_MS) });

    if (!response.ok) throw new Error(`${path} answered with status ${response.status}.`);

    // The answer is complete only after the server rendered the route.
    await response.text();
  }
}

/** Checks that the page has the rules of each module, and not only of its own route. */
async function assertFullSheet(page, markers) {
  const css = await page.evaluate(() =>
    [...document.styleSheets]
      .flatMap(sheet => [...sheet.cssRules].map(rule => rule.cssText))
      .join('\n')
  );
  const missing = missingMarkers(css, markers);

  if (missing.length > 0) {
    throw new Error(
      `The sheet of dev has no rule for ${missing.length} modules, for example ${missing[0]}.`
    );
  }
}

/** The same edits again after each route is compiled, so that the sheet has all modules. */
async function measureAllRoutes({ url, pid, page }, application, monitor) {
  monitor.endPhase();
  await compileRoutes(url, application.routePaths);
  monitor.endPhase();

  const { styleEditMs, unstyledMs, logicEditMs } = await timeEdits(application, page);

  await assertFullSheet(page, application.markers());

  return {
    allRoutesEditMs: styleEditMs,
    allRoutesUnstyledMs: unstyledMs,
    allRoutesLogicEditMs: logicEditMs,
    allRoutesMemory: monitor.peakMemory(pid),
  };
}

/** A dev server with no cache, one route, and some edits of one component. */
export async function measureDev(application, leg, monitor) {
  const { appDir, browser, install, route } = application;

  prepareLeg(application, leg);

  return withDevServer(
    install,
    appDir,
    async (url, { pid, startedAt }) => {
      await waitForAnswer(url);

      const devStartMs = performance.now() - startedAt;
      const { page, firstLoadMs } = await openRoute(browser, url + route.path, route.markers());

      monitor.endPhase();

      try {
        const edits = await timeEdits(application, page);
        const devMemory = monitor.peakMemory(pid);
        const allRoutes = canCompileAllRoutes(leg)
          ? await measureAllRoutes({ url, pid, page }, application, monitor)
          : {};

        return { devStartMs, firstLoadMs, ...edits, devMemory, ...allRoutes };
      } finally {
        await page.close();
      }
    },
    commandOf(leg)
  );
}
