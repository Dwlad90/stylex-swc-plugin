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
  /** Notes that a plugin loads the module, which is the start of a compile. */
  readonly noteLoad: (module: CompiledModule) => void;
  /** Notes that the first transform hook gets the module. */
  readonly noteTransform: (module: CompiledModule) => void;
  /** Notes that this compile has the newest rules of the module. */
  readonly noteRules: (module: CompiledModule) => void;
  /** Tells if a compile that started later has the rules of the module. */
  readonly isOutdated: (module: CompiledModule) => boolean;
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
  // Each compile gets the next number when it starts.
  let compileCount = 0;
  // For each module and environment: the number of the compile that gave the newest rules, and
  // of the last request that started.
  const newestRules = new Map<string, number>();
  const lastRequests = new Map<string, number>();
  // The number of each request, by its context. Two requests for one module can run at the
  // same time, and Vite can start the second one before the first one ends.
  const requests = new WeakMap<object, number>();

  function nextNumber(): number {
    compileCount += 1;

    return compileCount;
  }

  // A plugin can start a request for the same module during the compile. The two are then not
  // different here, so both get the full pipeline: that is slower, but it stops no request.
  function isOnlyForRules(id: string): boolean {
    const compile = rulesCompile.getStore();

    return compile?.id === id && compile.loads < 2;
  }

  function numberOf(module: CompiledModule): number {
    const compile = rulesCompile.getStore();

    if (compile && isOnlyForRules(module.id)) return compile.order;

    return requests.get(module.context) ?? lastRequests.get(keyOf(module)) ?? compileCount;
  }

  return {
    isOnlyForRules,
    clear() {
      newestRules.clear();
      lastRequests.clear();
    },
    forget(isForgotten) {
      for (const numbers of [newestRules, lastRequests]) {
        for (const key of numbers.keys()) if (isForgotten(idOf(key))) numbers.delete(key);
      }
    },
    // An older compile can have the code before the edit. Vite does not know this, because it
    // gets no result of the hook, and it keeps no result of a request that still runs.
    isOutdated(module) {
      return (newestRules.get(keyOf(module)) ?? 0) > numberOf(module);
    },
    noteLoad(module) {
      const compile = rulesCompile.getStore();

      if (compile?.id === module.id) compile.loads += 1;
      if (!isOnlyForRules(module.id)) lastRequests.set(keyOf(module), nextNumber());
    },
    noteRules(module) {
      newestRules.set(keyOf(module), numberOf(module));
    },
    // The load has a different context, so the number goes from there to the request here. If
    // a different plugin loads the module, Vite does not call the load hook of this plugin, and
    // the request starts here. An edit between that load and this moment is then not seen.
    noteTransform(module) {
      if (isOnlyForRules(module.id)) return;

      requests.set(module.context, lastRequests.get(keyOf(module)) ?? nextNumber());
    },
    runForRules(id, compile) {
      return rulesCompile.run({ id, order: nextNumber(), loads: 0 }, compile);
    },
  };
}
