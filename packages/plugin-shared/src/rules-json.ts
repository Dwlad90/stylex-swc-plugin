/** Writes StyleX rules as JSON. This module imports nothing, so a config can load it. */

/**
 * A replacer for `JSON.stringify` that keeps the value of each constant. JSON has no
 * `Infinity` and no `NaN`: it writes `null`, and the sheet would then have no value for
 * the constant. The sheet has the constant as text, so its text is the same value there.
 */
export function writeConstantAsText(key: string, value: unknown): unknown {
  return key === 'constVal' && typeof value === 'number' && !Number.isFinite(value)
    ? String(value)
    : value;
}
