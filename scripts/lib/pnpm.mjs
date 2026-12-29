/**
 * Tells whether only a shell can start pnpm. On Windows, `pnpm` is a `.cmd` file. With a
 * shell, an argument with a space needs quotes. See `quoteArguments`.
 *
 * It is not in `process.mjs`, because an import of that file adds signal handlers.
 */
export const PNPM_NEEDS_SHELL = process.platform === 'win32';

/**
 * Puts quotes around each argument with a character that `cmd` can read as its own, such as the
 * space in the path of a temporary directory. Node.js only joins the arguments when it uses a
 * shell. A path on Windows cannot have a quote in it.
 */
export const quoteArguments = args =>
  args.map(arg => (/^[\w./\\:@=-]+$/.test(arg) ? arg : `"${arg}"`));
