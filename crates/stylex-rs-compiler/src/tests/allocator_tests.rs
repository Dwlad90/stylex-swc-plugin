//! The allocator of every target this package publishes, checked against the
//! manifests.
//!
//! `swc_malloc` chooses one for six of the eight targets `napi.targets` lists.
//! It declines every musl target at once, so a musl target is the one that can
//! ship the system allocator with nobody deciding that. The difference is not
//! small: the paired release gate read the musl artifact 1.13-1.53x slower than
//! the previous release while every glibc artifact read 0.33-0.82x faster.
//!
//! So `lib.rs` names the musl targets it answers for, and this holds that list
//! against the list the package publishes. A musl target in one and not the
//! other fails here, which is the point: mimalloc once segfaulted on ARM64 musl
//! (microsoft/mimalloc#556, fixed in v2.0.5), so a new musl target is a decision
//! to make rather than a line to copy.
//!
//! The check lives in this crate because the allocator does: `lib.rs` declares
//! it, this manifest depends on it, and this package's `napi.targets` says which
//! targets receive it.

use std::{
  collections::BTreeSet,
  fs,
  path::{Path, PathBuf},
};

use serde_json::Value;

/// This crate's directory, which holds every file the checks below read.
fn crate_dir() -> PathBuf {
  Path::new(env!("CARGO_MANIFEST_DIR")).to_path_buf()
}

/// Reads one file of this crate as text.
fn crate_file(relative: &str) -> String {
  let path = crate_dir().join(relative);

  match fs::read_to_string(&path) {
    Ok(source) => source,
    Err(error) => panic!("{} is not readable: {error}", path.display()),
  }
}

/// The `target_arch` values of every musl `#[global_allocator]` in `source`.
///
/// Read off the attribute rather than from a list beside it. The attribute is
/// what the compiler obeys, and a list beside it is a second place to forget.
///
/// A `#[cfg(...)]` may take one line or several, because rustfmt splits a
/// predicate wider than its attribute limit. The reader joins the lines until
/// the parentheses close. A predicate that never closes answers nothing, and
/// the check that reads the real file would then fail rather than pass on a
/// list it could not see.
fn musl_arches_declared_in(source: &str) -> BTreeSet<String> {
  let mut found = BTreeSet::new();
  let mut state = ReaderState::Idle;

  for line in source.lines() {
    let line = line.trim();

    // The arms are in order of precedence: an open predicate takes each line,
    // even a `#[cfg(` line.
    state = match (state, line.strip_prefix("#[cfg(")) {
      // Inside a split predicate, each line is a part of it.
      (ReaderState::Open { mut text, depth }, _) => {
        text.push_str(line);
        ReaderState::from_depth(text, depth + paren_balance(line))
      },
      // The `(` of `#[cfg(` is outside `rest`, so it counts as one.
      (_, Some(rest)) => ReaderState::from_depth(rest.to_string(), 1 + paren_balance(rest)),
      (ReaderState::Closed(cfg), None) if line == "#[global_allocator]" => {
        // A negation reverses what it names, and this reader does not track
        // which names sit inside one. So a predicate with any negation answers
        // nothing, and the check that reads the real file then fails.
        if cfg.contains(r#"target_env = "musl""#) && !has_negation(&cfg) {
          found.extend(arches_in(&cfg));
        }
        ReaderState::Idle
      },
      // A comment, a blank line or another attribute sits between attributes
      // without separating them.
      (kept, None) if line.is_empty() || line.starts_with("//") || line.starts_with("#[") => kept,
      // Anything else ends the run, so a `cfg` on unrelated code cannot reach
      // an allocator further down the file.
      _ => ReaderState::Idle,
    };
  }

  found
}

/// Where the reader is in a run of attributes.
enum ReaderState {
  /// No `cfg` waits for an allocator.
  Idle,
  /// A `cfg` split over several lines: its text so far, and how many of its
  /// parentheses are not yet closed.
  Open { text: String, depth: isize },
  /// A complete `cfg`, which the next `#[global_allocator]` can take.
  Closed(String),
}

impl ReaderState {
  /// The predicate `text`, closed when none of its parentheses stay open.
  fn from_depth(text: String, depth: isize) -> Self {
    if depth <= 0 {
      Self::Closed(text)
    } else {
      Self::Open { text, depth }
    }
  }
}

/// Whether a `cfg` predicate holds a `not(...)`. Rust accepts white space
/// between `not` and its parenthesis, so the check ignores white space.
fn has_negation(predicate: &str) -> bool {
  predicate
    .chars()
    .filter(|character| !character.is_whitespace())
    .collect::<String>()
    .contains("not(")
}

/// The opening parentheses of `text` less its closing ones.
fn paren_balance(text: &str) -> isize {
  text.chars().fold(0, |balance, character| match character {
    '(' => balance + 1,
    ')' => balance - 1,
    _ => balance,
  })
}

/// Every `target_arch = "..."` value in one `cfg` predicate.
fn arches_in(predicate: &str) -> Vec<String> {
  let mut found = Vec::new();
  let mut rest = predicate;

  while let Some(start) = rest.find(r#"target_arch = ""#) {
    rest = &rest[start + r#"target_arch = ""#.len()..];
    match rest.find('"') {
      Some(end) => {
        found.push(rest[..end].to_string());
        rest = &rest[end + 1..];
      },
      None => break,
    }
  }

  found
}

/// The targets `napi.targets` lists, in the order the manifest writes them.
///
/// Parsed rather than scanned, so the answer follows the manifest and not the
/// way the manifest is written. A list this reader cannot find is a failure
/// rather than an empty answer: an empty answer agrees with a `lib.rs` that
/// declares nothing, which is the one reading these checks must never give.
fn published_targets(manifest: &str) -> Vec<String> {
  let parsed: Value = match serde_json::from_str(manifest) {
    Ok(value) => value,
    Err(error) => panic!("package.json is not readable as JSON: {error}"),
  };

  match parsed.pointer("/napi/targets") {
    Some(Value::Array(targets)) => targets
      .iter()
      .filter_map(|target| target.as_str().map(str::to_string))
      .collect(),
    _ => panic!("package.json declares napi.targets as an array"),
  }
}

/// The `<arch>` of every published `<arch>-unknown-linux-musl` target.
fn published_musl_arches(manifest: &str) -> BTreeSet<String> {
  published_targets(manifest)
    .into_iter()
    .filter(|target| target.ends_with("-linux-musl"))
    .filter_map(|target| target.split('-').next().map(str::to_string))
    .collect()
}

#[test]
fn every_published_musl_target_declares_an_allocator() {
  let declared = musl_arches_declared_in(&crate_file("src/lib.rs"));
  let published = published_musl_arches(&crate_file("package.json"));

  assert_eq!(
    declared, published,
    "the musl targets `lib.rs` declares an allocator for must be the musl \
     targets `napi.targets` publishes"
  );
}

#[test]
fn the_manifest_takes_mimalloc_for_the_targets_lib_declares() {
  // The dependency and the declaration are two halves of one statement: a
  // `cfg` with no dependency does not compile, and a dependency with no `cfg`
  // links an allocator nothing chose.
  let manifest = crate_file("Cargo.toml");

  for arch in musl_arches_declared_in(&crate_file("src/lib.rs")) {
    // Split on the start of a table and not on the text "[target.". A split on
    // the text gives each part to the end of the file, so a dependency in a
    // later table would answer for this one.
    let section = manifest.split("\n[").find(|section| {
      section.starts_with("target.")
        && section.contains(r#"target_env = "musl""#)
        && section.contains(&format!(r#"target_arch = "{arch}""#))
    });

    let table = match section {
      Some(table) => table,
      None => panic!("Cargo.toml has no target table for musl {arch}"),
    };

    assert!(
      table.contains("mimalloc.workspace = true"),
      "the musl {arch} target table must depend on mimalloc"
    );
  }
}

#[test]
fn the_other_published_targets_keep_swc_malloc() {
  assert!(
    crate_file("src/lib.rs").contains("use swc_malloc as _;"),
    "the six targets `swc_malloc` answers for must still link it"
  );
}

mod reading_a_declaration {
  use super::musl_arches_declared_in;

  #[test]
  fn names_the_arch_of_a_musl_declaration() {
    let source = r#"
      #[cfg(all(target_os = "linux", target_env = "musl", target_arch = "x86_64"))]
      #[global_allocator]
      static A: mimalloc::MiMalloc = mimalloc::MiMalloc;
    "#;

    assert_eq!(
      musl_arches_declared_in(source),
      ["x86_64".to_string()].into()
    );
  }

  #[test]
  fn a_declaration_for_another_libc_is_not_a_musl_declaration() {
    let source = r#"
      #[cfg(all(target_os = "linux", target_env = "gnu", target_arch = "x86_64"))]
      #[global_allocator]
      static A: mimalloc::MiMalloc = mimalloc::MiMalloc;
    "#;

    assert!(musl_arches_declared_in(source).is_empty());
  }

  #[test]
  fn a_cfg_that_carries_no_allocator_is_not_read_as_one() {
    // The failure this reader is most prone to: a `cfg` elsewhere in the file
    // that happens to name musl.
    let source = r#"
      #[cfg(all(target_env = "musl", target_arch = "aarch64"))]
      fn only_on_musl() {}

      #[global_allocator]
      static A: mimalloc::MiMalloc = mimalloc::MiMalloc;
    "#;

    assert!(musl_arches_declared_in(source).is_empty());
  }

  #[test]
  fn a_comment_between_the_two_attributes_does_not_separate_them() {
    let source = r#"
      #[cfg(all(target_env = "musl", target_arch = "x86_64"))]
      // Why this target needs one.
      #[global_allocator]
      static A: mimalloc::MiMalloc = mimalloc::MiMalloc;
    "#;

    assert_eq!(
      musl_arches_declared_in(source),
      ["x86_64".to_string()].into()
    );
  }

  #[test]
  fn two_declarations_are_both_read() {
    let source = r#"
      #[cfg(all(target_env = "musl", target_arch = "x86_64"))]
      #[global_allocator]
      static A: mimalloc::MiMalloc = mimalloc::MiMalloc;

      #[cfg(all(target_env = "musl", target_arch = "aarch64"))]
      #[global_allocator]
      static B: mimalloc::MiMalloc = mimalloc::MiMalloc;
    "#;

    assert_eq!(
      musl_arches_declared_in(source),
      ["aarch64".to_string(), "x86_64".to_string()].into()
    );
  }

  #[test]
  fn one_cfg_naming_two_arches_is_read_as_both() {
    let source = r#"
      #[cfg(all(target_env = "musl", any(target_arch = "x86_64", target_arch = "aarch64")))]
      #[global_allocator]
      static A: mimalloc::MiMalloc = mimalloc::MiMalloc;
    "#;

    assert_eq!(
      musl_arches_declared_in(source),
      ["aarch64".to_string(), "x86_64".to_string()].into()
    );
  }

  #[test]
  fn a_cfg_that_rustfmt_split_over_several_lines_is_read() {
    // rustfmt splits a predicate that is wider than its attribute limit, so a
    // second musl arch is enough to put the `cfg` on several lines.
    let source = r#"
      #[cfg(all(
        target_env = "musl",
        any(target_arch = "x86_64", target_arch = "aarch64")
      ))]
      #[global_allocator]
      static A: mimalloc::MiMalloc = mimalloc::MiMalloc;
    "#;

    assert_eq!(
      musl_arches_declared_in(source),
      ["aarch64".to_string(), "x86_64".to_string()].into()
    );
  }

  #[test]
  fn a_cfg_whose_first_line_holds_only_the_opening_parenthesis_is_read() {
    // The `(` of `#[cfg(` is the only open parenthesis on the first line. A
    // reader that did not count it would close the predicate there, empty.
    let source = r#"
      #[cfg(
        all(target_env = "musl", target_arch = "x86_64")
      )]
      #[global_allocator]
      static A: mimalloc::MiMalloc = mimalloc::MiMalloc;
    "#;

    assert_eq!(
      musl_arches_declared_in(source),
      ["x86_64".to_string()].into()
    );
  }

  #[test]
  fn an_arch_inside_not_is_not_a_declared_arch() {
    // `not(...)` names the arch that does *not* get the allocator. A reader
    // that counted it would agree with a manifest that publishes the one
    // target this declaration leaves out.
    let source = r#"
      #[cfg(all(target_env = "musl", not(target_arch = "aarch64")))]
      #[global_allocator]
      static A: mimalloc::MiMalloc = mimalloc::MiMalloc;
    "#;

    assert!(musl_arches_declared_in(source).is_empty());
  }

  #[test]
  fn a_negation_with_a_space_before_its_parenthesis_is_still_a_negation() {
    // Rust accepts `not (...)`. A check for the text `not(` alone would miss
    // this form and read the arch as declared.
    let source = r#"
      #[cfg(all(target_env = "musl", not (target_arch = "aarch64")))]
      #[global_allocator]
      static A: mimalloc::MiMalloc = mimalloc::MiMalloc;
    "#;

    assert!(musl_arches_declared_in(source).is_empty());
  }

  #[test]
  fn a_libc_inside_not_is_not_a_musl_declaration() {
    // This `cfg` names every libc except musl, so it declares nothing for musl.
    let source = r#"
      #[cfg(all(not(target_env = "musl"), target_arch = "x86_64"))]
      #[global_allocator]
      static A: mimalloc::MiMalloc = mimalloc::MiMalloc;
    "#;

    assert!(musl_arches_declared_in(source).is_empty());
  }

  #[test]
  fn a_split_cfg_on_unrelated_code_does_not_reach_a_later_allocator() {
    let source = r#"
      #[cfg(all(
        target_env = "musl",
        target_arch = "aarch64"
      ))]
      fn only_on_musl() {}

      #[global_allocator]
      static A: mimalloc::MiMalloc = mimalloc::MiMalloc;
    "#;

    assert!(musl_arches_declared_in(source).is_empty());
  }

  #[test]
  fn a_cfg_line_inside_an_open_predicate_does_not_start_a_new_one() {
    // The open predicate takes each line until its parentheses close. A
    // reader that let a `#[cfg(` line start again would find an arch here.
    let source = "#[cfg(all(\n\
                  #[cfg(all(target_env = \"musl\", target_arch = \"x86_64\"))]\n\
                  #[global_allocator]\n\
                  static A: mimalloc::MiMalloc = mimalloc::MiMalloc;\n";

    assert!(musl_arches_declared_in(source).is_empty());
  }

  #[test]
  fn a_split_cfg_that_never_closes_names_no_arch() {
    // A source cut off inside the predicate. The reader must not read the
    // rest of the file as the predicate and find an arch in it.
    let source = "#[cfg(all(\n  target_env = \"musl\",\n#[global_allocator]\n\
                  // target_arch = \"x86_64\"\n";

    assert!(musl_arches_declared_in(source).is_empty());
  }

  #[test]
  fn a_split_cfg_far_longer_than_any_real_one_is_still_read() {
    let arches = ["x86_64", "aarch64", "riscv64", "powerpc64", "s390x"]
      .iter()
      .map(|arch| format!("    target_arch = \"{arch}\",\n"))
      .collect::<String>()
      .repeat(2_000);
    let source = format!(
      "#[cfg(all(\n  target_env = \"musl\",\n  any(\n{arches}  )\n))]\n\
       #[global_allocator]\nstatic A: mimalloc::MiMalloc = mimalloc::MiMalloc;\n"
    );

    assert_eq!(musl_arches_declared_in(&source).len(), 5);
  }

  #[test]
  fn a_source_that_declares_nothing_answers_nothing() {
    assert!(musl_arches_declared_in("").is_empty());
    assert!(musl_arches_declared_in("fn main() {}").is_empty());
  }

  #[test]
  fn an_allocator_with_no_cfg_at_all_names_no_arch() {
    let source = "#[global_allocator]\nstatic A: System = System;";

    assert!(musl_arches_declared_in(source).is_empty());
  }

  #[test]
  fn a_source_far_larger_than_this_crate_is_still_read() {
    let filler = "// a comment line that names nothing\n".repeat(50_000);
    let source = format!(
      "{filler}#[cfg(all(target_env = \"musl\", target_arch = \"x86_64\"))]\n\
       #[global_allocator]\nstatic A: mimalloc::MiMalloc = mimalloc::MiMalloc;\n{filler}"
    );

    assert_eq!(
      musl_arches_declared_in(&source),
      ["x86_64".to_string()].into()
    );
  }
}

mod reading_the_published_targets {
  use super::{published_musl_arches, published_targets};

  #[test]
  fn reads_every_target_of_a_multiline_array() {
    let manifest = r#"{
      "napi": {
        "binaryName": "rs-compiler",
        "targets": [
          "x86_64-unknown-linux-gnu",
          "x86_64-unknown-linux-musl"
        ]
      }
    }"#;

    assert_eq!(
      published_targets(manifest),
      vec![
        "x86_64-unknown-linux-gnu".to_string(),
        "x86_64-unknown-linux-musl".to_string()
      ]
    );
  }

  #[test]
  fn reads_an_array_written_on_one_line() {
    let manifest =
      r#"{ "napi": { "targets": ["aarch64-apple-darwin", "aarch64-unknown-linux-musl"] } }"#;

    assert_eq!(
      published_musl_arches(manifest),
      ["aarch64".to_string()].into()
    );
  }

  #[test]
  fn names_only_the_musl_targets() {
    let manifest =
      r#"{ "napi": { "targets": ["x86_64-pc-windows-msvc", "x86_64-unknown-linux-musl"] } }"#;

    assert_eq!(
      published_musl_arches(manifest),
      ["x86_64".to_string()].into()
    );
  }

  #[test]
  fn a_second_targets_key_elsewhere_in_the_manifest_is_not_the_published_list() {
    // The reader that scanned for the first `"targets"` answered from whichever
    // key came first in the file. A pointer names the one key that decides what
    // is published.
    let manifest = r#"{
      "browserslist": { "targets": ["aarch64-unknown-linux-musl"] },
      "napi": { "targets": ["x86_64-unknown-linux-musl"] }
    }"#;

    assert_eq!(
      published_musl_arches(manifest),
      ["x86_64".to_string()].into()
    );
  }

  #[test]
  fn a_target_name_holding_an_escape_is_read_as_the_name_it_spells() {
    // JSON may write any character as an escape. The scan compared the raw
    // bytes, so an escaped hyphen hid a musl target from a check whose whole
    // job is to find one.
    let manifest = r#"{ "napi": { "targets": ["x86_64\u002dunknown\u002dlinux\u002dmusl"] } }"#;

    assert_eq!(
      published_targets(manifest),
      vec!["x86_64-unknown-linux-musl".to_string()]
    );
    assert_eq!(
      published_musl_arches(manifest),
      ["x86_64".to_string()].into()
    );
  }

  #[test]
  fn a_comma_inside_a_target_name_does_not_split_it() {
    // What the scan got wrong: it cut the array on every comma, so a name
    // holding one became two names and neither was a target.
    let manifest = r#"{ "napi": { "targets": ["odd,name", "x86_64-unknown-linux-musl"] } }"#;

    assert_eq!(
      published_targets(manifest),
      vec![
        "odd,name".to_string(),
        "x86_64-unknown-linux-musl".to_string()
      ]
    );
  }

  #[test]
  fn an_entry_that_is_not_a_string_is_passed_over() {
    let manifest =
      r#"{ "napi": { "targets": [null, 7, { "name": "x" }, "x86_64-unknown-linux-musl"] } }"#;

    assert_eq!(
      published_targets(manifest),
      vec!["x86_64-unknown-linux-musl".to_string()]
    );
  }

  #[test]
  fn an_empty_array_publishes_no_musl_target() {
    let manifest = r#"{ "napi": { "targets": [] } }"#;

    assert!(published_targets(manifest).is_empty());
    assert!(published_musl_arches(manifest).is_empty());
  }

  #[test]
  fn a_manifest_far_larger_than_this_package_is_still_read() {
    let filler: Vec<String> = (0..20_000)
      .map(|index| format!(r#""key-{index}": "value-{index}""#))
      .collect();
    let manifest = format!(
      r#"{{ {}, "napi": {{ "targets": ["x86_64-unknown-linux-musl"] }} }}"#,
      filler.join(", ")
    );

    assert_eq!(
      published_musl_arches(&manifest),
      ["x86_64".to_string()].into()
    );
  }

  #[test]
  #[should_panic(expected = "package.json declares napi.targets as an array")]
  fn a_manifest_with_no_target_list_fails_rather_than_answers_nothing() {
    // An empty answer would agree with a `lib.rs` that declares nothing, so a
    // manifest this reader cannot read has to stop the test.
    published_targets(r#"{ "napi": { "binaryName": "rs-compiler" } }"#);
  }

  #[test]
  #[should_panic(expected = "package.json declares napi.targets as an array")]
  fn a_target_list_that_is_not_an_array_fails_as_well() {
    published_targets(r#"{ "napi": { "targets": "x86_64-unknown-linux-musl" } }"#);
  }

  #[test]
  #[should_panic(expected = "package.json declares napi.targets as an array")]
  fn a_manifest_with_no_napi_block_fails() {
    published_targets(r#"{ "name": "@stylexswc/rs-compiler" }"#);
  }

  #[test]
  #[should_panic(expected = "package.json is not readable as JSON")]
  fn an_unclosed_array_fails_as_well() {
    published_targets(r#"{ "napi": { "targets": ["x86_64-unknown-linux-musl" "#);
  }

  #[test]
  #[should_panic(expected = "package.json is not readable as JSON")]
  fn an_empty_manifest_fails() {
    published_targets("");
  }
}

/// Every criterion bench states which allocator it measures.
///
/// The shipped addon runs mimalloc, and a bench that links nothing measures the
/// system allocator instead. Rust links a dev-dependency only where a target
/// names it, so a manifest entry alone does nothing: the one line that makes
/// the allocator real is `use swc_malloc as _;` in the bench itself.
///
/// A bench may measure the system allocator, but it must say so. Write
/// `ALLOCATOR: system` with the reason in the bench, and this reader accepts
/// it. Silence is what this refuses.
///
/// The same module holds the companion rule: every bench must also check that
/// its subject produced the output it exists to time.
#[cfg(test)]
mod bench_allocator {
  use std::{fs, path::PathBuf};

  /// The `crates` directory that holds every crate of this workspace.
  fn crates_dir() -> PathBuf {
    match super::crate_dir().parent() {
      Some(parent) => parent.to_path_buf(),
      None => panic!("the crate directory has no parent"),
    }
  }

  /// Every crate directory of this workspace.
  ///
  /// Both readers below walk the same directory, and each held its own copy of
  /// this read. A copy that fails differently from its twin is how one reader
  /// starts answering for a workspace the other cannot see.
  ///
  /// A file beside the crates, such as a README, is dropped here. Both readers
  /// would ignore it anyway, but the count below leans on this answer, so the
  /// list holds what its name says it holds.
  fn crate_directories() -> Vec<PathBuf> {
    let entries = match fs::read_dir(crates_dir()) {
      Ok(entries) => entries,
      Err(error) => panic!("the crates directory is not readable: {error}"),
    };

    entries
      .flatten()
      .map(|entry| entry.path())
      .filter(|path| path.is_dir())
      .collect()
  }

  /// Every `benches/*.rs` file in the workspace, as (name, source).
  fn benches() -> Vec<(String, String)> {
    let mut found = Vec::new();

    for crate_directory in crate_directories() {
      let benches = crate_directory.join("benches");

      let files = match fs::read_dir(&benches) {
        Ok(files) => files,
        // A crate with no bench directory has no bench to answer for.
        Err(_) => continue,
      };

      for file in files.flatten() {
        let path = file.path();

        if path.extension().is_none_or(|extension| extension != "rs") {
          continue;
        }

        let name = path
          .strip_prefix(crates_dir())
          .unwrap_or(&path)
          .display()
          .to_string();

        match fs::read_to_string(&path) {
          Ok(source) => found.push((name, source)),
          Err(error) => panic!("{name} is not readable: {error}"),
        }
      }
    }

    found.sort();
    found
  }

  /// Whether a bench states the allocator it measures.
  ///
  /// The statement must start a line. The comment beside it names the same
  /// crate, so a bench that copied the comment and dropped the statement would
  /// answer yes to a plain search of the whole text.
  fn states_its_allocator(source: &str) -> bool {
    source
      .lines()
      .any(|line| line.trim_start() == "use swc_malloc as _;" || line.contains("ALLOCATOR: system"))
  }

  /// How many `[[bench]]` tables the crate manifests declare in total.
  fn declared_bench_count() -> usize {
    crate_directories()
      .into_iter()
      .map(
        |crate_directory| match fs::read_to_string(crate_directory.join("Cargo.toml")) {
          Ok(manifest) => manifest.matches("[[bench]]").count(),
          // A directory with no manifest declares no bench.
          Err(_) => 0,
        },
      )
      .sum()
  }

  #[test]
  fn every_bench_says_which_allocator_it_measures() {
    let silent: Vec<String> = benches()
      .into_iter()
      .filter(|(_, source)| !states_its_allocator(source))
      .map(|(name, _)| name)
      .collect();

    assert_eq!(
      silent,
      Vec::<String>::new(),
      "these benches measure the system allocator without saying so; add \
       `use swc_malloc as _;`, or write `ALLOCATOR: system` with the reason"
    );
  }

  #[test]
  fn the_reader_finds_every_bench_the_manifests_declare() {
    // A reader that finds nothing agrees with a workspace where every bench is
    // silent. The manifests say how many there should be, so a bench this
    // reader cannot reach -- one a `[[bench]]` table points outside `benches`,
    // for example -- fails here rather than going unchecked.
    let declared = declared_bench_count();

    // Both readers walk the same directory, so both give zero for a directory
    // they cannot find, and the comparison below would then pass while nothing
    // was measured. This holds the pair to a workspace that has benches.
    assert!(
      declared > 0,
      "no crate manifest declares a bench; the reader is looking in the wrong \
       place"
    );

    assert_eq!(benches().len(), declared);
  }

  #[test]
  fn a_bench_that_only_names_the_rule_does_not_state_it() {
    assert!(!states_its_allocator(
      "// Read about `use swc_malloc as _;` elsewhere.\n"
    ));
    assert!(!states_its_allocator("fn main() {}\n"));
    assert!(states_its_allocator("use swc_malloc as _;\n"));
    assert!(states_its_allocator("  use swc_malloc as _;\n"));
    assert!(states_its_allocator(
      "// ALLOCATOR: system -- measured on purpose.\n"
    ));
  }

  /// Whether a bench checks that its subject produced the output it times.
  ///
  /// A comment line is not a check, for the reason the allocator reader gives:
  /// the comment beside one names the same macro, so a bench that dropped the
  /// check and kept the comment would answer yes to a plain search. Anywhere
  /// else on a line counts, because a check reads well as the arm of a `match`
  /// as well as on its own line.
  ///
  /// A bench may time something no check can read. Write `ASSERTIONS: none`
  /// with the reason in the bench, and this reader accepts it. Silence is what
  /// this refuses.
  ///
  /// What this cannot see is *where* the check sits. A check inside `b.iter`
  /// adds to the measurement, and this reader accepts it the same as one
  /// outside. The rule for that is in `guidelines/PERFORMANCE.md` and is kept
  /// by review.
  ///
  /// Nor can it see *how many*. This is one answer for a whole file, so a
  /// measurement added beside a checked sibling passes on the sibling's check
  /// -- which is how a bench that timed 801 ps, no work at all, once sat in a
  /// file that checks its other measurements. What this holds is that a file
  /// checks something; that each measurement is checked is kept by review. A
  /// per-measurement reader was tried and dropped: only 16 of 36 named
  /// benchmarks repeat their id outside the `bench_function` call, so a reader
  /// keyed on the id would refuse measurements that are checked and accept a
  /// file that spells a name twice.
  fn asserts_what_it_measures(source: &str) -> bool {
    source.lines().any(|line| {
      let line = line.trim_start();

      if line.contains("ASSERTIONS: none") {
        return true;
      }

      !line.starts_with("//")
        && (line.contains("assert!(")
          || line.contains("assert_eq!(")
          || line.contains("assert_ne!("))
    })
  }

  #[test]
  fn every_bench_asserts_what_it_measures() {
    // A refusal, a deopt, a swallowed panic and a cache hit are all fast, so a
    // curve that flattens because the work stopped happening reads as a win.
    // Six files once carried 179 measurements and no check between them, and
    // three of those measurements were already timing nothing: two built an
    // empty value, and one was named for right-to-left flipping it never did.
    // Nothing reported any of the three. A person reading the numbers did.
    let silent: Vec<String> = benches()
      .into_iter()
      .filter(|(_, source)| !asserts_what_it_measures(source))
      .map(|(name, _)| name)
      .collect();

    assert_eq!(
      silent,
      Vec::<String>::new(),
      "these benches never check that their subject produced the output they \
       time; add an assertion outside `b.iter`, or write `ASSERTIONS: none` \
       with the reason"
    );
  }

  #[test]
  fn a_bench_that_only_names_an_assertion_does_not_make_one() {
    assert!(!asserts_what_it_measures(
      "// Every bench should assert!(...) something.\n"
    ));
    assert!(!asserts_what_it_measures(
      "/// Every bench should assert_eq!(...) something.\n"
    ));
    assert!(!asserts_what_it_measures("fn main() {}\n"));
    assert!(asserts_what_it_measures("assert!(parsed.is_ok());\n"));
    assert!(asserts_what_it_measures(
      "    assert_eq!(rules.len(), 3);\n"
    ));
    assert!(asserts_what_it_measures("  assert_ne!(out, input);\n"));
    assert!(asserts_what_it_measures(
      "// ASSERTIONS: none -- the subject returns no value to read.\n"
    ));
  }

  #[test]
  fn a_check_that_does_not_open_its_own_line_is_still_a_check() {
    // What the first reader got wrong: it wanted the macro at the start of a
    // line, and read a whole bench that checks its folds as checking nothing.
    assert!(asserts_what_it_measures(
      "      Some(expected) => assert_eq!(confident, expected),\n"
    ));
  }

  #[test]
  fn a_name_that_merely_holds_assert_is_not_an_assertion() {
    // `assert_the_rule` is a function name, not one of the three macros.
    assert!(!asserts_what_it_measures("assert_the_rule();\n"));
    assert!(!asserts_what_it_measures("asserted = true;\n"));
  }
}
