/**
 * The rules that an edit replaced, for the dev server of Vite.
 *
 * In an update, the browser runs the new stylesheet before the component renders again. Until
 * then, its elements have the old classes. The stylesheet thus keeps the old rules for a short
 * time, or the page shows these elements without their styles.
 */

import type { StyleXRule } from '@stylexswc/rs-compiler';

import type { StyleXRules } from './viteDevSheet';

/** Longer than a browser needs to ask for the stylesheet after an edit. */
export const KEEP_REPLACED_RULES_MS = 1000;

/** Not a module id, because each id is a path. */
const REPLACED_RULES_ID = '\0stylexswc:replaced-rules';

/**
 * An old rule does nothing when no element uses its name. But the page always uses the
 * variables on `:root` and their types. An old value would win over the new one, and an old
 * type can make the new value invalid.
 */
const isSafeToKeep = ([, { ltr }]: StyleXRule): boolean =>
  !ltr.includes(':root,') && !ltr.startsWith('@property');

export interface ReplacedRules {
  /** Keeps the rules that a module had before its new ones. */
  readonly keep: (rules: readonly StyleXRule[]) => void;
  /** The current rules and the replaced ones. */
  readonly addTo: (rules: StyleXRules) => StyleXRules;
  readonly clear: () => void;
}

/** `onDrop` runs when the replaced rules are no longer kept. */
export default function createReplacedRules(onDrop: () => void): ReplacedRules {
  const replaced = new Map<string, StyleXRule>();
  let timer: ReturnType<typeof setTimeout> | undefined;

  function clear(): void {
    clearTimeout(timer);
    replaced.clear();
  }

  return {
    clear,
    keep(rules) {
      const kept = rules.filter(isSafeToKeep);

      if (kept.length === 0) return;

      for (const rule of kept) replaced.set(rule[0], rule);

      // A page can be some fast edits behind, so each edit starts the time again.
      clearTimeout(timer);
      timer = setTimeout(() => {
        clear();
        onDrop();
      }, KEEP_REPLACED_RULES_MS);
      // The process can end before this.
      timer.unref();
    },
    addTo(rules) {
      if (replaced.size === 0) return rules;

      const current = new Set(Object.values(rules).flatMap(own => own.map(([name]) => name)));
      const old = Array.from(replaced.values()).filter(([name]) => !current.has(name));

      return { ...rules, [REPLACED_RULES_ID]: old };
    },
  };
}
