/**
 * The source text of the speed fixture: one App Router application and one
 * workspace package. The text is the same for each way to extract the CSS. The
 * files that select a way are in `setup.mjs`.
 */

/** The root layout. Like the token files, it has no marker. */
const LAYOUTS = 1;

/** The files `tokens.stylex.ts` and `breakpoints.stylex.ts`, which each component imports. */
export const MIN_TOKEN_FILES = 2;
export const MAX_TOKEN_FILES = 1_000;

/** One route file and the components that only this route uses. */
const MODULES_PER_ROUTE = 101;

export const MIN_MODULES = 10;
/** The markers from this index are for edits, so no module can have one of them. */
const FIRST_EDIT = 100_000;
export const MAX_MODULES = 90_000;

/** Each component that is not a leaf renders this number of components. */
const CHILDREN = 4;

/** The part of the leaves that comes from the workspace package. */
const PACKAGE_SHARE = 0.15;

/**
 * The part of the leaves that is client components. A leaf has no children, so
 * this directive does not make other components client components.
 */
const CLIENT_SHARE = 0.5;

const COLORS = 24;
const SPACES = 12;
const BREAKPOINTS = { small: 640, medium: 960, large: 1280 };

const range = (length, item) => Array.from({ length }, (_, index) => item(index));

/** Mulberry32: a small generator that gives the same numbers for the same seed. */
function createRandom(seed) {
  let state = seed;

  const next = () => {
    state = (state + 0x6d2b79f5) | 0;

    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);

    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;

    return ((mixed ^ (mixed >>> 14)) >>> 0) / 2 ** 32;
  };

  const below = limit => Math.floor(next() * limit);

  return {
    chance: share => next() < share,
    below,
    pick: items => items[below(items.length)],
  };
}

/**
 * The value of the `order` property that only this module has. It shows if the
 * rules of the module are in a sheet. The last digit is not zero, so a CSS
 * minifier cannot write the number in another form, such as `1e6`.
 */
const markerOf = index => 1_000_001 + index * 10;

/** The marker that an edit writes. Each number gives a new one. */
export const editMarkerOf = number => markerOf(FIRST_EDIT + number);

/** Returns the markers that no rule of the sheet has. */
export function missingMarkers(css, markers) {
  const found = new Set(
    [...css.matchAll(/[{;\s]order:\s*(\d+)/g)].map(([, marker]) => Number(marker))
  );

  return markers.filter(marker => !found.has(marker));
}

const tokens = `import * as stylex from '@stylexjs/stylex';

export const colors = stylex.defineVars({
${range(COLORS, index => `  color${index}: 'hsl(${index * 15} 60% 40%)',`).join('\n')}
});

export const spaces = stylex.defineVars({
${range(SPACES, index => `  space${index}: '${(index + 1) * 2}px',`).join('\n')}
});
`;

const breakpoints = `import * as stylex from '@stylexjs/stylex';

export const breakpoints = stylex.defineConsts({
${Object.entries(BREAKPOINTS)
  .map(([name, width]) => `  ${name}: '@media (min-width: ${width}px)',`)
  .join('\n')}
});
`;

/**
 * One more token file, which only some components import. A large application has many of
 * them, and the carrier setup reads each one again after a style edit.
 */
const palette = index => `import * as stylex from '@stylexjs/stylex';

export const palette = stylex.defineVars({
  main: 'hsl(${index % 360} 50% 50%)',
});
`;

const paletteName = index => `palette-${String(index).padStart(4, '0')}`;

const layout = `import './stylex.css';
import * as stylex from '@stylexjs/stylex';
import type { ReactNode } from 'react';

import { colors } from '@speed/ui/tokens.stylex';

const styles = stylex.create({
  body: { color: colors.color0, margin: 0 },
});

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body {...stylex.props(styles.body)}>{children}</body>
    </html>
  );
}
`;

/**
 * The styles of one component. All values except the marker come from short
 * lists, so many modules make the same atomic rule, as in a real application.
 */
function styleText(marker, random, hasPalette) {
  const color = () => `colors.color${random.below(COLORS)}`;
  const space = () => `spaces.space${random.below(SPACES)}`;
  const breakpoint = () => `[breakpoints.${random.pick(Object.keys(BREAKPOINTS))}]`;

  return `const styles = stylex.create({
  root: {
    order: ${marker},
    display: '${random.pick(['flex', 'grid', 'block'])}',
    backgroundColor: {
      default: ${color()},
      ':hover': ${color()},
      ':active': ${color()},
      '@media (prefers-color-scheme: dark)': ${color()},
    },
    padding: {
      default: ${space()},
      ${breakpoint()}: ${space()},
    },
    borderRadius: ${random.pick([2, 4, 8, 16])},
  },
  label: {
    color: { default: ${color()}, ':focus-visible': ${color()} },
    fontSize: { default: ${random.pick([12, 14, 16])}, ${breakpoint()}: ${random.pick([18, 20, 24])} },
    fontWeight: ${random.pick([400, 500, 700])},
    marginBlock: ${space()},${hasPalette ? '\n    outlineColor: palette.main,' : ''}
  },
});
`;
}

/** What each text module imports. It has no StyleX and no import. */
const format = `export const upperFirst = (text: string): string =>
  text.charAt(0).toUpperCase() + text.slice(1);
`;

/**
 * The text of one component, in a module that does not use StyleX. The import is
 * important: the plugin must find what such a module imports, and that takes time.
 */
const textModule = name => `import { upperFirst } from './format';

export const text = upperFirst('${name}');
`;

/** The import of the tokens: from the package, or beside a module of the package. */
const tokenImports = from => `import { breakpoints } from '${from}/breakpoints.stylex';
import { colors, spaces } from '${from}/tokens.stylex';
`;

function componentText(
  { id, name, marker, isClient, inPackage, children, palette, isEdited },
  random
) {
  const from = inPackage ? '.' : '@speed/ui';
  const paletteImport =
    palette === undefined ? '' : `import { palette } from '${from}/${palette}.stylex';\n`;
  const imports = children.map(child =>
    child.inPackage
      ? `import { ${child.name} } from '@speed/ui/${child.id}';`
      : `import { ${child.name} } from './${child.id}';`
  );

  return `${isClient ? "'use client';\n\n" : ''}import * as stylex from '@stylexjs/stylex';
${isClient ? "import { useState } from 'react';\n" : ''}
${tokenImports(from)}${paletteImport}${imports.map(line => `${line}\n`).join('')}import { text } from './${id}.text';

${styleText(marker, random, palette !== undefined)}
type Props = { readonly title?: string };

export function ${name}({ title = text }: Props) {
${isClient ? '  const [count, setCount] = useState<number>(0);\n\n' : ''}  return (
    <div data-marker={${marker}}${isEdited ? ' data-logic="0"' : ''} {...stylex.props(styles.root)}>
      ${
        isClient
          ? '<button onClick={() => setCount(count + 1)} {...stylex.props(styles.label)}>{title} {count}</button>'
          : '<span {...stylex.props(styles.label)}>{title}</span>'
      }
${children.map(child => `      <${child.name} />\n`).join('')}    </div>
  );
}
`;
}

const pageText = ({ marker, root }) => `import * as stylex from '@stylexjs/stylex';

import { ${root.name} } from '../../components/${root.id}';

const styles = stylex.create({
  main: { order: ${marker}, display: 'grid' },
});

export default function Page() {
  return (
    <main data-marker={${marker}} {...stylex.props(styles.main)}>
      <${root.name} />
    </main>
  );
}
`;

/** The path of a component, without the extension. */
const componentPath = ({ id, inPackage }) =>
  `${inPackage ? 'packages/ui/src' : 'app/components'}/${id}`;

/**
 * Makes the tree of one route. The children of component `i` are the components
 * from `4i + 1` to `4i + 4`, so each component has one parent.
 *
 * The last component is always a leaf. It is a client component of the
 * application, so each route has a component that the edit test can change.
 */
function createComponents(markers, firstId, random) {
  const components = markers.map((marker, index) => {
    const id = `c-${String(firstId + index).padStart(5, '0')}`;
    const isLast = index === markers.length - 1;
    const isLeaf = index * CHILDREN + 1 >= markers.length;

    return {
      id,
      name: id.replace('c-', 'Component'),
      marker,
      isClient: isLast || (isLeaf && random.chance(CLIENT_SHARE)),
      inPackage: !isLast && isLeaf && random.chance(PACKAGE_SHARE),
    };
  });

  for (const [index, component] of components.entries()) {
    component.children = components.slice(index * CHILDREN + 1, (index + 1) * CHILDREN + 1);
  }

  return components;
}

/**
 * Makes the application.
 *
 * `routes` has the path of each route and the markers that its page shows.
 * `edited` is a client component of the first route.
 *
 * @param {{ modules: number, seed: number, tokenFiles?: number }} options `modules` is the
 *   exact number of modules that use StyleX, and `tokenFiles` is how many of them only have
 *   tokens.
 */
export function createApplication({ modules, seed, tokenFiles = MIN_TOKEN_FILES }) {
  if (!Number.isInteger(modules) || modules < MIN_MODULES || modules > MAX_MODULES) {
    throw new Error(
      `The number of modules must be an integer from ${MIN_MODULES} to ${MAX_MODULES}. Got ${modules}.`
    );
  }

  const random = createRandom(seed);
  const routeModules = modules - LAYOUTS - tokenFiles;
  const routeCount = Math.ceil(routeModules / MODULES_PER_ROUTE);
  const palettes = range(tokenFiles - MIN_TOKEN_FILES, paletteName);

  // Each route has a page, and each palette needs a component that imports it.
  if (routeModules - routeCount < Math.max(1, palettes.length)) {
    throw new Error(`${modules} modules are not enough for ${tokenFiles} token files.`);
  }

  const files = {
    'app/app/layout.tsx': layout,
    'packages/ui/src/tokens.stylex.ts': tokens,
    'packages/ui/src/breakpoints.stylex.ts': breakpoints,
    'app/components/format.ts': format,
    'packages/ui/src/format.ts': format,
    ...Object.fromEntries(
      palettes.map((name, index) => [`packages/ui/src/${name}.stylex.ts`, palette(index)])
    ),
  };
  const markers = range(routeModules, markerOf);
  let edited;
  let componentCount = 0;

  const routes = range(routeCount, index => {
    // An equal share for each route, so that no route has only a page.
    const start = Math.floor((index * routeModules) / routeCount);
    const end = Math.floor(((index + 1) * routeModules) / routeCount);
    const routeMarkers = markers.slice(start, end);
    const [pageMarker, ...componentMarkers] = routeMarkers;
    const components = createComponents(componentMarkers, start + 1, random);
    const name = `route-${String(index).padStart(3, '0')}`;

    files[`app/app/${name}/page.tsx`] = pageText({ marker: pageMarker, root: components[0] });
    const last = components.at(-1);

    edited ??= { file: `${componentPath(last)}.tsx`, marker: last.marker };

    for (const component of components) {
      const path = componentPath(component);

      // With no palette, the name is absent.
      component.palette = palettes[componentCount % palettes.length];
      component.isEdited = component.marker === edited.marker;
      componentCount += 1;
      files[`${path}.tsx`] = componentText(component, random);
      files[`${path}.text.ts`] = textModule(component.name);
    }

    return { path: `/${name}`, markers: routeMarkers };
  });

  return { files, routes, edited };
}

/** Changes the marker of a component: in its style, and in the attribute that shows it. */
export function editModule(text, marker, newMarker) {
  if (!text.includes(String(marker))) {
    throw new Error(`The module does not have the marker ${marker}.`);
  }

  return text.replaceAll(String(marker), String(newMarker));
}

const LOGIC = /data-logic="\d+"/;

/** Changes the code of the edited component, and none of its styles. */
export function editLogic(text, number) {
  if (!LOGIC.test(text)) {
    throw new Error('The module does not have the attribute data-logic.');
  }

  return text.replace(LOGIC, `data-logic="${number}"`);
}
