/** Runs the loader of the rules variants with a stand-in for the loader context of Turbopack. */

import path from 'node:path';

import rulesVariantLoader from '../src/rules-variant-loader';
import type { RulesVariantLoaderOptions } from '../src/rules-variant-loader';

export interface Variant {
  /** The code of the variant. */
  code: string;
  /** The requests that it imports. */
  requests: string[];
  rules: unknown[];
  /** The warnings of the loader, and those that it gives to the carrier. */
  warnings: string[];
}

interface Run {
  /** The absolute path of the module. */
  resourcePath: string;
  options: Partial<RulesVariantLoaderOptions>;
  /**
   * Gives the absolute path of an import, or `undefined` if there is no such file.
   * It has the export conditions if the search is for the server.
   */
  resolve: (specifier: string, conditionNames?: string[]) => string | undefined;
}

/** Reads the value that the code of a variant exports as JSON. */
const exportedValue = (code: string, name: string): unknown =>
  JSON.parse(new RegExp(`^export const ${name} = ([^\\n]*);$`, 'm').exec(code)?.[1] ?? '');

export async function runRulesVariantLoader(
  source: string | Buffer,
  { resourcePath, options, resolve }: Run
): Promise<Variant> {
  const warnings: string[] = [];
  const context = {
    context: path.dirname(resourcePath),
    resourcePath,
    sourceMap: false,
    mode: 'production',
    getOptions: () => options,
    addDependency: () => undefined,
    emitWarning: (warning: Error) => warnings.push(warning.message),
    getResolve:
      ({ conditionNames }: { conditionNames?: string[] } = {}) =>
      (_from: string, specifier: string) => {
        const file = resolve(specifier, conditionNames);

        return file === undefined ? Promise.reject(new Error('not found')) : Promise.resolve(file);
      },
  };
  const code = await rulesVariantLoader.call(
    context as unknown as ThisParameterType<typeof rulesVariantLoader>,
    source
  );

  return {
    code,
    requests: Array.from(code.matchAll(/require\(("(?:[^"\\]|\\.)*")\)/g), match =>
      String(JSON.parse(match[1] ?? ''))
    ),
    rules: exportedValue(code, 'rules') as unknown[],
    warnings: [...warnings, ...(exportedValue(code, 'warnings') as string[])],
  };
}
