import { promises } from 'node:fs';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

import { build, createServer } from 'vite';
import type { InlineConfig, Plugin, PluginOption } from 'vite';
import { afterEach, describe, expect, test, vi } from 'vitest';

import type { UnpluginStylexRSOptions } from '../src/types';
import hasUnresolvedDefineConstAtRule from '../src/utils/hasUnresolvedDefineConstAtRule';
import stylexSwc from '../src/vite';
import {
  NO_FILE_EVENTS,
  buildFixtureHtml,
  placeholder,
  removeFixtureRoots,
  settle,
  stylexRuntimeStub,
  waitUntilSteady,
  writeFixtureRoot,
} from './viteFixtures';

// Only counts the calls.
vi.mock('../src/utils/hasUnresolvedDefineConstAtRule', { spy: true });

afterEach(removeFixtureRoots);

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

// One document pulling in one StyleX module is all either host below needs to
// reach the link injection.
const linkFixtureFiles: Record<string, string> = {
  'index.html': buildFixtureHtml,
  'main.js': buildFixtureSource,
};

// The fixtures differ in the host and in the name of the stylesheet only. All other
// things that decide the injected href are the same.
function linkFixturePlugins(dev: boolean, options: UnpluginStylexRSOptions = {}): PluginOption[] {
  return [
    stylexRuntimeStub,
    stylexSwc({
      fileName: 'stylex.css',
      ...options,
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
async function transformDevIndexHtml(
  base: string,
  options?: UnpluginStylexRSOptions,
  config: InlineConfig = {}
): Promise<string> {
  const root = await writeFixtureRoot('.stylex-vite-dev-base-', linkFixtureFiles);

  const server = await createServer({
    base,
    configFile: false,
    logLevel: 'silent',
    optimizeDeps: { noDiscovery: true },
    plugins: linkFixturePlugins(true, options),
    root,
    server: { middlewareMode: true, preTransformRequests: false, watch: NO_FILE_EVENTS },
    ...config,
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

// Counts how many times the dev server is told the placeholder stylesheet is
// stale. Without a bundle step that invalidation is the only way rules
// collected after the stylesheet was served can reach the browser.
async function countDevCssInvalidations(): Promise<number> {
  const server = await createPlaceholderDevServer('.stylex-vite-dev-refresh-');
  const invalidate = vi.spyOn(server.moduleGraph, 'invalidateModule');
  const invalidations = () =>
    invalidate.mock.calls.filter(([module]) => module.id?.endsWith('/global.css')).length;

  try {
    await server.transformRequest('/main.js');
    await server.transformRequest('/global.css');
    await settle();

    const beforeLateModule = invalidations();

    // The module behind the dynamic import is transformed only now, long after
    // the stylesheet was served.
    await server.transformRequest('/lazy.js');
    await settle();

    return invalidations() - beforeLateModule;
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
    expect(built['index.html']).not.toContain('stylexswc');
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
      const lazyFile = path.join(root, 'lazy.js');
      const cssNow = async () => (await server.transformRequest('/global.css'))?.code;

      await writeFile(
        lazyFile,
        "import * as stylex from '@stylexjs/stylex';\n\nexport const styles = {};\n"
      );
      server.watcher.emit('change', lazyFile);
      await settle();

      // The browser does not have the new code yet, so its elements can use the old rule.
      expect(await cssNow()).toContain('background-color:blue');

      await server.transformRequest('/lazy.js');
      expect(await cssNow()).toContain('background-color:blue');

      // The rule goes away one second after that.
      await vi.waitFor(async () => expect(await cssNow()).not.toContain('background-color:blue'), {
        timeout: 2500,
      });
    } finally {
      await server.close();
    }
  });

  // Before Vite 8.4, the wait for the modules of a page never ends if the server closes first.
  test.each(['close', 'restart'] as const)(
    'does not stop the %s of the server while a stylesheet waits for the page',
    async action => {
      const server = await createPlaceholderDevServer('.stylex-vite-dev-close-');
      const isWaiting = Promise.withResolvers<true>();

      server.waitForRequestsIdle = () => {
        isWaiting.resolve(true);

        return new Promise(() => {});
      };

      try {
        const stylesheet = server.transformRequest('/global.css');

        await isWaiting.promise;
        await expect(server[action]()).resolves.toBeUndefined();
        // Vite can refuse the answer of a server that closed.
        await Promise.allSettled([stylesheet]);
      } finally {
        await server.close();
      }
    }
  );

  test('looks for unresolved constants one time for each load of the stylesheet', async () => {
    const server = await createPlaceholderDevServer('.stylex-vite-dev-scan-');
    const scans = vi.mocked(hasUnresolvedDefineConstAtRule);

    try {
      await server.transformRequest('/main.js');
      scans.mockClear();

      const stylesheet = await server.transformRequest('/global.css');

      expect(stylesheet?.code).toContain('color:red');
      expect(scans).toHaveBeenCalledOnce();
    } finally {
      await server.close();
    }
  });

  // Vite 4 and the first versions of Vite 5 cannot tell when the page has its modules.
  test('gives the stylesheet if the server cannot wait for the page', async () => {
    const server = await createPlaceholderDevServer('.stylex-vite-dev-old-');

    Object.assign(server, { waitForRequestsIdle: undefined });

    try {
      await server.transformRequest('/main.js');

      expect((await server.transformRequest('/global.css'))?.code).toContain('color:red');
    } finally {
      await server.close();
    }
  });

  // The developer tools show this line, so it must be the one that the user wrote. The
  // compiler cannot look for it in the file, because the module is not on the disk.
  test('gives the authored line after a plugin that moves the code', async () => {
    const root = await writeFixtureRoot('.stylex-vite-lines-', linkFixtureFiles);
    const moveCode: Plugin = {
      name: 'move-code',
      enforce: 'pre',
      resolveId: id => (id === '/virtual.js' ? path.join(root, 'virtual.js') : null),
      load: id => (id.endsWith('virtual.js') ? buildFixtureSource : null),
      transform(code, id) {
        if (!id.endsWith('virtual.js')) return null;

        // The first line of the source is line 21 now.
        const mappings = `${';'.repeat(20)}AAAA${';AACA'.repeat(code.split('\n').length - 1)}`;

        return {
          code: 'void 0;\n'.repeat(20) + code,
          map: { mappings, names: [], sources: [id], sourcesContent: [code], version: 3 },
        };
      },
    };
    const server = await createServer({
      configFile: false,
      logLevel: 'silent',
      optimizeDeps: { noDiscovery: true },
      plugins: [
        moveCode,
        stylexRuntimeStub,
        stylexSwc({ rsOptions: { debug: true, unstable_moduleResolution: { type: 'commonJS' } } }),
      ],
      root,
      server: { middlewareMode: true, preTransformRequests: false, watch: NO_FILE_EVENTS },
    });

    try {
      expect((await server.transformRequest('/virtual.js'))?.code).toContain('virtual.js:4');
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
    // No code in the HTML, because a Content-Security-Policy can refuse it.
    expect(html).toMatch(
      /<script type="module" src="\/app\/@stylexswc\/page-report" data-stylexswc-page="1"><\/script>/
    );
  });

  test('builds the CSS one time for many HTML requests in dev', async () => {
    const transformCss = vi.fn<(css: string) => string>(css => css);
    const root = await writeFixtureRoot('.stylex-vite-html-', linkFixtureFiles);
    const server = await createServer({
      configFile: false,
      logLevel: 'silent',
      optimizeDeps: { noDiscovery: true },
      plugins: linkFixturePlugins(true, { transformCss }),
      root,
      server: { middlewareMode: true, preTransformRequests: false, watch: NO_FILE_EVENTS },
    });
    const html = () => server.transformIndexHtml('/index.html', buildFixtureHtml);

    try {
      await server.transformRequest('/main.js');

      const first = await html();

      // The CSS is new, but the name of the stylesheet is known.
      await writeFile(path.join(root, 'late.js'), buildFixtureSource.replace("'red'", "'blue'"));
      await server.transformRequest('/late.js');

      expect((await html()).replace('page="2"', 'page="1"')).toBe(first);
      expect(transformCss).toHaveBeenCalledOnce();
    } finally {
      await server.close();
    }
  });

  test.each<[string, UnpluginStylexRSOptions, InlineConfig]>([
    // The server collects no rules then.
    ['without extracted CSS', { extractCSS: false }, {}],
    // It does not compile the script.
    ['with a bundled dev server', {}, { experimental: { bundledDev: true } }],
  ])('should inject no script in dev %s', async (_name, options, config) => {
    const html = await transformDevIndexHtml('/', options, config);

    expect(html).not.toContain('@stylexswc/page-report');
  });

  // The server and its messages know one path, so each page must have the same one.
  test('should keep the name of the stylesheet in dev when the rules change', async () => {
    const root = await writeFixtureRoot('.stylex-vite-hashed-', linkFixtureFiles);
    const server = await createServer({
      configFile: false,
      logLevel: 'silent',
      optimizeDeps: { noDiscovery: true },
      plugins: linkFixturePlugins(true, { fileName: 'stylex.[hash].css' }),
      root,
      server: { middlewareMode: true, preTransformRequests: false, watch: NO_FILE_EVENTS },
    });
    const hrefOf = async () =>
      /href="([^"]+)"/.exec(await server.transformIndexHtml('/index.html', buildFixtureHtml))?.[1];

    try {
      const firstHref = await hrefOf();

      await server.transformRequest('/main.js');

      expect(firstHref).toMatch(/^\/stylex\.[0-9a-f]+\.css$/);
      expect(await hrefOf()).toBe(firstHref);
      expect((await server.transformRequest('/main.js'))?.code).toContain('main__styles.root');
    } finally {
      await server.close();
    }
  });

  // Vite gives such a script the id `index.html?html-proxy&index=0.js`.
  test('compiles StyleX in a script inside the HTML', async () => {
    const root = await writeFixtureRoot('.stylex-vite-inline-', {
      'index.html': `<!doctype html><html><head></head><body><script type="module">${buildFixtureSource}</script></body></html>`,
    });
    const outDir = path.join(root, 'dist');

    await build({
      configFile: false,
      logLevel: 'silent',
      root,
      plugins: linkFixturePlugins(true),
      build: { outDir },
    });

    const html = await readFile(path.join(outDir, 'index.html'), 'utf8');
    const [stylesheet] = await readBuiltCss(outDir, html);

    expect(stylesheet?.source).toMatch(/color:\s*red/);
  });

  // The first page is not complete when the second one asks, so no name is known yet.
  test('gives one name to pages that ask at the same time while the rules change', async () => {
    const answers = [Promise.withResolvers<string>(), Promise.withResolvers<string>()];
    const waiting = answers.map(({ promise }) => promise);
    // Each later call ends immediately.
    const transformCss = vi.fn<(css: string) => Promise<string>>(
      css => waiting.shift() ?? Promise.resolve(css)
    );
    const root = await writeFixtureRoot('.stylex-vite-names-', {
      ...linkFixtureFiles,
      'late.js': buildFixtureSource.replace("'red'", "'blue'"),
    });
    const server = await createServer({
      configFile: false,
      logLevel: 'silent',
      optimizeDeps: { noDiscovery: true },
      plugins: linkFixturePlugins(true, { fileName: 'stylex.[hash].css', transformCss }),
      root,
      server: { middlewareMode: true, preTransformRequests: false, watch: NO_FILE_EVENTS },
    });
    const hrefOf = async () =>
      /href="([^"]+)"/.exec(await server.transformIndexHtml('/index.html', buildFixtureHtml))?.[1];

    try {
      await server.transformRequest('/main.js');

      const first = hrefOf();

      await vi.waitFor(() => expect(transformCss).toHaveBeenCalledTimes(1));
      await server.transformRequest('/late.js');

      const second = hrefOf();

      await vi.waitFor(() => expect(transformCss).toHaveBeenCalledTimes(2));
      // The request that started last ends first.
      answers[1]?.resolve('.newer{}');

      const name = await second;

      answers[0]?.resolve('.older{}');

      expect(name).toMatch(/^\/stylex\.[0-9a-f]+\.css$/);
      expect(await first).toBe(name);
      expect(await hrefOf()).toBe(name);
    } finally {
      for (const { resolve } of answers) resolve('');
      await server.close();
    }
  });

  // The build must get the edit, and not what the dev server knew.
  test('builds the newest rules after its dev server closed', async () => {
    const root = await writeFixtureRoot('.stylex-vite-dev-build-', {
      'index.html': buildFixtureHtml,
      'global.css': `${placeholder}\n`,
      'main.js': `import './global.css';\n${buildFixtureSource}`,
    });
    const config: InlineConfig = {
      build: { cssCodeSplit: false },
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
    };
    const server = await createServer({
      ...config,
      optimizeDeps: { noDiscovery: true },
      server: { middlewareMode: true, watch: NO_FILE_EVENTS },
    });

    await server.transformRequest('/main.js');
    await server.close();
    await writeFile(
      path.join(root, 'main.js'),
      `import './global.css';\n${buildFixtureSource.replace("'red'", "'blue'")}`
    );
    await build(config);

    const [stylesheet] = await readBuiltCss(path.join(root, 'dist'), '');

    expect(stylesheet?.source).toContain('color:#00f');
    expect(stylesheet?.source).not.toContain('color:red');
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
