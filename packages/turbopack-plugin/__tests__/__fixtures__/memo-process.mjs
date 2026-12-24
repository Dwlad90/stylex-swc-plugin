// One of the processes that use the compile memo at the same time. It asks for
// each module, and sends how many times it compiled and which results were wrong.
import { once } from 'node:events';

import { memoizeCompile } from '../../dist/compile-memo.js';

const [stateDir, moduleCount] = process.argv.slice(2);

const codeOf = index => `module ${index}`;

/** Without this time, a process could finish before the next one asks for the module. */
const COMPILE_TIME_MS = 5;

let compiles = 0;

const requestFor = index => ({
  stateDir,
  file: `/project/m${index}.js`,
  inputs: 'source',
  dependenciesOf: () => Promise.resolve({ key: '', files: [] }),
  compile: () => {
    const end = Date.now() + COMPILE_TIME_MS;

    while (Date.now() < end);

    compiles += 1;

    return { code: codeOf(index), metadata: { stylex: [] } };
  },
});

const start = once(process, 'message');

process.send('ready');
await start;

const wrong = [];

for (let index = 0; index < Number(moduleCount); index += 1) {
  const { result } = await memoizeCompile(requestFor(index));

  if (result.code !== codeOf(index)) {
    wrong.push(index);
  }
}

process.send({ compiles, wrong });
process.disconnect();
