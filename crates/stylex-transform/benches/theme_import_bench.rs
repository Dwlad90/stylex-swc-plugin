//! What an import of variables costs, by the number of imported names.
//!
//! With the `commonJS` module resolution, the compiler finds the token file on the disk. The
//! path of that file is in the hash of each variable name. With `haste`, the name comes from
//! the import, and the compiler reads nothing. So the `haste` legs are the control: they have
//! the same module and no search.
//!
//! The corpus of `crates/stylex-rs-compiler/benchmark` uses `haste` for each fixture, so it
//! cannot show this cost. To compare two revisions, run this file on each:
//!
//! ```text
//! cargo bench -p stylex_transform --bench theme_import_bench
//! ```
//!
//! Each leg checks that the variables are in the rules. A module whose import finds no file
//! stops early, and would look fast.

// The allocator of the published addon.
use swc_malloc as _;

use std::{
  hint::black_box,
  path::{Path, PathBuf},
  rc::Rc,
};

use criterion::{BatchSize, Criterion, criterion_group, criterion_main};
use stylex_structures::stylex_options::ModuleResolution;
use stylex_transform::StyleXTransform;
use swc_core::{
  common::{
    FileName, GLOBALS, Globals, SourceMap, comments::SingleThreadedComments, input::StringInput,
  },
  ecma::{
    ast::{EsVersion, Program},
    parser::{Parser, Syntax, TsSyntax, lexer::Lexer},
    visit::visit_mut_pass,
  },
};

/// The number of imported names of one token file.
const NAME_COUNTS: [usize; 4] = [0, 1, 3, 12];

/// The fixtures of the corpus. `tokens.stylex.js` is a real file there.
fn fixture_dir() -> PathBuf {
  Path::new(env!("CARGO_MANIFEST_DIR")).join("../stylex-rs-compiler/benchmark/perf_fixtures")
}

/// A module that reads `count` groups of variables from one file, two times each.
fn source(count: usize) -> String {
  let names = (0..count).map(|index| format!("group{index}"));
  let import = match count {
    0 => String::new(),
    _ => format!(
      "import {{ {} }} from './tokens.stylex';\n",
      names.clone().collect::<Vec<_>>().join(", ")
    ),
  };
  let namespaces = names
    .map(|name| format!("  {name}: {{ color: {name}.accent, borderColor: {name}.surface }},\n"))
    .collect::<String>();

  format!(
    "import * as stylex from '@stylexjs/stylex';\n{import}\
     export const styles = stylex.create({{\n  root: {{ color: 'red' }},\n{namespaces}}});\n"
  )
}

fn parse(source: String) -> (Program, Rc<SingleThreadedComments>) {
  let file = SourceMap::default().new_source_file(FileName::Anon.into(), source);
  let comments = SingleThreadedComments::default();
  let mut parser = Parser::new_from(Lexer::new(
    Syntax::Typescript(TsSyntax::default()),
    EsVersion::EsNext,
    StringInput::from(&*file),
    Some(&comments),
  ));

  match parser.parse_program() {
    Ok(program) => (program, Rc::new(comments)),
    Err(error) => panic!("the fixture must parse: {error:?}"),
  }
}

/// Transforms the module, and gives the number of its rules that read a variable.
fn transform(
  program: Program,
  comments: &Rc<SingleThreadedComments>,
  resolution: ModuleResolution,
) -> usize {
  let mut stylex = StyleXTransform::test(Rc::clone(comments))
    .with_filename(FileName::Real(fixture_dir().join("page.js")))
    .with_unstable_module_resolution(resolution)
    .with_dev(false)
    .with_debug(false)
    .build();

  black_box(program.apply(&mut visit_mut_pass(&mut stylex)));

  stylex
    .state
    .metadata()
    .values()
    .flatten()
    .filter(|rule| rule.get_css().contains("var(--"))
    .count()
}

fn theme_import_benchmark(c: &mut Criterion) {
  GLOBALS.set(&Globals::default(), || {
    let mut group = c.benchmark_group("ThemeImport");
    let root_dir = fixture_dir().to_string_lossy().into_owned();
    let resolutions = [
      ("commonJS", ModuleResolution::common_js(Some(root_dir))),
      ("haste", ModuleResolution::haste(None)),
    ];

    for count in NAME_COUNTS {
      let (program, comments) = parse(source(count));

      for (label, resolution) in &resolutions {
        assert_eq!(
          transform(program.clone(), &comments, resolution.clone()),
          count * 2,
          "each variable of the {label} leg with {count} names must be in a rule"
        );

        group.bench_function(format!("{label}/{count}"), |b| {
          b.iter_batched(
            || (program.clone(), resolution.clone()),
            |(program, resolution)| transform(program, &comments, resolution),
            BatchSize::SmallInput,
          )
        });
      }
    }

    group.finish();
  });
}

criterion_group!(benches, theme_import_benchmark);
criterion_main!(benches);
