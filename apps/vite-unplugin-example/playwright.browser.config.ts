import { defineConfig, devices } from '@playwright/test';

/** The tests of the dev server. `playwright.config.ts` has the visual tests of the build. */
export default defineConfig({
  testDir: './browser-tests',
  outputDir: 'browser-tests/test-results',
  timeout: 60_000,
  expect: { timeout: 15_000 },
  forbidOnly: !!process.env.CI,
  // Each test runs a dev server and a browser.
  workers: 3,
  reporter: 'list',
  projects: [
    { name: 'chromium', use: devices['Desktop Chrome'] },
    { name: 'firefox', use: devices['Desktop Firefox'] },
    { name: 'webkit', use: devices['Desktop Safari'] },
  ],
});
