/** One browser page on the dev server, and the sheet that it has applied. */

import { setTimeout as sleep } from 'node:timers/promises';

const UPDATE_TIMEOUT_MS = 10_000;

/** A page with no load and no new HMR connection for this time is ready. */
const SETTLED_MS = 500;

/**
 * Opens `url` and waits until its sheet has `names` and the page is ready.
 *
 * Next.js reloads a page one time if a module changes between the server render
 * and the HMR connection ("HMR hash mismatch"). A ledger that fills during the
 * load can cause that. `loads` counts it. `wasReloaded` starts after it, so it
 * answers only for later edits.
 */
export async function openPage(browser, url, names) {
  const page = await browser.newPage();
  let loads = 0;
  // `connected` is false from each document request to its HMR connection.
  const hmr = { connected: false, lastChange: Date.now() };

  page.on('request', request => {
    if (request.resourceType() !== 'document') return;
    loads += 1;
    Object.assign(hmr, { connected: false, lastChange: Date.now() });
  });
  page.on('console', message => {
    if (!message.text().includes('[HMR] connected')) return;
    Object.assign(hmr, { connected: true, lastChange: Date.now() });
  });

  /** Waits for a condition in the page. Returns `undefined` after the timeout. */
  const waitFor = async (condition, argument) => {
    try {
      const handle = await page.waitForFunction(condition, argument, {
        polling: 'raf',
        timeout: UPDATE_TIMEOUT_MS,
      });

      return await handle.jsonValue();
    } catch (error) {
      if (error.name === 'TimeoutError') return undefined;
      throw error;
    }
  };

  /**
   * Waits until the sheet has each name. Returns the names that it does not
   * have, the time at which the browser applied the sheet, and its stamp.
   */
  const waitForData = async expected => {
    const applied = await waitFor(wanted => {
      // A page that loads again has no root element for a moment.
      if (!document.documentElement) return false;

      const style = getComputedStyle(document.documentElement);
      const read = name => style.getPropertyValue(name).trim().replaceAll('"', '');
      const present = new Set(read('--data').split('|'));

      return (
        wanted.every(name => present.has(name)) && { appliedAt: Date.now(), stamp: read('--stamp') }
      );
    }, expected);

    if (applied) return { missing: [], ...applied };

    const data = await readData();

    return { missing: expected.filter(name => !data.includes(name)) };
  };

  const readData = async () => {
    const data = await page.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue('--data')
    );

    return data.replaceAll('"', '').split('|');
  };

  const settle = async () => {
    const deadline = Date.now() + UPDATE_TIMEOUT_MS;

    while (!hmr.connected || Date.now() - hmr.lastChange < SETTLED_MS) {
      if (Date.now() > deadline) throw new Error(`${url} did not connect to HMR in time.`);
      await sleep(50);
    }
  };

  await page.goto(url, { waitUntil: 'commit' });
  const { missing } = await waitForData(names);
  await settle();

  const loadsWhenReady = loads;

  return {
    missing,
    loads: loadsWhenReady,
    readData,
    waitForData,
    waitForLabel: label =>
      waitFor(text => document.querySelector('#label')?.textContent === text, label),
    wasReloaded: () => loads > loadsWhenReady,
    close: () => page.close(),
  };
}
