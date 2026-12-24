/**
 * The carrier loader of the graph transport. It starts at the roots, follows the
 * imports itself, and writes the data of each module into the stylesheet.
 */

import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import path from 'node:path';

import { readDirectives } from './directives.mjs';
import { runtime } from './runtime.mjs';

const IMPORT = /^import\s+(?:[^'"]+\s+from\s+)?['"]([^'"]+)['"]/gm;

/** The options that the feature gives to `getResolve`, to find the files for the server. */
function serverResolveOptions(mode) {
  const shared = ['import', 'module', mode];
  const runtimes = [
    { conditionNames: ['node', ...shared], mainFields: ['module', 'main'], aliasFields: [] },
    { conditionNames: ['edge-light', 'browser', ...shared] },
  ];

  return runtimes.flatMap(options => [
    options,
    { ...options, conditionNames: ['react-server', ...options.conditionNames] },
  ]);
}

async function graphCarrierLoader(source) {
  const { roots, outsideFile } = this.getOptions();
  // With no options, the answer is the file for the browser.
  const resolvers = [undefined, ...serverResolveOptions(this.mode)].map(options =>
    this.getResolve(options)
  );
  const projectDir = path.dirname(this.resourcePath);
  const reached = new Set();
  const collected = [];
  const files = [];

  const visit = async file => {
    if (reached.has(file)) return;

    reached.add(file);
    // Turbopack does not see the read.
    this.addDependency(file);

    const text = readFileSync(file, 'utf8');
    const { data, throws } = readDirectives(text);

    if (throws) throw new Error(`probe: the carrier loader failed for ${file}`);
    if (data !== undefined) {
      collected.push(data);
      files.push(path.relative(projectDir, file).split(path.sep).join('/'));
    }

    await Promise.all(
      Array.from(text.matchAll(IMPORT), async ([, specifier]) => {
        const answers = await Promise.allSettled(
          resolvers.map(resolve => resolve(path.dirname(file), specifier))
        );
        const found = answers.flatMap(({ value }) => value ?? []);

        if (found.length === 0) this.emitWarning(new Error(`probe: no file for ${specifier}`));

        await Promise.all(found.map(visit));
      })
    );
  };

  await Promise.all(roots.map(visit));

  const outside = await resolvers[0](
    path.dirname(outsideFile),
    `./${path.basename(outsideFile)}`
  ).then(
    () => 'found',
    () => 'refused'
  );

  return [
    source,
    '.probe-graph {',
    `  --data: "${collected.join('|')}";`,
    `  --files: "${files.join('|')}";`,
    `  --outside: "${outside}";`,
    // The same id after a second build shows that the loader did not run again.
    `  --run: "${randomUUID()}";`,
    `  --runtime: "${runtime}";`,
    '}',
  ].join('\n');
}

export default graphCarrierLoader;
