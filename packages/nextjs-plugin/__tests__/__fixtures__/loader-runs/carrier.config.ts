import type { NextConfig } from 'next/dist/server/config-shared';

import withStyleX from '../../../src/turbopack';
import { countStyleXRuns, countingLoader, turbopackOptions } from './count-runs';

export default (phase: string): NextConfig =>
  countStyleXRuns(
    withStyleX({
      cssExtraction: 'carrier',
      // This project has no stylesheet. Only the runs of the loaders are the subject.
      missingStyles: 'warn',
      stylexImports: [{ from: '@acme/design.system', as: 'acmeStyles' }],
      rsOptions: { dev: false, runtimeInjection: false },
    })({
      turbopack: {
        ...turbopackOptions,
        rules: {
          // The glob of the StyleX rule, so the two rules are in one list.
          '*.{js,jsx,mjs,cjs,ts,tsx,mts,cts}': {
            condition: { path: /selected\.mjs$/ },
            loaders: [countingLoader('user-same-glob')],
          },
          'selected.*': { loaders: [countingLoader('user-other-glob')] },
          '*.mjs': { loaders: [countingLoader('user')] },
        },
      },
    })(phase)
  );
