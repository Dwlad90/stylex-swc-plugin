import { shouldProcessSource } from '@stylexswc/plugin-shared/module-selection';
import { LoaderInterpolateOption } from 'loader-utils';
import type { LoaderContext } from 'webpack';

import { compileModule } from './compile-module';
import { PLUGIN_NAME } from './constants';
import { recordEntry } from './rule-ledger';
import type { InputCode, SourceMap, StyleXTurbopackLoaderOptions } from './types';
import { compilerOptionsOf } from './utils';

export type { RuleTransport, StyleXTurbopackLoaderOptions } from './types';

const skipWarnRegex = /empty|client-only/;

export default async function stylexTurbopackLoader(
  this: LoaderContext<LoaderInterpolateOption & StyleXTurbopackLoaderOptions>,
  inputCode: InputCode,
  inputSourceMap: SourceMap
) {
  const callback = this.async();

  const options = this.getOptions();

  // The PostCSS setup writes no message, so the output of its builds stays the same.
  const logger = options.transport === undefined ? undefined : this.getLogger(PLUGIN_NAME);

  if (!inputCode) {
    if (!skipWarnRegex.test(this.resourcePath)) {
      logger?.warn(`StyleX got no source text for ${this.resourcePath}.`);
    }

    return callback(null, inputCode, inputSourceMap);
  }

  const stringifiedInputCode = typeof inputCode === 'string' ? inputCode : inputCode.toString();

  try {
    // bail out early when the module mentions neither a StyleX import nor the
    // sx prop
    if (!shouldProcessSource(stringifiedInputCode, compilerOptionsOf(options))) {
      return callback(null, stringifiedInputCode, inputSourceMap);
    }

    const { code, map, metadata, tokenFiles } = await compileModule(
      this,
      options,
      stringifiedInputCode,
      inputSourceMap
    );

    const { distDir, changeStamp } = options;

    // Only the ledger transport has a change stamp.
    if (distDir !== undefined && changeStamp !== undefined) {
      recordEntry(
        { distDir, changeStamp },
        { file: this.resourcePath, rules: metadata?.stylex ?? [], tokenFiles }
      );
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
