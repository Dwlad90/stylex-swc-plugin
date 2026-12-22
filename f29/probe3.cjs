const { createRequire } = require('module');
const path = require('path');
const r = createRequire(path.resolve('crates/stylex-rs-compiler/package.json'));
const babel = r('@babel/core'), plugin = r('@stylexjs/babel-plugin');
const addon = r(path.resolve('crates/stylex-rs-compiler/dist/index.js'));
const cases = {
  kf_blank_key: `export const a = stylex.keyframes({from:{'': 'red', color:'blue'}});`,
  kf_space_key: `export const a = stylex.keyframes({from:{' ': 'red', color:'blue'}});`,
  pt_blank_key: `export const a = stylex.positionTry({'': 'red', top:'0'});`,
  vt_blank_key: `export const v = stylex.viewTransitionClass({group:{'': 'red', color:'blue'}});`,
};
for (const [k, src] of Object.entries(cases)) {
  const code = `import * as stylex from '@stylexjs/stylex';\n${src}`;
  let b, o;
  try { b = JSON.stringify(babel.transformSync(code, { filename: '/x/a.js', babelrc: false, configFile: false, plugins: [[plugin, { dev: false, runtimeInjection: false, unstable_moduleResolution: { type: 'haste' } }]] }).metadata.stylex); } catch (e) { b = 'THROW ' + e.message.split('\n')[0].slice(0, 100); }
  try { o = JSON.stringify(addon.transform('/x/a.js', code, { dev: false, runtimeInjection: false, unstable_moduleResolution: { type: 'haste' } }).metadata.stylex); } catch (e) { o = 'THROW ' + String(e.message).split('\n')[0].slice(0, 100); }
  console.log(k, '\n  babel', b, '\n  ours ', o);
}
