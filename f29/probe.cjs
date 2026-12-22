const { createRequire } = require('module');
const r = createRequire(require('path').resolve('crates/stylex-rs-compiler/package.json'));
let babel, plugin;
try { babel = r('@babel/core'); plugin = r('@stylexjs/babel-plugin'); } catch (e) { console.log('resolve', e.message); process.exit(1); }
const cases = {
  kf_space: `export const a = stylex.keyframes({from:{insetInlineStart:0, left:' '}});`,
  kf_empty: `export const a = stylex.keyframes({from:{left:''}});`,
  pt_space: `export const a = stylex.positionTry({insetInlineStart:0, left:' '});`,
  pt_empty: `export const a = stylex.positionTry({left:''});`,
  create_space: `export const s = stylex.create({a:{left:' '}});`,
  vt_space: `export const v = stylex.viewTransitionClass({group:{left:' '}});`,
  kf_nbsp: `export const a = stylex.keyframes({from:{left:' '}});`,
  kf_tab: `export const a = stylex.keyframes({from:{left:'\t'}});`,
};
for (const [k, src] of Object.entries(cases)) {
  try {
    const out = babel.transformSync(`import * as stylex from '@stylexjs/stylex';\n${src}`, { filename: '/x/a.js', babelrc: false, configFile: false, plugins: [[plugin, { dev: false, runtimeInjection: false, unstable_moduleResolution: { type: 'haste' } }]] });
    console.log(k, 'OK', JSON.stringify(out.metadata.stylex));
  } catch (e) { console.log(k, 'THROW', e.message.split('\n')[0].slice(0, 160)); }
}
