// Stands for the StyleX runtime, which this package does not depend on. The
// result has the class name of each property.
export const props = (...styles) => ({
  className: Object.values(Object.assign({}, ...styles))
    .filter(value => typeof value === 'string')
    .join(' '),
});
