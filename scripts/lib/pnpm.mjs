/**
 * Tells whether only a shell can start pnpm. On Windows, `pnpm` is a `.cmd` file. With a
 * shell, each argument must be a text that needs no quote.
 *
 * It is not in `process.mjs`, because an import of that file adds signal handlers.
 */
export const PNPM_NEEDS_SHELL = process.platform === 'win32';
