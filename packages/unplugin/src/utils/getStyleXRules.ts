import { buildStylesheet } from '@stylexswc/plugin-shared/stylesheet';
import type { StyleXRule as Rule, TransformedOptions } from '@stylexswc/rs-compiler';

/** The rules of each module, by module id. */
export type StyleXRules = Record<string, Rule[]>;

export default function getStyleXRules(
  stylexRules: StyleXRules,
  transformedOptions: TransformedOptions
): string | null {
  const rules = Object.values(stylexRules).flat();

  if (!rules.length) {
    return null;
  }
  // Take styles for the modules that were included in the last compilation.
  const allRules = rules.filter((rule): rule is Rule => !!rule);

  return buildStylesheet([allRules], transformedOptions);
}
