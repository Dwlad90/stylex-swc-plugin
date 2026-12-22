/**
 * The files that build the application, and the legs: the ways to extract the
 * CSS. One application has the setup of each leg, and `SPEED_LEG` selects one.
 */

/** The argument of `next build` and `next dev` that selects the bundler of a leg. */
export const LEGS = {
  webpack: ['--webpack'],
  postcss: ['--turbopack'],
};

/** The output directory of a leg. The legs thus share no cache. */
export const distDirOf = leg => `.next-${leg}`;

/** What `next build` and `next dev` need to run one leg. */
export const commandOf = leg => ({
  args: LEGS[leg],
  env: { SPEED_LEG: leg, SPEED_DIST_DIR: distDirOf(leg) },
});

/** A static file of the application. The dev server gives it when it is ready. */
export const READY_FILE = '/ready.txt';

const json = value => `${JSON.stringify(value, null, 2)}\n`;

const nextConfig = `import path from 'node:path';

import { rsOptions } from './stylex.options.mjs';

// Load only the entry of the leg, so that no leg pays for the other one.
const plugins = {
  async webpack() {
    const { default: stylex } = await import('@stylexswc/nextjs-plugin');

    return stylex({
      rsOptions,
      loaderOrder: 'first',
      useCSSLayers: true,
      carrierCss: path.resolve('app/stylex.css'),
    });
  },
  async postcss() {
    const { default: stylex } = await import('@stylexswc/nextjs-plugin/turbopack');

    return stylex({ rsOptions });
  },
};

const withStyleX = await plugins[process.env.SPEED_LEG]();

export default withStyleX({
  distDir: process.env.SPEED_DIST_DIR,
  transpilePackages: ['@speed/ui'],
  // The type check takes the same time in each leg. It would only hide the
  // difference between them.
  typescript: { ignoreBuildErrors: true },
});
`;

/**
 * The same compiler options for each plugin. The webpack plugin has another
 * default for the font size than the loader, so the option is written here.
 */
const stylexOptions = `export const rsOptions = {
  dev: process.env.NODE_ENV === 'development',
  runtimeInjection: false,
  enableFontSizePxToRem: false,
  treeshakeCompensation: true,
  styleResolution: 'application-order',
  unstable_moduleResolution: { type: 'commonJS' },
};
`;

const postcssConfig = `import { rsOptions } from './stylex.options.mjs';

const extraction = {
  '@stylexswc/postcss-plugin': {
    include: ['app/**/*.{ts,tsx}', 'components/**/*.{ts,tsx}', '../packages/ui/src/**/*.{ts,tsx}'],
    useCSSLayers: true,
    rsOptions,
  },
};

export default { plugins: process.env.SPEED_LEG === 'postcss' ? extraction : {} };
`;

/**
 * The webpack plugin adds the CSS to this file, and the PostCSS plugin replaces
 * the directive. A browser ignores the directive that the webpack plugin keeps.
 */
const carrier = '@stylex;\n';

export const setupFiles = {
  'app/next.config.mjs': nextConfig,
  'app/postcss.config.mjs': postcssConfig,
  'app/stylex.options.mjs': stylexOptions,
  'app/app/stylex.css': carrier,
  [`app/public${READY_FILE}`]: 'ready\n',
  'app/package.json': json({
    name: '@speed/app',
    version: '0.0.0',
    private: true,
    dependencies: { '@speed/ui': 'workspace:*' },
  }),
  'app/tsconfig.json': json({
    compilerOptions: {
      target: 'es2022',
      lib: ['dom', 'dom.iterable', 'esnext'],
      skipLibCheck: true,
      strict: true,
      noEmit: true,
      module: 'esnext',
      moduleResolution: 'bundler',
      isolatedModules: true,
      jsx: 'react-jsx',
      plugins: [{ name: 'next' }],
    },
    include: ['next-env.d.ts', '**/*.ts', '**/*.tsx'],
    exclude: ['node_modules'],
  }),
  'packages/ui/package.json': json({
    name: '@speed/ui',
    version: '0.0.0',
    private: true,
    sideEffects: false,
    exports: {
      './*.stylex': './src/*.stylex.ts',
      './*': './src/*.tsx',
    },
  }),
};
