/**
 * Adds code to `pages/_app` in dev, which corrects the stylesheet of the first page load.
 *
 * Turbopack writes the stylesheet before all modules of a new page are in the rule
 * ledger, and writes it again after that. The browser can thus get the old text. It gets
 * only the changes that come after it connects to the server, so it does not get the new
 * text. In the App Router, Next.js sees this and loads the page again. In the Pages
 * Router, it does not.
 */

import type { LoaderContext } from 'webpack';

import type { InputCode, SourceMap } from './types';

/**
 * Requests each stylesheet of the page again, and replaces one that has new rules.
 *
 * This function runs in the browser as text, so it cannot use a name from outside.
 */
async function refreshStylesheets(): Promise<void> {
  // Next.js also runs `_app` on the server.
  if (typeof window === 'undefined') {
    return;
  }

  // Next.js sends each change after the page connects to the server, but gives no public
  // signal for that. The page usually connects in less than 100 ms. The other checks are
  // for a slow system. A page that connects after the last check can keep old styles.
  const pausesBeforeChecks = [100, 400, 1500];
  /** The time that a replacement has to load, in ms. */
  const loadLimit = 5000;
  const checkedTexts = new Map<string, string>();

  const rulesOf = (sheet: CSSStyleSheet): string =>
    Array.from(sheet.cssRules)
      // `replaceSync` ignores these rules.
      .filter(rule => !(rule instanceof CSSImportRule))
      .map(rule => rule.cssText)
      .join('\n');

  const refresh = async (link: HTMLLinkElement): Promise<void> => {
    const url = new URL(link.href);

    // A different stylesheet is not from Turbopack, or the page cannot read its rules.
    if (
      link.sheet === null ||
      url.origin !== window.location.origin ||
      !url.pathname.includes('/_next/static/')
    ) {
      return;
    }

    const response = await fetch(url, { cache: 'no-store' });

    if (!response.ok) {
      return;
    }

    const text = await response.text();

    // It takes some time to read the rules of a large stylesheet.
    if (checkedTexts.get(url.pathname) === text) {
      return;
    }

    checkedTexts.set(url.pathname, text);

    const current = new CSSStyleSheet();

    current.replaceSync(text);

    // Turbopack can replace the link during the request.
    if (!link.isConnected || rulesOf(current) === rulesOf(link.sheet)) {
      return;
    }

    const replacement = link.cloneNode() as HTMLLinkElement;

    // Turbopack finds a link by its path, and uses the same parameter.
    url.searchParams.set('ts', String(Date.now()));
    replacement.setAttribute('href', url.pathname + url.search);

    // The old styles stay until the new ones are there, so the page does not flash.
    await new Promise<void>(resolve => {
      const giveUp = (): void => {
        replacement.remove();
        checkedTexts.delete(url.pathname);
        resolve();
      };
      // Turbopack can remove the replacement before it loads, and then no event comes. Without
      // a limit, the later checks would not start.
      const limit = setTimeout(giveUp, loadLimit);

      replacement.addEventListener('load', () => {
        clearTimeout(limit);

        // The old link is the only one if the limit came first.
        if (replacement.isConnected) {
          link.remove();
        }

        resolve();
      });
      replacement.addEventListener('error', () => {
        clearTimeout(limit);
        giveUp();
      });
      link.after(replacement);
    });
  };

  // One check ends before the next one starts, so a link gets one replacement at a time.
  for (const pause of pausesBeforeChecks) {
    await new Promise(resolve => {
      setTimeout(resolve, pause);
    });

    const links = document.querySelectorAll<HTMLLinkElement>('link[rel=stylesheet]');

    // The server can stop during a request. The page then stays as it is.
    await Promise.allSettled(Array.from(links, refresh));
  }
}

export default function pagesAppLoader(
  this: Pick<LoaderContext<unknown>, 'callback'>,
  source: InputCode,
  sourceMap: SourceMap
): void {
  // The code goes to the end, so the lines of the user keep their numbers.
  this.callback(
    null,
    `${String(source)}\n;void (${refreshStylesheets.toString()})();\n`,
    sourceMap
  );
}
