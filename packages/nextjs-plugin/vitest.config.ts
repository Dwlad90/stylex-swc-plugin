import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    // `vitest.browser.config.ts` runs the tests that need a browser.
    exclude: ['**/node_modules/**', '**/dist/**', '__tests__/browser/**'],
  },
});
