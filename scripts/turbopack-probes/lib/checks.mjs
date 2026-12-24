/**
 * A check result.
 *
 * `passed` is `true` or `false` for a check that the design needs. It is
 * `undefined` for an observation, which has no wrong answer.
 */
const result = (title, passed, detail) => ({ title, passed, detail });

export const check = (title, passed, detail = '') => result(title, Boolean(passed), detail);
export const observe = (title, detail) => result(title, undefined, detail);

/** Describes how a list is different from the expected list. */
export function describeDifference(actual, expected) {
  const missing = expected.filter(item => !actual.includes(item));
  const extra = actual.filter(item => !expected.includes(item));
  const repeated = actual.filter((item, index) => actual.indexOf(item) !== index);

  return [
    ...(missing.length > 0 ? [`missing: ${missing.join(', ')}`] : []),
    ...(extra.length > 0 ? [`not expected: ${extra.join(', ')}`] : []),
    ...(repeated.length > 0 ? [`repeated: ${repeated.join(', ')}`] : []),
  ].join('; ');
}
