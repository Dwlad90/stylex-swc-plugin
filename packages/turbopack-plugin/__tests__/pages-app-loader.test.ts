import { runInNewContext } from 'node:vm';

import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

import pagesAppLoader from '../src/pages-app-loader';

const load = (source: string, sourceMap?: string): unknown[] => {
  const callback = vi.fn();

  pagesAppLoader.call({ callback }, source, sourceMap);

  return callback.mock.calls[0] ?? [];
};

interface Rule {
  cssText: string;
}

class ImportRule {
  constructor(public cssText: string) {}
}

/** One rule for each line of the text. */
const rulesIn = (text: string): Rule[] =>
  text
    .split('\n')
    .map(cssText => (cssText.startsWith('@import') ? new ImportRule(cssText) : { cssText }));

const ORIGIN = 'http://localhost';
const PATH = '/_next/static/a.css?v=1';

interface Answer {
  text: string;
  ok?: boolean;
  /** The time of the request, in ms. */
  delay?: number;
}

interface Page {
  /** The text of the stylesheet, or `null` if it is not loaded yet. */
  text: string | null;
  href?: string;
  /** Gives what the server has at each request, or throws if the server is not there. */
  answer: (request: number) => Answer;
  /**
   * Whether a replacement loads. With `never`, the page gives no event for it. With `late`,
   * it loads after the time limit.
   */
  loads?: boolean | 'never' | 'late';
}

/** Runs the added code in a page with one stylesheet, until the last check. */
async function open({ text, href = ORIGIN + PATH, answer, loads = true }: Page) {
  let links: Link[] = [];
  let mostLinks = 1;
  let requests = 0;
  let served = '';

  /** A stand-in for a `<link>`. */
  class Link {
    sheet: { cssRules: Rule[] } | null = null;
    readonly listeners: Record<string, () => void> = {};

    constructor(public href: string) {}

    get isConnected(): boolean {
      return links.includes(this);
    }

    cloneNode(): Link {
      return new Link(this.href);
    }

    setAttribute(_name: string, value: string): void {
      this.href = ORIGIN + value;
    }

    addEventListener(name: string, listener: () => void): void {
      this.listeners[name] = listener;
    }

    after(link: Link): void {
      links.splice(links.indexOf(this) + 1, 0, link);
      mostLinks = Math.max(mostLinks, links.length);
      link.sheet = loads === true ? { cssRules: rulesIn(served) } : null;

      if (loads !== 'never') {
        const delay = loads === 'late' ? 6000 : 50;

        setTimeout(() => link.listeners[loads ? 'load' : 'error']?.(), delay);
      }
    }

    remove(): void {
      links = links.filter(link => link !== this);
    }
  }

  const link = new Link(href);

  link.sheet = text === null ? null : { cssRules: rulesIn(text) };
  links.push(link);

  const parse = vi.fn();

  class Sheet {
    cssRules: Rule[] = [];

    replaceSync(css: string): void {
      parse();
      this.cssRules = rulesIn(css).filter(rule => !(rule instanceof ImportRule));
    }
  }

  runInNewContext(String(load('')[1]), {
    window: { location: { origin: ORIGIN } },
    document: { querySelectorAll: () => [...links] },
    CSSImportRule: ImportRule,
    CSSStyleSheet: Sheet,
    URL,
    setTimeout,
    clearTimeout,
    fetch: async () => {
      requests += 1;

      const { ok = true, delay = 0, text: body } = answer(requests);

      await new Promise(resolve => {
        setTimeout(resolve, delay);
      });
      served = body;

      return { ok, text: () => Promise.resolve(body) };
    },
  });
  await vi.runAllTimersAsync();

  return {
    requests,
    mostLinks,
    parses: parse.mock.calls.length,
    isFirstLink: links[0] === link,
    links: links.map(({ href: address, sheet }) => ({
      href: address,
      text: sheet?.cssRules.map(rule => rule.cssText).join('\n'),
    })),
  };
}

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe('the code that the loader adds to `_app`', () => {
  test('comes after the source of the user, which keeps its source map', () => {
    const [error, code, map] = load('const last = 1 // no semicolon', 'the map');

    expect(error).toBeNull();
    expect(String(code).startsWith('const last = 1 // no semicolon\n')).toBe(true);
    expect(map).toBe('the map');
  });

  test('does nothing on the server', () => {
    // A call of a function of the browser would throw here.
    expect(() => runInNewContext(String(load('')[1]), {})).not.toThrow();
  });

  test('replaces a stylesheet that has new rules, one time', async () => {
    const page = await open({ text: 'a', answer: () => ({ text: 'a\nb' }) });

    expect(page.links).toEqual([
      { href: expect.stringMatching(/\/_next\/static\/a\.css\?v=1&ts=\d+$/), text: 'a\nb' },
    ]);
    // The old link stays until the new one is loaded.
    expect(page.mostLinks).toBe(2);
    // The text is the same in the later checks, so its rules are not read again.
    expect(page).toMatchObject({ requests: 3, parses: 1 });
  });

  test('leaves one link with the last rules when each request is slow', async () => {
    const page = await open({
      text: '1',
      answer: request => ({ text: String(request + 1), delay: 2500 }),
    });

    expect(page.links.map(({ text }) => text)).toEqual(['4']);
    expect(page.mostLinks).toBe(2);
  });

  test('keeps the old stylesheet if the new one does not load, and tries again', async () => {
    const page = await open({ text: 'a', answer: () => ({ text: 'b' }), loads: false });

    expect(page.isFirstLink).toBe(true);
    expect(page.links).toHaveLength(1);
    expect(page.parses).toBe(3);
  });

  // Turbopack can remove the new link before it loads.
  test('keeps the old stylesheet and checks again if the new one gives no event', async () => {
    const page = await open({ text: 'a', answer: () => ({ text: 'b' }), loads: 'never' });

    expect(page.isFirstLink).toBe(true);
    expect(page.links).toHaveLength(1);
    expect(page).toMatchObject({ requests: 3, parses: 3, mostLinks: 2 });
  });

  // The replacement is not in the page at that time, so the old link must stay.
  test('keeps the old stylesheet if the new one loads after the limit', async () => {
    const page = await open({ text: 'a', answer: () => ({ text: 'b' }), loads: 'late' });

    expect(page.isFirstLink).toBe(true);
    expect(page.links).toHaveLength(1);
  });

  test.each<[string, string, Page['answer']]>([
    ['has the same rules', 'a', () => ({ text: 'a' })],
    ['has the same rules and an import', '@import "x";\na', () => ({ text: '@import "x";\na' })],
    ['is not found', 'a', () => ({ text: 'Not found', ok: false })],
    [
      'cannot be requested',
      'a',
      () => {
        throw new Error('offline');
      },
    ],
  ])('keeps a stylesheet that %s', async (_name, text, answer) => {
    expect(await open({ text, answer })).toMatchObject({
      requests: 3,
      mostLinks: 1,
      isFirstLink: true,
    });
  });

  test.each<[string, Partial<Page>]>([
    ['has a different origin', { href: 'https://cdn.test/_next/static/a.css' }],
    ['is not from Turbopack', { href: `${ORIGIN}/public.css` }],
    ['is not loaded yet', { text: null }],
  ])('does not request a stylesheet that %s', async (_name, page) => {
    expect(await open({ text: 'a', answer: () => ({ text: 'b' }), ...page })).toMatchObject({
      requests: 0,
      isFirstLink: true,
    });
  });
});
