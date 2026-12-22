const p = require(require.resolve('@stylexjs/babel-plugin', { paths: [process.cwd() + '/crates/stylex-rs-compiler'] }));
const c = (k, v) => [k, { ltr: '', rtl: null, constKey: k, constVal: v }, 0];
const r = (k, ltr, pr) => [k, { ltr, rtl: null }, pr];
const rules = [
  c('xm', '@media (min-width: 10rem)'), c('xn', '@media (max-width: 20rem)'),
  r('a', '.a{color:red}', 3000),
  r('b', 'var(--xm){var(--xn){.b.b{color:red}}}', 6400),
  r('d', 'var(--xm){var(--xn){.d.d{color:red}}}', 3400),
  r('e', '.e{color:red}', 500),
];
console.log(JSON.stringify(p.processStylexRules(rules, { useLayers: true })));
console.log(JSON.stringify(p.processStylexRules(rules, { useLayers: false, legacyDisableLayers: true })));
