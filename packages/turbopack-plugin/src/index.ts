import { exportAsCommonJs } from '@stylexswc/plugin-shared/cjs-interop';

function StyleXTurbopackPlugin() {
  throw new Error(
    "@stylexswc/turbopack-plugin: Turbopack does not support webpack plugins, so this package has no plugin to call. Import '@stylexswc/nextjs-plugin/turbopack' in your Next.js config."
  );
}

export default StyleXTurbopackPlugin;

// Next.js reads the plugin with `require`, so `module.exports` must be the
// function itself. A bare write breaks the file when it is read as an ES
// module.
exportAsCommonJs(typeof module === 'undefined' ? undefined : module, StyleXTurbopackPlugin);
