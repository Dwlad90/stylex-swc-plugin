/**
 * Tells whether only a shell can start pnpm. On Windows, `pnpm` is a `.cmd` file. With a
 * shell, an argument with a space needs quotes. See `quoteArguments`.
 *
 * It is not in `process.mjs`, because an import of that file adds signal handlers.
 */
export const PNPM_NEEDS_SHELL = process.platform === 'win32';

/** Also inside quotes, `cmd` reads these: a variable, the end of the quotes, the end of the command. */
const NOT_SAFE_IN_QUOTES = /[%"\r\n]/;

/** Puts quotes around one argument, if it needs them. */
function quoteArgument(arg) {
  if (NOT_SAFE_IN_QUOTES.test(arg)) {
    throw new TypeError(
      `Windows cannot get this argument safely: ${JSON.stringify(arg)}. Remove each %, double quote and line break.`
    );
  }

  if (/^[\w./\\:@=-]+$/.test(arg)) return arg;

  // A program reads a backslash before a quote as part of the text, so the last ones are doubled.
  return `"${arg.replace(/\\+$/, '$&$&')}"`;
}

/**
 * Puts quotes around each argument with a character that `cmd` can read as its own, such as the
 * space in the path of a temporary directory. Node.js only joins the arguments when it uses a
 * shell.
 *
 * @throws If quotes cannot protect a character of an argument.
 */
export const quoteArguments = args => args.map(quoteArgument);
