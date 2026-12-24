/**
 * Reads the probe comments of a fixture module. They stand in for the StyleX
 * compile, because the probes test Next.js and not the compiler.
 *
 * - `// probe-data: <name>` is the data of the module.
 * - `// probe-throws` makes the graph carrier loader fail when it reads the module.
 */
export const readDirectives = source => ({
  data: /^\/\/ probe-data: (\S+)$/m.exec(source)?.[1],
  throws: /^\/\/ probe-throws$/m.test(source),
});
