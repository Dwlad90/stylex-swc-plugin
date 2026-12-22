const path = require('path'), fs = require('fs');
const { transformSync } = require(require.resolve('@babel/core', { paths: [process.cwd() + '/crates/stylex-rs-compiler'] }));
const stylexPlugin = require(require.resolve('@stylexjs/babel-plugin', { paths: [process.cwd() + '/crates/stylex-rs-compiler'] }));
const fixtureDir = path.join(process.env.HOME, 'Projects/Facebook/stylex/packages/@stylexjs/babel-plugin/__tests__/__fixtures__');
const t = (filename, source) => { const file = path.join(fixtureDir, filename);
  return transformSync(source ?? fs.readFileSync(file, 'utf8'), { filename: file, parserOpts: { sourceType: 'module' }, babelrc: false,
    plugins: [[stylexPlugin, { unstable_moduleResolution: { rootDir: fixtureDir, type: 'commonJS' } }]] }).metadata.stylex; };
const constants = t('constants.stylex.js'), vars = t('themeVars.stylex.js');
const theme = t('main.stylex.js', `import * as stylex from '@stylexjs/stylex';
import { breakpoints } from './constants.stylex';
import { themeVars } from './themeVars.stylex';
export const theme = stylex.createTheme(themeVars, { accent: { default: 'green', [breakpoints.small]: 'yellow' } });`);
console.log(JSON.stringify([...vars, ...theme]));
const rules = [...constants, ...vars, ...theme];
console.log(JSON.stringify(stylexPlugin.processStylexRules(rules, { useLayers: true })));
console.log(JSON.stringify(stylexPlugin.processStylexRules(rules, { useLayers: false, legacyDisableLayers: true })));
