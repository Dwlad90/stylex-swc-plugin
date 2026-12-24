import { EMPTY_ON_PURPOSE_REGEXP } from '@stylexswc/plugin-shared/compile';
import { shouldProcessSource } from '@stylexswc/plugin-shared/module-selection';
import type { LoaderContext } from 'webpack';

import { compileModule } from './compile-module';
import { PLUGIN_NAME } from './constants';
import { recordEntry, watchedIdFileOf } from './rule-ledger';
import type { InputCode, SourceMap, StyleXTurbopackLoaderOptions } from './types';
import { compilerOptionsOf } from './utils';

export type { StyleXTurbopackLoaderOptions } from './types';

export default async function stylexTurbopackLoader(
  this: LoaderContext<StyleXTurbopackLoaderOptions>,
  inputCode: InputCode,
  inputSourceMap: SourceMap
) {
  const callback = this.async();

  const options = this.getOptions();

  if (!inputCode) {
    // The PostCSS setup writes no message, so the output of its builds stays the same.
    if (options.transport !== undefined && !EMPTY_ON_PURPOSE_REGEXP.test(this.resourcePath)) {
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

    if (options.transport === 'ledger') {
      // This is first, so that a new id also runs this loader again if the write fails.
      this.addDependency(watchedIdFileOf(options));
      recordEntry(options, { file: this.resourcePath, rules: metadata.stylex, tokenFiles });
    }

    // This loader does not write the CSS. In the PostCSS setup, PostCSS makes the
    // stylesheet. In the carrier setup, the loader of the carrier stylesheet does.
    return callback(null, code, map);
  } catch (error) {
    return callback(error as Error);
  }
}
