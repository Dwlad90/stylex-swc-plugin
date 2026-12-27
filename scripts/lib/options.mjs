/** Checks the command line options that more than one script has. */

/**
 * An exact version or a dist-tag. On Windows the value becomes a part of a
 * shell command, so all other text is refused.
 */
const VERSION = /^[a-z0-9][a-z0-9.-]*$/i;

/** Returns the selected value in a list, or each allowed value if there is no selection. */
export const selectFrom = (name, value, allowed) => {
  if (value === undefined) return allowed;
  if (allowed.includes(value)) return [value];

  throw new Error(`--${name} must be one of: ${allowed.join(', ')}. Got "${value}".`);
};

/** Reads the value of `--next`. */
export function readVersion(value) {
  if (value === undefined) {
    throw new Error('--next is missing. Give a Next.js version, for example --next 16.4.6.');
  }
  if (!VERSION.test(value)) {
    throw new Error(`--next must be a version or a dist-tag. Got "${value}".`);
  }

  return value;
}
