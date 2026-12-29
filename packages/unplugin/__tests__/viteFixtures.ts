import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';

import type { Plugin } from 'vite';

const roots: string[] = [];
export const placeholder = '/* @stylex-placeholder */';

/** Removes the directories of the fixtures. */
export async function removeFixtureRoots(): Promise<void> {
  await Promise.all(roots.splice(0).map(root => rm(root, { recursive: true, force: true })));
}

// Stands in for the runtime so the fixtures never need the real package
// installed; the compiler only cares that the import resolves.
export const stylexRuntimeStub: Plugin = {
  name: 'stylex-runtime-stub',
  resolveId(id) {
    return id === '@stylexjs/stylex' ? '\0stylex-runtime-stub' : null;
  },
  load(id) {
    return id === '\0stylex-runtime-stub' ? 'export const create = value => value;' : null;
  },
};

/**
 * Turns Vite's file watcher off, which every dev-server fixture below passes.
 *
 * A fixture writes its files and starts a server on the same directory a
 * moment later. The operating system can report those writes to the fresh
 * watcher, and the plugin then runs a hot update nobody asked for: under load
 * that update lands inside the test and transforms the stylesheet a second
 * time. Without a watcher the only events are the ones a test emits itself,
 * which is what these tests mean to measure.
 */
export const NO_FILE_EVENTS = null;

// Each fixture gets its own root so the temp directories cannot collide, and
// every root is registered for `removeFixtureRoots`.
export async function writeFixtureRoot(
  prefix: string,
  files: Record<string, string>
): Promise<string> {
  const root = await mkdtemp(path.join(process.cwd(), prefix));
  roots.push(root);

  await Promise.all([
    writeFile(path.join(root, 'package.json'), JSON.stringify({ type: 'module' })),
    ...Object.entries(files).map(async ([file, source]) => {
      const filePath = path.join(root, file);
      await mkdir(path.dirname(filePath), { recursive: true });
      await writeFile(filePath, source);
    }),
  ]);

  return root;
}

export const buildFixtureHtml =
  '<!doctype html><html><head></head><body><script type="module" src="/main.js"></script></body></html>\n';

// Comfortably past the plugin's 50ms debounce, and past the retry that follows
// a refresh whose update could not be sent.
export async function settle(): Promise<void> {
  await new Promise(resolve => {
    setTimeout(resolve, 200);
  });
}

/**
 * Waits until a count of work the dev server did is above zero and stops
 * moving.
 *
 * A refresh is debounced, and it arms another one when rules arrive while it
 * runs or when its update could not be sent, so the work does not all land
 * inside one fixed pause. Under load a pause expires between two steps of that
 * chain, and the caller then measures the machine instead of the behaviour.
 * Two quiet windows in a row say the chain has ended.
 *
 * Two is enough only because a window is longer than a step of the chain:
 * `settle` waits 200 ms and the re-arm in `viteDevSheet.ts` fires at 50 ms, so a
 * chain still running cannot stay quiet across one window, let alone two. Move
 * either number towards the other and this needs more windows, or a longer one.
 *
 * `allowZero` is for work that can correctly never start.
 */
export async function waitUntilSteady(
  count: () => number,
  work: string,
  { allowZero = false }: { allowZero?: boolean } = {}
): Promise<void> {
  const deadline = Date.now() + 10_000;
  let previous = -1;

  for (let steady = 0; steady < 2;) {
    if (Date.now() >= deadline) {
      // Returning here would compare whatever counts happened to be current,
      // so the test could pass on a server that never settles. The two cases
      // read the same from the count alone, so the message tells them apart.
      const total = count();

      throw new Error(
        total === 0
          ? `The dev server did not start ${work} within 10s.`
          : `The dev server did not stop ${work} within 10s. Count: ${total}.`
      );
    }

    await settle();

    const current = count();

    // Zero is work that has not started, not work that has ended, and two
    // quiet windows over it would read as settled.
    steady = (allowZero || current > 0) && current === previous ? steady + 1 : 0;
    previous = current;
  }
}
