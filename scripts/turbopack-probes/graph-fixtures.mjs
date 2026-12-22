/** The fixture projects of the graph transport probe. */

import path from 'node:path';
import { pathToFileURL } from 'node:url';

import { loadersDir } from './lib/workspace.mjs';

const QUERY = '?probe-data';

/** The gather module is in a dot directory, as in the design. */
export const GATHER = '.probe/gather.js';

// Each `name` below is a fixed word of this file, so plain quotes are sufficient.

/** Reports itself to the carrier loader if it runs in the loader process. */
const sideEffect = name => `globalThis.turbopackProbe?.evaluated.push('${name}');\n`;

/** The data of a fixture module, and the report that its real code must not make. */
const marks = name => `// probe-data: ${name}\n${sideEffect(name)}`;

const component = (name, imports = '') =>
  `${imports}${marks(name)}export function C() { return '${name}'; }\n`;

/** Modules that each route reaches. Together they hold every graph shape. */
const SHARED_MODULES = {
  'modules/shared.js': component(
    'shared',
    ["import './side-effect.js';", "import { a } from './cycle-a.js';", ''].join('\n') +
      'export const cycle = a;\n'
  ),
  'modules/cycle-a.js': `import { b } from './cycle-b.js';\n${marks('cycle-a')}export const a = 'a';\nexport const viaB = () => b;\n`,
  'modules/cycle-b.js': `import { a } from './cycle-a.js';\n${marks('cycle-b')}export const b = 'b';\nexport const viaA = () => a;\n`,
  'modules/side-effect.js': marks('side-effect'),
};

const SHARED_DATA = ['cycle-a', 'cycle-b', 'shared', 'side-effect'];

const page = (name, imports = '') =>
  `${imports}${marks(name)}export default function Page() { return '${name}'; }\n`;

const ROUTERS = {
  app: {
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

/** The carrier rule, and the terminal rule that answers the query. */
export function graphConfig({ root, strategy, entry }) {
  const loaders = loadersDir(root);
  const config = {
    turbopack: {
      root,
      rules: {
        // This rule must match every file and must be first. An `_app.js` or a
        // layout imports the carrier, so its data module requests the carrier
        // with the query. If the carrier rule answers that request, the carrier
        // waits for itself, and the build stops with no message.
        '*': {
          condition: { query: QUERY },
          loaders: [path.join(loaders, 'data-variant.mjs')],
          type: 'ecmascript',
        },
        'carrier.css': {
          loaders: [{ loader: path.join(loaders, 'graph-carrier.mjs'), options: { entry } }],
        },
      },
    },
    experimental: { turbopackPluginRuntimeStrategy: strategy },
  };

  return `export default ${JSON.stringify(config, null, 2)};\n`;
}

const gatherModule = body => `${body}
export function collect(seen, out) {
  for (const module of Object.values(modules)) module.collect(seen, out);
}
`;

const globGather = patterns =>
  gatherModule(
    `const modules = import.meta.glob(${JSON.stringify(patterns)}, { eager: true, query: '${QUERY}' });`
  );

/** Both routers are in the pattern list, also when the project has only one. */
const ROUTE_GATHER = globGather(['../app/**/*.js', '../pages/**/*.js']);

const base = { 'carrier.css': '.carrier-own-rule { color: red; }\n' };

/** One project for each set of routers, with the data that its sheet must have. */
export const ROUTER_FIXTURES = [['app'], ['pages'], ['app', 'pages']].map(routers => ({
  name: `routers-${routers.join('-')}`,
  title: `${routers.join(' and ')} router`,
  expected: [...SHARED_DATA, ...routers.flatMap(router => ROUTERS[router].data)],
  files: Object.assign(
    { ...base, ...SHARED_MODULES, [GATHER]: ROUTE_GATHER },
    ...routers.map(router => ROUTERS[router].files)
  ),
}));

/** The smallest app that loads the carrier. The other fixtures add to it. */
const minimalApp = files => ({
  ...base,
  'app/layout.js': ROUTERS.app.files['app/layout.js'],
  'app/page.js': page('app-page'),
  ...files,
});

/** A data module that fails, in its loader and in its own code. */
export const FAILURE_FIXTURES = ['loader', 'module'].map(place => ({
  name: `failure-${place}`,
  place,
  files: minimalApp({
    'app/page.js': page('app-page', "import '../modules/broken.js';\n"),
    'modules/broken.js': `// probe-throws: ${place}\nexport const broken = true;\n`,
    [GATHER]: ROUTE_GATHER,
  }),
}));

/**
 * The gather module imports a real module, with no query. Its code then runs in
 * the loader process. This proves that the `evaluated` list can see user code,
 * so an empty list in the other fixtures is a result and not a blind spot.
 */
export const CONTROL_FIXTURE = {
  name: 'control-user-code',
  files: minimalApp({
    'modules/side-effect.js': sideEffect('side-effect'),
    [GATHER]: "import '../modules/side-effect.js';\nexport function collect() {}\n",
  }),
};

/**
 * Data modules that the gather module imports only for their side effect.
 * Each one reports that it ran. `pure` marks the report as free of side
 * effects, which is what Turbopack sees in a real data module. `flagged` is in
 * a package with `"sideEffects": false`. The same package has one module with a
 * used binding, which is the form that the design needs.
 */
export const UNUSED_BINDING_FIXTURE = {
  name: 'unused-binding',
  modules: ['flagged', 'impure', 'pure'],
  files: minimalApp({
    'modules/impure.js': '// probe-data: impure\n// probe-reports: impure\n',
    'modules/pure.js': '// probe-data: pure\n// probe-reports: pure\n',
    'modules/flagged/index.js': '// probe-data: flagged\n// probe-reports: impure\n',
    'modules/flagged/package.json': '{ "sideEffects": false }\n',
    'modules/flagged/used.js': '// probe-data: flagged-used\n',
    [GATHER]: `import * as used from '../modules/flagged/used.js${QUERY}';
import '../modules/impure.js${QUERY}';
import '../modules/pure.js${QUERY}';
import '../modules/flagged/index.js${QUERY}';
export const collect = used.collect;
`,
  }),
};

const posix = file => file.split(path.sep).join('/');
const TARGET = 'modules/target.js';

const importGather = specifier =>
  gatherModule(
    `import * as target from ${JSON.stringify(specifier)};\nconst modules = { target };`
  );

const gatherTarget = () => importGather(`../${TARGET}${QUERY}`);

/**
 * Each way to name a module in generated code. An absolute path is different on
 * Windows, so each form is tested alone.
 *
 * `required` marks the forms that the design uses. `gather` and `entry` get the
 * absolute directory of the project.
 */
export const SPECIFIER_FORMS = [
  {
    form: 'import: relative path',
    required: true,
    gather: gatherTarget,
  },
  {
    form: 'import: absolute path, native separators',
    gather: dir => importGather(path.join(dir, TARGET) + QUERY),
  },
  {
    form: 'import: absolute path, / separators',
    gather: dir => importGather(posix(path.join(dir, TARGET)) + QUERY),
  },
  {
    form: 'import: file URL',
    gather: dir => importGather(pathToFileURL(path.join(dir, TARGET)).href + QUERY),
  },
  {
    form: 'import: relative path, \\ separators',
    gather: () => importGather(`..\\${TARGET.replaceAll('/', '\\')}${QUERY}`),
  },
  {
    form: 'glob: relative to the gather module',
    required: true,
    gather: () => globGather(['../modules/*.js']),
  },
  { form: 'glob: / as the project directory', gather: () => globGather(['/modules/*.js']) },
  {
    form: 'glob: / as the Turbopack root',
    gather: (dir, root) => globGather([`/${posix(path.relative(root, dir))}/modules/*.js`]),
  },
  {
    form: 'importModule: absolute path, native separators',
    required: true,
    entry: dir => path.join(dir, GATHER),
  },
  { form: 'importModule: relative path', entry: () => `./${GATHER}` },
  {
    form: 'importModule: absolute path, / separators',
    entry: dir => posix(path.join(dir, GATHER)),
  },
].map(({ form, required = false, gather = gatherTarget, entry }, index) => ({
  name: `specifier-${index}`,
  form,
  required,
  gather,
  entry,
  files: minimalApp({ [TARGET]: component('target') }),
}));
