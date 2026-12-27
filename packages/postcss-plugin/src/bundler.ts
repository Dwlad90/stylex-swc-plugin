import { buildStylesheet } from '@stylexswc/plugin-shared/stylesheet';
import { transform as stylexTransform, normalizeRsOptions } from '@stylexswc/rs-compiler';
import type { StyleXOptions, StyleXRule, TransformedOptions } from '@stylexswc/rs-compiler';

import type { TransformOptions } from './types';

// Creates a stateful bundler for processing StyleX rules using Babel.
export default function createBundler() {
  const styleXRulesMap = new Map<string, StyleXRule[]>();

  // Transforms the source code, extracting StyleX rules and storing them.
  //
  // `collected` says whether the rules of this file reached the bundler. A
  // transform error that `shouldSkipTransformError` swallows leaves them
  // uncollected, and the caller has to know: a file recorded as built without
  // its rules is skipped by every later build, so its classes go missing until
  // the file is edited again.
  function transform(
    id: string,
    sourceCode: string,
    rsOptions: StyleXOptions,
    options: TransformOptions
  ) {
    const { shouldSkipTransformError } = options;

    let transformResult: ReturnType<typeof stylexTransform>;

    try {
      const rsOptionsNormalized = normalizeRsOptions(rsOptions);

      transformResult = stylexTransform(id, sourceCode, rsOptionsNormalized);
    } catch (error) {
      if (!shouldSkipTransformError) {
        throw error;
      }

      console.warn(
        `[@stylexswc/postcss-plugin] Failed to transform "${id}": ${(error as Error).message}`
      );

      // The source is handed back as it was read, and `collected` says its
      // rules never reached the bundler.
      return { code: sourceCode, map: undefined, metadata: { stylex: [] }, collected: false };
    }

    const { code, map, metadata } = transformResult;

    const stylex = metadata.stylex;
    if (stylex != null && stylex.length > 0) {
      styleXRulesMap.set(id, stylex);
    } else {
      // A file edited from having rules to having none keeps the old ones
      // otherwise, and the stylesheet then carries classes no source declares.
      styleXRulesMap.delete(id);
    }

    return { code, map, metadata, collected: true };
  }

  // Removes the stored StyleX rules for the specified file.
  function remove(id: string) {
    styleXRulesMap.delete(id);
  }

  //  Bundles all collected StyleX rules into a single CSS string.
  function bundle(transformedOptions: TransformedOptions) {
    return buildStylesheet(styleXRulesMap.values(), transformedOptions);
  }

  return {
    transform,
    remove,
    bundle,
  };
}
