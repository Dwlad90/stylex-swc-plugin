/**
 * Answers a request that has the probe query with a data module.
 *
 * The data module has no code of the user. It has the data of the file, and one
 * `collect` function that also calls `collect` of each relative import. This is
 * the shape that the graph transport needs.
 */

import { readDirectives } from './directives.mjs';

const RELATIVE_IMPORT = /^import\s+(?:[^'"]+\s+from\s+)?['"](\.{1,2}\/[^'"]+)['"]/gm;

/** Code that tells the carrier loader that this data module ran. */
const report = (name, isPure) =>
  `${isPure ? '/* @__PURE__ */ ' : ''}globalThis.turbopackProbe?.evaluated.push(${JSON.stringify(name)});`;

function dataVariantLoader(source) {
  if (!/\.jsx?$/.test(this.resourcePath)) return 'export function collect() {}';

  const { data, reports, throws } = readDirectives(source);

  if (throws === 'loader') throw new Error('probe: the loader of a data module failed');

  const specifiers = Array.from(source.matchAll(RELATIVE_IMPORT), match => match[1]);
  const imports = specifiers.map(
    (specifier, index) =>
      `import * as i${index} from ${JSON.stringify(specifier + this.resourceQuery)};`
  );
  const calls = specifiers.map((_, index) => `i${index}.collect(seen, out);`);
  const id = JSON.stringify(this.resourcePath);

  return [
    ...imports,
    throws === 'module' ? `throw new Error('probe: a data module failed');` : '',
    reports === undefined ? '' : report(data, reports === 'pure'),
    'export function collect(seen, out) {',
    `  if (seen.has(${id})) return;`,
    `  seen.add(${id});`,
    data === undefined ? '' : `  out.push(${JSON.stringify(data)});`,
    ...calls,
    '}',
  ].join('\n');
}

export default dataVariantLoader;
