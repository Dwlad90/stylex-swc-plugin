const { createRequire } = require('module');
const r = createRequire(require('path').resolve('crates/stylex-rs-compiler/package.json'));
const babel = r('@babel/core'), plugin = r('@stylexjs/babel-plugin');
const cases = {
  and_falsy: `const empty = ''; export const s = stylex.create({ a: { color: empty && 'green' } });`,
  absence_blank: `export const s = stylex.create({ x: { color: null, backgroundColor: '', borderColor: [null] } });`,
  nested_blank: `export const s = stylex.create({ x: { color: { default: '', ':hover': 'red' } } });`,
  array_blank: `export const s = stylex.create({ x: { color: [' ', 'red'] } });`,
  array_blanks: `export const s = stylex.create({ x: { color: [' ', ''] } });`,
  ctrl: `export const s = stylex.create({ x: { color: '\\u0001' } });`,
  content_space: `export const s = stylex.create({ x: { content: ' ' } });`,
  atoms_empty: `import css from '@stylexjs/atoms'; stylex.props(css.display._);`,
};
for (const [k, src] of Object.entries(cases)) {
  try {
    const out = babel.transformSync(`import * as stylex from '@stylexjs/stylex';\n${src}`, { filename: '/x/a.js', babelrc: false, configFile: false, plugins: [[plugin, { dev: false, runtimeInjection: false, unstable_moduleResolution: { type: 'haste' } }]] });
    console.log(k, 'OK', JSON.stringify(out.metadata.stylex));
  } catch (e) { console.log(k, 'THROW', e.message.split('\n')[0].slice(0, 160)); }
}
