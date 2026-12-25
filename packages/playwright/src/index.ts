import { defineConfig, devices, expect as baseExpect, test as base } from '@playwright/test';
import type {
  MatcherReturnType,
  Page,
  PageAssertionsToHaveScreenshotOptions,
} from '@playwright/test';

const snapshotDir = process.env.SNAPSHOT_DIR || 'visual-tests/.playwright-snapshots';

const DEFAULT_PORT = 3000;

/**
 * Reads `PORT`, falling back to `defaultPort`.
 *
 * A bare `+process.env.PORT` turns any non-numeric value into `NaN`, which then
 * propagates silently into `baseURL` as `http://localhost:NaN` and into the web
 * server's port. Every visual test then fails to connect, with nothing pointing
 * at the environment as the cause.
 *
 * Exported because every app config overrides `baseURL` and `webServer.port`
 * with its own `PORT` reading — each app listens on a different default — so a
 * guard applied only to this module's own constant would never run for any real
 * consumer. `defaultPort` is what lets those configs keep their own default
 * while sharing the validation.
 */
export function resolvePort(defaultPort: number = DEFAULT_PORT): number {
  const raw = process.env.PORT;
  if (raw === undefined || raw === '') return defaultPort;

  // Lower bound is 1, not 0: port 0 is "pick any free port", which the OS
  // resolves inside the web server while `baseURL` stays pinned to
  // `http://localhost:0`. That is exactly the silent mismatch this guard
  // exists to prevent.
  const port = Number(raw);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(`Invalid PORT environment variable: ${JSON.stringify(raw)}`);
  }

  return port;
}

const PORT = resolvePort();

const isCI = !!process.env.CI;
const shouldUpdateSnapshots =
  process.env.PLAYWRIGHT_UPDATE_SNAPSHOTS === 'true' ||
  process.env.PLAYWRIGHT_UPDATE_SNAPSHOTS === '1';

/**
 * Exported separately from the config below because `defineConfig` widens
 * `webServer` to `TestConfigWebServer | TestConfigWebServer[]`. Consumers that
 * spread it off the default export are therefore spreading a possible array,
 * which yields numeric index keys rather than the server options. Spreading
 * this value instead keeps the narrow object type.
 */
export const webServer = {
  command: 'pnpm run serve',
  port: PORT,
  reuseExistingServer: !isCI,
  timeout: 30000, // 30 seconds
};

export default defineConfig({
  testDir: './visual-tests',
  outputDir: 'visual-tests/test-results',
  timeout: 5000,
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  workers: isCI ? 1 : undefined,
  reporter: [
    ['html', { outputFolder: 'visual-tests/playwright-report', open: 'never' }],
    ['list', { printSteps: true }],
  ],
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: isCI ? 'on-first-retry' : 'on',
    screenshot: isCI ? 'only-on-failure' : 'on',
  },
  projects: [
    {
      name: 'Chrome Desktop',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1920, height: 1080 },
      },
    },
    {
      // Playwright runs an iPhone in WebKit. The name is part of the snapshot file names.
      name: 'WebKit Mobile',
      use: {
        ...devices['iPhone 15 Pro Max'],
      },
    },
  ],
  webServer,
  expect: {
    toHaveScreenshot: {
      maxDiffPixelRatio: 0,
      threshold: 0,
      pathTemplate: `${snapshotDir}/{platform}/{testFilePath}_{projectName}_{arg}{ext}`,
    },
  },
  updateSnapshots: shouldUpdateSnapshots ? 'all' : isCI ? 'none' : 'missing',
});

export const test = base.extend<{
  screenshotOptions: PageAssertionsToHaveScreenshotOptions;
}>({
  // Starts a new browser for each test. In a shared WebKit, the box shadows of a page can
  // differ by one or two color steps after a different page. The comparison permits no
  // difference, so the result of a test would depend on the tests before it.
  // `newContext` has no options here, because Playwright adds the `use` options.
  // The fixture has its own time limit, so that a slow start of the browser does not
  // use the time of the test.
  context: [
    async ({ playwright, browserName }, use) => {
      const browser = await playwright[browserName].launch();

      try {
        const context = await browser.newContext();

        await use(context);
        // Playwright saves the trace here. `browser.close()` alone does not save it.
        await context.close();
      } finally {
        await browser.close();
      }
    },
    { scope: 'test', timeout: 30000 },
  ],
  // oxlint-disable-next-line no-empty-pattern
  screenshotOptions: async ({}, use) => {
    const options: PageAssertionsToHaveScreenshotOptions = {
      fullPage: true,
      animations: 'disabled',
      maxDiffPixelRatio: 0,
      threshold: 0,
    };

    await use(options);
  },
});

/**
 * The number of captures after which WebKit draws a page in its final form.
 *
 * In a new WebKit, a large blur in the first one or two captures of a page can differ from
 * all later captures by some color steps. Time alone does not correct this.
 * `toHaveScreenshot` stops when two captures are the same, so it can stop at two early ones.
 */
const EARLY_WEBKIT_CAPTURES = 2;

/** A locator has no context. A JavaScript test has no type check. */
const isPage = (value: unknown): value is Page =>
  typeof value === 'object' &&
  value !== null &&
  'context' in value &&
  typeof value.context === 'function';

/**
 * The `expect` of Playwright, with a screenshot comparison that starts at the final picture.
 * The comparison is for a page, not for a locator, and has no `.not`. As in Playwright, the
 * name can be absent, and the options are then the first argument.
 */
export const expect = baseExpect.extend({
  async toHaveScreenshot(
    page: Page,
    nameOrOptions?: string | string[] | PageAssertionsToHaveScreenshotOptions,
    optionsAfterName?: PageAssertionsToHaveScreenshotOptions
  ): Promise<MatcherReturnType> {
    if (!isPage(page)) {
      throw new TypeError('toHaveScreenshot needs a page, not a locator or a different value.');
    }

    const hasName = typeof nameOrOptions === 'string' || Array.isArray(nameOrOptions);
    const options = hasName ? optionsAfterName : nameOrOptions;

    if (page.context().browser()?.browserType().name() === 'webkit') {
      for (let capture = 0; capture < EARLY_WEBKIT_CAPTURES; capture++) {
        await page.screenshot({
          fullPage: options?.fullPage,
          animations: options?.animations,
          // The default of `toHaveScreenshot`.
          scale: options?.scale ?? 'css',
        });
      }
    }

    const comparison = baseExpect(page);

    // This throws if the picture is different, with the report of Playwright.
    await (hasName
      ? comparison.toHaveScreenshot(nameOrOptions, options)
      : comparison.toHaveScreenshot(options));

    return { pass: true, message: () => 'The page is equal to its visual snapshot' };
  },
});
