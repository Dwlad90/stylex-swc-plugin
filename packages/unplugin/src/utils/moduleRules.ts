/**
 * Keeps the rules of a module in the cache of webpack and Rspack.
 *
 * With a disk cache, the bundler does not compile a module that did not change, so the
 * plugin gets no rules for it. The bundler keeps `buildInfo` with the module, also on the
 * disk. Rspack does this from version 1.4.0.
 */

import { writeConstantAsText } from '@stylexswc/plugin-shared/rules-json';
import type { StyleXMetadata, StyleXRule } from '@stylexswc/rs-compiler';
import type { UnpluginBuildContext } from 'unplugin';

import type { StyleXRules } from './getStyleXRules';

/**
 * The key in `buildInfo`. The webpack and Rspack plugins of this project have a different one,
 * because they save a different format.
 */
const RULES_KEY = '~stylexswc_unplugin_rules';

interface CachedModule {
  readonly buildInfo?: Record<string, unknown> | undefined;
}

/**
 * Writes the rules on the module that the loader compiles, also if it has none now but had
 * some before. Other bundlers have no such module.
 */
export function saveModuleRules(
  context: Partial<UnpluginBuildContext>,
  id: string,
  rules: StyleXMetadata['stylex']
): void {
  const native = context.getNativeBuildContext?.();

  if (native?.framework !== 'webpack' && native?.framework !== 'rspack') return;

  // The types of webpack mark `_module` as deprecated, but there is no other way.
  const loader: { _module?: CachedModule | undefined } | undefined = native.loaderContext;
  const buildInfo = loader?._module?.buildInfo;

  if (!buildInfo) return;

  // An empty list, because in watch mode Rspack can keep the value of a deleted key.
  if (rules.length > 0 || RULES_KEY in buildInfo) {
    // As text, because Rspack drops a value that JSON does not have, such as `Infinity`.
    buildInfo[RULES_KEY] = [JSON.stringify(id), JSON.stringify(rules, writeConstantAsText)].join(
      '\n'
    );
  }
}

/** Adds the rules of the modules that came from the cache, with no compile. */
export function restoreModuleRules(modules: Iterable<CachedModule>, rules: StyleXRules): void {
  for (const { buildInfo } of modules) {
    const saved = buildInfo?.[RULES_KEY];

    if (typeof saved !== 'string') continue;

    // JSON has no line break in a text, so the first one is after the id.
    const [savedId = '', savedRules = ''] = saved.split('\n', 2);
    const id = parse(savedId);

    // The compile of this build has the newer rules. To parse the other ones takes time.
    if (typeof id !== 'string' || rules[id]) continue;

    const moduleRules = parse(savedRules);

    if (isListOfRules(moduleRules)) rules[id] = moduleRules;
  }
}

/** Reads JSON from the cache. A file on the disk can be damaged, and that must not stop a build. */
function parse(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

function isListOfRules(value: unknown): value is StyleXRule[] {
  return (
    Array.isArray(value) &&
    value.every(
      (rule: unknown) =>
        Array.isArray(rule) &&
        typeof rule[0] === 'string' &&
        typeof rule[1]?.ltr === 'string' &&
        typeof rule[2] === 'number'
    )
  );
}
