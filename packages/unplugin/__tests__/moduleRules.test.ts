import { BUILD_INFO_STYLEX_KEY } from '@stylexswc/plugin-shared/constants';
import type { UnpluginBuildContext } from 'unplugin';
import { describe, expect, test, vi } from 'vitest';

import type { StyleXRules } from '../src/utils/getStyleXRules';
import { restoreModuleRules, saveModuleRules } from '../src/utils/moduleRules';

const rulesOf = (name: string): StyleXRules[string] => [
  [name, { ltr: `.${name}{color:red}` }, 3000],
];

/** Lets a loader of the bundler save the rules of a module. */
function save(id: string, rules: StyleXRules[string], buildInfo: Record<string, unknown> = {}) {
  const context = {
    getNativeBuildContext: () => ({
      framework: 'rspack',
      loaderContext: { _module: { buildInfo } },
    }),
  } as unknown as Partial<UnpluginBuildContext>;

  saveModuleRules(context, id, rules);

  return { buildInfo };
}

function restore(modules: Parameters<typeof restoreModuleRules>[0], rules: StyleXRules = {}) {
  restoreModuleRules(modules, rules);

  return rules;
}

/** The data of a good module, after a change of its text. */
function damaged(change: (text: string) => unknown) {
  const { buildInfo } = save('/damaged.js', rulesOf('x1'));

  return {
    buildInfo: Object.fromEntries(
      Object.entries(buildInfo).map(([key, value]) => [key, change(String(value))])
    ),
  };
}

describe('the rules in the cache of the bundler', () => {
  test.each(['/a.js', '/a.vue?vue&type=script', '\0virtual', '/a "b"\n{c}.js', 'C:\\a\\b.js'])(
    'come back for the module %j',
    id => {
      expect(restore([save(id, rulesOf('x1'))])).toEqual({ [id]: rulesOf('x1') });
    }
  );

  test('keep a constant that JSON does not have', () => {
    const constant: StyleXRules[string] = [
      ['x1', { constKey: 'x1', constVal: Infinity, ltr: '' }, 0],
    ];

    expect(restore([save('/a.js', constant)])).toEqual({
      '/a.js': [['x1', { constKey: 'x1', constVal: 'Infinity', ltr: '' }, 0]],
    });
  });

  test('do not replace the rules of a module that this build compiled', () => {
    const parse = vi.spyOn(JSON, 'parse');
    const rules = restore([save('/a.js', rulesOf('x1'))], { '/a.js': rulesOf('x2') });
    const parsed = parse.mock.calls.map(([text]) => text);

    parse.mockRestore();

    expect(rules).toEqual({ '/a.js': rulesOf('x2') });
    // A large project has many rules, and each rebuild asks for all of them.
    expect(parsed.join('\n')).not.toContain('color:red');
  });

  // In watch mode, Rspack can keep the old data if the only change is a deleted key.
  test('are empty for a module that lost its styles', () => {
    const { buildInfo } = save('/a.js', rulesOf('x1'));
    const keys = Object.keys(buildInfo);

    save('/a.js', [], buildInfo);

    expect(Object.keys(buildInfo)).toEqual(keys);
    expect(Object.values(restore([{ buildInfo }])).flat()).toEqual([]);
  });

  test('add nothing to a module with no styles', () => {
    expect(save('/a.js', [])).toEqual({ buildInfo: {} });
  });

  // A cache is a file on the disk, so its data can be anything.
  test('do not stop the build if an entry is not correct', () => {
    const good = save('/good.js', rulesOf('x2'));

    expect(
      restore([
        damaged(text => text.slice(0, -5)),
        damaged(text => text.slice(0, 5)),
        damaged(text => text.replace(/\n.*/, '\nnull')),
        damaged(text => text.replace(/\n.*/, '\n{"a":1}')),
        damaged(text => text.replace(/\n.*/, '\n[null]')),
        damaged(text => text.replace(/\n.*/, '\n[["x1"]]')),
        damaged(text => text.replace(/^[^\n]*/, '1')),
        damaged(() => ''),
        damaged(() => 'null'),
        damaged(() => null),
        damaged(() => ({ resourcePath: '/a.js', stylexRules: rulesOf('x1') })),
        // The format of a different plugin, and the one before 0.20.4.
        { buildInfo: { [BUILD_INFO_STYLEX_KEY]: { stylexRules: rulesOf('x1') } } },
        { buildInfo: { [BUILD_INFO_STYLEX_KEY]: JSON.stringify(['/old.js', rulesOf('x1')]) } },
        { buildInfo: undefined },
        {},
        good,
      ])
    ).toEqual({ '/good.js': rulesOf('x2') });
  });
});
