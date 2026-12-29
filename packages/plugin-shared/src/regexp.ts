/**
 * Regular-expression helpers.
 *
 * A leaf module that imports nothing of this package, so that `module-selection` can
 * use it without pulling in the plugin core and its webpack dependencies.
 */

import { types } from 'node:util';

/** A regular expression as JSON. A RegExp itself becomes `{}` there, with no error. */
export interface RegExpJson {
  readonly source: string;
  readonly flags?: string;
}

/** Escapes `value` so that it matches itself inside a pattern. */
export function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** A replacer for `JSON.stringify` that writes each RegExp as {@link RegExpJson}. */
export function writeRegExpAsJson(_key: string, value: unknown): unknown {
  // The config of the user can run in a different realm, where `instanceof` fails.
  return types.isRegExp(value)
    ? ({ source: value.source, flags: value.flags } satisfies RegExpJson)
    : value;
}

const isRegExpJson = (value: unknown): value is RegExpJson =>
  typeof value === 'object' &&
  value !== null &&
  'source' in value &&
  typeof value.source === 'string';

/** Makes a RegExp from {@link RegExpJson}, and gives each other value back. */
export function restoreRegExp<T>(value: T | RegExpJson): T | RegExp {
  return isRegExpJson(value) ? new RegExp(value.source, value.flags) : value;
}
