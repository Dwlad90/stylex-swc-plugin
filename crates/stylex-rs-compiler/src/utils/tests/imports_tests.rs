// Tests for the import list of a module.
// Source: crates/stylex-rs-compiler/src/utils/imports.rs

use std::{fmt::Write, path::Path};

use crate::read_imports;

/// Reads the list the way the addon does: parse by file name, strip, collect.
fn imports_of_file(path: &str, code: &str) -> Vec<String> {
  match read_imports(Path::new(path), code.to_owned()) {
    Ok(imports) => imports,
    Err(error) => panic!("the test source must parse: {error:?}"),
  }
}

fn imports_of(code: &str) -> Vec<String> {
  imports_of_file("page.tsx", code)
}

const NO_IMPORTS: [&str; 0] = [];

#[test]
fn has_each_form_of_a_static_import() {
  let imports = imports_of(
    r#"
      import a from './default';
      import * as b from './namespace';
      import { c, d as e } from './named';
      import f from '@scope/package/sub';
      import data from './data.json' with { type: 'json' };
      import './side-effect.css';
      use(a, b, c, e, f, data);
    "#,
  );

  assert_eq!(
    imports,
    [
      "./default",
      "./namespace",
      "./named",
      "@scope/package/sub",
      "./data.json",
      "./side-effect.css",
    ]
  );
}

/// A bundler or a data file can make such a chain, and each operand is one level
/// of the tree.
#[test]
fn has_an_import_at_the_deep_end_of_a_long_chain() {
  let operands = " + 'a'".repeat(8_000);

  assert_eq!(
    imports_of(&format!("use(import('./deep'){operands});")),
    ["./deep"]
  );
}

#[test]
fn has_each_form_of_a_re_export() {
  let imports = imports_of(
    r#"
      export { a } from './named';
      export { default as b } from './default';
      export * from './all';
      export * as c from './namespace';
    "#,
  );

  assert_eq!(imports, ["./named", "./default", "./all", "./namespace"]);
}

#[test]
fn does_not_have_an_export_of_a_local_binding() {
  let imports = imports_of("const a = './not-an-import'; export { a }; export default a;");

  assert_eq!(imports, NO_IMPORTS);
}

#[test]
fn does_not_have_an_explicit_type_import_or_export() {
  let code = r#"
    import type { A } from './type-import';
    import type * as B from './type-namespace';
    export type { C } from './type-export';
    export type * from './type-export-all';
    type D = import('./type-query').D;
    let e: typeof import('./typeof-query');
    declare module './ambient' { export { F } from './inside-ambient'; }
  "#;

  assert_eq!(imports_of(code), NO_IMPORTS);
}

#[test]
fn does_not_have_an_import_that_only_types_use() {
  let imports = imports_of(
    r#"
      import { Props } from './props';
      import { type Inline } from './inline-type';
      import { Unused } from './unused';
      import { type Kind, value } from './mixed';
      export const read = (props: Props, inline: Inline, kind: Kind) => value;
    "#,
  );

  assert_eq!(imports, ["./mixed"]);
}

#[test]
fn has_an_unused_import_of_a_javascript_file() {
  let code = "import { unused } from './unused';";

  assert_eq!(imports_of_file("page.js", code), ["./unused"]);
  assert_eq!(imports_of_file("page.ts", code), NO_IMPORTS);
}

#[test]
fn has_a_dynamic_import_with_a_literal_specifier() {
  let imports = imports_of(
    r#"
      import('./string');
      import(`./template`);
      import(('./parentheses'));
      import('./assertion' as string);
      import('./options', { with: { type: 'json' } });
      import(/* webpackChunkName: "chunk" */ './comment');
      import('./\u0065scape');
    "#,
  );

  assert_eq!(
    imports,
    [
      "./string",
      "./template",
      "./parentheses",
      "./assertion",
      "./options",
      "./comment",
      "./escape",
    ]
  );
}

#[test]
fn has_a_dynamic_import_in_each_position() {
  let imports = imports_of(
    r#"
      const page = dynamic(() => import('./argument'), { ssr: false });
      class Loader { static page = import('./class-field'); async load() { await import('./method'); } }
      function late(page = import('./default-parameter')) { return import('./then').then(m => m.a); }
      export default () => <Page load={() => import('./jsx')}>{import('./child')}</Page>;
    "#,
  );

  assert_eq!(
    imports,
    [
      "./argument",
      "./class-field",
      "./method",
      "./default-parameter",
      "./then",
      "./jsx",
      "./child",
    ]
  );
}

#[test]
fn does_not_have_a_dynamic_import_with_a_computed_specifier() {
  let imports = imports_of(
    r#"
      const name = './constant';
      import(name);
      import(`./pages/${name}`);
      import('./joined/' + name);
      import(name ? name : './part/' + name);
      import(1);
    "#,
  );

  assert_eq!(imports, NO_IMPORTS);
}

#[test]
fn has_an_import_inside_a_computed_specifier() {
  let imports = imports_of("import((await import('./routes')).home);");

  assert_eq!(imports, ["./routes"]);
}

#[test]
fn does_not_have_text_that_only_looks_like_an_import() {
  let imports = imports_of(
    r#"
      // import './comment';
      const text = "import './string'";
      loader.import('./method');
      import.meta.resolve('./meta');
    "#,
  );

  assert_eq!(imports, NO_IMPORTS);
}

// The strip changes the TypeScript form to a `require` call.
#[test]
fn has_a_require_call_with_a_literal_specifier() {
  let imports = imports_of(
    "import a = require('./equals'); a(require('./call'), require(`./template`), require(('./paren')));
     try { require('./optional'); } catch {}",
  );

  assert_eq!(
    imports,
    ["./equals", "./call", "./template", "./paren", "./optional"]
  );
}

/// The modules in a bundled file have a `require` of their own, whose specifiers name no file.
#[test]
fn does_not_have_a_call_of_a_local_require() {
  for code in [
    "use(function (require, module) { module.exports = require('./inner'); });",
    "import { createRequire } from 'x'; const require = createRequire(here); use(require('./made'));",
    "function require(path) { return path; } use(require('./own'));",
    "use(a.require('./member'), require.resolve('./path'), new require('./new'), require());",
    "use(require(name), require(...['./spread']), require(1));",
  ] {
    let imports = imports_of(code);

    assert!(
      imports.iter().all(|import| import == "x"),
      "{code}: {imports:?}"
    );
  }
}

#[test]
fn has_each_literal_that_a_condition_can_select() {
  let imports = imports_of(
    r#"
      import(dark ? './dark' : './light');
      import(a ? './a' : b ? './b' : name);
      import((a, b) ? (`./c`) : ('./d'));
      import(name || './or');
      import(name ?? './nullish');
      import(a && './and');
      require(server ? './server' : './client');
    "#,
  );

  assert_eq!(
    imports,
    [
      "./dark",
      "./light",
      "./a",
      "./b",
      "./c",
      "./d",
      "./or",
      "./nullish",
      "./and",
      "./server",
      "./client",
    ]
  );
}

#[test]
fn does_not_have_the_test_of_a_condition_or_a_part_of_a_path() {
  let imports = imports_of(
    "import('./test' === name ? a : b); import('./part/' + name); import(`./part/${name}`);
     import(f('./argument')); import(['./item'][0]);",
  );

  assert_eq!(imports, NO_IMPORTS);
}

/// Generated code can select one of many modules.
#[test]
fn has_each_literal_of_a_long_condition() {
  let condition: String = (0..500)
    .map(|index| format!("a === {index} ? './{index}' : "))
    .collect();

  assert_eq!(
    imports_of(&format!("import({condition}'./last');")).len(),
    501
  );
}

#[test]
fn has_a_repeated_specifier_one_time_at_its_first_position() {
  let imports = imports_of(
    r#"
      import { a } from './a';
      import { b } from './b';
      import { c } from './a';
      export * from './b';
      export const load = () => import('./a');
      use(a, b, c);
    "#,
  );

  assert_eq!(imports, ["./a", "./b"]);
}

#[test]
fn keeps_a_specifier_as_the_source_states_it() {
  let imports = imports_of(
    r#"import ''; import './a?query#hash'; import 'https://example.com/a.js'; import './ñ/日本/🎨';"#,
  );

  assert_eq!(
    imports,
    [
      "",
      "./a?query#hash",
      "https://example.com/a.js",
      "./ñ/日本/🎨"
    ]
  );
}

#[test]
fn does_not_have_a_specifier_with_a_lone_surrogate() {
  let imports = imports_of(r"import './\uD800'; import './valid';");

  assert_eq!(imports, ["./valid"]);
}

#[test]
fn reads_a_script_and_an_empty_file() {
  assert_eq!(
    imports_of_file("page.cjs", "module.exports = () => import('./lazy');"),
    ["./lazy"]
  );
  assert_eq!(imports_of(""), NO_IMPORTS);
}

#[test]
fn reads_a_module_with_many_imports() {
  const COUNT: usize = 20_000;

  let mut code = String::new();
  for index in 0..COUNT {
    let _ = writeln!(code, "import './static-{index}'; import('./lazy-{index}');");
  }

  let imports = imports_of(&code);

  assert_eq!(imports.len(), COUNT * 2);
  assert_eq!(imports.first().map(String::as_str), Some("./static-0"));
  assert_eq!(imports.last().map(String::as_str), Some("./lazy-19999"));
}

#[test]
fn reads_the_syntax_of_each_extension() {
  let generic_arrow = "import './a'; const same = <T>(value: T) => value;";
  let element = "import './a'; const page = <p>text</p>;";

  for path in ["page.ts", "page.mts", "page.cts", "/dir/PAGE.TS"] {
    assert_eq!(imports_of_file(path, generic_arrow), ["./a"], "{path}");
  }
  for path in [
    "page.tsx", "page.js", "page.jsx", "page.mjs", "page.cjs", "page",
  ] {
    assert_eq!(imports_of_file(path, element), ["./a"], "{path}");
  }
}

#[test]
fn names_the_file_in_a_syntax_error() {
  let message = match read_imports(Path::new("dir/page.ts"), "import {".to_owned()) {
    Ok(imports) => panic!("the source has a syntax error, but gives {imports:?}"),
    Err(error) => error.reason,
  };

  assert!(
    message.starts_with("Failed to parse file `dir/page.ts`: "),
    "{message}"
  );
}
