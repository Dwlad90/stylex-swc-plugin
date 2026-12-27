import { once } from 'node:events';
import { promises } from 'node:fs';
import { mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { createServer as createHttpServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import path from 'node:path';

import { build, createServer } from 'vite';
import type { HotPayload, Plugin, PluginOption } from 'vite';
import { afterEach, describe, expect, test, vi } from 'vitest';

import type { UnpluginStylexRSOptions } from '../src/types';
import stylexSwc from '../src/vite';

const roots: string[] = [];
const placeholder = '/* @stylex-placeholder */';

afterEach(async () => {
  await Promise.all(roots.splice(0).map(root => rm(root, { recursive: true, force: true })));
});

// Stands in for the runtime so the fixtures never need the real package
// installed; the compiler only cares that the import resolves.
const stylexRuntimeStub = {
  name: 'stylex-runtime-stub',
  resolveId(id) {
    return id === '@stylexjs/stylex' ? '\0stylex-runtime-stub' : null;
  },
  load(id) {
    return id === '\0stylex-runtime-stub' ? 'export const create = value => value;' : null;
  },
} satisfies Plugin;

/**
 * Turns Vite's file watcher off, which every dev-server fixture below passes.
 *
 * A fixture writes its files and starts a server on the same directory a
 * moment later. The operating system can report those writes to the fresh
 * watcher, and the plugin then runs a hot update nobody asked for: under load
 * that update lands inside the test and transforms the stylesheet a second
 * time. Without a watcher the only events are the ones a test emits itself,
 * which is what these tests mean to measure.
 */
const NO_FILE_EVENTS = null;

// Each fixture gets its own root so the temp directories cannot collide, and
// every root is registered for the afterEach cleanup.
async function writeFixtureRoot(prefix: string, files: Record<string, string>): Promise<string> {
  const root = await mkdtemp(path.join(process.cwd(), prefix));
  roots.push(root);

  await Promise.all([
    writeFile(path.join(root, 'package.json'), JSON.stringify({ type: 'module' })),
    ...Object.entries(files).map(async ([file, source]) => {
      const filePath = path.join(root, file);
      await mkdir(path.dirname(filePath), { recursive: true });
      await writeFile(filePath, source);
    }),
  ]);

  return root;
}

async function transformFixture(
  files: Record<string, string>,
  transformCss: (css: string) => string,
  options: UnpluginStylexRSOptions = {}
): Promise<void> {
  const root = await writeFixtureRoot('.stylex-define-consts-', {
    'stylex.css': `${placeholder}\n`,
    ...files,
  });

  const server = await createServer({
    root,
    logLevel: 'silent',
    optimizeDeps: { noDiscovery: true },
    plugins: [
      stylexRuntimeStub,
      stylexSwc({
        ...options,
        useCssPlaceholder: placeholder,
        rsOptions: {
          dev: true,
          unstable_moduleResolution: { type: 'commonJS' },
          ...options.rsOptions,
        },
        transformCss,
      }),
    ],
    server: { middlewareMode: true, preTransformRequests: false, watch: NO_FILE_EVENTS },
  });

  try {
    await server.transformRequest('/styles.ts');
    await server.transformRequest('/stylex.css');
  } finally {
    await server.close();
  }
}

const buildFixtureSource = `import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  root: { color: 'red' },
});
`;

const buildFixtureHtml =
  '<!doctype html><html><head></head><body><script type="module" src="/main.js"></script></body></html>\n';

// One document pulling in one StyleX module is all either host below needs to
// reach the link injection.
const linkFixtureFiles: Record<string, string> = {
  'index.html': buildFixtureHtml,
  'main.js': buildFixtureSource,
};

// The host is the only thing the two fixtures disagree about, so `dev` is the
// only knob: everything that decides the injected href is shared.
function linkFixturePlugins(dev: boolean): PluginOption[] {
  return [
    stylexRuntimeStub,
    stylexSwc({
      fileName: 'stylex.css',
      rsOptions: { dev, unstable_moduleResolution: { type: 'commonJS' } },
    }),
  ];
}

// Builds for real rather than calling the href helper directly: what only a
// build can settle is which base Vite actually hands the plugin. The per-base
// string cases are covered far more precisely in resolveStylesheetHref.test.ts.
async function buildIndexHtml(base: string, pages: string[] = []): Promise<Record<string, string>> {
  const root = await writeFixtureRoot('.stylex-vite-base-', {
    ...linkFixtureFiles,
    ...Object.fromEntries(pages.map(page => [page, buildFixtureHtml])),
  });

  await build({
    base,
    build: {
      // Spelled out because the assertions read the emitted HTML back off disk.
      write: true,
      rolldownOptions: { input: ['index.html', ...pages].map(page => path.join(root, page)) },
    },
    configFile: false,
    logLevel: 'silent',
    plugins: linkFixturePlugins(false),
    root,
  });

  const built = await Promise.all(
    ['index.html', ...pages].map(async (page): Promise<[string, string]> => [
      page,
      await readFile(path.join(root, 'dist', page), 'utf8'),
    ])
  );

  return Object.fromEntries(built);
}

// The dev server is the one host where the injected href and the path the CSS
// middleware answers on are allowed to differ, and it resolves `base` on its
// own terms, so it needs its own fixture rather than the build one above.
async function transformDevIndexHtml(base: string): Promise<string> {
  const root = await writeFixtureRoot('.stylex-vite-dev-base-', linkFixtureFiles);

  const server = await createServer({
    base,
    configFile: false,
    logLevel: 'silent',
    optimizeDeps: { noDiscovery: true },
    plugins: linkFixturePlugins(true),
    root,
    server: { middlewareMode: true, preTransformRequests: false, watch: NO_FILE_EVENTS },
  });

  try {
    // Collects the rules the injection needs; nothing has requested the module
    // yet at the point the document is transformed.
    await server.transformRequest('/main.js');

    return await server.transformIndexHtml('/index.html', buildFixtureHtml);
  } finally {
    await server.close();
  }
}

const containerConsts = `import * as stylex from '@stylexjs/stylex';

export const Container = stylex.defineConsts({
  query: '@container example (max-width: 600px)',
});
`;

const containerStyles = `import * as stylex from '@stylexjs/stylex';
import { Container } from './tokens.stylex';

export const styles = stylex.create({
  root: {
    display: {
      default: 'flex',
      [Container.query]: 'none',
    },
  },
});
`;

function rejectUnresolvedAtRules(css: string): string {
  if (/var\(--[^)]+\)\s*\{/.test(css)) throw new Error('Invalid unresolved at-rule');
  return css;
}

// The reported bug needs one StyleX module to be transformed *after* the
// placeholder CSS has already been loaded. A slow transform makes that ordering
// deterministic; a large module graph produces it on its own.
function delayModuleTransform(suffix: string, ms: number): Plugin {
  return {
    name: 'delay-module-transform',
    enforce: 'pre',
    async transform(code, id) {
      if (!id.endsWith(suffix)) return null;

      await new Promise(resolve => {
        setTimeout(resolve, ms);
      });

      return code;
    },
  };
}

const eagerPlaceholderSource = `import * as stylex from '@stylexjs/stylex';
import './global.css';

export const styles = stylex.create({ eager: { color: 'red' } });

void import('./lazy.js');
`;

const lazyPlaceholderSource = `import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({ lazy: { backgroundColor: 'blue' } });
`;

// Mirrors the reproduction from issue #1276: an eager rule, a rule behind a
// dynamic import, and a stylesheet carrying the marker.
const placeholderFixtureFiles: Record<string, string> = {
  'index.html': buildFixtureHtml,
  'main.js': eagerPlaceholderSource,
  'lazy.js': lazyPlaceholderSource,
  'global.css': `body { margin: 0; }\n${placeholder}\n.after-marker { color: green; }\n`,
};

type BuiltCssFile = { name: string; source: string; linked: boolean };

// Reads every emitted stylesheet back off disk together with whether the
// document actually links it, which is the distinction the bug turns on.
async function readBuiltCss(outDir: string, html: string): Promise<BuiltCssFile[]> {
  const entries = await readdir(outDir, { recursive: true, withFileTypes: true });
  const cssFiles = entries
    .filter(entry => entry.isFile() && entry.name.endsWith('.css'))
    .map(entry => path.relative(outDir, path.join(entry.parentPath, entry.name)));

  return Promise.all(
    cssFiles.toSorted().map(async name => ({
      name,
      source: await readFile(path.join(outDir, name), 'utf8'),
      linked: html.includes(name.split(path.sep).join('/')),
    }))
  );
}

interface PlaceholderBuildOptions {
  cssCodeSplit?: boolean;
  cssMinify?: boolean | 'esbuild' | 'lightningcss';
  files?: Record<string, string>;
  manifest?: boolean;
  onWarn?: (warning: { message: string }) => void;
  plugins?: PluginOption[];
  pluginOptions?: UnpluginStylexRSOptions;
}

interface PlaceholderBuildResult {
  css: BuiltCssFile[];
  html: string;
  outDir: string;
}

// Builds the placeholder fixture for real: only a full build exercises the
// ordering between the plugin hooks and the bundler's own CSS asset.
//
// `fileName` is deliberately left unset: placeholder mode emits no standalone
// stylesheet, so the option is inert here and naming it would suggest coverage
// that does not exist.
async function runPlaceholderBuild(
  options: PlaceholderBuildOptions = {}
): Promise<PlaceholderBuildResult> {
  const root = await writeFixtureRoot('.stylex-vite-placeholder-', {
    ...placeholderFixtureFiles,
    ...options.files,
  });

  await build({
    build: {
      cssCodeSplit: options.cssCodeSplit ?? false,
      cssMinify: options.cssMinify,
      manifest: options.manifest,
      outDir: 'dist',
      write: true,
      rolldownOptions: options.onWarn
        ? { onLog: (_level, log) => options.onWarn?.(log) }
        : undefined,
    },
    configFile: false,
    logLevel: 'silent',
    plugins: [
      ...(options.plugins ?? [delayModuleTransform('/lazy.js', 100)]),
      stylexRuntimeStub,
      stylexSwc({
        useCssPlaceholder: placeholder,
        ...options.pluginOptions,
        rsOptions: {
          dev: false,
          unstable_moduleResolution: { type: 'commonJS' },
          ...options.pluginOptions?.rsOptions,
        },
      }),
    ],
    root,
  });

  const outDir = path.join(root, 'dist');
  const html = await readFile(path.join(outDir, 'index.html'), 'utf8');

  return { css: await readBuiltCss(outDir, html), html, outDir };
}

// Most tests only look at the stylesheets.
async function buildPlaceholderFixture(
  options: PlaceholderBuildOptions = {}
): Promise<BuiltCssFile[]> {
  return (await runPlaceholderBuild(options)).css;
}

// Counting occurrences is what separates "the rules are present" from "the
// rules are present once", which is the difference an appended copy hides.
function countOccurrences(source: string, needle: string): number {
  return source.split(needle).length - 1;
}

// Drops the bundler's stylesheets before the injection runs, which is the one
// way to reach "the marker was in the build but nothing can carry the rules"
// without an exotic host configuration.
const dropCssAssets: Plugin = {
  name: 'drop-css-assets',
  // Also `post`, and registered ahead of the plugin under test, so the
  // stylesheets are gone by the time the injection looks for them.
  generateBundle: {
    order: 'post',
    handler(_options, bundle) {
      for (const fileName of Object.keys(bundle)) {
        if (fileName.endsWith('.css')) Reflect.deleteProperty(bundle, fileName);
      }
    },
  },
};

// Stands in for a CSS plugin or minifier that removes the build placeholder,
// which leaves the stylesheet in the bundle but with nowhere to put the rules.
const eatBuildPlaceholder: Plugin = {
  name: 'eat-build-placeholder',
  // Also `post`, and registered ahead of the plugin under test, so the marker is
  // already gone by the time the injection looks for it.
  generateBundle: {
    order: 'post',
    handler(_options, bundle) {
      for (const output of Object.values(bundle)) {
        if (output.type !== 'asset' || !output.fileName.endsWith('.css')) continue;

        output.source = output.source
          .toString()
          .split('@layer __stylex_build_placeholder__;')
          .join('');
      }
    },
  },
};

// Comfortably past the plugin's 50ms debounce, and past the retry that follows
// a refresh whose update could not be sent.
async function settle(): Promise<void> {
  await new Promise(resolve => {
    setTimeout(resolve, 200);
  });
}

/**
 * Waits until a count of work the dev server did is above zero and stops
 * moving.
 *
 * A refresh is debounced, and it arms another one when rules arrive while it
 * runs or when its update could not be sent, so the work does not all land
 * inside one fixed pause. Under load a pause expires between two steps of that
 * chain, and the caller then measures the machine instead of the behaviour.
 * Two quiet windows in a row say the chain has ended.
 *
 * Two is enough only because a window is longer than a step of the chain:
 * `settle` waits 200 ms and the re-arm in `src/index.ts` fires at 50 ms, so a
 * chain still running cannot stay quiet across one window, let alone two. Move
 * either number towards the other and this needs more windows, or a longer one.
 */
async function waitUntilSteady(count: () => number, work: string): Promise<void> {
  const deadline = Date.now() + 10_000;
  let previous = -1;

  for (let steady = 0; steady < 2;) {
    if (Date.now() >= deadline) {
      // Returning here would compare whatever counts happened to be current,
      // so the test could pass on a server that never settles. The two cases
      // read the same from the count alone, so the message tells them apart.
      const total = count();

      throw new Error(
        total === 0
          ? `The dev server did not start ${work} within 10s.`
          : `The dev server did not stop ${work} within 10s. Count: ${total}.`
      );
    }

    await settle();

    const current = count();

    // Zero is work that has not started, not work that has ended, and two
    // quiet windows over it would read as settled.
    steady = current > 0 && current === previous ? steady + 1 : 0;
    previous = current;
  }
}

// The dev server every placeholder refresh test runs against. Request
// pre-transform is off so each test decides exactly when a module is
// transformed, which is what the refresh behaviour turns on.
async function createPlaceholderDevServer(prefix: string) {
  const root = await writeFixtureRoot(prefix, placeholderFixtureFiles);

  return createServer({
    configFile: false,
    logLevel: 'silent',
    optimizeDeps: { noDiscovery: true },
    plugins: [
      stylexRuntimeStub,
      stylexSwc({
        rsOptions: { dev: true, unstable_moduleResolution: { type: 'commonJS' } },
        useCssPlaceholder: placeholder,
      }),
    ],
    root,
    server: { middlewareMode: true, preTransformRequests: false, watch: NO_FILE_EVENTS },
  });
}

// Stands in for a compile-time macro. StyleX cannot read `brand()`, so a module
// that has it compiles only after this plugin.
const expandBrandMacro: Plugin = {
  name: 'expand-brand-macro',
  enforce: 'pre',
  transform(code) {
    return code.includes('brand(') ? code.replaceAll(/brand\(('[^']+')\)/g, '$1') : null;
  },
};

const macroSource = (...colors: string[]): string => `import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
${colors.map((color, index) => `  s${index}: { color: brand('${color}') },`).join('\n')}
});
`;

interface MacroEdit {
  errors: HotPayload[];
  servedCss: string;
  updatedPaths: string[];
}

// Serves a module and edits it as an editor does. After the first message from
// the dev server it fetches only the stylesheet, because a page reload can ask
// for the stylesheet before the module. Reports what the browser got.
async function editMacroModule(
  before: string,
  after: string,
  {
    options = {},
    ssr = false,
    truncateFirst = false,
    url = '/main.js',
  }: {
    options?: UnpluginStylexRSOptions;
    ssr?: boolean;
    truncateFirst?: boolean;
    url?: string;
  } = {}
): Promise<MacroEdit> {
  const root = await writeFixtureRoot('.stylex-vite-hot-macro-', {
    'index.html': buildFixtureHtml,
    'main.js': before,
    'global.css': `${placeholder}\n`,
  });
  const server = await createServer({
    configFile: false,
    logLevel: 'silent',
    optimizeDeps: { noDiscovery: true },
    plugins: [
      expandBrandMacro,
      stylexRuntimeStub,
      stylexSwc({
        rsOptions: { dev: true, unstable_moduleResolution: { type: 'commonJS' } },
        ...options,
      }),
    ],
    root,
    server: { middlewareMode: true, preTransformRequests: false, watch: NO_FILE_EVENTS },
  });
  const http = createHttpServer(server.middlewares);
  // The plugin keeps a reference to `send`, so the spy must come first.
  const send = vi.spyOn(server.ws, 'send');

  try {
    http.listen(0, '127.0.0.1');
    await once(http, 'listening');

    const { port } = http.address() as AddressInfo;
    const cssPath = options.useCssPlaceholder ? '/global.css' : '/stylex.css';

    await server.environments[ssr ? 'ssr' : 'client'].transformRequest(url);
    await server.transformRequest('/global.css');
    await server.transformIndexHtml('/index.html', buildFixtureHtml);
    // The first refresh must end before the edit. The count can stay at zero,
    // because only one of the two CSS modes has such a refresh.
    await waitUntilSteady(() => send.mock.calls.length + 1, 'sending the first refresh');
    send.mockClear();

    const file = path.join(root, 'main.js');

    // Some editors make the file empty before they write it, and the watcher
    // can report the empty file.
    if (truncateFirst) {
      await writeFile(file, '');
      server.watcher.emit('change', file);
      await new Promise(resolve => {
        setTimeout(resolve, 2);
      });
      await writeFile(file, after);
    } else {
      await writeFile(file, after);
      server.watcher.emit('change', file);
    }

    await vi.waitFor(() => expect(send).toHaveBeenCalled(), 5000);

    const response = await fetch(`http://127.0.0.1:${port}${cssPath}`, {
      headers: { accept: 'text/css' },
    });
    const payloads = send.mock.calls.map(([payload]) => payload as unknown as HotPayload);

    return {
      errors: payloads.filter(payload => payload.type === 'error'),
      servedCss: await response.text(),
      updatedPaths: payloads.flatMap(payload =>
        payload.type === 'update' ? payload.updates.map(update => update.path) : []
      ),
    };
  } finally {
    http.closeAllConnections();
    http.close();
    await server.close();
  }
}

// Counts how many times the dev server is told the placeholder stylesheet is
// stale. Without a bundle step that invalidation is the only way rules
// collected after the stylesheet was served can reach the browser.
async function countDevCssInvalidations(): Promise<number> {
  const server = await createPlaceholderDevServer('.stylex-vite-dev-refresh-');
  const invalidate = vi.spyOn(server.moduleGraph, 'invalidateModule');

  try {
    await server.transformRequest('/main.js');
    await server.transformRequest('/global.css');
    await settle();

    const beforeLateModule = invalidate.mock.calls.length;

    // The module behind the dynamic import is transformed only now, long after
    // the stylesheet was served.
    await server.transformRequest('/lazy.js');
    await settle();

    return invalidate.mock.calls.length - beforeLateModule;
  } finally {
    invalidate.mockRestore();
    await server.close();
  }
}

// Drives a dev server whose CSS updates never reach the browser, and reports
// the attempts made before the retries had time to stop and after. The
// stylesheet stays stale until an update lands, so a failure has to be retried;
// a retry that never gives up keeps adding attempts in the second window.
async function measureFailedRefreshRetries(): Promise<{
  attempts: number;
  attemptsAfterSettling: number;
}> {
  const server = await createPlaceholderDevServer('.stylex-vite-dev-retry-');
  const error = vi.spyOn(console, 'error').mockImplementation(() => {});
  const send = vi.spyOn(server.ws, 'send').mockImplementation(() => {
    throw new Error('websocket closed');
  });

  try {
    await server.transformRequest('/main.js');
    await server.transformRequest('/global.css');
    // Each failure arms the next attempt, so the chain is read once it ends.
    await waitUntilSteady(() => send.mock.calls.length, 'retrying the CSS refresh');

    const attempts = send.mock.calls.length;

    // A fixed quiet window, deliberately: this one must find no attempt at
    // all, and a wait for a count to stop moving cannot end on a count that
    // never moves. No further transform comes, so anything counted here is a
    // retry that never gave up.
    await settle();
    await settle();

    return { attempts, attemptsAfterSettling: send.mock.calls.length - attempts };
  } finally {
    send.mockRestore();
    error.mockRestore();
    await server.close();
  }
}

describe('Vite', () => {
  test.each(['direct', 'direct&v=1', 'v=1&direct'])(
    'injects rules into a linked stylesheet with query %s',
    async query => {
      const server = await createPlaceholderDevServer('.stylex-vite-direct-');
      try {
        await server.transformRequest('/main.js');
        const result = await server.transformRequest(`/global.css?${query}`);
        expect(result?.code).toContain('color:red');
        expect(result?.code).not.toContain(placeholder);
      } finally {
        await server.close();
      }
    }
  );

  test.each(['inline', 'url', 'raw', 'direct&inline', 'url&direct', 'direct&raw', 'direct=value'])(
    'does not inject rules into a stylesheet with alternate query %s',
    async query => {
      const server = await createPlaceholderDevServer('.stylex-vite-query-');
      try {
        await server.transformRequest('/main.js');
        const result = await server.transformRequest(`/global.css?${query}`);
        expect(result).not.toBeNull();
        expect(result?.code).not.toContain('color:red');
        expect(result?.code.includes(placeholder)).toBe(!query.includes('url'));
      } finally {
        await server.close();
      }
    }
  );

  test('resolves imported defineConsts at-rules before transforming placeholder CSS', async () => {
    const transformCss = vi.fn<(css: string) => string>(rejectUnresolvedAtRules);

    await transformFixture(
      { 'styles.ts': containerStyles, 'tokens.stylex.ts': containerConsts },
      transformCss
    );

    expect(transformCss).toHaveBeenCalledTimes(1);
    expect(transformCss.mock.calls[0]?.[0]).toContain('@container example (max-width: 600px)');
  });

  test('resolves defineConsts from independent dependency branches', async () => {
    const transformCss = vi.fn<(css: string) => string>(rejectUnresolvedAtRules);

    await transformFixture(
      {
        'styles.ts': `import * as stylex from '@stylexjs/stylex';
import { Container } from './container.stylex';
import { Media } from './media.stylex';

export const styles = stylex.create({
  root: {
    color: {
      default: 'red',
      [Container.query]: 'blue',
      [Media.query]: 'green',
    },
  },
});
`,
        'container.stylex.ts': containerConsts,
        'media.stylex.ts': `import * as stylex from '@stylexjs/stylex';

export const Media = stylex.defineConsts({
  query: '@media (min-width: 800px)',
});
`,
      },
      transformCss
    );

    expect(transformCss).toHaveBeenCalledTimes(1);
    expect(transformCss.mock.calls[0]?.[0]).toContain('@container example (max-width: 600px)');
    expect(transformCss.mock.calls[0]?.[0]).toContain('@media (min-width: 800px)');
  });

  test('handles cycles while transforming pending dependencies', async () => {
    const transformCss = vi.fn<(css: string) => string>(rejectUnresolvedAtRules);

    await transformFixture(
      {
        'styles.ts': containerStyles,
        'tokens.stylex.ts': `import './cycle';
${containerConsts}`,
        'cycle.ts': `import './tokens.stylex';
export const cycle = true;
`,
      },
      transformCss
    );

    expect(transformCss).toHaveBeenCalledTimes(1);
    expect(transformCss.mock.calls[0]?.[0]).toContain('@container example (max-width: 600px)');
  });

  test('resolves imported defineConsts inside CSS layers', async () => {
    const transformCss = vi.fn<(css: string) => string>(rejectUnresolvedAtRules);

    await transformFixture(
      { 'styles.ts': containerStyles, 'tokens.stylex.ts': containerConsts },
      transformCss,
      { useCSSLayers: true }
    );

    expect(transformCss).toHaveBeenCalledTimes(1);
    expect(transformCss.mock.calls[0]?.[0]).toContain('@layer');
    expect(transformCss.mock.calls[0]?.[0]).toContain('@container example (max-width: 600px)');
  });

  test('does not treat CSS variable declarations as unresolved at-rules', async () => {
    const transformCss = vi.fn<(css: string) => string>(rejectUnresolvedAtRules);

    await transformFixture(
      {
        'styles.ts': `import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  root: {
    color: 'var(--brand-color)',
  },
});
`,
      },
      transformCss
    );

    expect(transformCss).toHaveBeenCalledTimes(1);
    expect(transformCss.mock.calls[0]?.[0]).toContain('color:var(--brand-color)');
  });

  test('does not treat CSS strings as unresolved at-rules', async () => {
    const transformCss = vi.fn<(css: string) => string>(css => css);

    await transformFixture(
      {
        'styles.ts': `import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  root: {
    content: '"} var(--brand-color) {"',
  },
});
`,
      },
      transformCss
    );

    expect(transformCss).toHaveBeenCalledTimes(1);
  });

  test('defers CSS transformation when defineConsts metadata remains unavailable', async () => {
    const transformCss = vi.fn<(css: string) => string>(rejectUnresolvedAtRules);

    await transformFixture(
      { 'styles.ts': containerStyles, 'tokens.stylex.ts': containerConsts },
      transformCss,
      { rsOptions: { exclude: [/tokens\.stylex\.ts$/] } }
    );

    expect(transformCss).not.toHaveBeenCalled();
  });

  test('should inject a root-relative stylesheet link for the default base', async () => {
    const built = await buildIndexHtml('/');

    expect(built['index.html']).toContain('href="/stylex.css"');
  });

  test('should inject the stylesheet link under a sub-path base', async () => {
    const built = await buildIndexHtml('/app/');

    expect(built['index.html']).toContain('href="/app/stylex.css"');
  });

  test('should inject the stylesheet link under a full-URL base', async () => {
    const built = await buildIndexHtml('https://cdn.example.com/app/');

    expect(built['index.html']).toContain('href="https://cdn.example.com/app/stylex.css"');
  });

  test('should resolve the stylesheet link against a relative base per document', async () => {
    const built = await buildIndexHtml('./', ['pages/about.html']);

    expect(built['index.html']).toContain('href="./stylex.css"');
    expect(built['pages/about.html']).toContain('href="../stylex.css"');
  });

  test('injects late dynamic-import rules into the linked stylesheet without code splitting', async () => {
    const cssFiles = await buildPlaceholderFixture();

    const linked = cssFiles.filter(file => file.linked);

    expect(linked).toHaveLength(1);
    expect(linked[0]?.source).toContain('color:red');
    expect(linked[0]?.source).toContain('background-color:');
    expect(cssFiles.filter(file => !file.linked)).toEqual([]);
  });

  // Code splitting is the other half of the reported shape: the marker
  // stylesheet and the late module can land in different chunks, and the rules
  // still have to reach the document's own stylesheet.
  test('injects late dynamic-import rules with code splitting on', async () => {
    const cssFiles = await buildPlaceholderFixture({ cssCodeSplit: true });
    const linked = cssFiles.filter(file => file.linked);

    expect(linked.length).toBeGreaterThan(0);

    const linkedCss = linked.map(file => file.source).join('\n');

    expect(linkedCss).toContain('color:red');
    expect(linkedCss).toContain('background-color:');
    expect(countOccurrences(linkedCss, 'color:red')).toBe(1);

    // Nothing may be left carrying a marker, linked or not.
    for (const file of cssFiles) {
      expect(file.source).not.toContain(placeholder);
      expect(file.source).not.toContain('__stylex_build_placeholder__');
    }
  });

  test('injects every StyleX rule exactly once', async () => {
    const cssFiles = await buildPlaceholderFixture();
    const linked = cssFiles.find(file => file.linked);

    expect(countOccurrences(linked?.source ?? '', 'color:red')).toBe(1);
    expect(countOccurrences(linked?.source ?? '', 'background-color:')).toBe(1);
  });

  // The rules are spliced in after Vite has already minified the stylesheet, so
  // without minifying them too they would be the only unminified CSS shipped.
  test('minifies the injected rules alongside the rest of the stylesheet', async () => {
    const cssFiles = await buildPlaceholderFixture({ cssMinify: 'esbuild' });
    const source = cssFiles.find(file => file.linked)?.source ?? '';

    expect(source).toContain('color:red');
    // A trailing semicolon before the closing brace is what the unminified
    // rules carry, and the minifier is the only thing that takes it out.
    expect(source).not.toContain('color:red;}');
    expect(source).not.toMatch(/\n\s*\n/);
  });

  test('leaves the injected rules alone when CSS minification is off', async () => {
    const cssFiles = await buildPlaceholderFixture({ cssMinify: false });
    const source = cssFiles.find(file => file.linked)?.source ?? '';

    expect(source).toContain('color:red');
    // Minification is the user's call, so the authored value survives untouched.
    expect(source).toContain('background-color:blue');
  });

  test('keeps StyleX rules at the marker position', async () => {
    const cssFiles = await buildPlaceholderFixture();
    const source = cssFiles.find(file => file.linked)?.source ?? '';

    // The marker sits between the reset and the override, so the injected
    // rules have to land there rather than at the end of the file.
    expect(source.indexOf('margin:0')).toBeLessThan(source.indexOf('color:red'));
    expect(source.indexOf('color:red')).toBeLessThan(source.indexOf('color:green'));
  });

  test('leaves neither marker nor build placeholder behind when no StyleX rules exist', async () => {
    const cssFiles = await buildPlaceholderFixture({
      files: {
        'main.js': "import './global.css';\n\nexport const noStyles = true;\n",
        'lazy.js': 'export const lazy = true;\n',
      },
      plugins: [],
    });

    for (const file of cssFiles) {
      expect(file.source).not.toContain(placeholder);
      expect(file.source).not.toContain('__stylex_build_placeholder__');
    }
  });

  // Appending is a usable result but not the requested one, and staying quiet
  // about it is the same silent wrongness the marker exists to avoid.
  test('warns when the marker was built but did not survive into the output', async () => {
    const warnings: { message: string }[] = [];

    const cssFiles = await buildPlaceholderFixture({
      onWarn: warning => warnings.push(warning),
      plugins: [delayModuleTransform('/lazy.js', 100), eatBuildPlaceholder],
    });
    const linkedCss = cssFiles
      .filter(file => file.linked)
      .map(file => file.source)
      .join('\n');

    // The rules still ship, just at the end rather than at the marker.
    expect(linkedCss).toContain('color:red');
    expect(warnings.map(warning => warning.message ?? '')).toContainEqual(
      expect.stringContaining('no CSS asset still contained it')
    );
  });

  test('fails the build when no CSS asset can carry the placeholder styles', async () => {
    await expect(
      buildPlaceholderFixture({
        plugins: [delayModuleTransform('/lazy.js', 0), dropCssAssets],
      })
    ).rejects.toThrow(/no CSS asset was available/);
  });

  test('stays quiet when an SSR bundle emits no stylesheet of its own', async () => {
    const root = await writeFixtureRoot('.stylex-vite-ssr-', placeholderFixtureFiles);

    await build({
      build: { outDir: 'dist', ssr: 'main.js', write: true },
      configFile: false,
      logLevel: 'silent',
      plugins: [
        stylexRuntimeStub,
        stylexSwc({
          fileName: 'stylex.[hash].css',
          rsOptions: { dev: false, unstable_moduleResolution: { type: 'commonJS' } },
          useCssPlaceholder: placeholder,
        }),
      ],
      root,
    });

    const emitted = await readdir(path.join(root, 'dist'), { recursive: true });

    expect(emitted.filter(name => name.endsWith('.css'))).toEqual([]);
  });

  // The rules accumulate for the whole watch session, so a module whose styles
  // were deleted would otherwise keep serving them until the server restarted.
  test('drops the rules of a module that no longer produces any', async () => {
    const server = await createPlaceholderDevServer('.stylex-vite-dev-prune-');
    const root = server.config.root;

    try {
      await server.transformRequest('/main.js');
      await server.transformRequest('/lazy.js');

      const withRules = await server.transformRequest('/global.css');

      expect(withRules?.code).toContain('background-color:blue');

      // The lazy module keeps its StyleX import, so it is still transformed --
      // it simply has no styles left to contribute.
      await writeFile(
        path.join(root, 'lazy.js'),
        "import * as stylex from '@stylexjs/stylex';\n\nexport const styles = {};\n"
      );
      server.moduleGraph.invalidateAll();
      await server.transformRequest('/lazy.js');

      const afterEdit = await server.transformRequest('/global.css');

      expect(afterEdit?.code).not.toContain('background-color:blue');
    } finally {
      await server.close();
    }
  });

  // Re-reading every stylesheet in the graph on every refresh does not scale
  // with the number of CSS modules, and only an edit can change the answer.
  test('reads a stylesheet once to learn whether it carries the marker', async () => {
    const server = await createPlaceholderDevServer('.stylex-vite-dev-cache-');
    const readFileSpy = vi.spyOn(promises, 'readFile');

    try {
      // Count only the stylesheet of this server. A server that another test
      // left open can still read a file with the same name, and that read must
      // not count here.
      const ownGlobalCss = path.join(server.config.root, 'global.css');
      const globalCssReads = () =>
        readFileSpy.mock.calls.filter(call => call[0] === ownGlobalCss).length;

      await server.transformRequest('/main.js');
      await server.transformRequest('/global.css');
      await waitUntilSteady(globalCssReads, 'reading global.css');

      // The wait above refuses a count of zero, so this is a read that
      // happened. Were it zero, the comparison below would hold for the wrong
      // reason.
      const before = globalCssReads();

      await server.transformRequest('/lazy.js');
      await waitUntilSteady(globalCssReads, 'reading global.css');

      // The second refresh reuses what the first learned.
      expect(globalCssReads()).toBe(before);
    } finally {
      readFileSpy.mockRestore();
      await server.close();
    }
  });

  test('notices the marker being added to a stylesheet after it was cached', async () => {
    const server = await createPlaceholderDevServer('.stylex-vite-dev-cache-add-');
    const root = server.config.root;
    const extraCss = path.join(root, 'extra.css');

    await writeFile(extraCss, '.extra{outline:0}\n');

    try {
      // Cached as marker-free on the first look.
      await server.transformRequest('/main.js');
      await server.transformRequest('/extra.css');
      await settle();

      await writeFile(extraCss, `.extra{outline:0}\n${placeholder}\n`);
      server.watcher.emit('change', extraCss);

      const invalidate = vi.spyOn(server.moduleGraph, 'invalidateModule');

      await server.transformRequest('/lazy.js');
      await settle();

      const invalidated = invalidate.mock.calls.map(call => call[0]?.id ?? '');

      expect(invalidated.some(id => id.endsWith('extra.css'))).toBe(true);

      invalidate.mockRestore();
    } finally {
      await server.close();
    }
  });

  // A hot update must use the output of the plugins that run before StyleX. The
  // raw file can have macros that StyleX cannot read.
  describe.each([
    ['a stylesheet with the marker', { useCssPlaceholder: placeholder }, '/global.css'],
    ['a standalone stylesheet', { fileName: 'stylex.css' }, '/stylex.css'],
  ])('hot update with %s', (_name, options, cssPath) => {
    test('updates the rules of a module with macros', async () => {
      const edit = await editMacroModule(macroSource('red'), macroSource('blue'), { options });

      expect(edit.errors).toEqual([]);
      expect(edit.updatedPaths).toContain(cssPath);
      expect(edit.servedCss).toMatch(/color:\s*blue/);
      expect(edit.servedCss).not.toMatch(/color:\s*red/);
    });

    test('drops the old rules of a module that has a query', async () => {
      const edit = await editMacroModule(macroSource('red'), macroSource('blue'), {
        options,
        url: '/main.js?part=1',
      });

      expect(edit.errors).toEqual([]);
      expect(edit.servedCss).toMatch(/color:\s*blue/);
      expect(edit.servedCss).not.toMatch(/color:\s*red/);
    });

    test('updates the rules of a module that only the server uses', async () => {
      const edit = await editMacroModule(macroSource('red'), macroSource('blue'), {
        options,
        ssr: true,
      });

      expect(edit.errors).toEqual([]);
      expect(edit.servedCss).toMatch(/color:\s*blue/);
      expect(edit.servedCss).not.toMatch(/color:\s*red/);
    });

    test('drops the rules of a module that loses its styles', async () => {
      const edit = await editMacroModule(macroSource('red'), 'export const styles = {};\n', {
        options,
      });

      expect(edit.errors).toEqual([]);
      expect(edit.servedCss).not.toMatch(/color:\s*red/);
    });

    test('keeps the last good rules after an edit that does not compile', async () => {
      const edit = await editMacroModule(macroSource('red'), `${macroSource('blue')}const =`, {
        options,
      });

      expect(edit.servedCss).toMatch(/color:\s*red/);
    });

    test('waits for an editor that makes the file empty first', async () => {
      const edit = await editMacroModule(macroSource('red'), macroSource('blue'), {
        options,
        truncateFirst: true,
      });

      expect(edit.errors).toEqual([]);
      expect(edit.servedCss).toMatch(/color:\s*blue/);
      expect(edit.servedCss).not.toMatch(/color:\s*red/);
    });

    test('updates a very large module', async () => {
      const colors = Array.from({ length: 2000 }, (_, i) => `#${(i + 0x100000).toString(16)}`);
      const edit = await editMacroModule(macroSource('red'), macroSource(...colors), { options });

      expect(edit.errors).toEqual([]);
      expect(edit.servedCss).toContain(colors[0]);
      expect(edit.servedCss).toContain(colors.at(-1));
    });

    test('updates a module that gets its first styles', async () => {
      const edit = await editMacroModule('export const styles = {};\n', macroSource('blue'), {
        options,
      });

      expect(edit.errors).toEqual([]);
      expect(edit.servedCss).toMatch(/color:\s*blue/);
    });
  });

  test('invalidates dev CSS again when a late module adds rules', async () => {
    expect(await countDevCssInvalidations()).toBeGreaterThan(0);
  });

  test('retries the dev CSS refresh when the update cannot be sent', async () => {
    const { attempts } = await measureFailedRefreshRetries();

    expect(attempts).toBeGreaterThan(1);
  });

  test('gives up retrying the dev CSS refresh instead of looping forever', async () => {
    const { attemptsAfterSettling } = await measureFailedRefreshRetries();

    expect(attemptsAfterSettling).toBe(0);
  });

  test('injects once when the marker appears several times', async () => {
    const cssFiles = await buildPlaceholderFixture({
      files: {
        'global.css': `body { margin: 0; }\n${placeholder}\n.after-marker { color: green; }\n${placeholder}\n`,
      },
    });
    const source = cssFiles.find(file => file.linked)?.source ?? '';

    expect(countOccurrences(source, 'color:red')).toBe(1);
    expect(source).not.toContain(placeholder);
    expect(source).not.toContain('__stylex_build_placeholder__');
  });

  test('strips the marker from stylesheets that did not receive the rules', async () => {
    const cssFiles = await buildPlaceholderFixture({
      cssCodeSplit: true,
      files: {
        'lazy.js': `import * as stylex from '@stylexjs/stylex';\nimport './lazy.css';\n\nexport const styles = stylex.create({ lazy: { backgroundColor: 'blue' } });\n`,
        'lazy.css': `.lazy-scope { outline: 0; }\n${placeholder}\n`,
      },
    });

    const withRules = cssFiles.filter(file => file.source.includes('color:red'));

    expect(withRules).toHaveLength(1);

    for (const file of cssFiles) {
      expect(file.source).not.toContain(placeholder);
      expect(file.source).not.toContain('__stylex_build_placeholder__');
    }
  });

  test('injects once when the default `@stylex;` marker is repeated', async () => {
    const cssFiles = await buildPlaceholderFixture({
      files: {
        'global.css': 'body { margin: 0; }\n@stylex;\n.after-marker { color: green; }\n@stylex;\n',
      },
      pluginOptions: { useCssPlaceholder: true },
    });
    const source = cssFiles.find(file => file.linked)?.source ?? '';

    // Unlike a comment marker, this one survives minification, so a leftover
    // would ship as an unknown at-rule.
    expect(source).not.toContain('@stylex;');
    expect(countOccurrences(source, 'color:red')).toBe(1);
  });

  test('keeps an `@import` that follows the marker', async () => {
    const cssFiles = await buildPlaceholderFixture({
      files: {
        'global.css': `${placeholder}\n@import './imported.css';\nbody { margin: 0; }\n`,
        'imported.css': '.imported { outline-style: dashed; }\n',
      },
    });
    const source = cssFiles.find(file => file.linked)?.source ?? '';

    // A `@layer` statement is allowed ahead of `@import`, so replacing the
    // marker in place cannot invalidate one that follows it.
    expect(source).toContain('outline-style:dashed');
    expect(source).toContain('color:red');
  });

  test('downgrades the missing-target failure to a warning on request', async () => {
    const warnings: string[] = [];

    // The setup this option exists for: a plugin that takes the stylesheet out
    // of the bundle, so nothing is left to inject into.
    const cssFiles = await buildPlaceholderFixture({
      onWarn: warning => warnings.push(warning.message),
      pluginOptions: { onMissingCssPlaceholder: 'warn' },
      plugins: [delayModuleTransform('/lazy.js', 0), dropCssAssets],
    });

    expect(cssFiles).toEqual([]);
    expect(warnings).toContainEqual(
      expect.stringContaining('no CSS asset contained the placeholder')
    );
  });

  test('stays silent about a missing target on request', async () => {
    const warnings: string[] = [];

    await buildPlaceholderFixture({
      onWarn: warning => warnings.push(warning.message),
      pluginOptions: { onMissingCssPlaceholder: 'ignore' },
      plugins: [delayModuleTransform('/lazy.js', 0), dropCssAssets],
    });

    expect(warnings).toEqual([]);
  });

  test('should inject a base-prefixed stylesheet link in dev', async () => {
    const html = await transformDevIndexHtml('/app/');

    expect(html).toContain('href="/app/stylex.css"');
  });

  // The rules go in after the host has already named and hashed the
  // stylesheet, so a StyleX-only edit used to change the bytes and keep the
  // name. One build cannot see that; two can.
  describe('stylesheet naming', () => {
    // A second rule set, so the injected CSS differs while every other input
    // stays byte for byte the same.
    const otherStyleXSource = `import * as stylex from '@stylexjs/stylex';
import './global.css';

export const styles = stylex.create({ eager: { color: 'rebeccapurple' } });

void import('./lazy.js');
`;

    // The dynamic-import delay is the one thing these builds do not need: they
    // compare names, and a slower build only makes the suite slower.
    const noDelay = { plugins: [delayModuleTransform('/lazy.js', 0)] };

    test('gives the stylesheet a new name after a StyleX-only edit', async () => {
      const before = await buildPlaceholderFixture(noDelay);
      const after = await buildPlaceholderFixture({
        ...noDelay,
        files: { 'main.js': otherStyleXSource },
      });

      const linkedBefore = before.find(file => file.linked);
      const linkedAfter = after.find(file => file.linked);

      expect(linkedBefore?.source).not.toBe(linkedAfter?.source);
      expect(linkedBefore?.name).not.toBe(linkedAfter?.name);
      // Still the host's own shape, not a name of our own invention.
      expect(linkedAfter?.name).toMatch(/^assets\/[\w-]+-[\w-]{8}\.css$/);
    });

    // The host hashes with xxh3 over base64url, which JavaScript cannot
    // reproduce here, so "the name is a hash of these bytes" is held from both
    // sides instead: different bytes give a different name above, and the same
    // bytes give the same name here.
    test('keeps the name when nothing changed', async () => {
      const first = await buildPlaceholderFixture(noDelay);
      const second = await buildPlaceholderFixture(noDelay);

      expect(first.map(file => file.name)).toEqual(second.map(file => file.name));
      expect(first.map(file => file.source)).toEqual(second.map(file => file.source));
    });

    test('points the document and the manifest at the new name', async () => {
      const { css, html, outDir } = await runPlaceholderBuild({ ...noDelay, manifest: true });
      const stylesheet = css.find(file => file.linked);
      const manifest = JSON.parse(
        await readFile(path.join(outDir, '.vite', 'manifest.json'), 'utf8')
      ) as Record<string, { file?: string }>;

      expect(stylesheet).toBeDefined();
      expect(html).toContain(stylesheet?.name);
      expect(Object.values(manifest).map(entry => entry.file)).toContain(stylesheet?.name);
    });

    // A library names its stylesheet `style.css` with no hash, and consumers
    // import that path by hand. Renaming it would break every one of them.
    test('leaves a library build alone', async () => {
      // A library names its stylesheet by hand, with no hash, and consumers
      // import that path. The two builds differ only in their StyleX rules.
      async function buildLibrary(source: string): Promise<BuiltCssFile[]> {
        const root = await writeFixtureRoot('.stylex-vite-lib-', {
          'global.css': `body { margin: 0; }\n${placeholder}\n`,
          'main.js': `import './global.css';\n${source}`,
        });

        await build({
          build: { lib: { entry: 'main.js', formats: ['es'] }, outDir: 'dist', write: true },
          configFile: false,
          logLevel: 'silent',
          plugins: [
            stylexRuntimeStub,
            stylexSwc({
              useCssPlaceholder: placeholder,
              rsOptions: { dev: false, unstable_moduleResolution: { type: 'commonJS' } },
            }),
          ],
          root,
        });

        return readBuiltCss(path.join(root, 'dist'), '');
      }

      const before = await buildLibrary(buildFixtureSource);
      const after = await buildLibrary(
        buildFixtureSource.replace("color: 'red'", "color: 'rebeccapurple'")
      );

      expect(before).toHaveLength(1);
      expect(before[0]?.source).not.toBe(after[0]?.source);
      expect(before[0]?.name).toBe(after[0]?.name);
      // The rules still arrive; only the name is left alone.
      expect(before[0]?.source).toContain('color:red');
    });

    // Pinned as recorded behaviour, not as an accident: a split build folds
    // stylesheet names into the JS chunk hash and writes them inside the
    // chunks, so renaming there would cascade into already-hashed JavaScript.
    test('leaves a code-split build alone', async () => {
      const before = await buildPlaceholderFixture({ ...noDelay, cssCodeSplit: true });
      const after = await buildPlaceholderFixture({
        ...noDelay,
        cssCodeSplit: true,
        files: { 'main.js': otherStyleXSource },
      });

      const linkedBefore = before.find(file => file.linked);
      const linkedAfter = after.find(file => file.linked);

      expect(linkedBefore?.source).not.toBe(linkedAfter?.source);
      expect(linkedBefore?.name).toBe(linkedAfter?.name);
    });
  });
});
