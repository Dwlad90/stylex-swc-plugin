/** The stylesheet in the dev server of Vite: how new rules get to the browser. */

import { AsyncLocalStorage } from 'node:async_hooks';
import { promises } from 'node:fs';
import * as path from 'node:path';
import { isDeepStrictEqual } from 'node:util';

import { INCLUDE_EXTENSIONS } from '@stylexswc/plugin-shared/constants';
import type { StyleXMetadata } from '@stylexswc/rs-compiler';
import type {
  EnvironmentModuleNode,
  HmrContext,
  ModuleNode,
  Plugin,
  Rollup,
  UpdatePayload,
  ViteDevServer,
  WebSocketClient,
} from 'vite';

import { normalizePath } from './bundledDevCss';
import type { BundledDevCss } from './bundledDevCss';
import type { NormalizedOptions } from './normalizeOptions';
import createReplacedRules from './replacedRules';
import {
  PAGE_REPORT_EVENT,
  STYLESHEET_REPORT_EVENT,
  isPageReport,
  isStylesheetReport,
} from './stylesheetReport';
import { environmentOf, hasDevEnvironment, isServerCompile } from './viteEnvironment';

export type StyleXRules = Record<string, StyleXMetadata['stylex']>;

/**
 * How many times in a row a dev CSS refresh may fail before the plugin stops
 * retrying it. Enough to ride out a reconnecting websocket, small enough that a
 * socket which never recovers stops logging.
 */
const MAX_CSS_REFRESH_FAILURES = 3;

/** The number of pages that the server knows. Each load of a page makes a new one. */
const MAX_PAGES = 1000;

/** The extension of a file or a module id, without the dot and the query. */
export function extensionOf(filePath: string): string {
  return path.extname(filePath).slice(1).split('?', 1)[0] ?? '';
}

const COMPILED_EXTENSIONS: ReadonlySet<string> = new Set(INCLUDE_EXTENSIONS);

/** What the dev server knows about a module that it compiled. */
interface DevModuleRecord {
  /** The environment whose compile got StyleX code last, possibly from a macro. */
  readonly styledIn: string | undefined;
  /** Only the server compiled the module. Known for Vite 4 and 5 only. */
  readonly isServerOnly: boolean;
  /** The browser got the module after the server started. */
  isInBrowser: boolean;
  /** The last error of the module in the log. */
  loggedError?: string | undefined;
}

/** What the dev server knows about the HTML of a page. */
interface PageRecord {
  /** The revision of the rules when the server made the HTML. */
  readonly madeAt: number;
  /** The number of edits at that moment. */
  readonly editCount: number;
  /** The revision of the rules in the last answer to the page. */
  answeredAt: number;
}

/** The compile of an edited file, which the edits that come during it share. */
interface RunningCompile {
  hasNewEdit: boolean;
  end: Promise<void>;
}

/**
 * The CSS modules whose file contains the marker.
 * @param server - Vite dev server instance
 * @param placeholder - CSS placeholder string to search for
 * @param cssMarkerCache - The known answers, by file path. This adds the new ones.
 */
async function collectMarkerModules(
  server: ViteDevServer,
  placeholder: NormalizedOptions['useCssPlaceholder'],
  cssMarkerCache: Map<string, boolean>
): Promise<ModuleNode[]> {
  const cssModules: ModuleNode[] = [];

  if (!placeholder) return cssModules;

  // `mod.file` is the id without its query, so a stylesheet the browser
  // fetched through `<link>` (registered as `style.css?direct`) is matched
  // along with one imported from JavaScript. It is `string | null`, so the
  // guard both filters non-CSS modules and narrows the type for the read.
  const allCssModules = Array.from(server.moduleGraph.urlToModuleMap.values()).filter(
    mod => mod.file?.endsWith('.css') ?? false
  );

  // Check each CSS module for the placeholder
  // Note: We must read the original source file, not the transformed result,
  // because the transformed result already has the placeholder replaced
  await Promise.all(
    allCssModules.map(async mod => {
      try {
        // Skip modules without a valid file
        if (!mod.file) return;

        // Whether a stylesheet holds the marker only changes when the file
        // does, and the watcher already reports that, so this is read once
        // rather than on every refresh.
        let holdsMarker = cssMarkerCache.get(mod.file);

        if (holdsMarker === undefined) {
          holdsMarker = (await promises.readFile(mod.file, 'utf8')).includes(placeholder);
          cssMarkerCache.set(mod.file, holdsMarker);
        }

        if (holdsMarker) cssModules.push(mod);
      } catch (e) {
        // Log read errors for debugging HMR issues
        console.debug(`[stylex-unplugin] Failed to read CSS file "${mod.file}":`, e);
      }
    })
  );

  return cssModules;
}

type DevModule = EnvironmentModuleNode | ModuleNode;

/** The modules of an edited file in one module graph, and how to compile them. */
interface CompileTarget {
  readonly modules: Iterable<DevModule>;
  /** Tells if a request compiled the module after the edit. */
  readonly isCompiled: (module: DevModule) => boolean;
  /** Runs the plugins on the source text of a module, until StyleX has its rules. */
  readonly compile: (id: string, source: string) => Promise<unknown>;
}

function compileTargetsOf(
  server: ViteDevServer,
  file: string,
  isServerOnly: (id: string) => boolean
): CompileTarget[] {
  // Vite 4 and 5 have no environments. There, the server compiles for both sides.
  if (!server.environments) {
    const { moduleGraph, pluginContainer } = server;

    return [
      {
        modules: moduleGraph.getModulesByFile(file) ?? [],
        isCompiled: module =>
          !!(module.id && isServerOnly(module.id) && 'ssrTransformResult' in module
            ? module.ssrTransformResult
            : module.transformResult),
        async compile(id, source) {
          const side = { ssr: isServerOnly(id) };

          await pluginContainer.transform(
            codeOf(await pluginContainer.load(id, side), source),
            id,
            side
          );
        },
      },
    ];
  }

  return Object.values(server.environments).map(({ moduleGraph, pluginContainer }) => ({
    modules: moduleGraph.getModulesByFile(file) ?? [],
    isCompiled: module => !!module.transformResult,
    async compile(id, source) {
      await pluginContainer.transform(codeOf(await pluginContainer.load(id), source), id);
    },
  }));
}

/** Reads an edited file. The user can delete it before this, and that is not an error. */
async function readIfExists(read: HmrContext['read']): Promise<string | undefined> {
  try {
    return await read();
  } catch (error) {
    if (error instanceof Error && 'code' in error && error.code === 'ENOENT') return undefined;

    throw error;
  }
}

/** The code that a load hook gave, or the text of the file if no hook loads the module. */
function codeOf(loaded: Rollup.LoadResult, source: string): string {
  return (typeof loaded === 'string' ? loaded : loaded?.code) ?? source;
}

/** Names a module in one environment, because each environment compiles it. */
const compileKeyOf = (context: object, id: string, hostOptions: unknown): string =>
  `${environmentOf(context, hostOptions)}:${id}`;

/** The module id in such a name. The name of an environment has no colon. */
const moduleIdOf = (compileKey: string): string => compileKey.slice(compileKey.indexOf(':') + 1);

/** A compile of the hot update hook, which is only for the rules of the module. */
interface RulesCompile {
  readonly id: string;
  /** The number of this compile. A later one has a larger number. */
  readonly order: number;
  /**
   * The hook loads the module one time. Each other load is for a request. It stays zero if
   * a different plugin loads the module, because Vite then does not ask this one.
   */
  loads: number;
}

/** The compile of the hook that the current call is a part of. */
const rulesCompile = new AsyncLocalStorage<RulesCompile>();

/**
 * Tells if a call for this module comes from the hook. A plugin can start a request for
 * the same module during the compile. The two are then not different here, so both get
 * the full pipeline: that is slower, but it stops no request.
 */
function isOnlyForRules(id: string): boolean {
  const compile = rulesCompile.getStore();

  return compile?.id === id && compile.loads < 2;
}

/**
 * Stops the compile of the hot update hook when StyleX has the rules of the module.
 * The next plugins do not run, because their work changes the data from which Vite
 * selects an update or a page reload. That data must describe the code that the
 * browser has. Vite can also start a request for the module, if it imports itself.
 */
export function stopIfOnlyForRules(id: string): void {
  if (isOnlyForRules(id)) throw new Error('StyleX has the rules of this module.');
}

/**
 * Calls `onCompile` for each module that all plugins compiled for the browser. It must be the
 * last plugin: a compile can still stop after StyleX, for example at a wrong import.
 */
export function createCompileObserver(onCompile: ViteDevSheet['noteBrowserCompile']): Plugin {
  return {
    name: 'unplugin-stylex-rs:compile-observer',
    transform(_code, id, hostOptions) {
      if (environmentOf(this, hostOptions) === 'client') onCompile(this, id, hostOptions);

      return null;
    },
  };
}

/**
 * Gets the new rules of the modules of an edited file, in each environment that
 * uses them. It runs the plugins before StyleX too, because StyleX cannot read some
 * raw files, for example a file with compile-time macros.
 *
 * It does not use a request of Vite. The browser would share such a compile, and
 * Vite would keep its result.
 */
async function compileEditedModules(
  targets: readonly CompileTarget[],
  source: string,
  mayHaveStyleX: (id: string) => boolean,
  nextOrder: () => number
): Promise<void> {
  await Promise.all(
    targets.flatMap(({ compile, isCompiled, modules }) =>
      Array.from(modules, async module => {
        const { id, isSelfAccepting } = module;

        // Vite sets this value in the first compile. A module that nothing asked for,
        // such as a lazy one, stays as it is.
        if (isSelfAccepting === undefined) return;
        if (!id || isCompiled(module) || !mayHaveStyleX(id)) return;

        try {
          await rulesCompile.run({ id, order: nextOrder(), loads: 0 }, () => compile(id, source));
        } catch {
          // StyleX stopped the compile, or the module has an error. The next request
          // for the module gives the same error to the user.
        }
      })
    )
  );
}

export interface ViteDevSheetHost {
  readonly cssPlaceholder: NormalizedOptions['useCssPlaceholder'];
  /** The rules of all modules. The plugin reads them, and this file changes them. */
  readonly rules: StyleXRules;
  readonly bundledDevCss: Pick<BundledDevCss, 'configureServer' | 'enabled' | 'refresh'>;
  /** The path of the standalone stylesheet, or `null` before a page asks for it. */
  readonly linkPath: () => string | null;
  /** Tells if the path of a file or a module has an extension that the user selected. */
  readonly hasValidExtension: (file: string) => boolean;
  readonly hasStyleX: (code: string) => boolean;
  /** Tells if StyleX compiles a module. */
  readonly isSelected: (id: string) => boolean;
}

export interface ViteDevSheet {
  /** The running dev server, or `null` in a build and on other hosts. */
  readonly server: ViteDevServer | null;
  readonly configureServer: (server: ViteDevServer) => void;
  /**
   * Waits until the server compiled the static imports of the first page, or closes. The id is
   * the module that waits.
   */
  readonly waitForPage: (id: string) => Promise<void>;
  /** The rules for a stylesheet, with the ones that the last edits replaced. */
  readonly servedRules: () => StyleXRules;
  /** Keeps the rules of a module, or drops them if it has none. */
  readonly recordRules: (id: string, moduleRules: StyleXMetadata['stylex'] | undefined) => void;
  /** Notes the start of a compile. Without it, an old compile can replace newer rules. */
  readonly noteLoad: (context: object, id: string, hostOptions: unknown) => void;
  /**
   * Notes a compile of a module. Gives `false` if its rules must not be recorded, because
   * a newer compile or a different environment has them.
   */
  readonly noteCompile: (
    context: object,
    id: string,
    hasStyleX: boolean,
    hostOptions: unknown
  ) => boolean;
  /** Notes that all plugins compiled a module for the browser, with no error. */
  readonly noteBrowserCompile: (context: object, id: string, hostOptions: unknown) => void;
  /** Notes that a stylesheet with the marker takes the rules at this moment. */
  readonly noteStylesheetRules: (id: string) => void;
  /** Notes that a page has a stylesheet with the marker behind a `<link>`. */
  readonly noteLinkedStylesheet: (id: string) => void;
  /** The revision of the rules in the newest answer for a marker stylesheet. */
  readonly stylesheetRevisionOf: (id: string) => number | undefined;
  /** Notes that the server makes the HTML of a page. Gives the number of that HTML. */
  readonly notePage: () => number;
  /** Writes an error of a module to the log, if it is not the last one of that module. */
  readonly logError: (id: string, message: string, error: unknown) => void;
  /** Notes that the module has no error now. */
  readonly forgetError: (id: string) => void;
  readonly handleHotUpdate: (context: HmrContext) => Promise<ModuleNode[] | undefined>;
}

export default function createViteDevSheet({
  bundledDevCss,
  cssPlaceholder,
  hasStyleX,
  hasValidExtension,
  isSelected,
  linkPath,
  rules,
}: ViteDevSheetHost): ViteDevSheet {
  // Scoped to this plugin instance so multiple compilers/builds sharing the
  // same process (e.g. Next.js client/server, or several Vite dev servers)
  // don't clobber each other's dev-server reference or invalidation flag.
  let currentServer: ViteDevServer | null = null;
  let currentServerEnd: Promise<void> | null = null;
  // Counts the changes of the collected rules. A refresh is owed
  // whenever this moves past the revision the last one covered, which is what
  // makes late modules -- anything behind a dynamic import -- reach the browser.
  let rulesRevision = 0;
  let refreshedRulesRevision = 0;
  let cssRefreshTimer: ReturnType<typeof setTimeout> | null = null;
  // The last edit for which the hot update hook updated the stylesheets with the marker, and
  // the revision of the rules at that moment.
  let lastEdit: { readonly revision: number; readonly timestamp: number } | null = null;
  // The refresh that runs at this moment, and the revision that it covers.
  let runningRefresh: { readonly revision: number; readonly end: Promise<void> } | null = null;
  // A refresh whose update never reached the browser leaves the stylesheet
  // stale, and no further transform is guaranteed to come along and re-arm it,
  // so the failure has to retry itself. Counted so a permanently broken socket
  // cannot turn into an endless retry loop.
  let cssRefreshFailures = 0;
  // Which stylesheets hold the marker, keyed by file path. Cleared per file by
  // the watcher below, since only an edit can change the answer.
  const cssMarkerCache = new Map<string, boolean>();
  // The modules that the dev server compiled, keyed by module id.
  const devModules = new Map<string, DevModuleRecord>();
  // The hot update hook counts its compiles when they start. For each module and
  // environment: the number of the last compile that gave rules, and the count at the
  // moment when the last request started.
  let hookCompileCount = 0;
  const hookCompiles = new Map<string, number>();
  const requestStarts = new Map<string, number>();
  // The files that the hot update hook compiles at this moment.
  const runningCompiles = new Map<string, RunningCompile>();
  // The last message about the stylesheet got to no browser.
  let isStylesheetUnannounced = false;
  // The revision of the rules in the newest answer for each marker stylesheet, by module id.
  const stylesheetRevisions = new Map<string, number>();
  // The marker stylesheets that a page has behind a `<link>`, by module id.
  const linkedStylesheets = new Set<string>();
  // The number of the changed and deleted files. The first compile of a module also changes the
  // rules, but it makes no code old.
  let editCount = 0;
  // By the number of the HTML. The server keeps them, because a browser can send anything.
  let lastPage = 0;
  const pages = new Map<number, PageRecord>();
  // An old rule in the browser does no harm, so the browser gets no message about this.
  const replacedRules = createReplacedRules(forgetClientStylesheets);

  // Removes the marker stylesheets for the browser from the cache of Vite. The server keeps
  // its own copies, because their removal would run the server code again. Vite 4 and 5 have
  // one cache for both, so there the old rules stay until the next change.
  function forgetClientStylesheets(): void {
    const moduleGraph = currentServer?.environments?.client.moduleGraph;

    if (!moduleGraph) return;

    for (const id of [...stylesheetRevisions.keys(), ...linkedStylesheets]) {
      const module = moduleGraph.getModuleById(id);

      if (module) moduleGraph.invalidateModule(module);
    }
  }

  // Both kinds go out for each marker stylesheet: one reached through `<link>` is
  // swapped in place by a `css-update`, while one imported from JavaScript lives
  // in a `<style>` element that only a `js-update` of its module re-injects. The
  // graph does not tell the two apart (a linked stylesheet is registered as a
  // `js` node too), and the client ignores the kind with no target. The
  // standalone stylesheet is always linked.
  function stylesheetUpdate(paths: readonly string[]): UpdatePayload {
    const kinds = cssPlaceholder
      ? (['css-update', 'js-update'] as const)
      : (['css-update'] as const);
    const timestamp = Date.now();

    return {
      type: 'update',
      updates: paths.flatMap(url =>
        kinds.map(type => ({ type, acceptedPath: url, path: url, timestamp }))
      ),
    };
  }

  // Debounced so a burst of transforms costs one refresh, and re-armable so the
  // next burst gets its own.
  function scheduleCssRefresh(): void {
    if (cssRefreshTimer || rulesRevision === refreshedRulesRevision) return;

    cssRefreshTimer = setTimeout(() => {
      // `setTimeout` expects a void-returning callback. The refresh handles its own errors.
      void refreshCss();
    }, 50);
  }

  function cancelCssRefresh(): void {
    if (cssRefreshTimer) clearTimeout(cssRefreshTimer);
    cssRefreshTimer = null;
  }

  // Tells the browser to get the new rules, at this moment. Callers that need the same rules
  // share one refresh.
  function refreshCss(): Promise<void> {
    cancelCssRefresh();

    if (runningRefresh?.revision === rulesRevision) return runningRefresh.end;

    const current = {
      revision: rulesRevision,
      end: sendCss().finally(() => {
        if (runningRefresh === current) runningRefresh = null;
      }),
    };

    runningRefresh = current;

    return current.end;
  }

  // The current server can close, or a new one can start, while this reads the stylesheets.
  async function sendCss(): Promise<void> {
    const server = currentServer;
    if (!server) return;

    const coveredRevision = rulesRevision;

    try {
      if (bundledDevCss.enabled) {
        // No module graph to invalidate under bundled serve: the browser is
        // told to refetch the served stylesheet instead.
        bundledDevCss.refresh();
      } else {
        const cssModules = await collectMarkerModules(server, cssPlaceholder, cssMarkerCache);

        // The state is now that of a different server.
        if (currentServer !== server) return;

        const oldModules = cssModules.filter(module => !hasEditUpdate(server, module));
        const paths = oldModules.map(({ url }) => url);
        const standalonePath = cssPlaceholder ? null : linkPath();

        if (standalonePath) paths.push(standalonePath);

        for (const module of oldModules) server.moduleGraph.invalidateModule(module);

        // A page loads its modules before it opens its socket.
        if (cssModules.length > 0 || standalonePath) {
          isStylesheetUnannounced = server.ws.clients.size === 0;
        }
        if (paths.length > 0) server.ws.send(stylesheetUpdate(paths));
      }

      // Only now is the revision genuinely covered. Recording it before the
      // send would call a refresh done that the browser never heard about.
      refreshedRulesRevision = coveredRevision;
      cssRefreshFailures = 0;

      // Rules that arrived while this refresh was in flight need their own.
      scheduleCssRefresh();
    } catch (error) {
      console.error('StyleX: failed to refresh the stylesheet in the browser', error);

      // The revision is untouched, so the refresh is still owed. Re-arm it
      // here because nothing else will, and stop once the budget is spent so
      // a socket that never recovers cannot spin.
      cssRefreshFailures += 1;

      if (cssRefreshFailures < MAX_CSS_REFRESH_FAILURES && currentServer === server) {
        scheduleCssRefresh();
      }
    }
  }

  // Tells if the browser got the newest stylesheet with the last edit. A second message would
  // compile and load the same stylesheet again. Vite writes the time of the edit on each module
  // that it sends. It does not send the stylesheet if a different plugin stops the update.
  function hasEditUpdate(server: ViteDevServer, { id, lastHMRTimestamp }: ModuleNode): boolean {
    if (id === null || lastEdit?.revision !== rulesRevision) return false;
    if (linkedStylesheets.has(id)) return true;

    const clientGraph = server.environments?.client.moduleGraph;
    const sentAt = clientGraph ? clientGraph.getModuleById(id)?.lastHMRTimestamp : lastHMRTimestamp;

    return sentAt !== undefined && sentAt >= lastEdit.timestamp;
  }

  // Tells if a page with an open socket has old rules, and no message to it is due. If a
  // refresh is due, the page gets that one. A second message could load the page again.
  function missedUpdate(server: ViteDevServer, revision: number): boolean {
    return currentServer === server && !cssRefreshTimer && revision < refreshedRulesRevision;
  }

  // A page runs a marker stylesheet. If the last update came before that, the page did not
  // use it.
  function answerStylesheet(server: ViteDevServer, report: unknown, client: WebSocketClient): void {
    if (!isStylesheetReport(report) || !missedUpdate(server, report.revision)) return;
    if (!stylesheetRevisions.has(report.id)) return;

    const module = server.moduleGraph.getModuleById(report.id);

    if (module) client.send(stylesheetUpdate([module.url]));
  }

  // The paths of the stylesheets that a page can have behind a `<link>`. The client can
  // update these at any time after its socket opens.
  function linkedPaths(server: ViteDevServer): string[] {
    const paths = cssPlaceholder
      ? Array.from(linkedStylesheets, id => server.moduleGraph.getModuleById(id)?.url)
      : [linkPath()];

    return paths.filter(url => typeof url === 'string');
  }

  // A page opened its socket. The last update can be from before that.
  function answerPage(server: ViteDevServer, report: unknown, client: WebSocketClient): void {
    if (currentServer !== server || !isPageReport(report)) return;

    const page = pages.get(report.page);

    if (!page) return;

    // The code, the stylesheet and the HTML can each be an old copy from the cache of the
    // browser.
    if (report.isRestored) {
      // A new stylesheet does not have the classes of old code, so the page must get all of
      // them again. This occurs one time, because a reload is not a step back.
      if (page.madeAt < rulesRevision && page.editCount < editCount) {
        client.send({ type: 'full-reload', path: '*' });
        return;
      }

      // The code is not old, but the stylesheet can be from before the last answer.
      page.answeredAt = page.madeAt;
    }

    const paths = linkedPaths(server);

    if (paths.length === 0 || !missedUpdate(server, page.answeredAt)) return;

    // The Vite client can load the page again for an update. If the host keeps the HTML, the
    // page then sends the same report. Without this, each answer would start the next load.
    page.answeredAt = refreshedRulesRevision;
    client.send(stylesheetUpdate(paths));
  }

  // The collected rules changed, so the browser needs the stylesheet again.
  function announceRulesChange(): void {
    rulesRevision += 1;

    if (!currentServer) return;

    // New rules deserve a fresh set of attempts, so the retry budget
    // counts only the failures that happened with no new work in between.
    cssRefreshFailures = 0;
    scheduleCssRefresh();
  }

  // Keeps the rules of a module, or drops them if it has none. The rules
  // accumulate across a watch session, so old ones would stay in the sheet.
  function recordRules(id: string, moduleRules: StyleXMetadata['stylex'] | undefined): void {
    const nextRules = moduleRules?.length ? moduleRules : undefined;

    if (isDeepStrictEqual(rules[id], nextRules)) return;

    if (currentServer) {
      replacedRules.keep(id, rules[id] ?? []);
      // No browser will ask for the new code, so there is nothing to wait for.
      if (!devModules.get(id)?.isInBrowser) replacedRules.release(id);
    }

    if (nextRules) {
      rules[id] = nextRules;
    } else {
      Reflect.deleteProperty(rules, id);
    }

    announceRulesChange();
  }

  // Notes that a compile of the module starts, which is when a plugin loads it.
  function noteLoad(context: object, id: string, hostOptions: unknown): void {
    const compile = rulesCompile.getStore();

    if (compile?.id === id) compile.loads += 1;
    if (!isOnlyForRules(id)) {
      requestStarts.set(compileKeyOf(context, id, hostOptions), hookCompileCount);
    }
  }

  // Tells if the hook started a compile of the module after this request, and has its rules.
  // The request can then have the code before the edit. Vite does not know this, because it
  // gets no result of the hook. There is one exception: if a different plugin loads the module,
  // Vite does not call the load hook of this plugin, so the start of the request is not known.
  // An old request can then replace newer rules, until the browser asks for the module again.
  function isOlderThanHook(compileKey: string): boolean {
    const start = requestStarts.get(compileKey) ?? hookCompileCount;

    return (hookCompiles.get(compileKey) ?? 0) > start;
  }

  // Tells if Vite has the result of a newer request. A request that still runs then has
  // the code before the edit.
  function isOlderThanRequest(
    server: ViteDevServer,
    context: object,
    id: string,
    hostOptions: unknown
  ): boolean {
    if (hasDevEnvironment(context)) {
      return !!context.environment.moduleGraph.getModuleById(id)?.transformResult;
    }

    const module = server.moduleGraph.getModuleById(id);

    return !!(isServerCompile(hostOptions) ? module?.ssrTransformResult : module?.transformResult);
  }

  // Notes the result of a compile. Gives `false` if a different environment has
  // the StyleX code of the module: server components, for example, get only a
  // reference to a module of the browser, and that must not remove its rules.
  function noteCompile(
    context: object,
    id: string,
    isStyled: boolean,
    hostOptions: unknown
  ): boolean {
    if (!currentServer) return true;

    const compileKey = compileKeyOf(context, id, hostOptions);

    if (isOnlyForRules(id)) {
      hookCompiles.set(compileKey, rulesCompile.getStore()?.order ?? 0);
    } else if (isOlderThanHook(compileKey)) {
      return false;
    }

    if (isOlderThanRequest(currentServer, context, id, hostOptions)) return false;

    const previous = devModules.get(id);
    const isServer = isServerCompile(hostOptions);
    const environment = environmentOf(context, hostOptions);
    const isOwner = isStyled || (previous?.styledIn ?? environment) === environment;

    devModules.set(id, {
      styledIn: isStyled ? environment : isOwner ? undefined : previous?.styledIn,
      isServerOnly: !currentServer.environments && (previous?.isServerOnly ?? true) && isServer,
      isInBrowser: previous?.isInBrowser ?? false,
      // A module with no StyleX has no error, so the next one is news.
      loggedError: isStyled || !isOwner ? previous?.loggedError : undefined,
    });

    return isOwner;
  }

  // A compile of the hook does not come here, because the browser does not get it.
  function noteBrowserCompile(context: object, id: string, hostOptions: unknown): void {
    const record = devModules.get(id);

    if (!record || isOlderThanHook(compileKeyOf(context, id, hostOptions))) return;

    record.isInBrowser = true;
    replacedRules.release(id);
  }

  // Runs one compile at a time for each file. After the last edit the file is
  // compiled one more time, so an old compile cannot replace newer rules.
  function compileNewestEdit(file: string, compile: () => Promise<void>): Promise<void> {
    const running = runningCompiles.get(file);

    if (running) {
      running.hasNewEdit = true;
      return running.end;
    }

    const current: RunningCompile = { hasNewEdit: false, end: Promise.resolve() };
    const compileUntilNewest = async () => {
      do {
        current.hasNewEdit = false;
        await compile();
      } while (current.hasNewEdit);
    };

    runningCompiles.set(file, current);
    current.end = compileUntilNewest().finally(() => {
      if (runningCompiles.get(file) === current) runningCompiles.delete(file);
    });

    return current.end;
  }

  // The hook, the browser and each environment compile the same broken text.
  function logError(id: string, message: string, error: unknown): void {
    const record = devModules.get(id);

    if (record?.loggedError === message) return;
    if (record) record.loggedError = message;

    console.error(message, error);
  }

  function forgetError(id: string): void {
    const record = devModules.get(id);

    if (record) record.loggedError = undefined;
  }

  // Forgets each module of a deleted file, also the ones with a query. The rules
  // stay after a restart of the server, and the records do not.
  function forgetDeletedFile(file: string): void {
    const isOfFile = (id: string) => id.split('?', 1)[0] === file;

    for (const ids of [linkedStylesheets, stylesheetRevisions]) {
      for (const id of ids.keys()) if (isOfFile(id)) ids.delete(id);
    }

    for (const compiles of [hookCompiles, requestStarts]) {
      for (const key of compiles.keys()) if (isOfFile(moduleIdOf(key))) compiles.delete(key);
    }

    for (const id of new Set([...devModules.keys(), ...Object.keys(rules)])) {
      if (!isOfFile(id)) continue;

      devModules.delete(id);
      recordRules(id, undefined);
      // Also the rules of an edit before this. A deleted module has no next compile.
      replacedRules.release(id);
    }
  }

  function configureServer(server: ViteDevServer): void {
    cancelCssRefresh();

    currentServer = server;
    runningRefresh = null;
    lastEdit = null;
    refreshedRulesRevision = rulesRevision;
    cssRefreshFailures = 0;
    cssMarkerCache.clear();
    devModules.clear();
    hookCompiles.clear();
    requestStarts.clear();
    runningCompiles.clear();
    stylesheetRevisions.clear();
    linkedStylesheets.clear();
    pages.clear();
    replacedRules.clear();
    isStylesheetUnannounced = false;

    bundledDevCss.configureServer(server);

    // Editing a stylesheet is the only thing that can add or remove its
    // marker, so the cached answer is dropped for exactly that file.
    // The watcher reports native paths, and Vite uses forward slashes.
    const forgetMarker = (file: string) => cssMarkerCache.delete(normalizePath(file));

    server.watcher.on('change', forgetMarker);
    server.watcher.on('unlink', forgetMarker);
    server.watcher.on('add', forgetMarker);

    const countEdit = () => {
      editCount += 1;
    };

    server.watcher.on('change', countEdit);
    server.watcher.on('unlink', countEdit);
    server.watcher.on('unlink', file => forgetDeletedFile(normalizePath(file)));

    server.ws.on('connection', () => {
      if (isStylesheetUnannounced && currentServer === server) announceRulesChange();
    });

    server.ws.on(STYLESHEET_REPORT_EVENT, (report: unknown, client) => {
      answerStylesheet(server, report, client);
    });
    server.ws.on(PAGE_REPORT_EVENT, (report: unknown, client) => {
      answerPage(server, report, client);
    });

    // The watcher sends no event when it closes, and most versions of Vite have no hook for it.
    const closeWatcher = server.watcher.close.bind(server.watcher);

    currentServerEnd = new Promise(resolve => {
      server.watcher.close = () => {
        resolve();
        forgetServer(server);

        return closeWatcher();
      };
    });
  }

  // Vite 4 and the first versions of Vite 5 cannot tell when the page has its modules. Most
  // later versions never end this wait if the server closes first, and the close waits for
  // the module that waits here.
  async function waitForPage(id: string): Promise<void> {
    await Promise.race([currentServer?.waitForRequestsIdle?.(id), currentServerEnd]);
  }

  // A restart closes the old server after it starts the new one, which must stay.
  function forgetServer(server: ViteDevServer): void {
    if (currentServer !== server) return;

    currentServer = null;
    cssMarkerCache.clear();
    replacedRules.clear();
    cancelCssRefresh();
  }

  // Vite tells the browser about an edit after this hook. A page reload can
  // ask for the stylesheet before the module, so the rules must be ready.
  async function handleHotUpdate({
    file,
    server,
    modules,
    read,
    timestamp,
  }: HmrContext): Promise<ModuleNode[] | undefined> {
    // For example a stylesheet or an image, which have no StyleX code. The
    // parts of a Vue file have their own extensions in the module id.
    if (!file.endsWith('.vue') && !hasValidExtension(file)) {
      return undefined;
    }

    // Vue, Svelte and Astro compare an edit with the version they compiled
    // last, so their plugin must be the first one to compile the file. The
    // transform hook gets the rules when the browser asks for the module.
    if (COMPILED_EXTENSIONS.has(extensionOf(file))) {
      const targets = compileTargetsOf(server, file, id => !!devModules.get(id)?.isServerOnly);

      await compileNewestEdit(file, async () => {
        // An editor can make a file empty before it writes it. This waits for
        // the content, but Vite itself does not wait when it loads a module.
        const source = await readIfExists(read);

        if (source === undefined) return;

        const mentionsStyleX = hasStyleX(source);

        await compileEditedModules(
          targets,
          source,
          // A macro can add StyleX that the text does not show. If this edit
          // is the first one that does it, the rules come with the module.
          id => isSelected(id) && (mentionsStyleX || devModules.get(id)?.styledIn !== undefined),
          () => {
            hookCompileCount += 1;

            return hookCompileCount;
          }
        );
      });

      // No rule changed, or a refresh already covered the new rules.
      if (rulesRevision === refreshedRulesRevision) return undefined;
    }

    // The standalone stylesheet is no module, so Vite does not send it with the edit. From
    // Vite 6.3, the browser finishes one message before the next one, and thus has the new
    // rules before the component uses them. An older client does not wait, so an element can
    // lose its style for a moment there if the stylesheet is slow.
    if (!cssPlaceholder) {
      if (rulesRevision !== refreshedRulesRevision) await refreshCss();

      return undefined;
    }

    const cssModules = await collectMarkerModules(server, cssPlaceholder, cssMarkerCache);

    for (const module of cssModules) server.moduleGraph.invalidateModule(module);

    lastEdit = { revision: rulesRevision, timestamp };

    const isLinked = ({ id }: ModuleNode) => id !== null && linkedStylesheets.has(id);
    const linked = cssModules.filter(isLinked);

    // The browser starts all updates of one message at the same time. It runs an imported
    // stylesheet together with the component, but it does not wait for a linked one. Thus a
    // linked one has its own message, as the standalone stylesheet.
    if (linked.length > 0) server.ws.send(stylesheetUpdate(linked.map(({ url }) => url)));
    if (linked.length === cssModules.length) return undefined;

    // The array replaces the modules that Vite updates.
    return [...modules, ...cssModules.filter(module => !isLinked(module))];
  }

  return {
    get server() {
      return currentServer;
    },
    configureServer,
    forgetError,
    handleHotUpdate,
    logError,
    noteBrowserCompile,
    noteCompile,
    noteLoad,
    noteLinkedStylesheet(id) {
      linkedStylesheets.add(id);
    },
    notePage() {
      lastPage += 1;
      // Not the newest revision: until the next refresh, Vite can give the stylesheet with
      // the marker from its cache. The page thus never has older rules than this.
      pages.set(lastPage, {
        madeAt: refreshedRulesRevision,
        editCount,
        answeredAt: refreshedRulesRevision,
      });
      // The numbers have no gap, so this is the oldest page.
      pages.delete(lastPage - MAX_PAGES);

      return lastPage;
    },
    noteStylesheetRules(id) {
      stylesheetRevisions.set(id, rulesRevision);
    },
    recordRules,
    servedRules: () => replacedRules.addTo(rules),
    waitForPage,
    stylesheetRevisionOf: id => stylesheetRevisions.get(id),
  };
}
