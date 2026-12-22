/**
 * The carrier loader of the graph transport. It imports the gather module and
 * writes what came back into the stylesheet.
 */

import { runtime } from './runtime.mjs';

async function graphCarrierLoader(source) {
  const callback = this.async();
  const { entry } = this.getOptions();

  // A module that runs in this process adds its name here. See `sideEffect` in
  // `graph-fixtures.mjs`.
  globalThis.turbopackProbe = { evaluated: [] };

  try {
    const { collect } = await this.importModule(entry);
    const data = [];

    collect(new Set(), data);

    const { evaluated } = globalThis.turbopackProbe;

    callback(
      null,
      [
        source,
        '.probe-graph {',
        `  --data: "${data.join('|')}";`,
        `  --evaluated: "${evaluated.join('|')}";`,
        `  --runtime: "${runtime}";`,
        '}',
      ].join('\n')
    );
  } catch (error) {
    callback(error);
  } finally {
    delete globalThis.turbopackProbe;
  }
}

export default graphCarrierLoader;
