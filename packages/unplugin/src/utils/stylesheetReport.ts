/**
 * A stylesheet with the marker tells the dev server of Vite that a page runs it.
 *
 * The Vite client ignores an update of a module that the page did not run yet. If the
 * rules change while a page starts, the page thus stays without the new ones, and the
 * server cannot see it. The report has the revision of the rules that the page got, so
 * the server can send the update again to this page only.
 */

import type { Plugin } from 'vite';

import { environmentOf } from './viteEnvironment';

export const STYLESHEET_REPORT_EVENT = 'stylexswc:stylesheet';

export interface StylesheetReport {
  readonly id: string;
  readonly revision: number;
}

/** The data comes from a browser, so it can be anything. */
export function isStylesheetReport(data: unknown): data is StylesheetReport {
  return (
    typeof data === 'object' &&
    data !== null &&
    'id' in data &&
    typeof data.id === 'string' &&
    'revision' in data &&
    typeof data.revision === 'number'
  );
}

/**
 * Adds the report to the JavaScript that Vite makes from a stylesheet. A stylesheet
 * behind a `<link>` stays CSS and needs no report, because the client always updates it.
 */
export function createStylesheetReporter(revisionOf: (id: string) => number | undefined): Plugin {
  return {
    name: 'unplugin-stylex-rs:stylesheet-report',
    transform(code, id, hostOptions) {
      const revision = revisionOf(id);

      if (revision === undefined || environmentOf(this, hostOptions) !== 'client') return null;

      const report: StylesheetReport = { id, revision };

      return {
        code: `${code}\nimport.meta.hot.send(${JSON.stringify(STYLESHEET_REPORT_EVENT)}, ${JSON.stringify(report)});`,
        map: { mappings: '' },
      };
    },
  };
}

/**
 * Puts the reporter immediately after the plugin of Vite that makes the JavaScript. A
 * plugin of the user cannot have this position: Vite reads `import.meta.hot` later, in
 * the last plugin.
 */
export function addStylesheetReporter(plugins: Plugin[], reporter: Plugin): void {
  const cssPlugin = plugins.findIndex(({ name }) => name === 'vite:css-post');

  if (cssPlugin !== -1) plugins.splice(cssPlugin + 1, 0, reporter);
}
