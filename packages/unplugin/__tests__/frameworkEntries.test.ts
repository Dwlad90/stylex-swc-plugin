/** Builds through the entries for the frameworks that run Vite themselves. */

import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';

import { runWithNuxtContext } from '@nuxt/kit';
import { build } from 'vite';
import type { PluginOption } from 'vite';
import { afterEach, describe, expect, test } from 'vitest';

import stylexAstro from '../src/astro';
import stylexNuxt from '../src/nuxt';
import type { UnpluginStylexRSOptions } from '../src/types';
import {
  buildFixtureHtml,
  removeFixtureRoots,
  stylexRuntimeStub,
  writeFixtureRoot,
} from './viteFixtures';

afterEach(removeFixtureRoots);

const OPTIONS: UnpluginStylexRSOptions = {
  fileName: 'from-the-user.css',
  rsOptions: {
    classNamePrefix: 'user-',
    dev: false,
    unstable_moduleResolution: { type: 'commonJS' },
  },
};

async function astroPlugins(options: UnpluginStylexRSOptions): Promise<PluginOption[]> {
  const config = { vite: { plugins: [] } };

  await stylexAstro(options).hooks['astro:config:setup']({ config });

  return config.vite.plugins;
}

/** Runs the module with the parts of Nuxt that it uses. */
async function nuxtPlugins(
  inlineOptions: UnpluginStylexRSOptions | undefined,
  nuxtConfig: Record<string, unknown> = {}
): Promise<PluginOption[]> {
  const extendVite: Array<(context: { config: { plugins: PluginOption[] } }) => unknown> = [];
  const nuxt = {
    options: { ...nuxtConfig },
    hook(name: string, handler: (typeof extendVite)[number]) {
      if (name === 'vite:extend') extendVite.push(handler);
    },
  };
  const config = { plugins: [] };

  // `Reflect.apply` has no types, because this is not a full Nuxt.
  await Reflect.apply(runWithNuxtContext, undefined, [
    nuxt,
    () => Reflect.apply(stylexNuxt, undefined, [inlineOptions, nuxt]),
  ]);
  for (const extend of extendVite) await extend({ config });

  return config.plugins;
}

async function buildStylesheets(plugins: PluginOption[]): Promise<Record<string, string>> {
  const root = await writeFixtureRoot('.stylex-framework-entry-', {
    'index.html': buildFixtureHtml,
    'main.js': `import * as stylex from '@stylexjs/stylex';
console.log(stylex.create({ root: { color: 'red' } }));
`,
  });
  const outDir = path.join(root, 'dist');

  await build({
    root,
    build: { outDir },
    configFile: false,
    logLevel: 'silent',
    plugins: [stylexRuntimeStub, ...plugins],
  });

  const files = (await readdir(outDir, { recursive: true })).filter(file => file.endsWith('.css'));

  return Object.fromEntries(
    await Promise.all(
      files.map(async file => [
        path.basename(file),
        await readFile(path.join(outDir, file), 'utf8'),
      ])
    )
  );
}

const EXPECTED = { 'from-the-user.css': expect.stringMatching(/^\.user-\w+\{color:red\}/) };

describe('@stylexswc/unplugin/astro', () => {
  test('builds the rules with the options of the user', async () => {
    expect(await buildStylesheets(await astroPlugins(OPTIONS))).toEqual(EXPECTED);
  });
});

describe('@stylexswc/unplugin/nuxt', () => {
  test('builds the rules with the options next to the module name', async () => {
    expect(await buildStylesheets(await nuxtPlugins(OPTIONS))).toEqual(EXPECTED);
  });

  test('builds the rules with the options at the key of the module', async () => {
    const plugins = await nuxtPlugins(undefined, { stylexswc: OPTIONS });

    expect(await buildStylesheets(plugins)).toEqual(EXPECTED);
  });

  // Nuxt runs only the first of two modules that have the same name.
  test('has a name of its own', async () => {
    expect(await stylexNuxt.getMeta?.()).toEqual({
      name: '@stylexswc/unplugin',
      configKey: 'stylexswc',
    });
  });
});
