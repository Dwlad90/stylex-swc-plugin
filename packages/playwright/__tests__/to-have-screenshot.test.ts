import type { Page, PageAssertionsToHaveScreenshotOptions } from '@playwright/test';
import { beforeEach, describe, expect, test, vi } from 'vitest';

import { expect as pageExpect } from '../src/index';

type Matcher = (target: unknown, ...args: unknown[]) => Promise<unknown>;

/** The comparison of Playwright, which works only in its own test runner. */
const compare = vi.hoisted(() => vi.fn<(...args: unknown[]) => Promise<void>>());

vi.mock('@playwright/test', async importOriginal => ({
  ...(await importOriginal<typeof import('@playwright/test')>()),
  expect: Object.assign(() => ({ toHaveScreenshot: compare }), {
    extend: (matchers: { toHaveScreenshot: Matcher }) => (target: unknown) => ({
      toHaveScreenshot: (...args: unknown[]) => matchers.toHaveScreenshot(target, ...args),
    }),
  }),
}));

/** The function under test. It also takes a value that is not a page, as in JavaScript. */
const visualExpect = pageExpect as (target: unknown) => ReturnType<typeof pageExpect<Page>>;

beforeEach(() => {
  compare.mockReset().mockResolvedValue();
});

const screenshot = vi.fn();

/** A stand-in for a page in the browser with this name. */
function pageIn(browser: string): unknown {
  screenshot.mockReset();

  return {
    context: () => ({ browser: () => ({ browserType: () => ({ name: () => browser }) }) }),
    screenshot,
  };
}

const OPTIONS: PageAssertionsToHaveScreenshotOptions = {
  fullPage: true,
  animations: 'disabled',
  scale: 'device',
};

describe('toHaveScreenshot', () => {
  test('gives the options to the early captures of WebKit, with and without a name', async () => {
    const page = pageIn('webkit');

    await visualExpect(page).toHaveScreenshot('page.png', OPTIONS);
    await visualExpect(page).toHaveScreenshot(OPTIONS);

    expect(screenshot.mock.calls).toEqual([[OPTIONS], [OPTIONS], [OPTIONS], [OPTIONS]]);
    expect(compare.mock.calls).toEqual([['page.png', OPTIONS], [OPTIONS]]);
  });

  test('accepts a name of more than one part, and no argument', async () => {
    const page = pageIn('webkit');

    await visualExpect(page).toHaveScreenshot(['button', 'hover.png'], OPTIONS);
    await visualExpect(page).toHaveScreenshot();

    expect(screenshot.mock.calls[0]).toEqual([OPTIONS]);
    expect(screenshot).toHaveBeenLastCalledWith({ scale: 'css' });
    expect(compare.mock.calls[0]).toEqual([['button', 'hover.png'], OPTIONS]);
  });

  test('makes no early capture in a different browser', async () => {
    await visualExpect(pageIn('chromium')).toHaveScreenshot('page.png', OPTIONS);

    expect(screenshot).not.toHaveBeenCalled();
    expect(compare).toHaveBeenCalledExactlyOnceWith('page.png', OPTIONS);
  });

  test('gives the error of a picture that is different', async () => {
    compare.mockRejectedValue(new Error('12 pixels are different'));

    await expect(visualExpect(pageIn('webkit')).toHaveScreenshot('page.png')).rejects.toThrow(
      '12 pixels are different'
    );
  });

  // A locator has no `context`, and the error of JavaScript would not say what to do.
  test.each<unknown>([{ page: () => undefined }, {}, null, undefined, 'page'])(
    'refuses %o, which is not a page',
    async target => {
      await expect(visualExpect(target).toHaveScreenshot('page.png')).rejects.toThrow(
        'toHaveScreenshot needs a page, not a locator or a different value.'
      );
      expect(compare).not.toHaveBeenCalled();
    }
  );
});
