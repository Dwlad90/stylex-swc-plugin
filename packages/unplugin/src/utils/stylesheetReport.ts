/**
 * A page tells the dev server of Vite which rules it has.
 *
 * A stylesheet with the marker sends this report when the page runs it.
 *
 * The Vite client ignores an update of a module that the page did not run yet. If the
 * rules change while a page starts, the page thus stays without the new ones, and the
 * server cannot see it. The report has the revision of the rules that the page got, so
 * the server can send the update again to this page only.
 *
 * A stylesheet behind a `<link>` runs no code, so a script in the HTML sends a report for
 * the page. This is for the standalone stylesheet and for a linked one with the marker. A
 * page asks for them before its socket opens, and an update between the two is lost.
 */

import type { HtmlTagDescriptor, Plugin } from 'vite';

import { compiledModuleOf, isForBrowser } from './viteEnvironment';
import type { CompiledModule } from './viteEnvironment';

export const STYLESHEET_REPORT_EVENT = 'stylexswc:stylesheet';

export interface StylesheetReport {
  readonly id: string;
  readonly revision: number;
}

/** The event and the path of the script that sends it. */
export const PAGE_REPORT_EVENT = 'stylexswc:page';
export const PAGE_REPORT_PATH = '/@stylexswc/page-report';

export interface PageReport {
  /** The number of the HTML that the server made. Each HTML has its own. */
  readonly page: number;
  /** The browser shows the page after a step back or forward, possibly from its cache. */
  readonly isRestored: boolean;
}

// The data of a report comes from a browser, so it can be anything.
const isObject = (data: unknown): data is object => typeof data === 'object' && data !== null;

export function isStylesheetReport(data: unknown): data is StylesheetReport {
  return (
    isObject(data) &&
    'id' in data &&
    typeof data.id === 'string' &&
    'revision' in data &&
    typeof data.revision === 'number'
  );
}

export function isPageReport(data: unknown): data is PageReport {
  return (
    isObject(data) &&
    'page' in data &&
    typeof data.page === 'number' &&
    'isRestored' in data &&
    typeof data.isRestored === 'boolean'
  );
}

/**
 * Adds the report to the JavaScript that Vite makes from a stylesheet. A stylesheet with
 * the marker behind a `<link>` stays CSS, and the report of the page is for that one.
 */
export function createStylesheetReporter(
  revisionOf: (module: CompiledModule) => number | undefined
): Plugin {
  return {
    name: 'unplugin-stylex-rs:stylesheet-report',
    transform(code, id, hostOptions) {
      const module = compiledModuleOf(this, id, hostOptions);
      const revision = revisionOf(module);

      if (revision === undefined || !isForBrowser(module)) return null;

      const report: StylesheetReport = { id, revision };

      return {
        code: `${code}\nimport.meta.hot.send(${JSON.stringify(STYLESHEET_REPORT_EVENT)}, ${JSON.stringify(report)});`,
        map: { mappings: '' },
      };
    },
  };
}

/**
 * The script tag that tells the server which HTML the page has. The number is on the tag,
 * because Vite keeps one compiled copy of the script for all pages.
 */
export function createPageReportTag(src: string, page: number): HtmlTagDescriptor {
  return {
    tag: 'script',
    // A URL, because a Content-Security-Policy can refuse a script in the HTML.
    attrs: { type: 'module', src, 'data-stylexswc-page': String(page) },
    injectTo: 'head',
  };
}

/** The code of the script. Vite adds the hot context, as in each module. */
export const PAGE_REPORT_CODE: string = `const page = document.querySelector('script[data-stylexswc-page]')?.dataset.stylexswcPage;
const [navigation] = performance.getEntriesByType('navigation');
if (page) {
  import.meta.hot?.send(${JSON.stringify(PAGE_REPORT_EVENT)}, {
    page: Number(page),
    isRestored: navigation?.type === 'back_forward',
  });
}
`;

/**
 * Puts the reporter immediately after the plugin of Vite that makes the JavaScript. A
 * plugin of the user cannot have this position: Vite reads `import.meta.hot` later, in
 * the last plugin.
 */
export function addStylesheetReporter(plugins: Plugin[], reporter: Plugin): void {
  const cssPlugin = plugins.findIndex(({ name }) => name === 'vite:css-post');

  if (cssPlugin !== -1) plugins.splice(cssPlugin + 1, 0, reporter);
}
