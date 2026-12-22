import * as path from 'node:path';
import { transform, processStylexRules } from './dist/index.js';
const rootDir = path.resolve('__test__');
for (const mode of ['haste', 'commonJS']) {
const options = { dev: false, unstable_moduleResolution: { type: mode, rootDir } };
const c = (n, s) => transform(path.join(rootDir, n), s, options).metadata.stylex;
const imp = mode === 'haste' ? 'constants.stylex.js' : './constants.stylex';
const timp = mode === 'haste' ? 'themeVars.stylex.js' : './themeVars.stylex';
const constants = c('constants.stylex.js', `import * as stylex from '@stylexjs/stylex';
export const breakpoints = stylex.defineConsts({ small: '@media (max-width: 600px)', medium: '@media (min-width: 601px) and (max-width: 1024px)', large: '@media (max-width: 1025px)' });`);
const vars = c('themeVars.stylex.js', `import * as stylex from '@stylexjs/stylex';
import { breakpoints } from '${imp}';
export const themeVars = stylex.defineVars({ accent: { default: 'blue', [breakpoints.small]: 'red' } });`);
const theme = c('main.stylex.js', `import * as stylex from '@stylexjs/stylex';
import { breakpoints } from '${imp}';
import { themeVars } from '${timp}';
export const theme = stylex.createTheme(themeVars, { accent: { default: 'green', [breakpoints.small]: 'yellow' } });`);
console.log(mode, JSON.stringify(processStylexRules([...constants, ...vars, ...theme], { useLayers: true })));
}
