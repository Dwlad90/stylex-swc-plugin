const path = require('path');
const { createRequire } = require('module');
const r = createRequire(path.resolve('crates/stylex-rs-compiler/package.json'));
const addon = r(path.resolve('crates/stylex-rs-compiler/dist/index.js'));
const n = Number(process.argv[2] || 200);
const items = Array.from({ length: n }, (_, i) => `'${i}'`).join(',');
const bound = `import * as stylex from '@stylexjs/stylex';
export const s = stylex.create({ a: { gridTemplateAreas: [${items}].map(x => x + 'px').join(' ') } });`;
const unbound = `import * as stylex from '@stylexjs/stylex';
export const s = stylex.create({ a: { gridTemplateAreas: [${items}].map(() => 'px').join(' ') } });`;
const opts = { dev: false, runtimeInjection: false, unstable_moduleResolution: { type: 'haste' } };
function time(code) {
  for (let i = 0; i < 3; i++) addon.transform('/x/a.js', code, opts);
  const t = process.hrtime.bigint();
  const runs = 20;
  for (let i = 0; i < runs; i++) addon.transform('/x/a.js', code, opts);
  return Number(process.hrtime.bigint() - t) / 1e6 / runs;
}
console.log(`n=${n} bound(param read) ${time(bound).toFixed(2)} ms  unbound ${time(unbound).toFixed(2)} ms`);
