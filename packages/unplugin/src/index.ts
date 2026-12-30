import { promises } from 'node:fs';
import type { IncomingMessage, ServerResponse } from 'node:http';
import * as path from 'node:path';

import { shouldProcessSource } from '@stylexswc/plugin-shared/module-selection';
import { readCombinedSourceMap } from '@stylexswc/plugin-shared/source-map-options';
import { toTransformedOptions } from '@stylexswc/plugin-shared/transformed-options';
import { shouldTransformFile, transform as stylexTransform } from '@stylexswc/rs-compiler';
import type { TransformedOptions } from '@stylexswc/rs-compiler';
import type { Metafile, OnEndResult } from 'esbuild';
import { createUnplugin } from 'unplugin';
import type { UnpluginFactory, UnpluginInstance } from 'unplugin';
import type { Connect, ModuleNode, Plugin, ViteDevServer } from 'vite';

import type { UnpluginStylexRSOptions } from './types';
import createBundledDevCss from './utils/bundledDevCss';
import {
  BUILD_CSS_PLACEHOLDER,
  injectIntoCssTargets,
  replaceFirstMarker,
  toBuildPlaceholder,
} from './utils/cssPlaceholder';
import type { CssInjectionTarget, FinalizeCss } from './utils/cssPlaceholder';
import { extensionOf } from './utils/filePath';
import generateHash from './utils/generateHash';
import getStyleXRules from './utils/getStyleXRules';
import type { StyleXRules } from './utils/getStyleXRules';
import hasUnresolvedDefineConstAtRule from './utils/hasUnresolvedDefineConstAtRule';
import { restoreModuleRules, saveModuleRules } from './utils/moduleRules';
import normalizeOptions, { identityTransformCss } from './utils/normalizeOptions';
import resolveStylesheetHref from './utils/resolveStylesheetHref';
import {
  applyStylesheetRenames,
  assetNamesCarryHash,
  esbuildNamePattern,
  renameEsbuildStylesheet,
  resolveManifestFileName,
  shortContentHash,
  toPosixPath,
} from './utils/stylesheetName';
import type { StylesheetRename } from './utils/stylesheetName';
import {
  PAGE_REPORT_CODE,
  PAGE_REPORT_PATH,
  addStylesheetReporter,
  createPageReportTag,
  createStylesheetReporter,
} from './utils/stylesheetReport';
import createViteDevSheet, {
  createCompileObserver,
  createCompileStart,
} from './utils/viteDevSheet';
import { compiledModuleOf, isForBrowser } from './utils/viteEnvironment';
import type { CompiledModule } from './utils/viteEnvironment';

function hasValidExtension(filePath: string, pageExtensions: string[]): boolean {
  return pageExtensions.includes(extensionOf(filePath));
}

// Use the normalized options type from utils
import type { NormalizedOptions as NormalizedOptionsType } from './utils/normalizeOptions';
type NormalizedOptions = NormalizedOptionsType;

function shouldTransformStyleXFile(id: string, normalizedOptions: NormalizedOptions): boolean {
  return (
    hasValidExtension(id, normalizedOptions.pageExtensions) &&
    shouldTransformFile(
      id,
      normalizedOptions.rsOptions.include,
      normalizedOptions.rsOptions.exclude
    )
  );
}

/** The css of the dev server at one moment. */
interface DevCss {
  readonly css: string | null;
  /** The css has all the `defineConsts` values of its at-rules, so it can be served. */
  readonly isServable: boolean;
}

const { writeFile, mkdir, readFile, readdir, rename } = promises;

const PLUGIN_NAME = 'unplugin-stylex-rs';
const DIRECT_REQUEST_RE = /(?:\?|&)direct(?:&|$)/;
const SPECIAL_CSS_QUERY_RE = /(?:\?|&)(?:inline|url|raw)(?:[=&]|$)/;

/**
 * The file of a stylesheet that can have the marker, or `null` for a different module. A
 * stylesheet the browser fetched through `<link>` arrives with the `direct` flag Vite adds
 * alongside any existing cache-busting query. Alternate imports (`inline`, `url`, `raw`) keep
 * their own semantics.
 */
function markerFileOf(id: string): string | null {
  const [file = id] = id.split('?', 1);
  const isStylesheet =
    file.endsWith('.css') &&
    !SPECIAL_CSS_QUERY_RE.test(id) &&
    (file === id || DIRECT_REQUEST_RE.test(id));

  return isStylesheet ? file : null;
}

/**
 * Whether the host minifies CSS, taken from Vite's `build.cssMinify`. Undefined
 * outside Vite, which is what keeps plain Rollup unchanged.
 */
type CssMinifier = boolean | string | undefined;

/**
 * Minifies the rules the injection splices in.
 *
 * The host's CSS plugin has already minified the stylesheet by the time the
 * bundle hook runs, so rules added there would otherwise be the only unminified
 * CSS in the output. PostCSS cannot be recovered this late -- it runs per
 * module, long before the full rule set is known -- which is why the placeholder
 * docs promise the pipeline for the stylesheet, not for the rules.
 *
 * Always esbuild, even where the host chose Lightning CSS: this only has to
 * shrink the rules, both minifiers leave StyleX's atomic longhand declarations
 * alone, and esbuild is already here for every host worth minifying for.
 */
async function minifyInjectedCss(css: string, minifier: CssMinifier): Promise<string> {
  if (!minifier || !css.trim()) return css;

  try {
    const { transform } = await import('esbuild');

    return (await transform(css, { loader: 'css', minify: true })).code;
  } catch (error) {
    // Shipping the rules unminified beats failing a build over the minifier.
    console.warn('StyleX: could not minify the injected placeholder CSS', error);

    return css;
  }
}

/**
 * Placeholder mode deliberately skips HTML injection, so a stylesheet emitted
 * on its own would never be linked and the styles would simply be missing at
 * runtime. Saying so is the only honest outcome.
 */
const MISSING_INJECTION_TARGET_ERROR =
  'StyleX: no CSS asset was available to receive the placeholder styles. ' +
  'Make sure the stylesheet holding the marker is imported by the module graph. ' +
  "Set `onMissingCssPlaceholder` to 'warn' or 'ignore' if that is expected.";

/**
 * The marker was in the build but not in the output, so something between the
 * two removed it and the rules had to go somewhere. Saying so is what keeps the
 * fallback from quietly putting them in the wrong place.
 */
const MARKER_LOST_WARNING =
  'StyleX: the placeholder marker was part of the build but no CSS asset still ' +
  'contained it, so the styles were appended to a stylesheet instead of being ' +
  'injected at the marker. A CSS plugin or minifier may be removing it.';

/**
 * Only the Vite adapter learns from its load hook that the marker really is
 * part of the build. Everywhere else a missing target is indistinguishable from
 * a build that legitimately has no CSS, so it is reported rather than fatal --
 * silence would leave the styles missing with nothing to explain it.
 */
const MISSING_INJECTION_TARGET_WARNING =
  'StyleX: no CSS asset contained the placeholder marker, so no styles were ' +
  'injected. The stylesheet holding the marker may be missing from the build. ' +
  "Set `onMissingCssPlaceholder` to 'ignore' if that is expected.";

function replaceFileName(original: string, css: string): string {
  if (!original.includes('[hash]')) {
    return original;
  }

  return original.replace(/\[hash\]/g, shortContentHash(css));
}

/** Everything the esbuild rename needs about the build it runs in. */
interface EsbuildRenameContext {
  /** The output directory, which every stylesheet path is relative to. */
  readonly outDir: string;
  /** The `entryNames` template esbuild named the stylesheets from. */
  readonly nameTemplate: string;
  /** The build's working directory, which relative metafile keys count from. */
  readonly workingDir: string;
  readonly metafile: Metafile | undefined;
  /** Each stylesheet's metafile key, by its absolute path. */
  readonly metafileKeyByPath: ReadonlyMap<string, string>;
}

/**
 * Points every metafile output at the renamed stylesheets and corrects the size
 * of each one.
 *
 * The metafile is read before the injection and was never updated afterwards,
 * so its `bytes` were short by the whole rule set even where nothing is
 * renamed. `cssBundle`, which names the stylesheet a JavaScript output pulls
 * in, is corrected for the same reason.
 */
function settleEsbuildMetafile(
  metafile: Metafile,
  renames: readonly StylesheetRename[],
  sizesByKey: ReadonlyMap<string, number>
): void {
  const renamedKeys = new Map(renames.map(rename => [rename.from, rename.to]));

  for (const [key, output] of Object.entries(metafile.outputs)) {
    const size = sizesByKey.get(key);

    if (size !== undefined) output.bytes = size;

    if (output.cssBundle !== undefined) {
      output.cssBundle = renamedKeys.get(output.cssBundle) ?? output.cssBundle;
    }

    const renamedKey = renamedKeys.get(key);

    if (renamedKey === undefined) continue;

    metafile.outputs[renamedKey] = output;
    Reflect.deleteProperty(metafile.outputs, key);
  }
}

/**
 * Renames the written stylesheets on disk. Brings the metafile back in step
 * with them.
 *
 * Why a rename is needed lives in `utils/stylesheetName`. esbuild has no rename
 * API, so the new name is built there and the file is moved here.
 *
 * Nothing in the esbuild path emits a document, so there are no references to
 * chase after a rename.
 */
async function renameEsbuildStylesheets(
  written: readonly CssInjectionTarget[],
  finalSources: ReadonlyMap<string, string>,
  context: EsbuildRenameContext
): Promise<void> {
  const pattern = esbuildNamePattern(context.nameTemplate);
  const { metafile, metafileKeyByPath, outDir, workingDir } = context;
  // Keyed the way the metafile names its outputs, so the pass below can settle
  // both the sizes and the renames in one walk.
  const renames: StylesheetRename[] = [];
  const sizesByKey = new Map<string, number>();

  for (const target of written) {
    const cssFile = target.name;
    const source = finalSources.get(cssFile);

    if (source === undefined) continue;

    const renamed = pattern ? renameEsbuildStylesheet(pattern, outDir, cssFile, source) : null;

    if (renamed !== null && renamed !== cssFile) await rename(cssFile, renamed);

    const outputKey = metafileKeyByPath.get(cssFile);

    if (outputKey === undefined) continue;

    sizesByKey.set(outputKey, Buffer.byteLength(source, 'utf8'));

    if (renamed === null || renamed === cssFile) continue;

    // The metafile names its outputs the way it was given them, so the new key
    // keeps the shape of the old one.
    const newKey = path.isAbsolute(outputKey)
      ? renamed
      : toPosixPath(path.relative(workingDir, renamed));

    renames.push({ from: outputKey, to: newKey });
  }

  if (metafile) settleEsbuildMetafile(metafile, renames, sizesByKey);
}

async function transformStyleXDependencies(
  server: ViteDevServer,
  stylexRules: StyleXRules,
  normalizedOptions: NormalizedOptions
): Promise<void> {
  const visited = new Set<string>();

  const transformDependencies = async (module: ModuleNode): Promise<void> => {
    await Promise.all(
      Array.from(module.importedModules, async importedModule => {
        const moduleId = importedModule.id ?? importedModule.url;

        if (visited.has(moduleId)) return;
        visited.add(moduleId);

        if (!shouldTransformStyleXFile(moduleId, normalizedOptions)) return;

        await server.transformRequest(importedModule.url);
        await transformDependencies(importedModule);
      })
    );
  };

  await Promise.all(
    Object.keys(stylexRules).map(async id => {
      const module = server.moduleGraph.getModuleById(id);

      if (!module) return;
      visited.add(id);
      await transformDependencies(module);
    })
  );
}

/**
 * Injects StyleX CSS into CSS assets for webpack/rspack bundlers.
 * Shared logic to avoid code duplication between webpack and rspack hooks.
 *
 * `TSource` is the bundler's asset-source type. It is a type parameter rather
 * than a concrete type because webpack and rspack each declare their own
 * incompatible `Source`, and this function is called once per bundler; naming
 * either one here would force a cast at the other call site.
 *
 * The source that `createRawSource` makes must be the type that `updateAsset`
 * accepts. With `any`, a webpack `RawSource` for the `updateAsset` of Rspack
 * would pass the type check and fail at runtime.
 */
async function injectStyleXCss<TSource>(
  assets: Record<string, { source(): { toString(): string } }>,
  injectMarker: string,
  collectedCSS: string | null,
  normalizedOptions: NormalizedOptions,
  updateAsset: (fileName: string, source: TSource) => void,
  createRawSource: (content: string) => TSource,
  reportMissingTarget: (message: string) => void
): Promise<void> {
  const targets = Object.keys(assets)
    .filter(fileName => fileName.endsWith('.css'))
    .flatMap<CssInjectionTarget>(fileName => {
      const asset = assets[fileName];

      if (!asset) return [];

      return [
        {
          name: fileName,
          read: () => asset.source().toString(),
          write: source => updateAsset(fileName, createRawSource(source)),
        },
      ];
    });

  const { outcome } = await injectIntoCssTargets(
    targets,
    [injectMarker],
    collectedCSS,
    (css, name) => transformStyleXCSS(css, name, normalizedOptions)
  );

  // An asset emitted here could not be linked, and unlike the Vite adapter this
  // one has no signal that the marker was ever part of the build, so the styles
  // going missing is reported rather than fatal.
  if (outcome === 'no-target' && normalizedOptions.onMissingCssPlaceholder !== 'ignore') {
    reportMissingTarget(MISSING_INJECTION_TARGET_WARNING);
  }
}

/**
 * Shape of a Rollup-style output bundle, described structurally rather than
 * imported: Vite and Rollup do not share a plugin type, and the injection only
 * ever touches these members.
 */
interface BundleAssetLike {
  readonly type: string;
  readonly fileName: string;
  // What the host was asked to call the asset, before it added a hash. Absent
  // when the asset was emitted with an explicit `fileName` instead.
  readonly name?: string;
  // The one member the injection writes back, so it is deliberately mutable.
  source: string | Uint8Array;
}

interface BundleOutputLike {
  readonly type: string;
  readonly fileName: string;
  readonly name?: string;
  readonly source?: string | Uint8Array;
}

type OutputBundleLike = Record<string, BundleOutputLike>;

/** A bundle entry the injection can read and write, as opposed to a chunk. */
function isBundleAsset(output: BundleOutputLike): output is BundleAssetLike {
  return output.type === 'asset' && output.source != null;
}

/**
 * The part of the host's output options the rename reads. Described
 * structurally for the same reason as the bundle above.
 */
interface OutputOptionsLike {
  readonly assetFileNames?: unknown;
}

interface PlaceholderBundleContext {
  error(message: string): never;
  warn(message: string): void;
  emitFile(file: { type: 'asset'; name: string; source: string | Uint8Array }): string;
  getFileName(referenceId: string): string;
}

/**
 * What the rename needs to know about the host beyond the bundle itself. A
 * `null` in its place turns renaming off.
 */
interface StylesheetRenameSettings {
  readonly outputOptions: OutputOptionsLike;
  // Where the host writes its build manifests. They hold stylesheet names and
  // are emitted unhashed, so they can be rewritten in place.
  readonly manifestFileNames: readonly string[];
}

/**
 * Renames the written stylesheets under Vite and Rollup.
 *
 * Why a rename is needed lives in `utils/stylesheetName`. Both hosts hash an
 * asset they are given. This code therefore hands the final source back through
 * `emitFile`. That also keeps the name in the host's own shape.
 *
 * Only `delete` and in-place mutation of an existing entry reach the bundle.
 * Assignment of a new key is ignored. That is why the new stylesheet arrives
 * through `emitFile` rather than through the bundle object. The old entry goes
 * either way, so a host that gave back the same name is left with one file
 * holding the injected rules rather than two entries fighting over the name.
 */
function renameWrittenStylesheets(
  context: PlaceholderBundleContext,
  bundle: OutputBundleLike,
  written: readonly CssInjectionTarget[],
  outputOptions: OutputOptionsLike
): StylesheetRename[] {
  if (!assetNamesCarryHash(outputOptions.assetFileNames)) return [];

  const renames: StylesheetRename[] = [];

  for (const { name: fileName } of written) {
    const asset = bundle[fileName];

    // An asset emitted with an explicit `fileName` carries no `name`. That is
    // the host being told what to call the file, and the rename respects it.
    if (!asset || !isBundleAsset(asset) || !asset.name) continue;

    const reference = context.emitFile({
      type: 'asset',
      name: asset.name,
      source: asset.source,
    });
    const newFileName = context.getFileName(reference);

    Reflect.deleteProperty(bundle, fileName);

    if (newFileName !== fileName) renames.push({ from: fileName, to: newFileName });
  }

  return renames;
}

/**
 * Points the documents and the build manifests at the new stylesheet names.
 *
 * Both kinds of file are emitted under names the host never hashes. That is the
 * host's own convention for anything written this late, so changing their
 * contents cannot invalidate a name in turn.
 *
 * A reference the plugin cannot see stays with the old name. A name a user
 * plugin copied out of the bundle is one such case, and a service worker
 * precache list is another. Both are documented rather than chased.
 */
function rewriteStylesheetReferences(
  bundle: OutputBundleLike,
  renames: readonly StylesheetRename[],
  manifestFileNames: readonly string[]
): void {
  for (const [fileName, output] of Object.entries(bundle)) {
    if (!isBundleAsset(output)) continue;
    if (!fileName.endsWith('.html') && !manifestFileNames.includes(fileName)) continue;

    const source = output.source.toString();
    const next = applyStylesheetRenames(source, renames);

    if (next !== source) output.source = next;
  }
}

/**
 * Replaces the CSS placeholder marker in a Rollup-style bundle with the
 * collected StyleX rules. Shared by the Vite and Rollup adapters; webpack and
 * rspack have their own asset pipeline and use `injectStyleXCss` instead.
 */
async function injectPlaceholderIntoBundle(
  context: PlaceholderBundleContext,
  bundle: OutputBundleLike,
  stylexRules: StyleXRules,
  normalizedOptions: NormalizedOptions,
  transformedOptions: TransformedOptions,
  canProveMarkerWasBuilt: boolean,
  finalizeCss: FinalizeCss,
  renameSettings: StylesheetRenameSettings | null
): Promise<void> {
  if (!normalizedOptions.useCssPlaceholder) return;

  const collectedCSS = getStyleXRules(stylexRules, transformedOptions);

  // The source is tested, not assumed: the narrowing hands back a type where it
  // is required, so a host reporting a stylesheet without one would otherwise
  // fail on the read below rather than here.
  const targets = Object.values(bundle)
    .filter(
      (output): output is BundleAssetLike =>
        isBundleAsset(output) && output.fileName.endsWith('.css')
    )
    .map<CssInjectionTarget>(asset => ({
      name: asset.fileName,
      read: () => asset.source.toString(),
      write: source => {
        asset.source = source;
      },
    }));

  // The build placeholder is what the load hook leaves behind; the raw marker
  // still turns up when the stylesheet reached the bundle without passing
  // through that hook, as it does under plain Rollup.
  const markers = [BUILD_CSS_PLACEHOLDER, normalizedOptions.useCssPlaceholder];

  const { outcome, written } = await injectIntoCssTargets(
    targets,
    markers,
    collectedCSS,
    finalizeCss
  );

  // Every written stylesheet, not only the one that took the rules: a second
  // one that carried a stray marker had the marker removed, so its bytes moved
  // too and its name is just as stale.
  if (renameSettings) {
    const renames = renameWrittenStylesheets(
      context,
      bundle,
      written,
      renameSettings.outputOptions
    );

    if (renames.length > 0) {
      rewriteStylesheetReferences(bundle, renames, renameSettings.manifestFileNames);
    }
  }

  if (outcome === 'injected' || outcome === 'nothing-to-inject') return;

  if (normalizedOptions.onMissingCssPlaceholder === 'ignore') return;

  // The rules landed, but at the end of a stylesheet rather than at the marker.
  // Only worth saying where the marker is known to have been in the build,
  // which means something removed it on the way to the output.
  if (outcome === 'appended') {
    if (canProveMarkerWasBuilt) context.warn(MARKER_LOST_WARNING);

    return;
  }

  // A standalone stylesheet is no solution here. Placeholder mode never links
  // it, so it would only hide the missing styles.
  //
  // Failing is only fair where the marker is known to have been in the build:
  // elsewhere a missing stylesheet looks the same as a build with no CSS.
  if (normalizedOptions.onMissingCssPlaceholder === 'error' && canProveMarkerWasBuilt) {
    context.error(MISSING_INJECTION_TARGET_ERROR);
  }

  context.warn(MISSING_INJECTION_TARGET_WARNING);
}

export const unpluginFactory: UnpluginFactory<UnpluginStylexRSOptions | undefined> = (
  options = {},
  meta
) => {
  const normalizedOptions = normalizeOptions(options);

  if (normalizedOptions.useCssPlaceholder && meta.framework === 'farm') {
    // Farm maps a fixed hook list and never receives `generateBundle`, so the
    // marker would simply stay in the stylesheet.
    console.warn(
      'StyleX: `useCssPlaceholder` is not supported under Farm yet; the marker will not be replaced.'
    );
  }

  const transformedOptions = toTransformedOptions(normalizedOptions.useLayers, normalizedOptions);

  // Mutable state for each compilation - reset in buildStart
  const stylexRules: StyleXRules = {};

  // Not one config snapshot: each is read from the hook that reports the value
  // we actually want, which is a different hook for each. Both stay undefined
  // for hosts other than Vite.
  let viteUserAssetsDir: string | undefined;
  let viteResolvedBase: string | undefined;
  let viteCssMinify: CssMinifier;

  // One stylesheet per chunk instead of one for the build. Its name is folded
  // into the JS chunk hash and written inside the chunk for preloading, so a
  // rename there would cascade into already-hashed JavaScript. Left alone, and
  // said so in the README. Stays false for plain Rollup, which splits no CSS.
  let viteCssCodeSplit = false;
  // Where the host writes its build manifests. Empty outside Vite and when no
  // manifest was asked for.
  let viteManifestFileNames: readonly string[] = [];

  let hasCssToExtract = false;
  let cssFileName: string | null = null;

  // The rules as the dev server puts them at the marker. A comment stands in for css that
  // cannot be served, until a later transform gives the constants and refreshes the sheet.
  async function renderDevRules({ css, isServable }: DevCss, id: string): Promise<string> {
    if (!css?.trim() || !isServable) return '/* StyleX styles will load after transformation */';

    return transformStyleXCSS(css, id, normalizedOptions);
  }

  // Vite's bundled dev server, where the marker stylesheet is served by the
  // plugin rather than bundled. Renders the rules collected so far for one
  // stylesheet; no-op everywhere else.
  const bundledDevCss = createBundledDevCss(normalizedOptions.useCssPlaceholder, file =>
    renderDevRules(collectDevCss(), file)
  );
  const devSheet = createViteDevSheet({
    bundledDevCss,
    cssPlaceholder: normalizedOptions.useCssPlaceholder,
    hasRules: normalizedOptions.extractCSS,
    hasStyleX: code => hasStyleXCode(normalizedOptions, code),
    hasValidExtension: file => hasValidExtension(file, normalizedOptions.pageExtensions),
    isSelected: id => shouldTransformStyleXFile(id, normalizedOptions),
    linkPath: () => cssFileName,
    rules: stylexRules,
  });

  function toDevCss(rules: StyleXRules): DevCss {
    const css = getStyleXRules(rules, transformedOptions);

    return { css, isServable: !css || !hasUnresolvedDefineConstAtRule(css) };
  }

  // The css of the dev server, with the rules that the last edits replaced. An old rule can
  // use a constant that no file has now, so it must not stop the new rules.
  function collectDevCss(): DevCss {
    const withReplaced = devSheet.rulesWithReplaced();
    const devCss = withReplaced && toDevCss(withReplaced);

    return devCss?.isServable ? devCss : toDevCss(stylexRules);
  }

  // Only the Vite load hook can tell that the marker really is part of this
  // build, which is what separates a broken configuration from a build that
  // legitimately produces no CSS, such as an SSR bundle.
  let placeholderSeen = false;
  let viteIsSsrBuild = false;

  // The path of the standalone stylesheet for the rules of this moment.
  async function stylesheetPath(): Promise<string | null> {
    const { processedFileName } = await generateCSSAssets(
      stylexRules,
      normalizedOptions,
      transformedOptions,
      viteUserAssetsDir
    );

    return processedFileName ? ensureLeadingSlash(processedFileName) : null;
  }

  // The marker stylesheet with the rules of the dev server, or with the build placeholder.
  // Gives `null` for each other module.
  async function loadMarkerStylesheet(module: CompiledModule): Promise<string | null> {
    const { useCssPlaceholder: marker } = normalizedOptions;
    const cssFile = markerFileOf(module.id);

    if (!marker || cssFile === null) return null;

    let cssContent: string;

    try {
      cssContent = await promises.readFile(cssFile, 'utf-8');
    } catch {
      return null;
    }

    if (!cssContent.includes(marker)) return null;

    const { server } = devSheet;

    // In a build the rule set is still incomplete here: modules reached
    // through a dynamic import are transformed long after this stylesheet
    // is loaded. Leave the build placeholder for generateBundle to fill with
    // the final rules, so they are injected once and at the marker's position.
    // The dev server has no bundle step and keeps inlining what it has.
    if (!server) {
      placeholderSeen = true;

      // Every occurrence, so a stray second marker cannot survive into the
      // output: generateBundle fills the first and removes the rest.
      return toBuildPlaceholder(cssContent, marker);
    }

    const isForPage = isForBrowser(module);

    // Without this wait, a page shows its content before its styles.
    if (isForPage) await devSheet.waitForPage(module.id);

    let devCss = collectDevCss();

    if (!devCss.isServable) {
      // Static imports can be registered but not transformed when Vite's request
      // pre-transform is disabled, leaving defineConsts metadata unavailable.
      await transformStyleXDependencies(server, stylexRules, normalizedOptions);
      devCss = collectDevCss();
    }

    // Behind a `<link>`, the id has a query and the stylesheet is not JavaScript.
    if (isForPage) {
      if (module.id === cssFile) devSheet.noteStylesheetRules(module.id);
      else devSheet.noteLinkedStylesheet(module.id);
    }

    return replaceFirstMarker(cssContent, marker, await renderDevRules(devCss, module.id));
  }

  // One hook object, registered by both Rollup-style hosts below.
  //
  // `post` is load-bearing twice over, and this is the most order-dependent
  // code in the file.
  //
  // It has to run after Vite's own CSS plugin emits the combined stylesheet.
  // In the default order a build with `cssCodeSplit: false` saw no CSS asset
  // to inject into and fell through to a standalone file that nothing links.
  //
  // It also has to run after the documents and the manifests are in the
  // bundle, because the rename below replaces the old stylesheet name in them
  // by hand. They are already there at `post`, and the manifest plugin does
  // not look at the stylesheet again.
  //
  // The rules are spliced in after the host's CSS plugin has already minified
  // the stylesheet, so they arrive unminified unless they are minified here.
  // `viteCssMinify` stays unset outside Vite, which leaves plain Rollup, with no
  // CSS pipeline of its own, exactly as it was.
  const finalizePlaceholderCss: FinalizeCss = async (css, targetName) =>
    minifyInjectedCss(await transformStyleXCSS(css, targetName, normalizedOptions), viteCssMinify);

  const placeholderGenerateBundle = {
    order: 'post' as const,
    async handler(
      this: PlaceholderBundleContext,
      options: OutputOptionsLike,
      bundle: OutputBundleLike
    ) {
      // Bundled serve emits no stylesheet asset to inject into; the marker
      // stylesheet is served outside the bundle there.
      if (bundledDevCss.enabled) return;
      await injectPlaceholderIntoBundle(
        this,
        bundle,
        stylexRules,
        normalizedOptions,
        transformedOptions,
        placeholderSeen && !viteIsSsrBuild,
        finalizePlaceholderCss,
        viteCssCodeSplit
          ? null
          : { manifestFileNames: viteManifestFileNames, outputOptions: options }
      );
    },
  };

  return {
    name: PLUGIN_NAME,

    buildStart() {
      // stylexRules accumulates during watch mode for proper HMR
      hasCssToExtract = false;
      placeholderSeen = false;
    },

    transformInclude(id) {
      return shouldTransformStyleXFile(id, normalizedOptions);
    },

    async transform(inputCode, id, ...hostOptions: unknown[]) {
      const hasStyleX = hasStyleXCode(normalizedOptions, inputCode);

      const ownsRules = devSheet.acceptCompile(
        compiledModuleOf(this, id, hostOptions[0]),
        hasStyleX
      );

      if (!hasStyleX) {
        if (ownsRules) devSheet.recordRules(id, undefined);
        saveModuleRules(this, id, []);
        devSheet.stopIfOnlyForRules(id);
        return null;
      }

      const dir = path.dirname(id);
      const basename = path.basename(id);
      const file = path.join(dir, basename.split('?')[0] || basename);

      let output: ReturnType<typeof transformStyleXCode>;

      try {
        const inputSourceMap = readCombinedSourceMap(this, normalizedOptions.rsOptions);

        output = transformStyleXCode(file, inputCode, normalizedOptions, inputSourceMap);
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        const enhancedMessage = `StyleX transformation error in ${file}:\n  ${message}`;
        devSheet.logError(id, enhancedMessage, error);
        this.error(new Error(enhancedMessage, { cause: error }));
        // `this.error` throws, but its signature is not `never`, so the
        // function is otherwise seen as falling through without a value.
        return null;
      }

      const { code, map, metadata } = output;

      if (ownsRules) {
        devSheet.forgetError(id);
        if (normalizedOptions.extractCSS) devSheet.recordRules(id, metadata.stylex);
      }
      saveModuleRules(this, id, metadata.stylex);
      devSheet.stopIfOnlyForRules(id);

      return {
        code,
        map,
        stylexRules,
      };
    },

    async buildEnd() {
      const framework = this.getNativeBuildContext?.().framework;
      if (framework === 'esbuild') {
        // will handle the CSS generation in the plugin itself
        return;
      }

      // Skip emitting separate CSS file when using useCssPlaceholder
      // The CSS will be injected into the specified CSS file via framework-specific hooks
      if (normalizedOptions.useCssPlaceholder) {
        return;
      }

      const { processedFileName, collectedCSS } = await generateCSSAssets(
        stylexRules,
        normalizedOptions,
        transformedOptions
      );

      if (!collectedCSS) return;

      hasCssToExtract = true;

      if (processedFileName) {
        this.emitFile({
          fileName: processedFileName,
          source: collectedCSS,
          type: 'asset',
        });
      }
    },

    // Rollup needs its own registration, because it does not call the hooks
    // under `vite`. Webpack and Rspack map a fixed hook list and ignore this one, so their own
    // `processAssets` injection cannot run twice.
    rollup: {
      generateBundle: placeholderGenerateBundle,
    },

    vite: {
      config(config) {
        // Deliberately the *user* `assetsDir`: leaving it unset keeps the
        // stylesheet at the output root, whereas the resolved config always
        // reports Vite's `assets` default and would relocate it. The cost is
        // that an `assetsDir` a later plugin's `config` hook returns is merged
        // in after this runs, so it is invisible here.
        viteUserAssetsDir = config.build?.assetsDir;
      },

      configResolved(config) {
        bundledDevCss.configure(config);
        // An SSR bundle emits no stylesheet of its own, so a missing injection
        // target there is expected rather than a misconfiguration.
        viteIsSsrBuild = !!config.build.ssr;

        // Both are read here rather than from the user config: the defaults
        // decide them, and only the resolved config reports those.
        viteCssCodeSplit = config.build.cssCodeSplit;
        viteManifestFileNames = [
          resolveManifestFileName(config.build.manifest, '.vite/manifest.json'),
          resolveManifestFileName(config.build.ssrManifest, '.vite/ssr-manifest.json'),
        ].filter((name): name is string => name !== null);

        // The injection runs after Vite has minified the stylesheet, so it has
        // to apply the same minifier to the rules it splices in.
        viteCssMinify = config.build.cssMinify;

        // `base`, unlike `assetsDir`, is wanted in its resolved form: the user
        // value may be unset or missing the trailing slash Vite normalizes in.
        viteResolvedBase = config.base;

        config.optimizeDeps.exclude = config.optimizeDeps.exclude || [];
        config.optimizeDeps.exclude.push('@stylexjs/open-props');

        if (config.command === 'serve') {
          // The type is read-only, but this is the only moment to add a plugin that must
          // be between two plugins of Vite, or before or after all of them.
          const plugins = config.plugins as Plugin[];

          plugins.unshift(createCompileStart(devSheet.noteTransform));
          plugins.push(createCompileObserver(devSheet.noteBrowserCompile));

          if (normalizedOptions.useCssPlaceholder) {
            addStylesheetReporter(plugins, createStylesheetReporter(devSheet.stylesheetRevisionOf));
          }
        }
      },

      // `pre` because Vite's own resolver answers relative imports first in
      // the default order, and the marker stylesheet has to be claimed before
      // that under bundled serve.
      resolveId: {
        order: 'pre',
        handler(id, importer) {
          if (id === PAGE_REPORT_PATH) return id;
          // Gated synchronously: this runs for every import in every mode.
          if (!bundledDevCss.enabled) return null;
          return bundledDevCss.resolveId.call(this, id, importer);
        },
      },

      // Load CSS files to replace placeholder before Vite's CSS processing
      async load(id, hostOptions) {
        if (id === PAGE_REPORT_PATH) return PAGE_REPORT_CODE;

        const module = compiledModuleOf(this, id, hostOptions);

        if (devSheet.server) devSheet.noteLoad(module);

        // The runtime that links a served stylesheet under bundled serve. Any
        // other id, including the stylesheet as another environment sees it,
        // takes the regular path below.
        return bundledDevCss.load(id) ?? loadMarkerStylesheet(module);
      },

      generateBundle: placeholderGenerateBundle,

      async buildEnd() {
        // Skip emitting CSS file when using useCssPlaceholder
        // CSS will be injected into the specified file via generateBundle
        if (normalizedOptions.useCssPlaceholder) {
          return;
        }

        // Skip emitting files in dev/serve mode
        const isDev = this.meta?.watchMode;
        if (isDev) {
          return;
        }

        const { processedFileName, collectedCSS } = await generateCSSAssets(
          stylexRules,
          normalizedOptions,
          transformedOptions,
          viteUserAssetsDir
        );

        if (!collectedCSS) return;

        if (processedFileName) {
          this.emitFile({
            fileName: processedFileName,
            source: collectedCSS,
            type: 'asset',
          });
        }
      },
      configureServer(server) {
        bundledDevCss.configureServer(server);

        server.middlewares.use(
          (req: IncomingMessage, res: ServerResponse, next: Connect.NextFunction) => {
            const requestedCssFileName = cssFileName;
            // A substring match on purpose: `cssFileName` is base-less, while
            // this middleware runs ahead of Vite's base middleware, so a
            // non-root base is still attached to `req.url` here. The HMR
            // timestamp query is likewise only tolerated by matching loosely.
            if (!requestedCssFileName || !req.url?.includes(requestedCssFileName)) {
              next();
              return;
            }

            // Connect does not forward async rejections, hence the explicit catch
            void (async () => {
              const { css } = collectDevCss();
              const finalCSS = css
                ? await transformStyleXCSS(css, requestedCssFileName, normalizedOptions)
                : css;

              res.setHeader('Content-Type', 'text/css');
              res.end(finalCSS);
              // `next` is Connect's error handler, not a completion callback.
              // Forwarding the rejection to it is the documented middleware
              // contract, which is what this rule is written to discourage.
              // oxlint-disable-next-line promise/no-callback-in-promise
            })().catch(next);
          }
        );

        const useServer = () => {
          bundledDevCss.useServer(server);
          devSheet.configureServer(server);
        };

        if (!devSheet.server) {
          useServer();
          return undefined;
        }

        // A restart. Vite calls this function when all plugins know the new server. If one of
        // them fails, Vite keeps the old server, so the two stylesheets must keep it too.
        return useServer;
      },
      handleHotUpdate: devSheet.handleHotUpdate,
      transformIndexHtml: async (_html, ctx) => {
        const isDev = !!ctx.server;
        // Without extracted CSS, there are no rules to report. A bundled dev server does not
        // compile the script of the report. This is not `bundledDevCss.enabled`, which is true
        // only with a marker.
        const hasReport =
          isDev &&
          normalizedOptions.extractCSS &&
          !ctx.server?.environments?.client.config.isBundled;
        const reportTags = hasReport
          ? [
              createPageReportTag(
                resolveStylesheetHref(viteResolvedBase, PAGE_REPORT_PATH),
                devSheet.notePage()
              ),
            ]
          : [];

        // The CSS goes into the stylesheet with the marker, so the HTML gets no link.
        if (normalizedOptions.useCssPlaceholder) return reportTags;

        // The dev server answers to one name, also if the name has a hash and the rules change.
        // Thus only the first HTML needs the CSS for the name.
        const ownFileName = (isDev && cssFileName) || (await stylesheetPath());

        if (!ownFileName) return reportTags;

        // Deliberately the base-less path, unlike the href below. It is sent
        // as an HMR path, which is base-less, and matched against request
        // URLs, which still carry the base: the middleware is registered from
        // `configureServer`, so it runs ahead of Vite's own base middleware.
        // Hence the substring match there rather than an exact one.
        if (isDev) cssFileName ??= ownFileName;

        // A different page can have set the name while this one waited for its own.
        const linkedFileName = (isDev && cssFileName) || ownFileName;

        return [
          {
            tag: 'link',
            attrs: {
              rel: 'stylesheet',
              href: resolveStylesheetHref(viteResolvedBase, linkedFileName, ctx.path),
            },
            injectTo: 'head',
          },
          ...reportTags,
        ];
      },
    },
    esbuild: {
      setup(build) {
        // esbuild drops CSS comments, so a comment marker never reaches the
        // output and the injection could only ever append the rules at the end.
        // Rewriting it to a statement at-rule here, the way the Vite load hook
        // does, is what keeps the marker's position.
        if (normalizedOptions.useCssPlaceholder) {
          const marker = normalizedOptions.useCssPlaceholder;

          build.onLoad({ filter: /\.css$/ }, async ({ path: cssPath }) => {
            let contents: string;

            try {
              contents = await readFile(cssPath, 'utf8');
            } catch {
              return null;
            }

            if (!contents.includes(marker)) return null;

            return {
              // Every occurrence, so a stray second marker cannot survive into
              // the output: the bundle step fills the first and removes the rest.
              contents: toBuildPlaceholder(contents, marker),
              loader: 'css' as const,
              resolveDir: path.dirname(cssPath),
            };
          });
        }

        build.onEnd(async ({ outputFiles, metafile }): Promise<OnEndResult> => {
          const fileName = normalizedOptions.fileName;
          const collectedCSS = getStyleXRules(stylexRules, transformedOptions);

          // A build with no rules still has to take the marker back out, so the
          // placeholder branch below runs either way.
          if (!collectedCSS && !normalizedOptions.useCssPlaceholder) return {};

          const shouldWriteToDisk =
            build.initialOptions.write === undefined || build.initialOptions.write;

          // A relative output path counts from the build's working directory,
          // which is not always the process one.
          const workingDir = build.initialOptions.absWorkingDir ?? process.cwd();
          const configuredOutDir =
            build.initialOptions.outdir ||
            (build.initialOptions.outfile ? path.dirname(build.initialOptions.outfile) : null);
          // Resolved once, because every path below is joined against it. Read
          // from the process directory instead, a relative one sent the scan
          // outside the build: the stylesheets were never found, the marker
          // shipped, and any CSS that directory did hold was rewritten.
          const outDir =
            configuredOutDir === null ? null : path.resolve(workingDir, configuredOutDir);

          // Handle useCssPlaceholder mode
          if (normalizedOptions.useCssPlaceholder && outDir && shouldWriteToDisk) {
            // Find CSS files in output, keyed by the absolute path: the
            // metafile names its outputs the way esbuild was given them, and
            // the rename below has to put them back under the same shape.
            const metafileKeyByPath = new Map<string, string>();

            if (metafile?.outputs) {
              for (const key of Object.keys(metafile.outputs)) {
                if (!key.endsWith('.css')) continue;

                metafileKeyByPath.set(path.isAbsolute(key) ? key : path.join(workingDir, key), key);
              }
            }

            let cssFiles = [...metafileKeyByPath.keys()];

            // Fallback: scan outDir for CSS files. Recursive, because a name
            // template can put the stylesheet in a sub-directory.
            if (cssFiles.length === 0) {
              try {
                const entries = await readdir(outDir, { recursive: true, withFileTypes: true });

                cssFiles = entries
                  .filter(entry => entry.isFile() && entry.name.endsWith('.css'))
                  .map(entry => path.join(entry.parentPath, entry.name));
              } catch {
                // Ignore errors
              }
            }

            // Read up front so a stylesheet that cannot be read is left out
            // entirely rather than being picked as the fallback and overwritten
            // with only the rules.
            const targets: CssInjectionTarget[] = [];
            // What each stylesheet ends up holding, which is what its new name
            // has to be a hash of. The read above is the source before the
            // injection, so it cannot stand in.
            const finalSources = new Map<string, string>();

            for (const cssFile of cssFiles) {
              try {
                const existing = await readFile(cssFile, 'utf8');

                targets.push({
                  name: cssFile,
                  read: () => existing,
                  write: source => {
                    finalSources.set(cssFile, source);

                    return writeFile(cssFile, source, 'utf8');
                  },
                });
              } catch {
                // Ignore errors
              }
            }

            const { outcome, written } = await injectIntoCssTargets(
              targets,
              [BUILD_CSS_PLACEHOLDER, normalizedOptions.useCssPlaceholder],
              collectedCSS,
              (css, name) => transformStyleXCSS(css, name, normalizedOptions)
            );

            await renameEsbuildStylesheets(written, finalSources, {
              metafile,
              metafileKeyByPath,
              // esbuild names a stylesheet that comes out of an entry point the
              // same way it names the entry point. Its own default carries no
              // hash, which leaves the name alone.
              nameTemplate: build.initialOptions.entryNames ?? '[dir]/[name]',
              outDir,
              workingDir,
            });

            // A standalone file written here would never be linked, since
            // placeholder mode skips HTML injection.
            if (outcome === 'no-target' && normalizedOptions.onMissingCssPlaceholder !== 'ignore') {
              return { warnings: [{ text: MISSING_INJECTION_TARGET_WARNING }] };
            }

            return {};
          }

          // Past the placeholder branch there is nothing to emit without rules.
          if (!collectedCSS) return {};

          // Default behavior: emit standalone CSS file
          if (shouldWriteToDisk) {
            const generatedCSSFileName = path.join(process.cwd(), fileName);
            const finalCSS = await transformStyleXCSS(
              collectedCSS,
              generatedCSSFileName,
              normalizedOptions
            );
            await mkdir(path.dirname(generatedCSSFileName), {
              recursive: true,
            });
            await writeFile(generatedCSSFileName, finalCSS, 'utf8');

            return {};
          }

          if (outputFiles !== undefined) {
            const finalCSS = await transformStyleXCSS(collectedCSS, fileName, normalizedOptions);
            outputFiles.push({
              path: '<stdout>',
              contents: new TextEncoder().encode(finalCSS),
              hash: generateHash(finalCSS),
              get text() {
                return finalCSS;
              },
            });
          }

          return {};
        });
      },
    },
    farm: {
      transformHtml: {
        async executor(resource) {
          // Skip HTML injection when using useCssPlaceholder
          if (normalizedOptions.useCssPlaceholder) {
            return resource.htmlResource;
          }

          if (!hasCssToExtract) return resource.htmlResource;

          const htmlResource = resource.htmlResource;

          let htmlContent = Buffer.from(htmlResource.bytes).toString('utf-8');

          htmlContent = `${htmlContent}<link rel="stylesheet" href="/${normalizedOptions.fileName}" />`;

          htmlResource.bytes = [...Buffer.from(htmlContent, 'utf-8')];

          return resource.htmlResource;
        },
      },
    },
    // Webpack and Rspack are wired separately on purpose. Their `Source` types
    // are incompatible and neither is assignable to a shared structural
    // compiler type, so folding these two blocks into one needs a cast to get
    // past the checker -- which is the type safety `injectStyleXCss` exists to
    // keep. The duplication is the wiring only; all the logic is shared.
    rspack(compiler) {
      if (normalizedOptions.extractCSS) {
        // Not `thisCompilation`: a child compiler has its own modules.
        compiler.hooks.compilation.tap(PLUGIN_NAME, compilation => {
          compilation.hooks.finishModules.tap(PLUGIN_NAME, modules => {
            restoreModuleRules(modules, stylexRules);
          });
        });
      }

      if (!normalizedOptions.useCssPlaceholder) return;

      const injectMarker = normalizedOptions.useCssPlaceholder;

      // `processAssets` is the stage where every stylesheet has already been
      // through the loaders, PostCSS included.
      compiler.hooks.thisCompilation.tap(PLUGIN_NAME, compilation => {
        compilation.hooks.processAssets.tapPromise(
          {
            name: PLUGIN_NAME,
            stage: compiler.webpack.Compilation.PROCESS_ASSETS_STAGE_OPTIMIZE_SIZE,
          },
          async assets => {
            // Called even with no rules: the marker still has to come out.
            await injectStyleXCss(
              assets,
              injectMarker,
              getStyleXRules(stylexRules, transformedOptions),
              normalizedOptions,
              (fileName, source) => compilation.updateAsset(fileName, source),
              (content: string) => new compiler.webpack.sources.RawSource(content),
              message => compilation.warnings.push(new compiler.webpack.WebpackError(message))
            );
          }
        );
      });
    },
    webpack(compiler) {
      if (normalizedOptions.extractCSS) {
        // Not `thisCompilation`: a child compiler has its own modules.
        compiler.hooks.compilation.tap(PLUGIN_NAME, compilation => {
          compilation.hooks.finishModules.tap(PLUGIN_NAME, modules => {
            restoreModuleRules(modules, stylexRules);
          });
        });
      }

      if (!normalizedOptions.useCssPlaceholder) return;

      const injectMarker = normalizedOptions.useCssPlaceholder;

      compiler.hooks.thisCompilation.tap(PLUGIN_NAME, compilation => {
        compilation.hooks.processAssets.tapPromise(
          {
            name: PLUGIN_NAME,
            stage: compiler.webpack.Compilation.PROCESS_ASSETS_STAGE_OPTIMIZE_SIZE,
          },
          async assets => {
            // Called even with no rules: the marker still has to come out.
            await injectStyleXCss(
              assets,
              injectMarker,
              getStyleXRules(stylexRules, transformedOptions),
              normalizedOptions,
              (fileName, source) => compilation.updateAsset(fileName, source),
              (content: string) => new compiler.webpack.sources.RawSource(content),
              message => compilation.warnings.push(new compiler.webpack.WebpackError(message))
            );
          }
        );
      });
    },
  };
};

function ensureLeadingSlash(filePath: string) {
  return filePath.startsWith('/') ? filePath : `/${filePath}`;
}

async function generateCSSAssets(
  stylexRules: StyleXRules,
  normalizedOptions: NormalizedOptions,
  transformedOptions: TransformedOptions,
  assetsDir?: string
) {
  const collectedCSS = getStyleXRules(stylexRules, transformedOptions);
  // The callback receives the un-hashed template path: the hashed name depends on
  // the transform output, so it cannot exist before the transform runs
  const finalCSS = collectedCSS
    ? await transformStyleXCSS(
        collectedCSS,
        getCssFilePathTemplate(normalizedOptions, assetsDir) ?? undefined,
        normalizedOptions
      )
    : collectedCSS;

  const processedFileName = getProcessedFileName(normalizedOptions, finalCSS || '', assetsDir);

  return { processedFileName, collectedCSS: finalCSS };
}

// Memoized per transformCss callback and file path while the input CSS is unchanged,
// because the same collected CSS is requested by several hooks per build and by
// every dev-server request for the CSS file
const transformCssCache = new WeakMap<
  NormalizedOptions['transformCss'],
  Map<string, { css: string; result: string }>
>();

async function transformStyleXCSS(
  css: string,
  filePath: string | undefined,
  normalizedOptions: NormalizedOptions
): Promise<string> {
  const { transformCss } = normalizedOptions;

  if (transformCss === identityTransformCss) {
    return css;
  }

  let cache = transformCssCache.get(transformCss);
  if (!cache) {
    cache = new Map();
    transformCssCache.set(transformCss, cache);
  }

  const cacheKey = filePath ?? '';
  const cached = cache.get(cacheKey);
  if (cached && cached.css === css) {
    return cached.result;
  }

  const result = (await transformCss(css, filePath)).toString();
  cache.set(cacheKey, { css, result });

  return result;
}

function hasStyleXCode(normalizedOptions: NormalizedOptions, inputCode: string) {
  return shouldProcessSource(inputCode, normalizedOptions.rsOptions);
}

function transformStyleXCode(
  file: string,
  inputCode: string,
  normalizedOptions: NormalizedOptions,
  inputSourceMap?: string
) {
  const rsOptions = { ...normalizedOptions.rsOptions };

  rsOptions.include = undefined;
  rsOptions.exclude = undefined;

  // Forward the combined map of previous plugins so debug source-map
  // annotations and the emitted map resolve to the original authored file.
  if (inputSourceMap !== undefined && rsOptions.inputSourceMap === undefined) {
    rsOptions.inputSourceMap = inputSourceMap;
  }

  return stylexTransform(file, inputCode, rsOptions);
}

function getCssFilePathTemplate(normalizedOptions: NormalizedOptions, assetsDir?: string) {
  if (!normalizedOptions.fileName) return null;

  return assetsDir
    ? path.posix.join(assetsDir, normalizedOptions.fileName)
    : normalizedOptions.fileName;
}

function getProcessedFileName(
  normalizedOptions: NormalizedOptions,
  collectedCSS?: string,
  assetsDir?: string
) {
  const template = getCssFilePathTemplate(normalizedOptions, assetsDir);

  return template ? replaceFileName(template, collectedCSS || '') : null;
}

const unplugin: UnpluginInstance<UnpluginStylexRSOptions | undefined> =
  createUnplugin(unpluginFactory);

export * from './types';

export default unplugin;
