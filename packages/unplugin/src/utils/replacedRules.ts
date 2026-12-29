/**
 * The rules that an edit replaced, for the dev server of Vite.
 *
 * In an update, the browser runs the new stylesheet before the component renders again. Until
 * then, its elements have the old classes. The stylesheet thus keeps the old rules until the
 * browser gets the new code, and a short time more. Without them, the page shows these
 * elements without their styles.
 */

import type { StyleXRule } from '@stylexswc/rs-compiler';

import type { StyleXRules } from './getStyleXRules';

/**
 * Longer than a browser usually needs to run the new code of a component after the server
 * compiled it. A very slow download can still take more time.
 */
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
  /** Keeps the rules that a module had before its new ones, until `release`. */
  readonly keep: (id: string, rules: readonly StyleXRule[]) => void;
  /** Drops the replaced rules of a module after a short time. */
  readonly release: (id: string) => void;
  /** The current rules and the replaced ones. */
  readonly addTo: (rules: StyleXRules) => StyleXRules;
  readonly clear: () => void;
}

/** `onDrop` runs each time some replaced rules are no longer kept. */
export default function createReplacedRules(onDrop: () => void): ReplacedRules {
  // The browser does not have the new code of these modules. Keyed by module id.
  const waiting = new Map<string, StyleXRule[]>();
  const released: StyleXRule[] = [];
  let timer: ReturnType<typeof setTimeout> | undefined;

  function dropReleased(): void {
    clearTimeout(timer);
    released.length = 0;
  }

  return {
    clear() {
      waiting.clear();
      dropReleased();
    },
    keep(id, rules) {
      const kept = new Map(waiting.get(id)?.map(rule => [rule[0], rule]));

      for (const rule of rules.filter(isSafeToKeep)) kept.set(rule[0], rule);
      if (kept.size > 0) waiting.set(id, Array.from(kept.values()));
    },
    release(id) {
      const rules = waiting.get(id);

      if (!rules) return;

      waiting.delete(id);
      released.push(...rules);

      // A page can be some fast edits behind, so each release starts the time again.
      clearTimeout(timer);
      timer = setTimeout(() => {
        dropReleased();
        onDrop();
      }, KEEP_REPLACED_RULES_MS);
      // The process can end before this.
      timer.unref();
    },
    addTo(rules) {
      if (waiting.size === 0 && released.length === 0) return rules;

      const current = new Set(Object.values(rules).flatMap(own => own.map(([name]) => name)));
      const old = new Map(
        [...released, ...Array.from(waiting.values()).flat()].map(rule => [rule[0], rule])
      );

      return {
        ...rules,
        [REPLACED_RULES_ID]: Array.from(old.values()).filter(([name]) => !current.has(name)),
      };
    },
  };
}
