/** One browser page on the dev server, and the sheet that it has applied. */

import { setTimeout as sleep } from 'node:timers/promises';

const UPDATE_TIMEOUT_MS = 10_000;

/** A page with no load and no new HMR connection for this time is ready. */
const SETTLED_MS = 500;

/**
 * Reads the names and the stamp that the browser applied. It runs in the page.
 * A page that loads again has no root element for a moment, and then it returns
 * no names.
 */
function readSheet() {
  if (!document.documentElement) return { names: [], stamp: '' };

  const style = getComputedStyle(document.documentElement);
  const read = name => style.getPropertyValue(name).trim().replaceAll('"', '');

  return { names: read('--data').split('|'), stamp: read('--stamp') };
}

/** Runs `read` in the page, and runs it again if a page load stops it. */
const readInPage = async read => {
  for (;;) {
    try {
      return await read();
    } catch (error) {
      if (!error.message.includes('Execution context was destroyed')) throw error;
    }
  }
};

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

  // Each condition in the page can then call it.
  await page.addInitScript(`globalThis.readSheet = ${readSheet.toString()}`);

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
    const deadline = Date.now() + UPDATE_TIMEOUT_MS;

    try {
      return await readInPage(async () => {
        const handle = await page.waitForFunction(condition, argument, {
          polling: 'raf',
          // Zero means no limit to Playwright.
          timeout: Math.max(1, deadline - Date.now()),
        });

        return handle.jsonValue();
      });
    } catch (error) {
      if (error.name === 'TimeoutError') return undefined;
      throw error;
    }
  };

  /**
   * Waits until the sheet has each name. Returns the sheet, the time at which
   * the browser applied it, and the names that it does not have. After the
   * timeout there is no time.
   */
  const waitForData = async expected => {
    const applied = await waitFor(wanted => {
      const sheet = globalThis.readSheet();

      return (
        wanted.every(name => sheet.names.includes(name)) && { ...sheet, appliedAt: Date.now() }
      );
    }, expected);
    const sheet = applied ?? (await readInPage(() => page.evaluate(() => globalThis.readSheet())));

    return { ...sheet, missing: expected.filter(name => !sheet.names.includes(name)) };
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
    waitForData,
    waitForLabel: label =>
      waitFor(text => document.querySelector('#label')?.textContent === text, label),
    wasReloaded: () => loads > loadsWhenReady,
    close: () => page.close(),
  };
}
