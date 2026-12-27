/** Reads the styles that a running server gives, and waits for them. */

import { expect, vi } from 'vitest';

import type { DevServer } from './build-project';
import { marksIn } from './carrier-project';

type Server = Pick<DevServer, 'address'>;

/** The first compile of a page is slow on a busy system. */
const WAIT = { timeout: 60_000, interval: 100 };

/**
 * A test has less than ten waits. Its limit has the time for all of them, so a wait that
 * fails always gives its own error, and not only the error that the test took too long.
 */
export const DEV_TEST_TIMEOUT = 10 * WAIT.timeout;

/** Repeats a check until it passes. The error names what the test waited for. */
export async function waitFor(
  what: string,
  check: () => void | Promise<void>,
  options = WAIT
): Promise<void> {
  try {
    await vi.waitFor(check, options);
  } catch (error) {
    throw new Error(`There was no ${what} after ${options.timeout / 1000} seconds.`, {
      cause: error,
    });
  }
}

export const pageOf = async ({ address }: Server, route = '/'): Promise<string> =>
  (await fetch(address + route)).text();

/** The CSS that a page of the server gives to the browser. */
export async function cssOf(server: Server, route?: string): Promise<string> {
  const html = await pageOf(server, route);
  const links = new Set(
    Array.from(html.matchAll(/href="([^"]+\.css[^"]*)"/g), ([, link = '']) =>
      link.replaceAll('&amp;', '&')
    )
  );
  const sheets = await Promise.all(
    Array.from(links, async link => (await fetch(new URL(link, server.address))).text())
  );

  return sheets.join('\n');
}

/** Waits until the sheet of a page has these marks. The CSS comes after the JavaScript. */
export const waitForMarks = (server: Server, marks: number[], route = '/'): Promise<void> =>
  waitFor(`sheet with the marks ${marks.join(', ')} on ${route}`, async () => {
    expect(marksIn(await cssOf(server, route))).toEqual(marks);
  });
