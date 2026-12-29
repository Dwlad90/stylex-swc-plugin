/**
 * The rules graph: the rules of each module that a build reaches from the route files.
 *
 * The loader of the carrier stylesheet follows the imports itself. It does not ask
 * Turbopack to import the modules, because Turbopack would then make a second graph of the
 * whole application. The compile memo gives the rules of a module that a different loader
 * compiled, so the compiler runs one time for each module.
 */

import { readFileSync, realpathSync } from 'node:fs';
import path from 'node:path';

import { INCLUDE_REGEXP } from '@stylexswc/plugin-shared/constants';
import { shouldProcessSource } from '@stylexswc/plugin-shared/module-selection';
import { escapeRegExp } from '@stylexswc/plugin-shared/regexp';
import type { StyleXRule, StyleXTransformResult } from '@stylexswc/rs-compiler';
import type { LoaderContext } from 'webpack';

import { compileModule, isTokenImport } from './compile-module';
import {
  MAX_REPEATS,
  changedFilesOf,
  fileStateOf,
  isFile,
  unstableFileWarning,
} from './file-state';
import { canHaveServerFile, isFollowed, isFollowedByName } from './followed-imports';
import type { FollowScope } from './followed-imports';
import { openImportLists } from './import-lists';
import type { ImportLists } from './import-lists';
import { MAX_COMPILES, limitConcurrency } from './limit-concurrency';
import {
  cacheResolves,
  canRead,
  createDiskLookups,
  importResolveOptions,
  resolveImports,
  tokenFilesOf,
} from './resolve-imports';
import type { ImportResolveOptions, ResolvedImport } from './resolve-imports';
import { countSearches, createRunCounts, writeRunSummary } from './run-summary';
import type { RunCounts } from './run-summary';
import { saveSheetRecord } from './sheet-record';
import type { GraphLoaderOptions } from './types';
import { unlistedPackageWarning } from './unlisted-packages';
import type { PackageCheck } from './unlisted-packages';
import { compilerOptionsOf, errorMessage } from './utils';

export interface RulesGraphOptions {
  /** The absolute path of each file where the graph starts. */
  readonly roots: readonly string[];
  /** The names of the packages whose styles go into the stylesheet. */
  readonly followedPackages: readonly string[];
  /** The globs of the user that match no file. Each one gives a warning. */
  readonly unusedGlobs: readonly string[];
  /** The export conditions that the Next.js config adds to the usual ones. */
  readonly extraConditions: readonly string[];
}

type LoaderOfGraph = Pick<
  LoaderContext<unknown>,
  'addDependency' | 'addMissingDependency' | 'emitWarning' | 'getResolve' | 'mode' | 'sourceMap'
>;

/** What the graph needs to visit one module. */
type Context = LoaderOfGraph & Pick<LoaderContext<unknown>, 'context' | 'resourcePath'>;

/** What the graph needs from a compile. */
interface Compiled {
  readonly imports?: readonly string[];
  readonly metadata?: StyleXTransformResult['metadata'];
}

/** The rules of a module, and what its imports give. */
interface VisitedModule {
  readonly rules: readonly StyleXRule[];
  /** The absolute path of each module that it imports. */
  readonly files: readonly string[];
  /** The messages about packages. Many modules can cause the same one. */
  readonly warnings: readonly string[];
}

/** What all visits of one loader run share. */
interface Run extends FollowScope, PackageCheck {
  readonly loader: LoaderOfGraph;
  readonly importLists: ImportLists;
  readonly resolveOptions: ImportResolveOptions;
  /** The version of each file before its read. */
  readonly versions: Map<string, string | undefined>;
}

/** Each way to load a different module has one of these words. */
const IMPORT_WORD = /\b(?:import|from|require)\b/;

/** The word of an `import` or of an `export`, and the comments after it. */
const WORD_BEFORE_SPECIFIER =
  /\b(?:import|from)\s*(?:\(\s*)?(?:(?:\/\*(?:(?!\*\/).)*\*\/|\/\/[^\n]*\n)\s*)*$/s;

/**
 * Tells whether a module has an `import` or `export` with this specifier. A `require` can be of
 * an optional module, and Turbopack gives an error if a different one is absent.
 */
function hasImportOf(source: string, specifier: string): boolean {
  const places = source.matchAll(new RegExp(`['"\`]${escapeRegExp(specifier)}['"\`]`, 'g'));

  // Only a short text before each place, because a module can be very large.
  return Array.from(places).some(({ index }) =>
    WORD_BEFORE_SPECIFIER.test(source.slice(Math.max(0, index - 200), index))
  );
}

/** Compiles a module for its rules and its imports. */
async function compile(
  { loaderOptions, importLists, whenFree, shared }: Run,
  loader: Context,
  source: string
): Promise<Compiled> {
  if (shouldProcessSource(source, compilerOptionsOf(loaderOptions))) {
    const result = await whenFree(() =>
      compileModule(loader, loaderOptions, source, undefined, shared)
    );

    // The list is absent if `include` or `exclude` skips the file.
    if (result.imports !== undefined) {
      return result;
    }
  }

  // Many modules import nothing, for example a file of constants.
  if (!IMPORT_WORD.test(source)) {
    return {};
  }

  try {
    // The module has no rules, but it can import a module that has some.
    return { imports: importLists.importsOf(loader.resourcePath, source) };
  } catch (error) {
    // The user can skip a file because the compiler cannot read it.
    loader.emitWarning(
      new Error(
        `StyleX could not read the imports of ${loader.resourcePath}. If this file imports a module with styles, those styles can be absent from the stylesheet.\n${errorMessage(error)}`
      )
    );

    return {};
  }
}

/** Finds the files of the imports, for the browser and for the server. */
async function findImportedFiles(
  run: Run,
  loader: Context,
  specifiers: readonly string[]
): Promise<ResolvedImport[]> {
  const { browser, servers, required } = run.resolveOptions;
  const forBrowser = await resolveImports(loader, specifiers, browser);
  const serverSpecifiers = forBrowser
    .filter(found => canHaveServerFile(loader.resourcePath, found, run))
    .map(({ specifier }) => specifier);

  if (serverSpecifiers.length === 0) {
    return forBrowser;
  }

  const forServer = await Promise.all(
    servers.map(options => resolveImports(loader, serverSpecifiers, options))
  );

  const found = [...forBrowser, ...forServer.flat()];
  const known = new Set(
    found.flatMap(({ specifier, file }) => (file === undefined ? [] : specifier))
  );
  const missing = serverSpecifiers.filter(
    specifier => !known.has(specifier) && isFollowedByName(specifier, run)
  );

  return [...found, ...(await resolveImports(loader, missing, required))];
}

/**
 * Finds the modules that a module imports, and the imports whose styles the stylesheet
 * does not get.
 */
async function followImports(
  run: Run,
  loader: Context,
  { source, specifiers }: { readonly source: string; readonly specifiers: readonly string[] }
): Promise<Omit<VisitedModule, 'rules'>> {
  const files: string[] = [];
  const warnings: string[] = [];
  const compilerOptions = compilerOptionsOf(run.loaderOptions);
  const missing = new Set(
    // A different package can be absent, for example an optional one.
    specifiers.filter(specifier => isFollowedByName(specifier, run))
  );

  for (const { specifier, file } of await findImportedFiles(run, loader, specifiers)) {
    if (file !== undefined) {
      missing.delete(specifier);
    }

    if (file === undefined || !INCLUDE_REGEXP.test(file)) {
      continue;
    }

    if (isFollowed(loader.resourcePath, { specifier, file }, run)) {
      files.push(
        ...(isTokenImport(specifier, compilerOptions)
          ? tokenFilesOf(specifier, file, run.shared.lookups)
          : [file])
      );
      continue;
    }

    // The run keeps the answers about a file, so there is little to wait for.
    const warning = await unlistedPackageWarning(run, { specifier, file });

    if (warning !== undefined) {
      warnings.push(warning);
    }
  }

  for (const specifier of Array.from(missing).filter(name => hasImportOf(source, name))) {
    warnings.push(
      `StyleX could not find ${specifier}, which ${loader.resourcePath} imports. The styles of that module are not in the stylesheet. Correct the import, or add the file of the module to extractionRoots.`
    );
  }

  return { files, warnings };
}

/** Gets the rules of a module and the files that it imports. */
async function visitModule(run: Run, file: string): Promise<VisitedModule> {
  if (!INCLUDE_REGEXP.test(file)) {
    // Only a root gets here, for example `page.mdx`. The graph follows no other file.
    return {
      rules: [],
      files: [],
      warnings: [
        `StyleX cannot read the imports of ${file}. The styles of a module that only this file imports are not in the stylesheet. Add such a module to extractionRoots.`,
      ],
    };
  }

  // Turbopack does not see the read, and must run the loader again after an edit.
  run.loader.addDependency(file);
  run.versions.set(file, fileStateOf(file)?.version);

  const loader: Context = { ...run.loader, context: path.dirname(file), resourcePath: file };

  try {
    const source = readFileSync(file, 'utf8');
    const { imports = [], metadata } = await compile(run, loader, source);

    return {
      rules: metadata?.stylex ?? [],
      ...(await followImports(run, loader, { source, specifiers: imports })),
    };
  } catch (error) {
    // Turbopack names only the carrier stylesheet, whose loader stops here.
    throw new Error(
      `StyleX could not compile ${file}. Correct the file, or skip it with rsOptions.exclude.\n${errorMessage(error)}`,
      { cause: error }
    );
  }
}

const driveOf = (file: string): string => path.parse(file).root.toLowerCase();

/**
 * Stops with an error if Turbopack cannot read a root. A read of such a file stops Turbopack
 * itself, with an error that does not name the cause. Turbopack finds each other file, so
 * only a root can have this problem.
 */
async function assertReadable(
  loader: LoaderOfGraph,
  roots: readonly string[],
  stateDir: string
): Promise<void> {
  // The roots are real paths, and the project can be a link to a different drive.
  const projectDrive = driveOf(realpathSync(stateDir));
  // A search on a different drive also stops Turbopack, so this is before the first search.
  const farRoot = roots.find(root => driveOf(root) !== projectDrive);

  if (farRoot !== undefined) {
    throw new Error(
      `StyleX cannot read ${farRoot}, because it is not on the drive of the project. Move the file to that drive, or remove it from extractionRoots.`
    );
  }

  const answers = await Promise.all(
    // A request cannot have these characters, so there is no answer for such a file.
    roots.map(async root => /[#?]/.test(path.basename(root)) || canRead(loader, root))
  );
  const unreadable = roots.find((_, index) => !answers[index]);

  if (unreadable !== undefined) {
    throw new Error(
      `StyleX cannot read ${unreadable}, because it is outside the root directory of Turbopack. Set turbopack.root in the Next.js config to a directory that contains this file, or remove the file from extractionRoots.`
    );
  }
}

/** What the visits of all modules give. */
interface VisitedGraph {
  /** The value is absent until the visit ends. */
  readonly modules: ReadonlyMap<string, VisitedModule | undefined>;
  /** The rules of the texts that an edit replaced during the visits. */
  readonly replacedRules: readonly StyleXRule[];
  /** The files that did not stop changing. */
  readonly unstableFiles: readonly string[];
}

/** How many errors one message has. */
const MAX_SHOWN_ERRORS = 10;

/** Makes one error from the errors of the modules, in the order of the paths. */
function allErrors(errors: ReadonlyMap<string, unknown>): Error {
  const sorted = Array.from(errors.keys())
    .sort()
    .map(file => errors.get(file));
  const texts = sorted.slice(0, MAX_SHOWN_ERRORS).map(errorMessage);
  const hidden = sorted.length - texts.length;

  if (hidden > 0) {
    texts.push(`Modules with an error that are not shown: ${hidden}.`);
  }

  return new Error(texts.join('\n\n'), { cause: sorted[0] });
}

/**
 * Visits each module that the roots reach, one time each.
 *
 * Each module starts the visits of its imports at once, because each search is a message to
 * Turbopack, and one slow module must not stop the others. A visit starts the next one only
 * after an `await`, so a long chain of imports cannot fill the call stack.
 */
async function visitAll(run: Run, roots: readonly string[]): Promise<VisitedGraph> {
  const replacedRules: StyleXRule[] = [];
  const modules = new Map<string, VisitedModule | undefined>();
  const errors = new Map<string, unknown>();

  const visit = async (file: string): Promise<void> => {
    if (modules.has(file)) {
      return;
    }

    modules.set(file, undefined);
    errors.delete(file);

    try {
      const visited = await visitModule(run, file);

      modules.set(file, visited);
      await Promise.all(visited.files.map(visit));
    } catch (error) {
      // The other visits continue, so that one message has all errors. The imports of a module
      // with an error are not known, so the graph does not follow them.
      errors.set(file, error);
    }
  };

  await Promise.all(roots.map(visit));

  let changed = changedFilesOf(run.versions);

  // Turbopack starts to watch the files only at the end of the loader. It can read a file before
  // an edit or after it, so the stylesheet needs the rules of both texts.
  for (let repeat = 0; repeat < MAX_REPEATS && changed.length > 0; repeat += 1) {
    // A module that still imports a deleted file gives the error.
    const present = changed.filter(isFile);

    // The edit can also be a new token file, or a new name of a package.
    run.shared.lookups.packages.clear();
    run.shared.lookups.tokenFiles.clear();
    replacedRules.push(...present.flatMap(file => modules.get(file)?.rules ?? []));

    for (const file of changed) {
      modules.delete(file);
      // A deleted file can come back before the next comparison.
      run.versions.set(file, undefined);
    }

    await Promise.all(present.map(visit));
    changed = changedFilesOf(run.versions);
  }

  if (errors.size > 0) {
    throw allErrors(errors);
  }

  return { modules, replacedRules, unstableFiles: changed };
}

/**
 * Gives the replaced rules whose key no present rule has. A variable keeps its key when its
 * value changes, and the sheet must have only the new value.
 */
function rulesWithOwnKey(
  replaced: readonly StyleXRule[],
  present: readonly StyleXRule[]
): StyleXRule[] {
  const keys = new Set(present.map(([key]) => key));

  return replaced.filter(([key]) => !keys.has(key));
}

/**
 * Makes a loader context that sends each message to Turbopack one time. Many modules have the
 * same `package.json`, and most modules of one directory import the same packages and token
 * files.
 */
function withoutRepeats(loader: LoaderOfGraph, counts: RunCounts): LoaderOfGraph {
  const watched = new Set<string>();
  const missing = new Set<string>();

  // The methods of the context of Turbopack need their `this`, so a spread cannot copy them.
  return {
    addDependency: file => {
      if (!watched.has(file)) {
        watched.add(file);
        loader.addDependency(file);
      }
    },
    addMissingDependency: file => {
      if (!missing.has(file)) {
        missing.add(file);
        loader.addMissingDependency(file);
      }
    },
    emitWarning: warning => {
      loader.emitWarning(warning);
    },
    getResolve: cacheResolves({ getResolve: countSearches(loader, counts) }),
    mode: loader.mode,
    sourceMap: loader.sourceMap,
  };
}

/**
 * Gets the rules of each module that the roots reach, one time each, and gives each
 * warning one time.
 *
 * The modules are sorted by path, because the visits end in a different order in each build.
 * The sheet sorts the rules, but two token files can have the same canonical path, for
 * example in two versions of one package. A constant then gets its value from the last one.
 */
export async function rulesOfGraph(
  loader: LoaderOfGraph,
  loaderOptions: GraphLoaderOptions,
  { roots, followedPackages, unusedGlobs, extraConditions }: RulesGraphOptions
): Promise<Array<readonly StyleXRule[]>> {
  if (roots.length === 0) {
    throw new Error(
      'StyleX found no route file, such as app/page.tsx or pages/index.tsx, in the directory where you ran Next.js. Run Next.js in the directory of your project.'
    );
  }

  const startedAt = performance.now();
  const counts = createRunCounts();
  const lookups = createDiskLookups();
  const run: Run = {
    loader: withoutRepeats(loader, counts),
    loaderOptions,
    followedPackages: new Set(followedPackages),
    shared: { counts, lookups },
    lookups: lookups.packages,
    importLists: openImportLists(loaderOptions),
    resolveOptions: importResolveOptions(loader.mode, extraConditions),
    versions: new Map(),
    hasStylesByFile: new Map(),
    whenFree: limitConcurrency(MAX_COMPILES),
  };

  await assertReadable(run.loader, roots, loaderOptions.stateDir);

  const { modules, replacedRules, unstableFiles } = await visitAll(run, roots);
  const files = Array.from(modules.keys()).sort();
  const visits = files.flatMap(file => modules.get(file) ?? []);
  const rulesPerModule = visits.map(({ rules }) => rules);

  if (replacedRules.length > 0) {
    rulesPerModule.push(rulesWithOwnKey(replacedRules, rulesPerModule.flat()));
  }

  run.importLists.save();
  saveSheetRecord(loaderOptions.stateDir, files, rulesPerModule.flat());

  writeRunSummary(loaderOptions, counts, { modules: files.length, startedAt });

  const warnings = new Set([
    ...unusedGlobs.map(glob => `The extractionRoots glob "${glob}" matches no file.`),
    ...visits.flatMap(visit => visit.warnings),
    ...unstableFiles.map(unstableFileWarning),
  ]);

  for (const warning of warnings) {
    loader.emitWarning(new Error(warning));
  }

  return rulesPerModule;
}
