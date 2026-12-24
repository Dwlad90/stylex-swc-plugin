/** The fixture project of the ledger transport probe. */

import path from 'node:path';
import { pathToFileURL } from 'node:url';

import { loadersDir } from './lib/workspace.mjs';

export const MANY_MODULES = 200;

const moduleName = index => `many-${String(index).padStart(3, '0')}`;
const manyNames = Array.from({ length: MANY_MODULES }, (_, index) => moduleName(index));

/** The module that the probe edits. The label shows when the edit arrives. */
export const EDITED_FILE = 'modules/edited.js';
export const editedModule = ({ data, label }) =>
  `// probe-data: ${data}\nexport const label = ${JSON.stringify(label)};\n`;

/** The data of the modules that each route adds to the ledger. */
export const HOME_DATA = ['home-label', 'home-page', 'layout'];
export const MANY_DATA = ['many-page', ...manyNames];

export const ledgerFiles = settings => ({
  'next.config.mjs': `import { ledgerConfig } from ${JSON.stringify(
    pathToFileURL(path.join(loadersDir(settings.root), 'ledger-config.mjs')).href
  )};
export default ledgerConfig(${JSON.stringify(settings, null, 2)});
`,
  'carrier.css': '.carrier-own-rule { color: red; }\n',
  'app/layout.js': `import '../carrier.css';
// probe-data: layout
export default function Layout({ children }) {
  return <html><body>{children}</body></html>;
}
`,
  'app/page.js': `import { Label } from '../modules/label.js';
// probe-data: home-page
export default function Page() { return <Label />; }
`,
  'modules/label.js': `'use client';
import { label } from './edited.js';
// probe-data: home-label
export function Label() { return <p id="label">{label}</p>; }
`,
  [EDITED_FILE]: editedModule({ data: 'edit-0', label: 'label-0' }),
  'app/many/page.js': `${manyNames
    .map((name, index) => `import { value as v${index} } from '../../modules/many/${name}.js';`)
    .join('\n')}
// probe-data: many-page
export default function Page() { return [${manyNames.map((_, index) => `v${index}`).join(', ')}].length; }
`,
  ...Object.fromEntries(
    manyNames.map(name => [
      `modules/many/${name}.js`,
      `// probe-data: ${name}\nexport const value = ${JSON.stringify(name)};\n`,
    ])
  ),
});
