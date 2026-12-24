// A preload script for Node.js. It writes a line to `compiles.log` in the project
// for each run of the compiler, and for each package that the plugin loads.
import { appendFileSync } from 'node:fs';
import Module from 'node:module';
import { isMainThread } from 'node:worker_threads';

/** The code of the plugin. The projects of the tests are in a different directory of it. */
const PLUGIN_CODE = /[\\/](?:turbopack-plugin|nextjs-plugin|plugin-shared)[\\/](?:dist|src)[\\/]/;

const load = Module._load;
const log = entry => {
  appendFileSync('compiles.log', `${JSON.stringify(entry)}\n`);
};
let compiler;

Module._load = function loadAndLog(request, parent, ...rest) {
  const loaded = load.call(this, request, parent, ...rest);

  if (!PLUGIN_CODE.test(parent?.filename)) {
    return loaded;
  }

  log({ package: request });

  if (request !== '@stylexswc/rs-compiler') {
    return loaded;
  }

  const logged =
    run =>
    (file, ...args) => {
      log({ compiled: file, thread: isMainThread ? 'main' : 'worker' });

      return run(file, ...args);
    };

  compiler ??= {
    ...loaded,
    transform: logged(loaded.transform),
    moduleImports: logged(loaded.moduleImports),
  };

  return compiler;
};
