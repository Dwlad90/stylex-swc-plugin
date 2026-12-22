/**
 * Reads the probe comments of a fixture module. They stand in for the StyleX
 * compile, because the probes test Next.js and not the compiler.
 *
 * - `// probe-data: <name>` is the data of the module.
 * - `// probe-throws: loader | module` is the place where the module fails.
 * - `// probe-reports: impure | pure` makes the data module report that it ran.
 */
export const readDirectives = source => ({
  data: /^\/\/ probe-data: (\S+)$/m.exec(source)?.[1],
  throws: /^\/\/ probe-throws: (\S+)$/m.exec(source)?.[1],
  reports: /^\/\/ probe-reports: (\S+)$/m.exec(source)?.[1],
});
