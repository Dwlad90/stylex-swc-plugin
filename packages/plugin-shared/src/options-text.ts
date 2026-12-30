import { types } from 'node:util';

/** A value that JSON does not have, with its type, so that `/x/` and `'/x/'` are different. */
const typed = (type: string, value: unknown): Record<string, unknown> => ({
  [`[${type}]`]: value,
});

/**
 * Writes the options of a plugin as text, to compare them with the options of another build.
 *
 * JSON drops a function, writes `{}` for a RegExp, and stops at a BigInt or at a cycle. The
 * options of the user can have each of them. A function is written as its source, so a value
 * that it reads from outside is not in the text.
 *
 * Each object is written one time, and then only its number. This ends at a cycle, and an
 * object with many paths to it does not make the text long.
 */
export function writeOptionsAsText(options: unknown): string {
  const numbers = new Map<object, number>();

  return JSON.stringify(options, (_key, value: unknown) => {
    if (typeof value === 'function' || typeof value === 'bigint') {
      return typed(typeof value, String(value));
    }

    if (typeof value === 'number' && !Number.isFinite(value)) {
      return typed('number', String(value));
    }

    if (typeof value !== 'object' || value === null) {
      return value;
    }

    if (types.isRegExp(value)) {
      return typed('RegExp', String(value));
    }

    const number = numbers.get(value);

    if (number !== undefined) {
      return typed('ref', number);
    }

    numbers.set(value, numbers.size);

    if (types.isMap(value)) {
      return typed('Map', Array.from(value));
    }

    return types.isSet(value) ? typed('Set', Array.from(value)) : value;
  });
}
