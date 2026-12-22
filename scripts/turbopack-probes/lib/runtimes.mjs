/**
 * The two processes that Turbopack can run a loader in.
 *
 * `strategy` is the value of `experimental.turbopackPluginRuntimeStrategy`.
 * Next.js changes `workerThreads` back to `childProcesses` on Node.js 24.13.1
 * and later, and prints only a warning. `forceWorkerThreads` skips that change.
 * The carrier loader also reports the runtime that it sees, so a silent change makes a
 * check fail.
 */
export const RUNTIMES = {
  childProcesses: { strategy: 'childProcesses', observed: 'process' },
  workerThreads: { strategy: 'forceWorkerThreads', observed: 'thread' },
};
