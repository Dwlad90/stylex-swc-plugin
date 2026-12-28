import fs from 'node:fs';
import path from 'node:path';
import { normalize, resolve } from 'path';

import { SWC_PLUGIN_RECORD } from '@stylexswc/plugin-shared/constants';
import { shouldProcessSource } from '@stylexswc/plugin-shared/module-selection';
import { toTransformedOptions } from '@stylexswc/plugin-shared/transformed-options';
import { normalizeRsOptions, shouldTransformFile, StyleXOptions } from '@stylexswc/rs-compiler';
import { globSync } from 'fast-glob';
import globParent from 'glob-parent';
import isGlob from 'is-glob';
import postcss, { AtRule } from 'postcss';

import createBundler from './bundler';
import type { StyleXPluginOption, TransformOptions } from './types';

const NODE_MODULES_CATCH_ALL_EXCLUDE_PATTERNS = new Set(['node_modules/**', '**/node_modules/**']);

// Parses a glob pattern and extracts its base directory and pattern.
// Returns an object with `base` and `glob` properties.
function parseGlob(pattern: string) {
  // License: MIT
  // Based on:
  // https://github.com/chakra-ui/panda/blob/6ab003795c0b076efe6879a2e6a2a548cb96580e/packages/node/src/parse-glob.ts
  let glob = pattern;
  const base = globParent(pattern);

  if (base !== '.') {
    glob = pattern.substring(base.length);
    if (glob.charAt(0) === '/') {
      glob = glob.substring(1);
    }
  }

  if (glob.substring(0, 2) === './') {
    glob = glob.substring(2);
  }
  if (glob.charAt(0) === '/') {
    glob = glob.substring(1);
  }

  return { base, glob };
}

// Parses a file path or glob pattern into a PostCSS dependency message.
function parseDependency(fileOrGlob: string, cwd: string) {
  // License: MIT
  // Based on:
  // https://github.com/chakra-ui/panda/blob/6ab003795c0b076efe6879a2e6a2a548cb96580e/packages/node/src/parse-dependency.ts
  if (fileOrGlob.startsWith('!')) {
    return null;
  }

  let message:
    | { type: 'dir-dependency'; dir: string; glob: string }
    | { type: 'dependency'; file: string };

  if (isGlob(fileOrGlob)) {
    const { base, glob } = parseGlob(fileOrGlob);
    message = {
      type: 'dir-dependency',
      dir: normalize(resolve(cwd, base)),
      glob,
    };
  } else {
    message = { type: 'dependency', file: normalize(resolve(cwd, fileOrGlob)) };
  }

  return message;
}

function normalizeGlobPattern(pattern: string | RegExp): string {
  return String(pattern).replace(/\\/g, '/').replace(/^\.\//, '');
}

function isNodeModulesCatchAllExcludePattern(pattern: string | RegExp): boolean {
  return NODE_MODULES_CATCH_ALL_EXCLUDE_PATTERNS.has(normalizeGlobPattern(pattern));
}

function toCanonicalFilePath(file: string, cwd: string): string {
  return normalize(resolve(cwd, file));
}

/**
 * When an absolute include pattern points into node_modules, we remove the broad
 * catch-all excludes (node_modules/** and **\/node_modules/**) so the specific
 * package path can be matched. However that also allows deeply nested
 * node_modules within the discovered package (e.g. transitive deps that
 * themselves have their own node_modules) to be scanned.
 *
 * This helper computes a *specific* absolute exclude pattern that prevents
 * scanning the nested node_modules inside the matched package's base directory,
 * while still letting the package's own source files through.
 *
 * The pattern must be absolute because fast-glob does not apply relative ignore
 * patterns to absolute match results (which occur when the include pattern is
 * itself absolute).
 *
 * Example:
 *   includePattern = '/app/node_modules/@acme/ui/**\/*.{ts,tsx}'
 *   → '/app/node_modules/@acme/ui/node_modules/**'
 */
function nestedNodeModulesExcludeFor(includePattern: string): string | null {
  if (!path.isAbsolute(includePattern)) {
    return null;
  }

  // globParent gives the base directory before the glob wildcards begin.
  // e.g. '/app/node_modules/@acme/ui/**/*.ts' → '/app/node_modules/@acme/ui'
  const baseDir = globParent(includePattern);

  // Return an absolute ignore pattern so fast-glob matches it correctly
  // when the include pattern is absolute (relative ignore patterns are not
  // applied to absolute match results).
  return `${baseDir.split(path.sep).join('/')}/node_modules/**`;
}

/**
 * The options as the builder holds them: what the caller passed, with
 * `rsOptions` resolved. Every use then reads one settled set, rather than
 * each deciding for itself what an absent option means.
 */
type BuilderConfig = Omit<StyleXPluginOption, 'rsOptions'> & { rsOptions: StyleXOptions };

/**
 * A file that this build must read. The record holds the key of the file in the
 * mtime map, the full path, and the mtime that the build saw when it selected
 * the file. The build keeps these together. Then it can write the mtime to the
 * map after it reads the file, and not before.
 */
interface PendingFile {
  readonly file: string;
  readonly filePath: string;
  readonly mtimeMs: number;
}

// Creates a builder for transforming files and bundling StyleX CSS.
function createBuilder() {
  let config: BuilderConfig | null = null;

  const bundler = createBundler();

  const fileModifiedMap = new Map();

  // Configures the builder with the provided options.
  function configure(options: StyleXPluginOption) {
    // Normalised here rather than at each use, so the module-selection scan and
    // the compiler are answered from the same options. `normalizeRsOptions` is
    // idempotent, so `bundler.transform` normalising again is harmless.
    config = { ...options, rsOptions: normalizeRsOptions(options.rsOptions ?? {}) };
  }

  /// Retrieves the current configuration.
  function getConfig(): BuilderConfig {
    if (config == null) {
      throw new Error('Builder not configured');
    }

    return config;
  }

  // Finds the `@stylex;` at-rule in the provided PostCSS root.
  function findStyleXAtRule(root: postcss.Root): AtRule | null {
    let styleXAtRule: AtRule | null = null;

    root.walkAtRules(atRule => {
      if (atRule.name === 'stylex' && !atRule.params) {
        styleXAtRule = atRule;
      }
    });

    return styleXAtRule;
  }

  // Retrieves all files that match the include and exclude patterns.
  function getFiles() {
    const { cwd, include, exclude } = getConfig();

    // Separate glob patterns from regex patterns
    // String patterns that don't look like regex are treated as globs
    const isRegexPattern = (p: string | RegExp) =>
      p instanceof RegExp || (typeof p === 'string' && /^\/.*\/[gimsuy]*$/.test(p));
    const isGlobPattern = (p: string | RegExp) => !isRegexPattern(p);

    const globPatterns = (include || []).filter(isGlobPattern).map(p => String(p));
    const hasRegexPatterns =
      (include || []).some(isRegexPattern) || (exclude || []).some(isRegexPattern);

    if (globPatterns.length === 0 && !hasRegexPatterns) {
      return [];
    }

    // Use fast-glob with glob patterns for initial discovery
    const globExclude = (exclude || []).filter(isGlobPattern).map(p => String(p));

    const ignoreWithoutNodeModulesCatchAll = globExclude.filter(
      pattern => !isNodeModulesCatchAllExcludePattern(pattern)
    );

    const files = new Set<string>();
    for (const includePattern of globPatterns) {
      const isAbsolutePattern = path.isAbsolute(includePattern);
      const pointsToNodeModules = /(^|[/\\])node_modules([/\\]|$)/.test(includePattern);

      let ignore: string[];
      if (isAbsolutePattern && pointsToNodeModules) {
        // Remove broad catch-all patterns so this specific node_modules path
        // can be matched, but add back a targeted exclude for any nested
        // node_modules *within* the matched package to avoid scanning
        // transitive dependencies' source files.
        const nestedExclude = nestedNodeModulesExcludeFor(includePattern);
        ignore = [
          ...ignoreWithoutNodeModulesCatchAll,
          ...(nestedExclude != null ? [nestedExclude] : []),
        ];
      } else {
        ignore = globExclude;
      }

      const matchedFiles = globSync(includePattern, {
        onlyFiles: true,
        ignore,
        cwd,
      });
      for (const file of matchedFiles) {
        files.add(toCanonicalFilePath(file, cwd || '/'));
      }
    }

    let result = Array.from(files);

    // If there are regex patterns, filter using shouldTransformFile
    if (hasRegexPatterns) {
      result = result.filter(file => shouldTransformFile(file, include, exclude));
    }

    return result;
  }

  // Transforms the included files, bundles the CSS, and returns the result.
  function build({ shouldSkipTransformError }: TransformOptions) {
    const { cwd, rsOptions, useCSSLayers, isDev } = getConfig();

    const transformedOptions = toTransformedOptions(useCSSLayers, rsOptions);

    const files = getFiles();
    const filesToTransform: PendingFile[] = [];

    // A set rather than the array, because the loop below asks about every
    // tracked file on every PostCSS pass and a scan of the array makes that
    // quadratic in the number of files.
    const tracked = new Set(files);

    // Remove deleted files since the last build. Both maps are keyed by the
    // canonical absolute path that `getFiles` answers, so one key reaches
    // both.
    for (const file of fileModifiedMap.keys()) {
      if (!tracked.has(file)) {
        fileModifiedMap.delete(file);
        bundler.remove(file);
      }
    }

    for (const file of files) {
      const filePath = path.resolve(cwd || '/', file);
      const mtimeMs = fs.existsSync(filePath) ? fs.statSync(filePath).mtimeMs : -Infinity;

      // Skip files that have not been modified since the last build
      // On first run, all files will be transformed
      const shouldSkip = fileModifiedMap.has(file) && mtimeMs === fileModifiedMap.get(file);

      if (shouldSkip) {
        continue;
      }

      filesToTransform.push({ file, filePath, mtimeMs });
    }

    // Copy rather than mutate. `rsOptions` comes from `getConfig()`, so it is
    // shared by every file in this build and by every rebuild in watch mode —
    // stripping the patterns in place made the change permanent and invisible.
    // (Same defect class as the one fixed in `@stylexswc/jest`.) The patterns
    // are dropped for the compiler because `getFiles()` above has already
    // applied them; re-applying them here would only repeat the work. The
    // copy is the same for every file, so it is made once.
    const compilerOptions = { ...rsOptions };
    delete (compilerOptions as { include?: unknown }).include;
    delete (compilerOptions as { exclude?: unknown }).exclude;

    filesToTransform.forEach(({ file, filePath, mtimeMs }) => {
      let contents: string;

      try {
        contents = fs.readFileSync(filePath, 'utf-8');
      } catch (error) {
        // The file was selected and then went away, which a branch switch
        // during a watch build does. Forget it and let the next build find it
        // again, rather than stopping the whole stylesheet on one missing file.
        if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
          fileModifiedMap.delete(file);
          bundler.remove(filePath);

          return;
        }

        throw error;
      }

      // A file with no StyleX import and no sx prop has no rules to collect.
      if (shouldProcessSource(contents, rsOptions)) {
        const { collected } = bundler.transform(filePath, contents, compilerOptions, {
          isDev,
          shouldSkipTransformError,
        });

        // A transform whose error was swallowed collected nothing. Withhold
        // the mtime so the next build reads the file again; writing it would
        // skip the file for as long as it is not edited, and its classes would
        // stay missing even after the real cause is repaired.
        if (!collected) {
          return;
        }
      } else {
        // The file no longer holds StyleX. Drop whatever it declared before,
        // or the stylesheet keeps rules no source declares.
        bundler.remove(filePath);
      }

      // Write the mtime only after the build finishes the file. The build read
      // the file at this mtime, also when the file has no rules. If the build
      // writes the mtime when it selects the file, the map records the file as
      // unchanged before its rules reach the bundler. A transform can then
      // fail. The next build skips a file whose rules it did not collect.
      fileModifiedMap.set(file, mtimeMs);
    });

    const css = bundler.bundle(transformedOptions);
    return css;
  }

  // Retrieves the dependencies that PostCSS should watch.
  function getDependencies() {
    const { include, cwd, rsOptions } = getConfig();
    const dependencies: Awaited<ReturnType<typeof parseDependency>>[] = [];

    for (const fileOrGlob of include || []) {
      const fileOrGlobString = fileOrGlob.toString();

      const dependency = parseDependency(fileOrGlobString, cwd || process.cwd());
      if (dependency != null) {
        dependencies.push(dependency);
      }
    }

    // A new version of a SWC plugin can change the rules of files that did not change. The
    // Next.js plugin writes this record in the directory of the process, not in `cwd`.
    const pluginRecord = resolve(SWC_PLUGIN_RECORD);

    if (rsOptions.swcPlugins?.length && fs.existsSync(pluginRecord)) {
      dependencies.push({ type: 'dependency', file: pluginRecord });
    }

    return dependencies;
  }

  return {
    findStyleXAtRule,
    configure,
    build,
    getDependencies,
  };
}

export default createBuilder;
