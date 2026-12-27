/** Tells for which environment of Vite a hook runs, in all versions from Vite 4. */

import type { DevEnvironment } from 'vite';

/** Tells if Vite 4 or 5 compiles a module for the server. */
export function isServerCompile(options: unknown): boolean {
  return (
    typeof options === 'object' && options !== null && 'ssr' in options && options.ssr === true
  );
}

/** Tells if a hook runs in an environment of a Vite dev server, from Vite 6. */
export function hasDevEnvironment(
  context: object
): context is { environment: Pick<DevEnvironment, 'moduleGraph' | 'name'> } {
  if (!('environment' in context)) return false;

  const { environment } = context;

  return typeof environment === 'object' && environment !== null && 'moduleGraph' in environment;
}

/** The name of the environment that a hook runs for. */
export function environmentOf(context: object, hostOptions: unknown): string {
  if (hasDevEnvironment(context)) return context.environment.name;

  return isServerCompile(hostOptions) ? 'ssr' : 'client';
}
