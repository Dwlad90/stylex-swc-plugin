// Stands for the loader of MDX, which this package does not depend on. The imports go to
// the start of the module, and the other text is the content of a component.
module.exports = source => {
  const isImport = line => line.startsWith('import ');
  const lines = source.split('\n');

  return [
    ...lines.filter(isImport),
    'export default function MDXContent() { return <article>',
    ...lines.filter(line => !isImport(line)),
    '</article>; }',
  ].join('\n');
};
