import { existsSync } from 'fs';
import path from 'path';

import { afterEach, describe, expect, test } from 'vitest';

import type { StyleXPluginOption } from '../src/types';
import { BundlerProject } from './bundler-project';
import type { BuildResult, Bundler, ProjectPlugin } from './bundler-project';

/** Makes a module with one style, and with a function that uses it. */
export function styledModule(name: string, declaration: string): string {
  return `
    import * as stylex from '@stylexjs/stylex';

    const styles = stylex.create({ root: { ${declaration} } });

    export const ${name} = () => stylex.props(styles.root);
  `;
}

/** Makes an entry with the carrier stylesheet, which uses the function of each module. */
export function entryOf(...names: string[]): string {
  return [
    "import 'stylex-carrier.css';",
    ...names.map(name => `import { ${name} } from './${name}';`),
    `console.log(${names.map(name => `${name}()`).join(', ')});`,
  ].join('\n');
}

/** Holds each build after it collected its rules, until all `builds` are there. */
function meetAfterModules(builds: number): ProjectPlugin {
  let arrived = 0;
  let release: () => void;
  const everyBuild = new Promise<void>(resolve => {
    release = resolve;
  });

  return {
    apply(compiler) {
      compiler.hooks.thisCompilation.tap('meet', compilation => {
        // The stage puts this wait after the plugin under test.
        compilation.hooks.finishModules.tapPromise({ name: 'meet', stage: 1000 }, () => {
          arrived += 1;

          if (arrived === builds) {
            release();
          }

          return everyBuild;
        });
      });
    },
  };
}

function withoutComments(css: string | null): string | undefined {
  return css?.replaceAll(/\/\*[^]*?\*\//g, '').trim();
}

const RS_OPTIONS = { dev: false, unstable_moduleResolution: { type: 'commonJS' } } as const;

/**
 * The behaviour that the webpack plugin and the Rspack plugin share. Each one collects its
 * rules in a different way, so each one runs these tests in its own package.
 */
export function describeBundler<Plugin>(name: string, bundler: Bundler<Plugin>): void {
  const projects: Array<BundlerProject<Plugin>> = [];

  const createProject = (files: Record<string, string>): BundlerProject<Plugin> => {
    const project = new BundlerProject(bundler, files);

    projects.push(project);

    return project;
  };

  afterEach(async () => {
    await Promise.all(projects.splice(0).map(project => project.remove()));
  });

  describe(`${name}: rules of the modules`, () => {
    // The compiler puts the values of a token file into its importers, so the bundler can
    // think that a package with no side effects does not need the file.
    test('keeps the tokens of a package with no side effects', async () => {
      const project = createProject({
        'entry.js': entryOf('box'),
        'box.js': `
          import * as stylex from '@stylexjs/stylex';
          import { tokens } from './tokens/tokens.stylex';
          import { sizes } from './tokens/sizes.stylex.const';

          const styles = stylex.create({
            root: { color: tokens.accent, width: sizes.wide },
          });

          export const box = () => stylex.props(styles.root);
        `,
        'tokens/package.json': JSON.stringify({ name: 'tokens', sideEffects: false }),
        'tokens/tokens.stylex.js': `
          import * as stylex from '@stylexjs/stylex';

          export const tokens = stylex.defineVars({ accent: 'rebeccapurple' });
        `,
        'tokens/sizes.stylex.const.js': `
          import * as stylex from '@stylexjs/stylex';

          export const sizes = stylex.defineConsts({ wide: '1200px' });
        `,
      });
      const plugin = bundler.createPlugin({ rsOptions: RS_OPTIONS });
      const { css } = await project.build({ plugin });

      // Each bundler must give this same sheet.
      expect(withoutComments(css)).toMatchInlineSnapshot(`
        ":root, .x1xhv5nx{--x1xjnkpy:rebeccapurple;}
        .x1v8oz41:not(#\\#){color:var(--x1xjnkpy)}
        .x1bw9sc:not(#\\#):not(#\\#){width:1200px}"
      `);
    });

    test('keeps the tokens of a file with a name from the options', async () => {
      const project = createProject({
        'entry.js': entryOf('box'),
        'box.js': `
          import * as stylex from '@stylexjs/stylex';
          import { tokens } from './tokens/colors.tokens';

          const styles = stylex.create({ root: { color: tokens.accent } });

          export const box = () => stylex.props(styles.root);
        `,
        'tokens/package.json': JSON.stringify({ name: 'tokens', sideEffects: false }),
        'tokens/colors.tokens.js': `
          import * as stylex from '@stylexjs/stylex';

          export const tokens = stylex.defineVars({ accent: 'rebeccapurple' });
        `,
      });
      const plugin = bundler.createPlugin({
        rsOptions: {
          dev: false,
          unstable_moduleResolution: { type: 'commonJS', themeFileExtension: '.tokens' },
        },
      });
      const { css } = await project.build({ plugin });

      expect(css).toContain(':rebeccapurple');
    });
  });

  describe(`${name}: rules with the same name`, () => {
    test('keeps the rules of one file that the build reads two times', async () => {
      const project = createProject({
        'entry.js': [
          "import 'stylex-carrier.css';",
          "import { box as first } from './box?color=red';",
          "import { box as second } from './box?color=blue';",
          'console.log(first(), second());',
        ].join('\n'),
        'box.js': styledModule('box', "color: 'COLOR'"),
        // Another tool can also make two modules of one file, as for a component of Vue.
        'color-loader.cjs': `
          module.exports = function (source) {
            const color = new URLSearchParams(this.resourceQuery).get('color');

            return source.replace('COLOR', color);
          };
        `,
      });
      const { css } = await project.build({
        plugin: bundler.createPlugin({ rsOptions: RS_OPTIONS, loaderOrder: 'last' }),
        otherRules: [{ test: /box\.js$/, use: [path.join(project.root, 'color-loader.cjs')] }],
      });

      expect(css).toContain('color:red');
      expect(css).toContain('color:blue');
    });

    test('gives the same sheet for each order of two versions of a package', async () => {
      const versionOf = (width: string) => ({
        'package.json': JSON.stringify({ name: 'sizes' }),
        'sizes.stylex.const.js': `
          import * as stylex from '@stylexjs/stylex';

          export const sizes = stylex.defineConsts({ wide: '${width}' });
        `,
        'box.js': `
          import * as stylex from '@stylexjs/stylex';
          import { sizes } from './sizes.stylex.const';

          const styles = stylex.create({ root: { width: sizes.wide } });

          export const box = () => stylex.props(styles.root);
        `,
      });
      const inDirectory = (directory: string, files: Record<string, string>) =>
        Object.fromEntries(
          Object.entries(files).map(([file, content]) => [`${directory}/${file}`, content])
        );
      const importing = (...directories: string[]) =>
        [
          "import 'stylex-carrier.css';",
          ...directories.map(
            directory => `import { box as ${directory} } from './${directory}/box';`
          ),
          `console.log(${directories.map(directory => `${directory}()`).join(', ')});`,
        ].join('\n');
      const project = createProject({
        ...inDirectory('one', versionOf('1px')),
        ...inDirectory('two', versionOf('2px')),
        'one-two.js': importing('one', 'two'),
        'two-one.js': importing('two', 'one'),
      });
      const sheetOf = async (entry: string) =>
        (await project.build({ entry, plugin: bundler.createPlugin({ rsOptions: RS_OPTIONS }) }))
          .css;
      const sheet = await sheetOf('./one-two.js');

      expect(sheet).toMatch(/width:[12]px/);
      expect(await sheetOf('./two-one.js')).toBe(sheet);
    });
  });

  describe(`${name}: one plugin instance in two configs`, () => {
    test('keeps the rules of each config apart', async () => {
      const project = createProject({
        'first.js': entryOf('red'),
        'second.js': entryOf('blue'),
        'red.js': styledModule('red', "color: 'red'"),
        'blue.js': styledModule('blue', "color: 'blue'"),
      });
      const plugin = bundler.createPlugin({ rsOptions: RS_OPTIONS });
      const otherPlugins = [meetAfterModules(2)];
      const [first, second] = await Promise.all([
        project.build({ entry: './first.js', plugin, otherPlugins }),
        project.build({ entry: './second.js', plugin, otherPlugins }),
      ]);

      expect(first.css).toContain('color:red');
      expect(first.css).not.toContain('color:blue');
      expect(second.css).toContain('color:blue');
      expect(second.css).not.toContain('color:red');
    });

    test('compiles each config for its own mode', async () => {
      const project = createProject({
        'entry.js': entryOf('red'),
        'red.js': styledModule('red', "color: 'red'"),
      });
      const plugin = bundler.createPlugin({});
      const debugName = /red__styles\.root/;
      const development = await project.build({ mode: 'development', plugin });
      const production = await project.build({ mode: 'production', plugin });

      expect(Object.values(development.files).join('\n')).toMatch(debugName);
      expect(Object.values(production.files).join('\n')).not.toMatch(debugName);
    });
  });

  describe(`${name}: a warm disk cache`, () => {
    const buildTwice = async (
      first: StyleXPluginOption['rsOptions'],
      second: StyleXPluginOption['rsOptions']
    ) => {
      const project = createProject({
        'entry.js': entryOf('red', 'blue'),
        'red.js': styledModule('red', "color: 'red'"),
        'blue.js': styledModule('blue', "color: 'blue'"),
      });
      const cacheDirectory = path.join(project.root, 'cache');
      const build = (rsOptions: StyleXPluginOption['rsOptions']) =>
        project.build({
          cacheDirectory,
          concatenateModules: false,
          plugin: bundler.createPlugin({ rsOptions }),
        });

      return { cold: await build(first), warm: await build(second) };
    };

    test('gives the same sheet with no compile when nothing changed', async () => {
      const { cold, warm } = await buildTwice(
        // A new function and a new expression with the same text are no change.
        { ...RS_OPTIONS, exclude: [/other/g], env: { wrap: (value: string) => value } },
        { ...RS_OPTIONS, exclude: [/other/g], env: { wrap: (value: string) => value } }
      );

      expect(cold.builtModules.filter(id => id.endsWith('red.js'))).toHaveLength(1);
      expect(warm.builtModules.filter(id => id.endsWith('red.js'))).toEqual([]);
      expect(cold.css).toContain('color:red');
      expect(warm.css).toBe(cold.css);
    });

    test('has only the new class names after a change of the prefix', async () => {
      const { cold, warm } = await buildTwice(
        { ...RS_OPTIONS, classNamePrefix: 'old' },
        { ...RS_OPTIONS, classNamePrefix: 'new' }
      );
      const classNames = (css: string | null) => css?.match(/\.(?:old|new)\w+/g);

      expect(classNames(cold.css)).toEqual([
        expect.stringMatching(/^\.old/),
        expect.stringMatching(/^\.old/),
      ]);
      expect(classNames(warm.css)).toEqual([
        expect.stringMatching(/^\.new/),
        expect.stringMatching(/^\.new/),
      ]);
      expect(Object.values(warm.files).join('\n')).not.toMatch(/\bold[a-z0-9]{6}/);
    });

    test('reads a filter again after a change of its regular expression', async () => {
      const { cold, warm } = await buildTwice(
        { ...RS_OPTIONS, exclude: [/red\.js$/] },
        { ...RS_OPTIONS, exclude: [/blue\.js$/] }
      );

      expect(withoutComments(cold.css)).toMatch(/^\.\w+\{color:blue\}$/);
      expect(withoutComments(warm.css)).toMatch(/^\.\w+\{color:red\}$/);
    });

    test('compiles again after a change of a function in the options', async () => {
      const { cold, warm } = await buildTwice(
        { ...RS_OPTIONS, env: { wrap: (value: string) => value } },
        { ...RS_OPTIONS, env: { wrap: (value: string) => `${value}!` } }
      );

      expect(cold.builtModules.filter(id => id.endsWith('red.js'))).toHaveLength(1);
      expect(warm.builtModules.filter(id => id.endsWith('red.js'))).toHaveLength(1);
    });

    // With this option in `rsOptions`, no other option of the loader tells the order.
    test('compiles again after a change of the loader order', async () => {
      const project = createProject({
        'entry.js': entryOf('box'),
        'box.js': styledModule('box', "color: 'COLOR'"),
        // The quotes are only in the source, and not in the compiled code.
        'color-loader.cjs': `module.exports = source => source.replace("'COLOR'", "'red'");`,
      });
      const build = (loaderOrder: StyleXPluginOption['loaderOrder']) =>
        project.build({
          cacheDirectory: path.join(project.root, 'cache'),
          concatenateModules: false,
          plugin: bundler.createPlugin({
            rsOptions: { ...RS_OPTIONS, injectStylexSideEffects: true },
            loaderOrder,
          }),
          otherRules: [{ test: /box\.js$/, use: [path.join(project.root, 'color-loader.cjs')] }],
        });

      expect((await build('first')).css).toContain('color:COLOR');
      expect((await build('last')).css).toContain('color:red');
      expect((await build('first')).css).toContain('color:COLOR');
    });

    test('accepts options that JSON cannot hold', async () => {
      const cycle: Record<string, unknown> = { size: 1n };

      cycle.self = cycle;

      const { cold, warm } = await buildTwice(
        { ...RS_OPTIONS, env: { cycle } },
        { ...RS_OPTIONS, env: { cycle } }
      );

      expect(cold.css).toContain('color:red');
      expect(warm.css).toBe(cold.css);
    });
  });

  test(`${name}: a config with no mode gives a production build`, async () => {
    const project = createProject({
      'entry.js': entryOf('red'),
      'red.js': styledModule('red', "color: 'red'"),
    });
    const { css, files } = await project.build({
      mode: 'unset',
      plugin: bundler.createPlugin({}),
    });

    expect(css).toContain('color:red');
    expect(css).not.toContain('.stylex-hashed-');
    expect(files['main.js']).not.toContain('red__styles.root');
  });

  test.each(['pre', undefined, 'post'] as const)(
    `${name}: with loaderOrder "last", StyleX runs after a loader with enforce %s`,
    async enforce => {
      const project = createProject({
        'entry.js': entryOf('box'),
        'box.js': styledModule('box', "color: 'COLOR'"),
        // The quotes are only in the source, and not in the compiled code.
        'color-loader.cjs': `module.exports = source => source.replace("'COLOR'", "'red'");`,
      });
      const { css } = await project.build({
        plugin: bundler.createPlugin({ rsOptions: RS_OPTIONS, loaderOrder: 'last' }),
        otherRules: [
          { test: /box\.js$/, enforce, use: [path.join(project.root, 'color-loader.cjs')] },
        ],
      });

      expect(css).toContain('color:red');
    }
  );

  test(`${name}: with loaderOrder "last", StyleX selects a module by the code of the loader before it`, async () => {
    const project = createProject({
      'entry.js': entryOf('box'),
      'box.js': "export const box = () => 'none';",
      'style-loader.cjs': `module.exports = () => ${JSON.stringify(styledModule('box', "color: 'red'"))};`,
    });
    const { css } = await project.build({
      plugin: bundler.createPlugin({ rsOptions: RS_OPTIONS, loaderOrder: 'last' }),
      otherRules: [{ test: /box\.js$/, use: [path.join(project.root, 'style-loader.cjs')] }],
    });

    expect(css).toContain('color:red');
  });

  // A bundler can select the modules itself, and must give the same answer as the loader.
  test(`${name}: compiles each module that can use StyleX`, async () => {
    const selected: Record<string, string> = {
      'named.js': "export const v = '@acme/ui';",
      'attribute.jsx': 'export const v = props => ({ sx : props });',
      'quoted.js': "export const v = { 'sx': 1 };",
      // The white space of Rust does not have this character.
      'bom.js': 'export const v = { sx\uFEFF: 1 };',
      'emoji.js': "export const v = '🎨 stylex';",
    };
    const ignored: Record<string, string> = {
      'plain.js': 'export const v = 1;',
      'word.js': 'const ésx = 1;\nexport const v = { ésx };',
    };
    const names = Object.keys({ ...selected, ...ignored });
    const project = createProject({
      ...selected,
      ...ignored,
      'entry.js': [
        ...names.map((file, index) => `import { v as v${index} } from './${file}';`),
        `console.log(${names.map((_file, index) => `v${index}`).join(', ')});`,
      ].join('\n'),
    });
    const { files } = await project.build({
      concatenateModules: false,
      plugin: bundler.createPlugin({
        rsOptions: { ...RS_OPTIONS, importSources: ['@acme/ui'] },
      }),
    });
    const marks = files['main.js']?.match(/stylex-loader transformed/g);

    expect(marks).toHaveLength(Object.keys(selected).length);
  });

  describe(`${name}: a watch build`, () => {
    const COLORS = ['red', 'blue', 'green', 'teal'];
    const FILES = {
      'entry.js': entryOf(...COLORS),
      ...Object.fromEntries(
        COLORS.map(color => [`${color}.js`, styledModule(color, `color: '${color}'`)])
      ),
    };
    const has = (color: string) => (result: BuildResult) =>
      result.css?.includes(`color:${color}`) ?? false;
    const lacks = (color: string) => (result: BuildResult) => !has(color)(result);

    test('has the new style after an edit, and runs the loader for no other module', async () => {
      const project = createProject(FILES);

      await project.watch({ plugin: bundler.createPlugin({}) }, async edit => {
        await edit({}, has('red'));
        // The files are new, so webpack does not trust its cache in the first rebuild.
        await edit({ 'teal.js': styledModule('teal', "color: 'pink'") }, has('pink'));

        const builds = await edit({ 'red.js': styledModule('red', "color: 'gold'") }, has('gold'));
        const marks = new Set(
          builds
            .flatMap(build => build.builtModules)
            // The extracted CSS is a second module, which runs no loader.
            .filter(id => !id.startsWith('css|'))
            .flatMap(id => /stylex-virtual\.css\?from=(\w+)\.js/.exec(id)?.[1] ?? [])
        );

        expect(builds.at(-1)).toSatisfy(lacks('red'));
        expect(Array.from(marks)).toEqual(['red']);
      });
    });

    test('drops the rules of a deleted module', async () => {
      const project = createProject(FILES);

      await project.watch({ plugin: bundler.createPlugin({}) }, async edit => {
        await edit({}, has('red'));

        const withoutRed = { 'entry.js': entryOf('blue', 'green', 'teal') };

        // One step, because an import of a deleted file is an error.
        project.write(withoutRed);
        project.deleteFile('red.js');

        const builds = await edit(withoutRed, lacks('red'));

        expect(builds.at(-1)).toSatisfy(has('blue'));
      });
    });

    test('drops the last rule', async () => {
      const project = createProject({
        'entry.js': entryOf('red'),
        'red.js': styledModule('red', "color: 'red'"),
      });

      await project.watch({ plugin: bundler.createPlugin({}) }, async edit => {
        await edit({}, has('red'));

        const builds = await edit({ 'red.js': "export const red = () => 'none';" }, lacks('red'));

        expect(withoutComments(builds.at(-1)?.css ?? null)).toBe('');
        expect(builds.at(-1)?.warnings).toEqual([]);

        await edit({ 'red.js': styledModule('red', "color: 'red'") }, has('red'));
      });
    });
  });

  // Without this, a test that times out leaves a timer that writes the project again.
  test(`${name}: a removed project ends its watch build`, async () => {
    const project = createProject({ 'entry.js': entryOf() });
    let watch: Promise<void> | undefined;

    await new Promise<void>(resolve => {
      watch = project.watch({ plugin: bundler.createPlugin({}) }, async edit => {
        await edit({}, () => true);

        const pending = edit({}, () => false);

        resolve();
        await pending;
      });
    });

    await Promise.all([
      expect(watch).rejects.toThrow('The project was removed.'),
      project.remove(),
    ]);
    expect(existsSync(project.root)).toBe(false);
  });

  // A loader such as `style-loader` gives a module that imports the other loaders again.
  test(`${name}: compiles a module that a pitch loader imports again`, async () => {
    const project = createProject({
      'entry.js': entryOf('red'),
      'red.js': styledModule('red', "color: 'red'"),
      'again-loader.cjs': `
        module.exports.pitch = function (remaining) {
          const request = this.utils.contextify(this.context, '!!' + remaining);

          return 'export * from ' + JSON.stringify(request) + ';';
        };
      `,
    });
    const { css } = await project.build({
      plugin: bundler.createPlugin({ rsOptions: RS_OPTIONS }),
      otherRules: [{ test: /red\.js$/, use: [path.join(project.root, 'again-loader.cjs')] }],
    });

    expect(css).toContain('color:red');
  });

  // The function runs after the bundler makes the names, so its source must be in the hash.
  test(`${name}: a different transformCss changes only the chunk hash of the stylesheet`, async () => {
    const project = createProject({
      'entry.js': entryOf('box'),
      'box.js': styledModule('box', "color: 'red'"),
    });
    const namesWith = async (transformCss?: StyleXPluginOption['transformCss']) => {
      const { files } = await project.build({
        filename: '[name].[chunkhash].js',
        plugin: bundler.createPlugin({ rsOptions: RS_OPTIONS, transformCss }),
      });
      const names = Object.keys(files);

      return {
        sheet: names.find(file => file.endsWith('.css')),
        entry: names.find(file => file.startsWith('main.')),
      };
    };
    const plain = await namesWith();
    const first = await namesWith(css => `${css}/* 1 */`);
    const second = await namesWith(async css => Buffer.from(`${css}/* 2 */`));

    expect(plain.sheet).toBeDefined();
    expect(new Set([plain.sheet, first.sheet, second.sheet]).size).toBe(3);
    expect(await namesWith(css => `${css}/* 1 */`)).toEqual(first);
    expect(await namesWith()).toEqual(plain);
    expect(plain.entry).toBeDefined();
    expect([first.entry, second.entry]).toEqual([plain.entry, plain.entry]);
  });

  test(`${name}: a new rule changes the content hash of the stylesheet`, async () => {
    const project = createProject({
      'entry.js': entryOf('box'),
      'box.js': styledModule('box', "color: 'red'"),
    });
    const sheetName = async () => {
      const { files } = await project.build({
        filename: '[name].[contenthash].js',
        plugin: bundler.createPlugin({ rsOptions: RS_OPTIONS }),
      });

      return Object.keys(files).find(file => file.endsWith('.css'));
    };
    const first = await sheetName();

    expect(await sheetName()).toBe(first);

    project.write({ 'box.js': styledModule('box', "color: 'blue'") });

    expect(await sheetName()).not.toBe(first);
  });
}
