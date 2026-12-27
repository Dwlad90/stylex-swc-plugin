// This module loads the compiler and nothing else, so that a loader can reach
// it through `@stylexswc/plugin-shared/stylesheet` without the plugin core.

import { processStylexRules } from '@stylexswc/rs-compiler';
import type { StyleXRule, TransformedOptions } from '@stylexswc/rs-compiler';

/** The options that decide the text of the sheet. `toTransformedOptions` makes them. */
export type StylesheetOptions = TransformedOptions;

/** Tells whether two rules with the same key are equal. */
function isSameRule([, a, priorityA]: StyleXRule, [, b, priorityB]: StyleXRule): boolean {
  return (
    priorityA === priorityB &&
    a.ltr === b.ltr &&
    a.rtl === b.rtl &&
    a.constKey === b.constKey &&
    Object.is(a.constVal, b.constVal)
  );
}

/**
 * Removes the copies of each rule. Most rules are in many modules, and the compiler sorts
 * and reads each one that it gets.
 *
 * Two different rules can have one key, for example from two versions of a package. A
 * constant then has the value of the last one. A rule is thus a copy only if it is equal
 * to the last rule with its key.
 */
function withoutCopies(rulesPerModule: Iterable<readonly StyleXRule[]>): StyleXRule[] {
  const lastRules = new Map<string, StyleXRule>();
  const rules: StyleXRule[] = [];

  for (const moduleRules of rulesPerModule) {
    for (const rule of moduleRules) {
      const last = lastRules.get(rule[0]);

      if (last === undefined || !isSameRule(last, rule)) {
        lastRules.set(rule[0], rule);
        rules.push(rule);
      }
    }
  }

  return rules;
}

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
  return processStylexRules(withoutCopies(rulesPerModule), options);
}
