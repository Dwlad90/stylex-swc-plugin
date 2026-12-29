/** Tells for which environment of Vite a hook runs, in all versions from Vite 4. */

import type { DevEnvironment } from 'vite';

/** Tells if Vite 4 or 5 compiles a module for the server. */
function isServerCompile(options: unknown): boolean {
  return (
    typeof options === 'object' && options !== null && 'ssr' in options && options.ssr === true
  );
}

/** Tells if a hook runs in an environment of a Vite dev server, from Vite 6. */
function hasDevEnvironment(
  context: object
): context is { environment: Pick<DevEnvironment, 'moduleGraph' | 'name'> } {
  if (!('environment' in context)) return false;

  const { environment } = context;

  return typeof environment === 'object' && environment !== null && 'moduleGraph' in environment;
}

/** One module in one environment, because each environment compiles it. */
export interface CompiledModule {
  /** The `this` of the hook. In one compile, Vite gives the same one to each transform hook. */
  readonly context: object;
  readonly id: string;
  /** The name of the environment. */
  readonly environment: string;
  /** Vite 4 or 5 compiles the module for the server. */
  readonly isServer: boolean;
  /** The modules of the environment, from Vite 6. */
  readonly moduleGraph: DevEnvironment['moduleGraph'] | undefined;
}

/** The module that a hook runs for. `context` and `hostOptions` come from the hook. */
export function compiledModuleOf(
  context: object,
  id: string,
  hostOptions: unknown
): CompiledModule {
  const isServer = isServerCompile(hostOptions);

  if (hasDevEnvironment(context)) {
    const { moduleGraph, name } = context.environment;

    return { context, id, environment: name, isServer, moduleGraph };
  }

  return {
    context,
    id,
    environment: isServer ? 'ssr' : 'client',
    isServer,
    moduleGraph: undefined,
  };
}

/** Tells if a hook runs for the browser. */
export function isForBrowser({ environment }: CompiledModule): boolean {
  return environment === 'client';
}
