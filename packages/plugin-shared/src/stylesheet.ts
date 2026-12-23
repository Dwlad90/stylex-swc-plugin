// This module loads the compiler and nothing else, so that a loader can reach
// it through `@stylexswc/plugin-shared/stylesheet` without the plugin core.

import { processStylexRules } from '@stylexswc/rs-compiler';
import type { StyleXRule, TransformedOptions } from '@stylexswc/rs-compiler';

/** The options that decide the text of the sheet. `toTransformedOptions` makes them. */
export type StylesheetOptions = TransformedOptions;

/**
 * Makes the text of one stylesheet from the rules of each module.
 *
 * One call gets the rules of all modules, because StyleX sorts, deduplicates
 * and resolves constants over the full set. Sheets that are made per module
 * cannot be joined to the same result.
 */
export function buildStylesheet(
  rulesPerModule: Iterable<readonly StyleXRule[]>,
  options: StylesheetOptions
): string {
  return processStylexRules(Array.from(rulesPerModule).flat(), options);
}
