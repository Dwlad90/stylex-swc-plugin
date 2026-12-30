/** One page of a dev server in a browser. */

import type { Browser } from 'playwright';
import { expect, vi } from 'vitest';
import type { TestContext } from 'vitest';

/** The first compile of a page, and an update on a busy system, are slow. */
export const UPDATE = { timeout: 30_000, interval: 50 } as const;

/** The page is ready when it is connected and does not load again in this time. */
const SETTLED_MS = 500;

export interface DevPage {
  /** The `padding-left` of each element with an id, or `undefined` while the page loads. */
  readonly paddings: () => Promise<Record<string, string> | undefined>;
  readonly text: (id: string) => Promise<string>;
  readonly click: (id: string) => Promise<void>;
  /** Tells whether Next.js shows an error over the page, or `undefined` while the page loads. */
  readonly hasError: () => Promise<boolean | undefined>;
  /** How many times the browser loaded the document. */
  readonly loads: () => number;
}

/** Tells whether an error is only from a page that loads again. The next try can work. */
const isPageLoad = (error: unknown): boolean =>
  error instanceof Error && /context was destroyed|navigation/i.test(error.message);

/** Reads from the page. Gives `undefined` while the page loads again. */
async function readFrom<T>(read: () => Promise<T>): Promise<T | undefined> {
  try {
    return await read();
  } catch (error) {
    if (isPageLoad(error)) {
      return undefined;
    }

    throw error;
  }
}

/** This function runs in the page. */
const readPaddings = (): Record<string, string> =>
  Object.fromEntries(
    Array.from(document.querySelectorAll('main [id]'), element => [
      element.id,
      getComputedStyle(element).paddingLeft,
    ])
  );

/**
 * Opens an address in a new page, and waits until the page is ready. The page closes at the
 * end of the test. If it stayed, it would try to connect to the stopped server again and again.
 */
export async function openDevPage(
  browser: Browser,
  address: string,
  onTestFinished: TestContext['onTestFinished']
): Promise<DevPage> {
  const page = await browser.newPage();

  onTestFinished(() => page.close());

  let loads = 0;
  let isConnected = false;
  let lastChange = Date.now();

  page.on('request', request => {
    if (request.resourceType() === 'document') {
      loads += 1;
      isConnected = false;
      lastChange = Date.now();
    }
  });
  page.on('console', message => {
    if (message.text().includes('[HMR] connected')) {
      isConnected = true;
      lastChange = Date.now();
    }
  });

  // A page that loads again would stop a longer wait here with an error.
  await page.goto(address, { waitUntil: 'commit' });
  // In the App Router, Next.js can load the page again when it connects, because the
  // stylesheet changed after the server made the HTML.
  await vi.waitFor(() => {
    expect(isConnected && Date.now() - lastChange > SETTLED_MS).toBe(true);
  }, UPDATE);

  return {
    paddings: () => readFrom(() => page.evaluate(readPaddings)),
    text: id => page.innerText(`#${id}`),
    click: id => page.click(`#${id}`),
    hasError: () => readFrom(() => page.locator('[data-nextjs-dialog]').isVisible()),
    loads: () => loads,
  };
}
