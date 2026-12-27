/** Reads a stylesheet as a list of rules, so that two builds can be compared. */

import { transform } from 'lightningcss';
import { parse } from 'postcss';
import type { AtRule, ChildNode, Container, Rule } from 'postcss';

const isBlock = (node: ChildNode): node is AtRule | Rule =>
  node.type === 'atrule' || node.type === 'rule';

/** The text before the block of a rule. Equivalent selectors give the same text. */
const headOf = (node: AtRule | Rule): string =>
  node.type === 'rule'
    ? // The Lightning CSS of Next.js writes `(*.name)` for `(.name)`.
      node.selectors
        .map(selector => selector.replace('(*.', '(.'))
        .sort()
        .join()
    : `@${node.name} ${node.params}`.trim();

function rulesIn(container: Container, parents: readonly string[] = []): string[] {
  return (container.nodes ?? []).filter(isBlock).flatMap(node => {
    const heads = parents.concat(headOf(node));
    const declarations = (node.nodes ?? []).filter(child => !isBlock(child));
    const nested = node.nodes === undefined ? [] : rulesIn(node, heads);

    return declarations.length === 0 && nested.length > 0
      ? nested
      : [`${heads.join(' > ')} { ${declarations.map(String).join('; ')} }`].concat(nested);
  });
}

/**
 * The rules of a stylesheet, in their order.
 *
 * The minifier of the webpack build is cssnano, and the one of Turbopack is
 * Lightning CSS. They write the same value in different forms, such as `blue` and
 * `#00f`. Lightning CSS thus runs on both sheets here. It keeps the order of two
 * rules that can apply to one element.
 *
 * It also removes a value that a later one replaces, and the second one of two equal
 * rules. This function cannot show such a difference, so a test must look for it in
 * the text of the sheet.
 */
export function rulesOf(css: string): string[] {
  const { code } = transform({
    filename: 'sheet.css',
    code: Buffer.from(css),
    minify: true,
  });

  return rulesIn(parse(code.toString()));
}

/** The names of the cascade layers, from the weakest one to the strongest one. */
export function layersOf(css: string): string[] {
  const names = new Set<string>();

  parse(css).walkAtRules('layer', ({ params }) => {
    for (const name of params.split(',')) {
      names.add(name.trim());
    }
  });

  return [...names];
}
