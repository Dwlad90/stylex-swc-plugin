/**
 * Makes a stand-in for the loader context of Turbopack. A test gives only the members that
 * the loader must use, and each other one gives an error that names it.
 */
export const loaderContext = <Context extends object>(members: Partial<Context>): Context =>
  new Proxy(members, {
    get: (target, name, receiver): unknown => {
      if (!(name in target)) {
        throw new Error(`The test gives no "${String(name)}" to the loader.`);
      }

      return Reflect.get(target, name, receiver);
    },
  }) as Context;
