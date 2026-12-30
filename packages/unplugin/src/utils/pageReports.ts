/**
 * Answers the pages that report their stylesheet or their HTML to the dev server of Vite. A
 * page can miss an update, and `stylesheetReport.ts` tells why.
 */

import type { UpdatePayload, ViteDevServer, WebSocketClient } from 'vite';

import {
  PAGE_REPORT_EVENT,
  STYLESHEET_REPORT_EVENT,
  isPageReport,
  isStylesheetReport,
} from './stylesheetReport';
import type { CompiledModule } from './viteEnvironment';

/** The number of pages that the server knows. Each load of a page makes a new one. */
const MAX_PAGES = 1000;

/** What the dev server knows about the HTML of a page. */
interface PageRecord {
  /** The revision of the rules when the server made the HTML. */
  readonly madeAt: number;
  /** The number of edits at that moment. */
  readonly editCount: number;
  /** The revision of the rules in the last answer to the page. */
  answeredAt: number;
}

export interface PageReportsHost {
  /** The path of the standalone stylesheet, or `null` if there is none. */
  readonly standalonePath: () => string | null;
  /** The newest revision of the rules. */
  readonly rulesRevision: () => number;
  /** The revision of the rules that the last refresh covered. */
  readonly refreshedRevision: () => number;
  /** The same, or a newer revision if an edit already sent the stylesheets. */
  readonly sentRevision: () => number;
  /** Tells if a message with the newest rules comes soon to all pages. */
  readonly isUpdateDue: () => boolean;
  /** Tells if the server runs. A restart can leave the socket of the old one open. */
  readonly isCurrent: (server: ViteDevServer) => boolean;
  /** The message that makes a browser get stylesheets again. */
  readonly stylesheetUpdate: (paths: readonly string[]) => UpdatePayload;
}

export interface PageReports {
  /** Notes that a file changed or is deleted. */
  readonly noteEdit: () => void;
  /** Notes that the server makes the HTML of a page. Gives the number of that HTML. */
  readonly notePage: () => number;
  /** Notes that a stylesheet with the marker takes the rules at this moment. */
  readonly noteStylesheetRules: (id: string) => void;
  /** Notes that a page has a stylesheet with the marker behind a `<link>`. */
  readonly noteLinkedStylesheet: (id: string) => void;
  /** Notes that the first transform hook gets a module, which is immediately after its load. */
  readonly noteTransform: (module: CompiledModule) => void;
  /** The revision of the rules that this compile of a marker stylesheet has. */
  readonly stylesheetRevisionOf: (module: CompiledModule) => number | undefined;
  readonly isLinked: (id: string | null) => boolean;
  /** The ids of all marker stylesheets that a browser got. */
  readonly stylesheetIds: () => string[];
  /** Answers the reports that come to this server. */
  readonly listen: (server: ViteDevServer) => void;
  /** Forgets the stylesheets whose id agrees. */
  readonly forget: (isForgotten: (id: string) => boolean) => void;
  readonly clear: () => void;
}

export default function createPageReports({
  isCurrent,
  isUpdateDue,
  refreshedRevision,
  rulesRevision,
  sentRevision,
  standalonePath,
  stylesheetUpdate,
}: PageReportsHost): PageReports {
  // The revision of the rules in the newest answer for each marker stylesheet, by module id.
  const stylesheetRevisions = new Map<string, number>();
  // The same for each compile, by its context. A slow compile can end after a newer one, and its
  // stylesheet then has the older rules.
  const compiledRevisions = new WeakMap<object, number>();
  // The marker stylesheets that a page has behind a `<link>`, by module id.
  const linkedStylesheets = new Set<string>();
  // The number of the changed and deleted files. The first compile of a module also changes the
  // rules, but it makes no code old.
  let editCount = 0;
  // By the number of the HTML. The server keeps them, because a browser can send anything.
  let lastPage = 0;
  const pages = new Map<number, PageRecord>();

  // Tells if a page with an open socket has old rules, and no message to it is due. If a
  // refresh is due, the page gets that one. A second message could load the page again.
  function missedUpdate(revision: number): boolean {
    return !isUpdateDue() && revision < sentRevision();
  }

  // A page runs a marker stylesheet. If the last update came before that, the page did not
  // use it.
  function answerStylesheet(server: ViteDevServer, report: unknown, client: WebSocketClient): void {
    if (!isStylesheetReport(report) || !missedUpdate(report.revision)) return;
    if (!stylesheetRevisions.has(report.id)) return;

    const module = server.moduleGraph.getModuleById(report.id);

    if (module) client.send(stylesheetUpdate([module.url]));
  }

  // The paths of the stylesheets that a page can have behind a `<link>`. The client can
  // update these at any time after its socket opens.
  function linkedPaths(server: ViteDevServer): string[] {
    const markerPaths = Array.from(
      linkedStylesheets,
      id => server.moduleGraph.getModuleById(id)?.url
    );

    return [standalonePath(), ...markerPaths].filter(url => typeof url === 'string');
  }

  // A page opened its socket. The last update can be from before that.
  function answerPage(server: ViteDevServer, report: unknown, client: WebSocketClient): void {
    if (!isPageReport(report)) return;

    const page = pages.get(report.page);

    if (!page) return;

    // The code, the stylesheet and the HTML can each be an old copy from the cache of the
    // browser.
    if (report.isRestored) {
      // A new stylesheet does not have the classes of old code, so the page must get all of
      // them again. This occurs one time, because a reload is not a step back.
      if (page.madeAt < rulesRevision() && page.editCount < editCount) {
        client.send({ type: 'full-reload', path: '*' });
        return;
      }

      // The code is not old, but the stylesheet can be from before the last answer.
      page.answeredAt = page.madeAt;
    }

    const paths = linkedPaths(server);

    if (paths.length === 0 || !missedUpdate(page.answeredAt)) return;

    // The Vite client can load the page again for an update. If the host keeps the HTML, the
    // page then sends the same report. Without this, each answer would start the next load.
    page.answeredAt = sentRevision();
    client.send(stylesheetUpdate(paths));
  }

  return {
    clear() {
      stylesheetRevisions.clear();
      linkedStylesheets.clear();
      pages.clear();
    },
    forget(isForgotten) {
      for (const ids of [linkedStylesheets, stylesheetRevisions]) {
        for (const id of ids.keys()) if (isForgotten(id)) ids.delete(id);
      }
    },
    isLinked: id => id !== null && linkedStylesheets.has(id),
    listen(server) {
      server.ws.on(STYLESHEET_REPORT_EVENT, (report: unknown, client) => {
        if (isCurrent(server)) answerStylesheet(server, report, client);
      });
      server.ws.on(PAGE_REPORT_EVENT, (report: unknown, client) => {
        if (isCurrent(server)) answerPage(server, report, client);
      });
    },
    noteEdit() {
      editCount += 1;
    },
    noteLinkedStylesheet(id) {
      linkedStylesheets.add(id);
    },
    notePage() {
      lastPage += 1;
      // Not the newest revision: until the next refresh, Vite can give the stylesheet with
      // the marker from its cache. The page thus never has older rules than this.
      pages.set(lastPage, {
        madeAt: refreshedRevision(),
        editCount,
        answeredAt: refreshedRevision(),
      });
      // The numbers have no gap, so this is the oldest page.
      pages.delete(lastPage - MAX_PAGES);

      return lastPage;
    },
    noteStylesheetRules(id) {
      stylesheetRevisions.set(id, rulesRevision());
    },
    noteTransform({ context, id }) {
      const revision = stylesheetRevisions.get(id);

      if (revision !== undefined) compiledRevisions.set(context, revision);
    },
    stylesheetIds: () => [...stylesheetRevisions.keys(), ...linkedStylesheets],
    stylesheetRevisionOf: ({ context }) => compiledRevisions.get(context),
  };
}
