import { shouldProcessSource } from '@stylexswc/plugin-shared/module-selection';
import { LoaderInterpolateOption } from 'loader-utils';
import type { LoaderContext } from 'webpack';

import { PLUGIN_NAME } from './constants';
import { resolveImports } from './resolve-imports';
import type { InputCode, SourceMap, StyleXTurbopackLoaderOptions } from './types';
import { compilerOptionsOf, generateStyleXOutput } from './utils';

export type { RuleTransport, StyleXTurbopackLoaderOptions } from './types';

const skipWarnRegex = /empty|client-only/;

export default async function stylexTurbopackLoader(
  this: LoaderContext<LoaderInterpolateOption & StyleXTurbopackLoaderOptions>,
  inputCode: InputCode,
  inputSourceMap: SourceMap
) {
  const callback = this.async();

  const options = this.getOptions();
  const isCarrierSetup = options.transport !== undefined;

  // The PostCSS setup writes no message, so the output of its builds stays the same.
  const logger = isCarrierSetup ? this.getLogger(PLUGIN_NAME) : undefined;

  if (!inputCode) {
    if (!skipWarnRegex.test(this.resourcePath)) {
      logger?.warn(`StyleX got no source text for ${this.resourcePath}.`);
    }

    return callback(null, inputCode, inputSourceMap);
  }

  const stringifiedInputCode = typeof inputCode === 'string' ? inputCode : inputCode.toString();

  // The scan and the compiler read this one object, so they agree on which
  // import sources a module can use.
  const compilerOptions = compilerOptionsOf(options);

  // bail out early when the module mentions neither a StyleX import nor the
  // sx prop
  if (!shouldProcessSource(stringifiedInputCode, compilerOptions)) {
    return callback(null, stringifiedInputCode, inputSourceMap);
  }

  try {
    const { code, map, metadata, imports } = generateStyleXOutput(
      this.resourcePath,
      stringifiedInputCode,
      compilerOptions,
      inputSourceMap,
      this.sourceMap
    );

    // A class name can have the path of an imported token file in it. The compiler
    // finds that file, and Turbopack does not see it. Without this call, a new
    // file name would change the stylesheet and not the code of this module.
    if (isCarrierSetup) {
      await resolveImports(this, imports);
    }

    // If metadata.stylex doesn't exist at all, we only need to return the transformed code
    if (
      !metadata ||
      !('stylex' in metadata) ||
      metadata.stylex == null ||
      !metadata.stylex.length
    ) {
      return callback(null, code ?? undefined, map ?? undefined);
    }

    logger?.debug(`Read stylex styles from ${this.resourcePath}:`, metadata.stylex);

    // Return the transformed code with StyleX metadata processed.
    // This loader does not write the CSS. In the PostCSS setup, PostCSS makes the
    // stylesheet. In the carrier setup, the loader of the carrier stylesheet does.
    return callback(null, code, map ?? undefined);
  } catch (error) {
    return callback(error as Error);
  }
}
