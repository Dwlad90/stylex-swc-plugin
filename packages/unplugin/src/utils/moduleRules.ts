/**
 * Keeps the rules of a module in the cache of webpack and Rspack.
 *
 * With a disk cache, the bundler does not compile a module that did not change, so the
 * plugin gets no rules for it. The bundler keeps `buildInfo` with the module, also on the
 * disk. Rspack does this from version 1.4.0.
 */

import { BUILD_INFO_STYLEX_KEY } from '@stylexswc/plugin-shared/constants';
import { writeConstantAsText } from '@stylexswc/plugin-shared/rules-json';
import type { StyleXMetadata } from '@stylexswc/rs-compiler';
import type { UnpluginBuildContext } from 'unplugin';

import type { StyleXRules } from './viteDevSheet';

interface CachedModule {
  readonly buildInfo?: Record<string, unknown> | undefined;
}

/**
 * Writes the rules on the module that the loader compiles, or removes the old ones if it
 * has none now. In watch mode, Rspack can keep the old value. Other bundlers have no such
 * module.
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

  if (rules.length > 0) {
    // As text, because Rspack drops a value that JSON does not have, such as `Infinity`.
    buildInfo[BUILD_INFO_STYLEX_KEY] = JSON.stringify([id, rules], writeConstantAsText);
  } else {
    Reflect.deleteProperty(buildInfo, BUILD_INFO_STYLEX_KEY);
  }
}

/** Adds the rules of the modules that came from the cache, with no compile. */
export function restoreModuleRules(modules: Iterable<CachedModule>, rules: StyleXRules): void {
  for (const { buildInfo } of modules) {
    const saved = buildInfo?.[BUILD_INFO_STYLEX_KEY];

    if (typeof saved !== 'string') continue;

    const [id, moduleRules]: [string, StyleXMetadata['stylex']] = JSON.parse(saved);

    rules[id] ??= moduleRules;
  }
}
