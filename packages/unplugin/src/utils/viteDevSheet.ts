/** The stylesheet in the dev server of Vite: how new rules get to the browser. */

import { promises } from 'node:fs';

import type {
  DevEnvironment,
  EnvironmentModuleNode,
  ModuleNode,
  Rollup,
  ViteDevServer,
} from 'vite';

import type { NormalizedOptions } from './normalizeOptions';

/**
 * Helper function to invalidate and collect CSS modules containing the placeholder.
 * Used to avoid code duplication in HMR handling.
 * @param server - Vite dev server instance
 * @param placeholder - CSS placeholder string to search for
 * @returns Array of CSS modules that contain the placeholder
 */
export async function invalidateAndCollectCssModules(
  server: ViteDevServer,
  placeholder: NormalizedOptions['useCssPlaceholder'],
  carriesMarker: Map<string, boolean>
): Promise<ModuleNode[]> {
  const cssModules: ModuleNode[] = [];

  // Skip if placeholder is not a string
  if (!placeholder || typeof placeholder !== 'string') {
    return cssModules;
  }

  // `mod.file` is the id without its query, so a stylesheet the browser
  // fetched through `<link>` (registered as `style.css?direct`) is matched
  // along with one imported from JavaScript. It is `string | null`, so the
  // guard both filters non-CSS modules and narrows the type for the read.
  const allCssModules = Array.from(server.moduleGraph.urlToModuleMap.values()).filter(
    mod => mod.file?.endsWith('.css') ?? false
  );

  // Check each CSS module for the placeholder
  // Note: We must read the original source file, not the transformed result,
  // because the transformed result already has the placeholder replaced
  await Promise.all(
    allCssModules.map(async mod => {
      try {
        // Skip modules without a valid file
        if (!mod.file) return;

        // Whether a stylesheet holds the marker only changes when the file
        // does, and the watcher already reports that, so this is read once
        // rather than on every refresh.
        let holdsMarker = carriesMarker.get(mod.file);

        if (holdsMarker === undefined) {
          holdsMarker = (await promises.readFile(mod.file, 'utf8')).includes(placeholder);
          carriesMarker.set(mod.file, holdsMarker);
        }

        if (holdsMarker) {
          server.moduleGraph.invalidateModule(mod);
          cssModules.push(mod);
        }
      } catch (e) {
        // Log read errors for debugging HMR issues
        console.debug(`[stylex-unplugin] Failed to read CSS file "${mod.file}":`, e);
      }
    })
  );

  return cssModules;
}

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

type DevModule = EnvironmentModuleNode | ModuleNode;

/** The modules of an edited file in one module graph, and how to compile them. */
interface CompileTarget {
  readonly modules: Iterable<DevModule>;
  /** Tells if a request compiled the module after the edit. */
  readonly isCompiled: (module: DevModule) => boolean;
  /** Runs all plugins on the source text of a module. */
  readonly compile: (id: string, source: string) => Promise<unknown>;
}

export function compileTargetsOf(
  server: ViteDevServer,
  file: string,
  isServerOnly: (id: string) => boolean
): CompileTarget[] {
  // Vite 4 and 5 have no environments. There, the server compiles for both sides.
  if (!server.environments) {
    const { moduleGraph, pluginContainer } = server;

    return [
      {
        modules: moduleGraph.getModulesByFile(file) ?? [],
        isCompiled: module =>
          !!(module.id && isServerOnly(module.id) && 'ssrTransformResult' in module
            ? module.ssrTransformResult
            : module.transformResult),
        async compile(id, source) {
          const side = { ssr: isServerOnly(id) };

          await pluginContainer.transform(
            codeOf(await pluginContainer.load(id, side), source),
            id,
            side
          );
        },
      },
    ];
  }

  return Object.values(server.environments).map(({ moduleGraph, pluginContainer }) => ({
    modules: moduleGraph.getModulesByFile(file) ?? [],
    isCompiled: module => !!module.transformResult,
    async compile(id, source) {
      await pluginContainer.transform(codeOf(await pluginContainer.load(id), source), id);
    },
  }));
}

/** The code that a load hook gave, or the text of the file if no hook loads the module. */
function codeOf(loaded: Rollup.LoadResult, source: string): string {
  return (typeof loaded === 'string' ? loaded : loaded?.code) ?? source;
}

/**
 * Compiles the modules of an edited file, in each environment that uses them. It
 * runs all plugins, because StyleX cannot read some raw files, for example a file
 * with compile-time macros.
 *
 * It does not use a request of Vite. The browser would share such a compile, and
 * Vite would keep its result. The result is only for the rules, so `mayHaveStyleX`
 * keeps other modules out.
 */
export async function compileEditedModules(
  targets: readonly CompileTarget[],
  source: string,
  mayHaveStyleX: (id: string) => boolean
): Promise<void> {
  await Promise.all(
    targets.flatMap(({ compile, isCompiled, modules }) =>
      Array.from(modules, async module => {
        const { acceptedHmrDeps, acceptedHmrExports, id, isSelfAccepting } = module;

        // Vite sets this value in the first compile. A module that nothing asked for,
        // such as a lazy one, stays as it is.
        if (isSelfAccepting === undefined) return;
        if (!id || isCompiled(module) || !mayHaveStyleX(id)) return;

        try {
          await compile(id, source);
        } catch {
          // The next request for the module gives the same error to the user.
        } finally {
          // The compile changed the data from which Vite chooses between an update
          // and a page reload. It must describe the code that the browser has,
          // which is the new code only if the browser asked for it already.
          if (!isCompiled(module)) {
            Object.assign(module, { acceptedHmrDeps, acceptedHmrExports, isSelfAccepting });
          }
        }
      })
    )
  );
}
