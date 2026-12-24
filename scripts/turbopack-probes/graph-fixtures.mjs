/** The fixture projects of the graph transport probe. */

import path from 'node:path';

import { loadersDir } from './lib/workspace.mjs';

const marks = name => `// probe-data: ${name}\n`;

const component = (name, imports = '') =>
  `${imports}${marks(name)}export function C() { return '${name}'; }\n`;

const page = (name, imports = '') =>
  `${imports}${marks(name)}export default function Page() { return '${name}'; }\n`;

/** Modules that each route reaches. Together they hold every graph shape. */
const SHARED_MODULES = {
  'modules/shared.js': component(
    'shared',
    "import './side-effect.js';\nimport { a } from './cycle-a.js';\nexport const cycle = a;\n"
  ),
  'modules/cycle-a.js': `import { b } from './cycle-b.js';\n${marks('cycle-a')}export const a = 'a';\nexport const viaB = () => b;\n`,
  'modules/cycle-b.js': `import { a } from './cycle-a.js';\n${marks('cycle-b')}export const b = 'b';\nexport const viaA = () => a;\n`,
  'modules/side-effect.js': marks('side-effect'),
};

const SHARED_DATA = ['cycle-a', 'cycle-b', 'shared', 'side-effect'];

const ROUTERS = {
  app: {
    roots: ['app/layout.js', 'app/page.js', 'app/nested/deep/page.js'],
    files: {
      'app/layout.js': `import '../carrier.css';
${marks('app-layout')}export default function Layout({ children }) {
  return <html><body>{children}</body></html>;
}
`,
      'app/page.js': `import { C } from '../modules/client.js';
import '../modules/shared.js';
${marks('app-page')}export default function Page() { return <C />; }
`,
      'app/nested/deep/page.js': page(
        'app-nested-page',
        "import { secret } from '../../../modules/server-only.js';\nvoid secret;\n"
      ),
      'modules/client.js': `'use client';\n${component('client')}`,
      'modules/server-only.js': `import 'server-only';\n${marks('server-only')}export const secret = 'secret';\n`,
    },
    data: ['app-layout', 'app-nested-page', 'app-page', 'client', 'server-only'],
  },
  pages: {
    roots: ['pages/_app.js', 'pages/legacy.js', 'pages/docs/intro.js'],
    files: {
      'pages/_app.js': `import '../carrier.css';
${marks('pages-app')}export default function App({ Component, pageProps }) { return <Component {...pageProps} />; }
`,
      'pages/legacy.js': page('pages-legacy', "import '../modules/shared.js';\n"),
      'pages/docs/intro.js': page('pages-intro'),
    },
    data: ['pages-app', 'pages-intro', 'pages-legacy'],
  },
};

/**
 * The Next.js config of a fixture. The roots are absolute paths with the separators of
 * the system, as in the feature.
 */
export function graphConfig({ root, dir, strategy, roots }) {
  const config = {
    turbopack: {
      root,
      resolveAlias: { aliased: './modules/by-alias.js' },
      rules: {
        'carrier.css': {
          loaders: [
            {
              loader: path.join(loadersDir(root), 'graph-carrier.mjs'),
              options: {
                roots: roots.map(file => path.join(dir, file)),
                // This file exists, but it is not below the Turbopack root.
                outsideFile: import.meta.filename,
              },
            },
          ],
        },
      },
    },
    experimental: {
      turbopackPluginRuntimeStrategy: strategy,
      turbopackFileSystemCacheForBuild: true,
    },
  };

  return `export default ${JSON.stringify(config, null, 2)};\n`;
}

const base = { 'carrier.css': '.carrier-own-rule { color: red; }\n' };

/** One project for each set of routers, with the data that its sheet must have. */
export const ROUTER_FIXTURES = [['app'], ['pages'], ['app', 'pages']].map(routers => ({
  name: `routers-${routers.join('-')}`,
  title: `${routers.join(' and ')} router`,
  expected: [...SHARED_DATA, ...routers.flatMap(router => ROUTERS[router].data)],
  roots: routers.flatMap(router => ROUTERS[router].roots),
  files: Object.assign(
    { ...base, ...SHARED_MODULES },
    ...routers.map(router => ROUTERS[router].files)
  ),
}));

/** The smallest app that loads the carrier. The other fixtures add to it. */
const minimalApp = ({ pageImports = '', files = {}, roots = [] }) => ({
  roots: ['app/layout.js', 'app/page.js', ...roots],
  files: {
    ...base,
    'app/layout.js': ROUTERS.app.files['app/layout.js'],
    'app/page.js': page('app-page', pageImports),
    ...files,
  },
});

/** A package in the project, with a module for each name in `modules`. */
const packageFiles = (name, manifest, modules) => ({
  [`node_modules/${name}/package.json`]: JSON.stringify({ name, version: '1.0.0', ...manifest }),
  ...Object.fromEntries(
    modules.map(module => [`node_modules/${name}/${module}.js`, marks(`${name}-${module}`)])
  ),
});

/**
 * Imports whose file depends on the options of `getResolve` or on the config of the
 * project. Each check has the data that the loader finds only if the search is correct.
 */
export const RESOLVE_FIXTURE = {
  name: 'resolve',
  checks: [
    {
      title: 'getResolve finds the file for the browser and for each server runtime',
      expected: ['browser', 'node', 'edge', 'rsc-node', 'rsc-edge'].map(name => `exports-${name}`),
    },
    {
      title: 'getResolve uses the conditions "import" and "production", and not "require"',
      expected: ['kind-import', 'mode-production'],
    },
    {
      title: 'getResolve uses the main fields that the loader gives',
      expected: ['fields-browser', 'fields-module'],
    },
    {
      title: 'getResolve uses a browser map, and ignores it when the loader asks for that',
      expected: ['map-replaced', 'map-index'],
    },
    { title: 'getResolve uses the paths of jsconfig.json', expected: ['by-path'] },
    { title: 'getResolve uses turbopack.resolveAlias', expected: ['by-alias'] },
    { title: 'getResolve finds a linked package', expected: ['linked'] },
  ],
  links: { 'node_modules/linked': 'packages/linked' },
  linkedFile: 'packages/linked/index.js',
  ...minimalApp({
    pageImports: ['exports', 'kind', 'mode', 'fields', 'map', 'linked', '@/by-path.js', 'aliased']
      .map(specifier => `import '${specifier}';\n`)
      .join(''),
    files: {
      'jsconfig.json': '{ "compilerOptions": { "paths": { "@/*": ["./modules/*"] } } }\n',
      'modules/by-path.js': marks('by-path'),
      'modules/by-alias.js': marks('by-alias'),
      'packages/linked/package.json': '{ "name": "linked", "version": "1.0.0" }\n',
      'packages/linked/index.js': marks('linked'),
      ...packageFiles('kind', { exports: { require: './require.js', import: './import.js' } }, [
        'import',
        'require',
      ]),
      ...packageFiles(
        'mode',
        { exports: { development: './development.js', production: './production.js' } },
        ['development', 'production']
      ),
      ...packageFiles(
        'exports',
        {
          exports: {
            'react-server': { 'edge-light': './rsc-edge.js', default: './rsc-node.js' },
            'edge-light': './edge.js',
            browser: './browser.js',
            node: './node.js',
            default: './default.js',
          },
        },
        ['browser', 'default', 'edge', 'node', 'rsc-edge', 'rsc-node']
      ),
      ...packageFiles(
        'fields',
        { main: './main.js', module: './module.js', browser: './browser.js' },
        ['browser', 'main', 'module']
      ),
      ...packageFiles('map', { main: './index.js', browser: { './index.js': './replaced.js' } }, [
        'index',
        'replaced',
      ]),
    },
  }),
};

/** A module that only the loader reads imports a file that does not exist. */
export const MISSING_FILE_FIXTURE = {
  name: 'missing-file',
  warning: 'probe: no file for ./absent.js',
  ...minimalApp({
    roots: ['modules/extra.js'],
    files: { 'modules/extra.js': `import './absent.js';\n${marks('extra')}` },
  }),
};

export const FAILURE_FIXTURE = {
  name: 'failure',
  ...minimalApp({
    pageImports: "import '../modules/broken.js';\n",
    files: { 'modules/broken.js': '// probe-throws\nexport const broken = true;\n' },
  }),
};

/**
 * Changes of a project between two builds that share a disk cache. `data` is what the
 * sheet must have after the change. Each change stays for the next one.
 */
export const WARM_FIXTURE = {
  name: 'warm',
  ...minimalApp({
    pageImports: "import '../modules/first.js';\n",
    roots: ['modules/extra.js'],
    files: {
      'modules/first.js': `import './second';\n${marks('first')}`,
      'modules/second.js': marks('second'),
      // Only the loader reads this module, so the build passes with no `late.js`.
      'modules/extra.js': `import './late.js';\n${marks('extra')}`,
    },
  }),
  data: ['app-layout', 'app-page', 'extra', 'first', 'second'],
  changes: [
    {
      title: 'an edit of a file from addDependency runs the loader again',
      files: { 'modules/second.js': marks('edited') },
      data: ['app-layout', 'app-page', 'edited', 'extra', 'first'],
    },
    // The next two changes touch no file from `addDependency`. Only the search knows them.
    {
      title: 'a new file that a search finds first runs the loader again',
      files: { 'modules/second.jsx': marks('found-first') },
      data: ['app-layout', 'app-page', 'extra', 'first', 'found-first'],
    },
    {
      title: 'a new file that a search did not find before runs the loader again',
      files: { 'modules/late.js': marks('late') },
      data: ['app-layout', 'app-page', 'extra', 'first', 'found-first', 'late'],
    },
    {
      title: 'a new root in the loader options runs the loader again',
      files: { 'app/new/page.js': page('new-page') },
      roots: ['app/new/page.js'],
      data: ['app-layout', 'app-page', 'extra', 'first', 'found-first', 'late', 'new-page'],
    },
  ],
};
