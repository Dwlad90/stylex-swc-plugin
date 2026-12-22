  // An at-rule from `defineConsts` used as a condition key reaches the
  // consuming module as its `var(--hash)` placeholder, and the compile step
  // prices it as one: 3000, the share of an attribute selector, where the
  // literal `@media` gets 200. Once the assembly knows the constant, the rule
  // sorts and is layered as the literal is. `haste` resolution names a module
  // by its file name alone, so no source has to exist on disk; the hashes it
  // gives differ from a `commonJS` build, so class names are compared as `.x`.
  describe('at-rule constants used as condition keys', () => {
    const rootDir = __dirname;
    const options = { dev: false, unstable_moduleResolution: { type: 'haste' as const, rootDir } };
    const transformFixtureRules = (filename: string, source: string) =>
      transform(path.join(rootDir, filename), source, options).metadata.stylex;
    const constants = transformFixtureRules(
      'constants.stylex.js',
      `
        import * as stylex from '@stylexjs/stylex';
        export const breakpoints = stylex.defineConsts({
          small: '@media (max-width: 600px)',
          medium: '@media (min-width: 601px) and (max-width: 1024px)',
          large: '@media (max-width: 1025px)',
        });
      `
    );
    const withoutHashes = (sheet: string) =>
      sheet.replace(/\.x[a-z0-9]+/g, '.x').replace(/--x[a-z0-9]+/g, '--x');

    test('an imported at-rule constant sorts like the at-rule it names', () => {
      const created = (condition: string) =>
        transformFixtureRules(
          'main.stylex.js',
          `
            import * as stylex from '@stylexjs/stylex';
            import { breakpoints } from 'constants.stylex.js';
            export const styles = stylex.create({
              overlay: {
                backgroundImage: {
                  default: null,
                  ':active': {
                    default: 'linear-gradient(red, red)',
                    ${condition}: 'none',
                  },
                  '[data-press="on"]': 'linear-gradient(blue, blue)',
                },
              },
            });
          `
        );
      const rules = (condition: string, config: ProcessStylexRulesConfig) =>
        withoutHashes(processStylexRules([...constants, ...created(condition)], config))
          .split('\n')
          .filter(line => line.includes('background-image') || line.startsWith('@layer'));

      // The compile step still prices the placeholder; only the assembly
      // corrects it.
      expect(
        created('[breakpoints.small]').map(([, style, priority]) => [style.ltr, priority])
      ).toContainEqual([
        expect.stringMatching(
          /^var\(--[a-z0-9]+\)\{\.x[a-z0-9]+\.x[a-z0-9]+:active\{background-image:none\}\}$/
        ),
        6170,
      ]);

      const configs = [{ useLayers: false, legacyDisableLayers: true }, { useLayers: true }] as const;
      for (const config of configs) {
        expect(rules('[breakpoints.small]', config)).toEqual(
          rules("'@media (max-width: 600px)'", config)
        );
      }
      expect(rules('[breakpoints.small]', configs[0])).toEqual([
        '.x:active{background-image:linear-gradient(red,red)}',
        '@media (max-width: 600px){.x.x:active{background-image:none}}',
        '.x[data-press="on"]{background-image:linear-gradient(blue,blue)}',
      ]);
      expect(rules('[breakpoints.small]', configs[1])).toEqual([
        '@layer priority1, priority2;',
        '@layer priority1{',
        '.x:active{background-image:linear-gradient(red,red)}',
        '@media (max-width: 600px){.x.x:active{background-image:none}}',
        '@layer priority2{',
        '.x[data-press="on"]{background-image:linear-gradient(blue,blue)}',
      ]);
      expect(divergences([[...constants, ...created('[breakpoints.small]')]], configs)).toEqual(
        []
      );
    });

    // Variable and theme rules count at-rules in their own fractional
    // priorities, below the placeholder's share, so the assembly keeps them.
    test('variable and theme rules under an imported at-rule constant keep their priorities', () => {
      const vars = transformFixtureRules(
        'themeVars.stylex.js',
        `
          import * as stylex from '@stylexjs/stylex';
          import { breakpoints } from 'constants.stylex.js';
          export const themeVars = stylex.defineVars({
            accent: {
              default: 'blue',
              [breakpoints.small]: 'red',
            },
          });
        `
      );
      const theme = transformFixtureRules(
        'main.stylex.js',
        `
          import * as stylex from '@stylexjs/stylex';
          import { breakpoints } from 'constants.stylex.js';
          import { themeVars } from 'themeVars.stylex.js';
          export const theme = stylex.createTheme(themeVars, {
            accent: { default: 'green', [breakpoints.small]: 'yellow' },
          });
        `
      );
      const rules = [...constants, ...vars, ...theme];
      const body = [
        ':root, .x{--x:blue;}',
        '@media (max-width: 600px){:root, .x{--x:red;}}',
        '.x.x, .x.x:root{--x:green;}',
        '@media (max-width: 600px){.x.x, .x.x:root{--x:yellow;}}',
      ];

      expect(withoutHashes(processStylexRules(rules, { useLayers: true }))).toBe(
        ['', '@layer priority1;', '@layer priority1{', ...body, '}'].join('\n')
      );
      expect(
        withoutHashes(processStylexRules(rules, { useLayers: false, legacyDisableLayers: true }))
      ).toBe(body.join('\n'));
      expect(
        divergences([rules], [{ useLayers: true }, { useLayers: false, legacyDisableLayers: true }])
      ).toEqual([]);
    });
  });

