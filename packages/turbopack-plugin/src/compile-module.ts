/** Compiles a module for a loader, in the way that its setup needs. */

import path from 'node:path';

import { generateStyleXOutput } from '@stylexswc/plugin-shared/compile';
import type { StyleXOptions, StyleXTransformResult } from '@stylexswc/rs-compiler';
import type { LoaderContext } from 'webpack';

import { memoizeCompile, recordRules } from './compile-memo';
import { nearestPackageOf, packageFingerprintOf } from './package-of';
import { canRead, resolveTokenImports, watchTokenSearch } from './resolve-imports';
import type { DiskLookups, ResolvedImport } from './resolve-imports';
import type { RunCounts } from './run-summary';
import type {
  CarrierSetupLoaderOptions,
  CompileOptions,
  SourceMap,
  StyleXTurbopackLoaderOptions,
} from './types';
import { compilerOptionsOf } from './utils';

type Context = Pick<
  LoaderContext<unknown>,
  'addDependency' | 'addMissingDependency' | 'context' | 'getResolve' | 'resourcePath' | 'sourceMap'
>;

const filesOf = (imports: readonly ResolvedImport[]): string[] =>
  imports.flatMap(({ file }) => file ?? []);

/** Each `package.json` that Turbopack can read. Most modules are in the same few packages. */
const readableManifests = new Set<string>();

/**
 * Runs the loader again when the `package.json` of one of the files changes. A new
 * `package.json` in a nearer directory is seen when the module is compiled the next time.
 */
async function watchPackages(
  loader: Context,
  files: readonly string[],
  lookups?: DiskLookups
): Promise<void> {
  const manifests = new Set(
    files.flatMap(file => nearestPackageOf(file, lookups?.packages)?.manifest ?? [])
  );

  await Promise.all(
    Array.from(manifests, async manifest => {
      if (readableManifests.has(manifest) || (await canRead(loader, manifest))) {
        readableManifests.add(manifest);
        loader.addDependency(manifest);
      }
    })
  );
}

/**
 * Tells if an import can be of a token file. The compiler looks at the end of the specifier.
 * One more match here only costs time, or adds rules that no element uses.
 */
export function isTokenImport(
  specifier: string,
  { unstable_moduleResolution: resolution }: Partial<StyleXOptions>
): boolean {
  return (
    specifier.includes(resolution?.themeFileExtension ?? '.stylex') ||
    specifier.includes('.transformed')
  );
}

/**
 * Finds the token files that a module imports.
 *
 * The class name of a style can have the path of a token file in it, and the name
 * of the package of that file. The compiler finds the file, and Turbopack does not
 * see that. This call tells Turbopack, which then runs the loader again when a token file or a
 * package gets a new name, or when the compiler would find a different file. If not, the code
 * and the stylesheet could have different class names.
 */
async function resolveTokenFiles(
  loader: Context,
  options: Partial<StyleXOptions>,
  imports: readonly string[] = [],
  lookups?: DiskLookups
): Promise<ResolvedImport[]> {
  const found = await resolveTokenImports(
    loader,
    imports.filter(specifier => isTokenImport(specifier, options)),
    lookups
  );

  for (const { specifier, file } of found) {
    if (file !== undefined) {
      watchTokenSearch(loader, { specifier, file });
    }
  }

  await watchPackages(loader, filesOf(found), lookups);

  return found;
}

/** Tells whether a new version of a SWC plugin changes the options. */
export const hasKnownPlugins = ({ rsOptions, swcPluginHashes }: CompileOptions): boolean =>
  !rsOptions?.swcPlugins?.length || swcPluginHashes !== undefined;

/**
 * Tells whether the result depends only on what the compile memo knows. With the validation
 * mode `warn`, the compiler also writes warnings to the terminal, and an entry has none.
 */
const canBeSaved = (options: CompileOptions): boolean =>
  hasKnownPlugins(options) && options.rsOptions?.propertyValidationMode !== 'warn';

/** The result of the compiler, and what the ledger transport needs to know. */
export interface CompiledModule extends StyleXTransformResult {
  /** The absolute path of each token file that the module imports. Empty in the PostCSS setup. */
  readonly tokenFiles: readonly string[];
}

/** What the compiles of one loader run share, if it compiles many modules. */
export interface SharedRun {
  readonly lookups: DiskLookups;
  readonly counts: RunCounts;
}

/** What one compile needs. */
interface CompileRequest {
  readonly loader: Context;
  readonly loaderOptions: CarrierSetupLoaderOptions;
  readonly source: string;
  readonly inputSourceMap?: SourceMap;
  readonly shared?: SharedRun;
}

function countResult(shared: SharedRun | undefined, name: 'compiles' | 'memoHits'): void {
  if (shared !== undefined) {
    shared.counts[name] += 1;
  }
}

const compileOnce = (
  { resourcePath, sourceMap }: Context,
  loaderOptions: StyleXTurbopackLoaderOptions,
  source: string,
  inputSourceMap?: SourceMap
): StyleXTransformResult =>
  generateStyleXOutput(
    resourcePath,
    source,
    compilerOptionsOf(loaderOptions),
    inputSourceMap,
    sourceMap
  );

/** Compiles a module whose result no other loader can use. */
async function compileWithoutMemo({
  loader,
  loaderOptions,
  source,
  inputSourceMap,
  shared,
}: CompileRequest): Promise<CompiledModule> {
  const result = compileOnce(loader, loaderOptions, source, inputSourceMap);

  countResult(shared, 'compiles');

  if (loaderOptions.transport === 'graph') {
    recordRules(loaderOptions.stateDir, {
      file: loader.resourcePath,
      rules: result.metadata.stylex,
    });
  }

  const tokenImports = await resolveTokenFiles(
    loader,
    compilerOptionsOf(loaderOptions),
    result.imports,
    shared?.lookups
  );

  return { ...result, tokenFiles: filesOf(tokenImports) };
}

/**
 * Gives the result that all loaders share.
 *
 * In one run of Next.js, the server can ask for a source map and the client not. The map
 * changes no other field, so the shared result always has it.
 */
async function compileWithMemo({
  loader,
  loaderOptions,
  source,
  inputSourceMap,
  shared,
}: CompileRequest): Promise<CompiledModule> {
  const { resourcePath, sourceMap } = loader;
  const options = compilerOptionsOf(loaderOptions);
  let outcome: 'compiles' | 'memoHits' = 'memoHits';
  const {
    result: { map, ...result },
    files: tokenFiles,
  } = await memoizeCompile({
    stateDir: loaderOptions.stateDir,
    file: resourcePath,
    // The compiler reads `include` and `exclude` from the working directory, and
    // the default of a source map option from NODE_ENV.
    inputs: [source, inputSourceMap, loaderOptions, process.cwd(), process.env.NODE_ENV],
    dependenciesOf: async ({ imports }) => {
      // The compiler reads the disk, so the key of a new entry must not be from an older answer.
      const lookups = outcome === 'compiles' ? undefined : shared?.lookups;
      const tokenImports = await resolveTokenFiles(loader, options, imports, lookups);
      const packages = lookups?.packages;

      return {
        key: JSON.stringify([
          packageFingerprintOf(resourcePath, packages),
          ...tokenImports.map(
            ({ file }) => file !== undefined && [file, packageFingerprintOf(file, packages)]
          ),
        ]),
        files: filesOf(tokenImports),
      };
    },
    compile: () => {
      outcome = 'compiles';

      return generateStyleXOutput(resourcePath, source, options, inputSourceMap);
    },
  });

  countResult(shared, outcome);

  const isMapWanted = sourceMap !== false || options.sourceMap !== undefined;

  return isMapWanted ? { ...result, tokenFiles, map } : { ...result, tokenFiles };
}

/**
 * Compiles a module. In the carrier setup, all loaders share one result.
 *
 * @param loaderOptions - Each loader must give the same options, because a saved
 *   result is only for the options that made it.
 */
export async function compileModule(
  loader: Context,
  loaderOptions: StyleXTurbopackLoaderOptions,
  source: string,
  inputSourceMap?: SourceMap,
  shared?: SharedRun
): Promise<CompiledModule> {
  if (loaderOptions.transport === undefined) {
    return { ...compileOnce(loader, loaderOptions, source, inputSourceMap), tokenFiles: [] };
  }

  // Before the compile, which fails if the `package.json` is not correct. The loader must
  // run again after the correction.
  await watchPackages(loader, [loader.resourcePath], shared?.lookups);

  const request = { loader, loaderOptions, source, inputSourceMap, shared };

  return canBeSaved(loaderOptions) ? compileWithMemo(request) : compileWithoutMemo(request);
}

/** Compiles a file that is not the file of the loader. */
export const compileOtherFile = (
  loader: Omit<Context, 'context' | 'resourcePath'>,
  loaderOptions: CarrierSetupLoaderOptions,
  file: string,
  source: string,
  shared?: SharedRun
): Promise<CompiledModule> =>
  compileModule(
    {
      addDependency: dependency => {
        loader.addDependency(dependency);
      },
      addMissingDependency: dependency => {
        loader.addMissingDependency(dependency);
      },
      context: path.dirname(file),
      getResolve: loader.getResolve,
      resourcePath: file,
      sourceMap: loader.sourceMap,
    },
    loaderOptions,
    source,
    undefined,
    shared
  );
