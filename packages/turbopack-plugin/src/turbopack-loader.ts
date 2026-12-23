import { shouldProcessSource } from '@stylexswc/plugin-shared/module-selection';
import { LoaderInterpolateOption } from 'loader-utils';
import type { LoaderContext } from 'webpack';

import { compileModule } from './compile-module';
import { PLUGIN_NAME } from './constants';
import { recordEntry, watchedIdFileOf } from './rule-ledger';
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

  if (!inputCode) {
    // The PostCSS setup writes no message, so the output of its builds stays the same.
    if (options.transport !== undefined && !skipWarnRegex.test(this.resourcePath)) {
      this.getLogger(PLUGIN_NAME).warn(`StyleX got no source text for ${this.resourcePath}.`);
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
      const ledger = { distDir, changeStamp };

      // This is first, so that a new id also runs this loader again if the write fails.
      this.addDependency(watchedIdFileOf(ledger));
      recordEntry(ledger, {
        file: this.resourcePath,
        rules: metadata?.stylex ?? [],
        tokenFiles,
      });
    }

    // This loader does not write the CSS. In the PostCSS setup, PostCSS makes the
    // stylesheet. In the carrier setup, the loader of the carrier stylesheet does.
    return callback(null, code ?? undefined, map ?? undefined);
  } catch (error) {
    return callback(error as Error);
  }
}
