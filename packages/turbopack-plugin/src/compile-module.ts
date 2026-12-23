/** Compiles a module for a loader, in the way that its setup needs. */

import type { StyleXOptions, StyleXTransformResult } from '@stylexswc/rs-compiler';
import type { LoaderContext } from 'webpack';

import { memoizeCompile } from './compile-memo';
import { packageOf } from './package-of';
import { resolveImports } from './resolve-imports';
import type { ResolvedImport } from './resolve-imports';
import type { SourceMap, StyleXTurbopackLoaderOptions } from './types';
import { compilerOptionsOf, generateStyleXOutput } from './utils';

type Context = Pick<
  LoaderContext<unknown>,
  'context' | 'getResolve' | 'resourcePath' | 'sourceMap'
>;

/**
 * Finds the token files that a module imports.
 *
 * The class name of a style can have the path of a token file in it, and the name
 * of the package of that file. The compiler finds the file, and Turbopack does not
 * see that. This call tells it, so it runs the loader again when a token file gets
 * a new name. Without this, the class names in the code and in the stylesheet could
 * be different.
 */
async function resolveTokenFiles(
  loader: Context,
  options: Partial<StyleXOptions>,
  imports: readonly string[] = []
): Promise<ResolvedImport[]> {
  const extension = options.unstable_moduleResolution?.themeFileExtension ?? '.stylex';
  // The compiler looks at the end of the specifier. One more match here only costs time,
  // or adds rules to the sheet of dev that no element uses.
  const tokenImports = imports.filter(
    specifier => specifier.includes(extension) || specifier.includes('.transformed')
  );

  return resolveImports(loader, tokenImports);
}

const filesOf = (imports: readonly ResolvedImport[]): string[] =>
  imports.flatMap(({ file }) => file ?? []);

/**
 * Tells whether the result depends only on what the compile memo knows.
 *
 * A new version of a SWC plugin changes the result, and the options have only its
 * name. The compiler writes a warning to the terminal, and an entry has none.
 */
const canBeSaved = ({ swcPlugins, propertyValidationMode }: Partial<StyleXOptions>): boolean =>
  !swcPlugins?.length && propertyValidationMode !== 'warn';

/** The result of the compiler, and what the ledger transport needs to know. */
export interface CompiledModule extends StyleXTransformResult {
  /** The absolute path of each token file that the module imports. Empty in the PostCSS setup. */
  tokenFiles: string[];
}

/**
 * Compiles a module. In the carrier setup, all loaders share one result.
 *
 * @param loaderOptions - Each loader must give the same options, because a saved
 *   result is only for the options that made it.
 */
export async function compileModule(
  loader: Context,
  loaderOptions: Partial<StyleXTurbopackLoaderOptions>,
  source: string,
  inputSourceMap?: SourceMap
): Promise<CompiledModule> {
  const { resourcePath, sourceMap } = loader;
  const { transport, distDir } = loaderOptions;
  const options = compilerOptionsOf(loaderOptions);
  const compile = (withSourceMap?: boolean): StyleXTransformResult =>
    generateStyleXOutput(resourcePath, source, options, inputSourceMap, withSourceMap);

  if (transport === undefined || distDir === undefined || !canBeSaved(options)) {
    const result = compile(sourceMap);
    const tokenImports =
      transport === undefined ? [] : await resolveTokenFiles(loader, options, result.imports);

    return { ...result, tokenFiles: filesOf(tokenImports) };
  }

  let tokenImports: ResolvedImport[] = [];

  // In one run of Next.js, the server can ask for a source map and the client not. The map
  // changes no other field, so all contexts share one result that has it.
  const { map, ...result } = await memoizeCompile({
    distDir,
    file: resourcePath,
    // The compiler reads `include` and `exclude` from the working directory, and
    // the default of a source map option from NODE_ENV.
    inputs: [source, inputSourceMap, loaderOptions, process.cwd(), process.env.NODE_ENV],
    dependenciesOf: async ({ imports }) => {
      // The last call is for the result that `memoizeCompile` returns.
      tokenImports = await resolveTokenFiles(loader, options, imports);

      return JSON.stringify([
        packageOf(resourcePath),
        ...tokenImports.map(({ file }) => file !== undefined && [file, packageOf(file)]),
      ]);
    },
    compile,
  });
  const isMapWanted = sourceMap !== false || options.sourceMap !== undefined;

  const compiled = { ...result, tokenFiles: filesOf(tokenImports) };

  return isMapWanted ? { ...compiled, map } : compiled;
}
