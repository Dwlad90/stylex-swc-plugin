import path from 'path';

import { shouldTransformFile } from '@stylexswc/rs-compiler';
import type { StyleXOptions, StyleXRule } from '@stylexswc/rs-compiler';
import type webpack from 'webpack';

import {
  INCLUDE_REGEXP,
  VIRTUAL_CSS_PATTERN,
  VIRTUAL_STYLEX_CSS_DUMMY_IMPORT_PATTERN,
} from './constants';
import { escapeRegExp } from './regexp';

export function stringifyRequest(loader: webpack.LoaderContext<unknown>, request: string) {
  return JSON.stringify(loader.utils.contextify(loader.context || loader.rootContext, request));
}

export function isAllowlistedPackage(resourcePath: string, stylexPackages: string[]) {
  const nodeModulesSegment = `${path.sep}node_modules${path.sep}`;
  const nodeModulesEntries = path.normalize(resourcePath).split(nodeModulesSegment).slice(1);

  return stylexPackages.some(packageName => {
    const normalizedPackageName = path.normalize(packageName).replace(/[\\/]$/, '');

    return nodeModulesEntries.some(
      entry =>
        entry === normalizedPackageName || entry.startsWith(`${normalizedPackageName}${path.sep}`)
    );
  });
}

/**
 * Decides whether a file goes through the stylex-loader: JS/TS sources only,
 * node_modules excluded unless allowlisted via `stylexPackages`, then the
 * user's `include`/`exclude` options.
 */
export function shouldProcessFile(
  resourcePath: string,
  options: {
    stylexPackages: string[];
    include?: StyleXOptions['include'];
    exclude?: StyleXOptions['exclude'];
  }
): boolean {
  if (!resourcePath || !INCLUDE_REGEXP.test(resourcePath)) {
    return false;
  }

  const nodeModulesSegment = `${path.sep}node_modules${path.sep}`;

  if (resourcePath.includes(nodeModulesSegment)) {
    if (!isAllowlistedPackage(resourcePath, options.stylexPackages)) {
      return false;
    }
  }

  // Each module comes here, and most projects have no filter.
  if (!options.include?.length && !options.exclude?.length) {
    return true;
  }

  return shouldTransformFile(resourcePath, options.include, options.exclude);
}

/**
 * Extracts serialized StyleX rules from a css module identifier.
 *
 * Rspack module identifiers are `|`-separated segments
 * (e.g. `css|/path/to/stylex-virtual.css?from=...&stylex=[...]|<runtime>`),
 * so the query has to be isolated from the segment containing the dummy
 * css request before parsing. This is the rspack rule transport, because the
 * identifiers survive caching. The loader tells why it is not `buildInfo`.
 */
export function parseStylexRulesFromIdentifier(identifier: string): StyleXRule[] | null {
  const query = dummyImportQueryOf(identifier);

  return query === undefined ? null : parseStylexRulesFromQuery(query);
}

/** Gives the query of the dummy import in a module identifier, which has the rules. */
export function dummyImportQueryOf(identifier: string): string | undefined {
  return /stylex-virtual\.css\?([^|]+)/.exec(identifier)?.[1];
}

/**
 * Reads the rules from the query of a dummy import. A different tool can make a query that has
 * no list of rules, and such a query gives `null`.
 */
export function parseStylexRulesFromQuery(query: string): StyleXRule[] | null {
  const stylex = new URLSearchParams(query).get('stylex');

  if (stylex == null) {
    return null;
  }

  try {
    const rules: unknown = JSON.parse(stylex);

    return Array.isArray(rules) && rules.every(Array.isArray) ? (rules as StyleXRule[]) : null;
  } catch {
    return null;
  }
}

/**
 * Pattern matching the CSS modules that belong in the stylex chunk: the
 * per-module HMR dummy imports plus the carrier stylesheet. With a custom
 * `carrierCss` path the custom carrier REPLACES the default `stylex.css`
 * filename match (avoiding false positives on unrelated files of that name).
 */
export function buildVirtualCssPattern(carrierPath?: string): RegExp {
  if (!carrierPath) {
    return VIRTUAL_CSS_PATTERN;
  }

  return new RegExp(
    `${escapeRegExp(carrierPath)}|${VIRTUAL_STYLEX_CSS_DUMMY_IMPORT_PATTERN.source}`
  );
}

/**
 * Resolves a sibling loader module path. Loaders resolve as `.ts` only when
 * the package runs from source (e.g. vitest); published dist builds always
 * resolve the compiled `.js`.
 */
export function resolveLoaderPath(loaderName: string) {
  try {
    return require.resolve(`./${loaderName}`);
  } catch (error) {
    const isModuleNotFound =
      error instanceof Error && 'code' in error && error.code === 'MODULE_NOT_FOUND';

    if (!isModuleNotFound) {
      throw error;
    }

    return require.resolve(`./${loaderName}.ts`);
  }
}
