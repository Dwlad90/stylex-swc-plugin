/** Runs the function of the user that changes the rules of the stylesheet. */

import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

import type { LoaderContext } from 'webpack';

import { hashOf } from './generated-files';
import { canRead } from './resolve-imports';
import { errorMessage, isObject } from './utils';

/** The module of the `transformCss` option. A loader gets its options as JSON, with no function. */
export interface TransformModule {
  /** The real path of the module. */
  readonly file: string;
  /**
   * A hash of its text when the config ran. A new text changes the options, so Turbopack makes
   * the stylesheet again, also if it cannot watch the file.
   */
  readonly hash: string;
}

type CssTransformer = (css: string, filePath: string) => unknown;

/** The module that is loaded now, and the hash of its text. Its state stays until an edit. */
const loadedModules = new Map<string, { hash: string; transform: Promise<CssTransformer> }>();

let loads = 0;

/** Loads an ES module or a CommonJS module. */
async function importTransformer(file: string): Promise<CssTransformer> {
  // Node.js keeps a CommonJS module by its path. It keeps each module by its full address too,
  // also after an error, so each load has a new address.
  Reflect.deleteProperty(require.cache, file);
  loads += 1;

  const loaded: unknown = await import(`${pathToFileURL(file).href}?${loads}`);
  let exported = isObject(loaded) ? loaded.default : undefined;

  // The default export of a CommonJS module that a compiler made is one level down.
  if (isObject(exported) && 'default' in exported) {
    exported = exported.default;
  }

  if (typeof exported !== 'function') {
    throw new TypeError('The module must export a function as its default export.');
  }

  return exported as CssTransformer;
}

function loadTransformer(file: string): Promise<CssTransformer> {
  const hash = hashOf(readFileSync(file, 'utf8'));
  const known = loadedModules.get(file);

  if (known?.hash === hash) {
    return known.transform;
  }

  const transform = importTransformer(file);

  loadedModules.set(file, { hash, transform });
  // The cause can be an import of the module. After its correction, the module has the same text.
  transform.catch(() => loadedModules.delete(file));

  return transform;
}

/**
 * Gives the rules to the function of the user, and gives its result.
 *
 * @param css - Only the rules of StyleX, as with the webpack plugin.
 */
export async function transformRules(
  loader: Pick<LoaderContext<unknown>, 'addDependency' | 'getResolve' | 'resourcePath'>,
  { file }: TransformModule,
  css: string
): Promise<string> {
  // The module can be outside the root of Turbopack, and a watch of such a file is an error.
  if (await canRead(loader, file)) {
    loader.addDependency(file);
  }

  try {
    const transform = await loadTransformer(file);
    const result = await transform(css, loader.resourcePath);

    if (typeof result !== 'string' && !Buffer.isBuffer(result)) {
      throw new TypeError('The function must return a string or a Buffer.');
    }

    return result.toString();
  } catch (error) {
    throw new Error(`The transformCss module ${file} failed.\n${errorMessage(error)}`, {
      cause: error,
    });
  }
}
