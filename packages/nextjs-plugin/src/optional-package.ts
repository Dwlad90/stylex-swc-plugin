/**
 * Loads a package that only some users install.
 *
 * Only its absence gets a new error. A package that is there and cannot load has a different
 * problem, which its own error tells.
 *
 * @param load - Has the `require` with the constant name of the package.
 * @param remedy - The full message for a package that is absent.
 */
export function loadOptionalPackage<T>(name: string, load: () => T, remedy: string): T {
  try {
    return load();
  } catch (error) {
    if (error instanceof Error && error.message.startsWith(`Cannot find module '${name}'`)) {
      throw new Error(remedy, { cause: error });
    }

    throw error;
  }
}
