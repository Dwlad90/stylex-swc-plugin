import type { NextConfig } from 'next/dist/server/config-shared';

import withStyleX from '../../../src/turbopack';
import { countStyleXRuns, countingLoader, turbopackOptions } from './count-runs';

const MATCHES = { path: /\.[a-z]+$/ };
const FAILS = { path: /no-such-file/ };

/** One form of a user rule for each extension. */
export default (loaderOrder: 'first' | 'last'): NextConfig =>
  countStyleXRuns(
    withStyleX({ loaderOrder, rsOptions: { dev: false, runtimeInjection: false } })({
      turbopack: {
        ...turbopackOptions,
        rules: {
          '*.cts': { loaders: [countingLoader('user')] },
          'before.*': { loaders: [countingLoader('user-a')] },
          '*.js': { loaders: [countingLoader('user')] },
          'after.*': { loaders: [countingLoader('user-b')] },
          '*.jsx': { condition: FAILS, loaders: [countingLoader('user')] },
          '*.mjs': [
            { condition: MATCHES, loaders: [countingLoader('user-a')] },
            { condition: MATCHES, loaders: [countingLoader('user-b')] },
          ],
          '*.cjs': [
            { condition: FAILS, loaders: [countingLoader('user-a')] },
            { condition: FAILS, loaders: [countingLoader('user-b')] },
          ],
          '*.ts': [countingLoader('user-a'), { loaders: [countingLoader('user-b')] }],
          // A type stops each rule after it.
          '*.mts': [
            { condition: MATCHES, loaders: [countingLoader('user-a')], type: 'typescript' },
            { condition: MATCHES, loaders: [countingLoader('user-b')] },
          ],
          'typed.*': { loaders: [countingLoader('user')], type: 'typescript' },
          'renamed.*': { loaders: [countingLoader('user-a')], as: '*.js' },
          '*.stylex.tsx': { loaders: [countingLoader('user-a')], as: '*.js' },
        },
      },
    })
  );
