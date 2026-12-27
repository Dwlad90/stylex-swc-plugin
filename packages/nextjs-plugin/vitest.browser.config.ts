import { defineConfig } from 'vitest/config';

/** The tests that need the browsers of Playwright. `pnpm test` does not run them. */
export default defineConfig({
  test: {
    environment: 'node',
    include: ['__tests__/browser/**/*.test.ts'],
    // Each test runs a dev server and a browser.
    maxConcurrency: 3,
  },
});
