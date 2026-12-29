import type { Plugin } from 'vite';
import { expect, test } from 'vitest';

import { addStylesheetReporter } from '../src/utils/stylesheetReport';

const reporter: Plugin = { name: 'reporter' };

test('puts the reporter immediately after the CSS plugin of Vite', () => {
  const plugins: Plugin[] = [{ name: 'vite:css-post' }, { name: 'last' }];

  addStylesheetReporter(plugins, reporter);

  expect(plugins.map(({ name }) => name)).toEqual(['vite:css-post', 'reporter', 'last']);
});

// At a different position the reporter would break the stylesheet, so there is no report.
test('adds no reporter if Vite has no such plugin', () => {
  const plugins: Plugin[] = [{ name: 'first' }];

  addStylesheetReporter(plugins, reporter);

  expect(plugins).toEqual([{ name: 'first' }]);
});
