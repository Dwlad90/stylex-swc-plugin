/**
 * The rules variant: the second form of a source module, which the
 * `?stylexswc-rules` query requests. It has the rules of the module and the
 * rules variants of its imports, and no code of the user.
 */

import type { StyleXRule } from '@stylexswc/rs-compiler';

import { RULES_QUERY } from './constants';

export interface RulesVariant {
  rules: readonly StyleXRule[];
  /** The variants of the imports. The first call loads them. */
  imports: () => readonly unknown[];
  /** Messages for the user. The loader of the carrier stylesheet gives each one time. */
  warnings: readonly string[];
}

/** What `collectRules` finds in all rules variants. */
export interface CollectedRules {
  rulesPerModule: Array<readonly StyleXRule[]>;
  warnings: ReadonlySet<string>;
}

const isRulesVariant = (value: unknown): value is RulesVariant =>
  typeof value === 'object' &&
  value !== null &&
  'rules' in value &&
  Array.isArray(value.rules) &&
  'imports' in value &&
  typeof value.imports === 'function' &&
  'warnings' in value &&
  Array.isArray(value.warnings);

/**
 * Makes the code of a rules variant.
 *
 * @param rules - The rules of the module.
 * @param imports - A request for each module file that it imports.
 * @param warnings - Messages for the user.
 */
export function printRulesVariant(
  rules: readonly StyleXRule[] = [],
  imports: readonly string[] = [],
  warnings: readonly string[] = []
): string {
  const requests = Array.from(new Set(imports), request => request + RULES_QUERY);

  // Each `require` runs only when `collectRules` asks for the imports. With
  // `import`, one module would load the next one inside its own load, and a chain
  // of about 1,600 modules would fill the call stack.
  return [
    `export const rules = ${JSON.stringify(rules)};`,
    `export const warnings = ${JSON.stringify(warnings)};`,
    `export const imports = () => [${requests.map(request => `require(${JSON.stringify(request)})`).join()}];`,
    '',
  ].join('\n');
}

/**
 * Collects the rules of each module that `entry` reaches, one time each.
 *
 * It uses a list and not recursion, so a long chain of imports cannot fill the
 * call stack. The order has no effect on the sheet, which sorts the rules.
 */
export function collectRules(entry: unknown): CollectedRules {
  // An item that is added during the loop is visited too.
  const variants = new Set([entry]);
  const warnings = new Set<string>();

  const rulesPerModule = Array.from(variants, variant => {
    // The real module is here if Turbopack lost the query of a request.
    if (!isRulesVariant(variant)) {
      throw new Error(
        `Turbopack gave StyleX a module and not its styles (exports: ${Object.keys(variant ?? {}).join(', ') || 'none'}). This is a defect in StyleX or in Next.js. Please report it.`
      );
    }

    for (const imported of variant.imports()) {
      variants.add(imported);
    }

    for (const warning of variant.warnings) {
      warnings.add(warning);
    }

    return variant.rules;
  });

  return { rulesPerModule, warnings };
}
