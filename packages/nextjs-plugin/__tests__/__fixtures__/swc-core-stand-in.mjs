// A preload script for Node.js. The compiler of the plugin gets this stand-in and not the
// real `@swc/core`, because a repository cannot build a `wasm` plugin in a test. The file of
// the "plugin" has a text that takes the place of the word MARK in each module.
import { readFileSync } from 'node:fs';
import Module from 'node:module';

const load = Module._load;

const transformSync = (code, { jsc }) => ({
  code: jsc.experimental.plugins.reduce(
    (text, [file]) => text.replaceAll('MARK', readFileSync(file, 'utf8')),
    code
  ),
});

Module._load = function loadStandIn(request, parent, ...rest) {
  return request === '@swc/core' && /stylex-rs-compiler/.test(parent?.filename)
    ? { version: '1.13.5', transformSync }
    : load.call(this, request, parent, ...rest);
};
