/** Collects the rules of a build with a stand-in for the loader context of Turbopack. */

import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import { rulesOfGraph } from '../src/rules-graph';
import type { RulesGraphOptions } from '../src/rules-graph';
import type { GraphLoaderOptions } from '../src/types';
import { loaderContext } from './loader-context';

/** The text of a module whose one style is `z-index: <mark>`. */
export const styled = (mark: number, imports: readonly string[] = []): string =>
  [
    "import * as stylex from '@stylexjs/stylex';",
    ...imports.map(specifier => `import ${JSON.stringify(specifier)};`),
    `export const s${mark} = stylex.create({ root: { zIndex: ${mark} } });`,
  ].join('\n');

/** The mark of each rule in a text, sorted. A rule that occurs two times gives two marks. */
export const marksIn = (text: string): number[] =>
  Array.from(text.matchAll(/z-index:(\d+)/g), ([, mark]) => Number(mark)).sort((a, b) => a - b);

/** Writes files below a directory. */
export function writeFiles(directory: string, files: Record<string, string>): void {
  for (const [name, text] of Object.entries(files)) {
    const file = path.join(directory, name);

    mkdirSync(path.dirname(file), { recursive: true });
    writeFileSync(file, text);
  }
}

/**
 * Gives the absolute path of an import, or `undefined` if there is no such file.
 * `conditionNames` tells which runtime the search is for.
 */
export type Resolve = (
  directory: string,
  specifier: string,
  conditionNames?: string[]
) => string | undefined | Promise<string | undefined>;

interface Run extends Partial<RulesGraphOptions> {
  readonly roots: readonly string[];
  options?: Partial<GraphLoaderOptions>;
  /** The default adds `.js` to a relative path. */
  resolve?: Resolve;
  /** Tells whether a file is in the root directory of Turbopack. */
  isInRoot?: (file: string) => boolean;
}

export interface CollectedGraph {
  /** The rules, as the loader of the carrier gives them to the sheet builder. */
  rules: Awaited<ReturnType<typeof rulesOfGraph>>;
  /** The marks of all rules, sorted. A module that is visited two times gives two marks. */
  marks: number[];
  /** The number of modules that were visited. */
  modules: number;
  warnings: string[];
  /** The files that run the loader again when they change. */
  dependencies: string[];
  /** The files that run the loader again when they appear. */
  missingDependencies: string[];
  /** The number of searches for an import that Turbopack did. */
  searches: number;
}

const resolveRelative: Resolve = (directory, specifier) =>
  specifier.startsWith('.') ? path.join(directory, `${specifier}.js`) : undefined;

export async function runRulesGraph({
  roots,
  options,
  followedPackages = [],
  unusedGlobs = [],
  extraConditions = [],
  swcPluginsKeepImports = false,
  resolve = resolveRelative,
  isInRoot = () => true,
}: Run): Promise<CollectedGraph> {
  const warnings: string[] = [];
  const dependencies: string[] = [];
  const missingDependencies: string[] = [];
  let searches = 0;
  const context = loaderContext<Parameters<typeof rulesOfGraph>[0]>({
    sourceMap: false,
    mode: 'production',
    addDependency: (file: string) => {
      dependencies.push(file);
    },
    addMissingDependency: (file: string) => {
      missingDependencies.push(file);
    },
    emitWarning: warning => {
      warnings.push(warning instanceof Error ? warning.message : warning);
    },
    getResolve:
      ({ conditionNames, aliasFields } = {}) =>
      async (directory: string, specifier: string) => {
        // Only the check that Turbopack can read a file has these options.
        const isCheck = aliasFields?.length === 0 && conditionNames === undefined;
        const target = path.join(directory, specifier);
        const file = isCheck
          ? [target].find(isInRoot)
          : await resolve(directory, specifier, conditionNames?.flat());

        searches += isCheck ? 0 : 1;

        if (file === undefined) {
          throw new Error('not found');
        }

        return file;
      },
  });
  const stateDir = options?.stateDir ?? path.join(path.dirname(roots[0] ?? ''), '.next');

  // The Next.js config makes this directory before a loader runs.
  mkdirSync(stateDir, { recursive: true });

  const rules = await rulesOfGraph(
    context,
    {
      transport: 'graph',
      memoId: 'id',
      rsOptions: { dev: false },
      ...options,
      stateDir,
    },
    { roots, followedPackages, unusedGlobs, extraConditions, swcPluginsKeepImports }
  );

  return {
    rules,
    marks: marksIn(JSON.stringify(rules)),
    modules: rules.length,
    warnings,
    dependencies,
    missingDependencies,
    searches,
  };
}
