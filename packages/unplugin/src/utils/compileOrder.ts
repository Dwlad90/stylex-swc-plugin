/**
 * Tells which compile of a module has the newest code.
 *
 * In the dev server of Vite, the hot update hook compiles an edited module only to get its
 * rules. The browser and each environment compile the same module on request, and a slow
 * request can end after a newer compile. Its rules must then not replace the newer ones.
 */

import { AsyncLocalStorage } from 'node:async_hooks';

import type { CompiledModule } from './viteEnvironment';

/** A compile of the hot update hook, which is only for the rules of the module. */
interface RulesCompile {
  readonly id: string;
  /** The number of this compile. A later one has a larger number. */
  readonly order: number;
  /**
   * The hook loads the module one time. Each other load is for a request. It stays zero if
   * a different plugin loads the module, because Vite then does not ask this one.
   */
  loads: number;
}

export interface CompileOrder {
  /** Runs a compile of the hot update hook. */
  readonly runForRules: <T>(id: string, compile: () => Promise<T>) => Promise<T>;
  /** Tells if a call for this module comes from the hot update hook. */
  readonly isOnlyForRules: (id: string) => boolean;
  /** Notes that a compile of the module starts, which is when a plugin loads it. */
  readonly noteLoad: (module: CompiledModule) => void;
  /** Notes that the compile of the hook has the rules of the module. */
  readonly noteRules: (module: CompiledModule) => void;
  /** Tells if a request started before the compile of the hook that has the newest rules. */
  readonly isOlderThanHook: (module: CompiledModule) => boolean;
  /** Forgets the modules whose id agrees. */
  readonly forget: (isForgotten: (id: string) => boolean) => void;
  readonly clear: () => void;
}

const keyOf = ({ environment, id }: CompiledModule): string => `${environment}:${id}`;

/** The module id in such a key. The name of an environment has no colon. */
const idOf = (key: string): string => key.slice(key.indexOf(':') + 1);

export default function createCompileOrder(): CompileOrder {
  // The compile of the hook that the current call is a part of.
  const rulesCompile = new AsyncLocalStorage<RulesCompile>();
  // The hook counts its compiles when they start. For each module and environment: the number
  // of the last compile that gave rules, and the count at the moment when the last request
  // started.
  let hookCompileCount = 0;
  const hookCompiles = new Map<string, number>();
  const requestStarts = new Map<string, number>();

  // A plugin can start a request for the same module during the compile. The two are then not
  // different here, so both get the full pipeline: that is slower, but it stops no request.
  function isOnlyForRules(id: string): boolean {
    const compile = rulesCompile.getStore();

    return compile?.id === id && compile.loads < 2;
  }

  return {
    isOnlyForRules,
    clear() {
      hookCompiles.clear();
      requestStarts.clear();
    },
    forget(isForgotten) {
      for (const compiles of [hookCompiles, requestStarts]) {
        for (const key of compiles.keys()) if (isForgotten(idOf(key))) compiles.delete(key);
      }
    },
    // The request can then have the code before the edit. Vite does not know this, because it
    // gets no result of the hook. There is one exception: if a different plugin loads the
    // module, Vite does not call the load hook of this plugin, so the start of the request is
    // not known. An old request can then replace newer rules, until the browser asks for the
    // module again.
    isOlderThanHook(module) {
      const key = keyOf(module);
      const start = requestStarts.get(key) ?? hookCompileCount;

      return (hookCompiles.get(key) ?? 0) > start;
    },
    noteLoad(module) {
      const compile = rulesCompile.getStore();

      if (compile?.id === module.id) compile.loads += 1;
      if (!isOnlyForRules(module.id)) requestStarts.set(keyOf(module), hookCompileCount);
    },
    noteRules(module) {
      hookCompiles.set(keyOf(module), rulesCompile.getStore()?.order ?? 0);
    },
    runForRules(id, compile) {
      hookCompileCount += 1;

      return rulesCompile.run({ id, order: hookCompileCount, loads: 0 }, compile);
    },
  };
}
