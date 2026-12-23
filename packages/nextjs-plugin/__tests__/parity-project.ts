/** A project with each kind of rule whose place in the sheet matters. */

import type { ProjectFiles } from './build-project';
import { BASE } from './carrier-project';

export const PARITY_PROJECT: ProjectFiles = {
  ...BASE,
  'app/page.js': [
    "import * as stylex from '@stylexjs/stylex';",
    "import Card from '../modules/card';",
    "import { constants } from '../modules/constants.stylex';",
    "import { tokens } from '../modules/tokens.stylex';",
    'const fade = stylex.keyframes({ from: { opacity: 0 }, to: { opacity: 0.123456789 } });',
    "const below = stylex.positionTry({ positionAnchor: '--anchor', top: '0', left: '0', width: '100px' });",
    "const swap = stylex.viewTransitionClass({ group: { transitionProperty: 'none' }, old: { animationDuration: '1s' }, new: { animationDuration: '2s' } });",
    "const dark = stylex.createTheme(tokens, { ink: 'white', paper: { default: 'black', '@media print': 'white' } });",
    'const styles = stylex.create({',
    '  root: {',
    "    color: { default: tokens.ink, ':hover': 'red', ':active': 'blue', ':focus': 'green' },",
    "    opacity: { default: 1, [constants.wide]: { default: 0.5, ':hover': 0.25 }, '@media (max-width: 500px)': 0.75 },",
    '    zIndex: constants.top,',
    "    animationName: fade, positionTryFallbacks: below, padding: '4px 8px', paddingTop: 2,",
    "    marginInlineStart: 10, float: 'inline-start', textAlign: 'start',",
    "    width: { default: '33.33333333%', '@supports (display: grid)': 'calc(100% / 3)' },",
    "    fontSize: '16px', transitionDuration: '0.05s',",
    // The values after the first one are for older browsers.
    "    height: stylex.firstThatWorks('100dvh', '100vh'), textWrap: stylex.firstThatWorks('pretty', 'balance'),",
    "    '::before': { content: '\"x\"', color: 'purple' },",
    '  },',
    '});',
    'export default function P() { return <main {...stylex.props(dark, styles.root)}><Card className={String(swap)} /></main>; }',
  ].join('\n'),
  'modules/card.js': [
    "'use client';",
    "import * as stylex from '@stylexjs/stylex';",
    "import { tokens } from './tokens.stylex';",
    'const styles = stylex.create({',
    // `:active` before `:hover` in this file, and the opposite in the other one.
    "  root: { color: { ':active': 'teal', ':hover': 'red' }, backgroundColor: tokens.paper, paddingTop: 2, borderWidth: '1px 2px' },",
    '});',
    'export default function Card() { return <p {...stylex.props(styles.root)} />; }',
  ].join('\n'),
  'modules/tokens.stylex.js': [
    "import * as stylex from '@stylexjs/stylex';",
    "export const tokens = stylex.defineVars({ ink: 'rgb(1, 2, 3)', paper: { default: 'white', '@media print': 'transparent' } });",
  ].join('\n'),
  'modules/constants.stylex.js': [
    "import * as stylex from '@stylexjs/stylex';",
    "export const constants = stylex.defineConsts({ wide: '@media (min-width: 777px)', top: '42' });",
  ].join('\n'),
};
