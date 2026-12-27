//! `resolve_file_path` when more than one file can be the target of an import: an
//! import that names a different code extension than the file on the disk, an import
//! with no code extension, and an import that matches more than one alias.
//!
//! This is an integration test because the unit-test build of `resolve_path`
//! panics for an absent file, and the real build does not.

use std::{
  fs,
  path::PathBuf,
  sync::atomic::{AtomicUsize, Ordering},
};

use rustc_hash::FxHashMap;
use stylex_path_resolver::{package_json::PackageJsonExtended, resolvers::resolve_file_path};

fn temp_dir() -> PathBuf {
  static COUNT: AtomicUsize = AtomicUsize::new(0);

  let name = format!(
    "stylex-extensions-{}-{}",
    std::process::id(),
    COUNT.fetch_add(1, Ordering::Relaxed)
  );
  let directory = std::env::temp_dir().join(name);
  fs::create_dir_all(&directory).unwrap();
  directory
}

/// Writes `files` into a new project, and gives the path in the project of the file that
/// `import_path` finds from `page.js`. An alias target starts at the project directory, or
/// it is a `/ROOT/` path.
fn resolve_in_project(
  files: &[&str],
  import_path: &str,
  aliases: &[(&str, &[&str])],
) -> std::io::Result<String> {
  let root = temp_dir();

  for file in files {
    let path = root.join(file);
    fs::create_dir_all(path.parent().unwrap()).unwrap();
    fs::write(path, "").unwrap();
  }

  let aliases = aliases
    .iter()
    .map(|(alias, targets)| {
      let targets = targets
        .iter()
        .map(|target| match target.starts_with("/ROOT/") {
          true => target.to_string(),
          false => format!("{}/{target}", root.display()),
        })
        .collect();

      (alias.to_string(), targets)
    })
    .collect();

  let resolved = resolve_file_path(
    import_path,
    root.join("page.js").to_str().unwrap(),
    root.to_str().unwrap(),
    &aliases,
    Some(root.to_str().unwrap()),
    &mut FxHashMap::<String, PackageJsonExtended>::default(),
  )
  .map(|path| {
    // The module resolver gives the real path of a file.
    path
      .strip_prefix(&root)
      .or_else(|_| path.strip_prefix(root.canonicalize().unwrap()))
      .unwrap()
      .to_string_lossy()
      .replace('\\', "/")
  });

  fs::remove_dir_all(&root).unwrap();

  resolved
}

/// TypeScript code can name the output `t.stylex.js` of the file `t.stylex.ts`.
/// `@stylexjs/babel-plugin` finds the same files.
#[test]
fn finds_a_file_with_another_code_extension() {
  for (directory, aliases) in [
    ("./", &[][..]),
    ("@/", &[("@/*", &["*"][..])]),
    ("@/", &[("@/*", &["/ROOT/*"])]),
  ] {
    for (files, import, expected) in [
      (&["t.stylex.ts"][..], "t.stylex.js", "t.stylex.ts"),
      (&["t.stylex.tsx"], "t.stylex.js", "t.stylex.tsx"),
      (&["t.stylex.jsx"], "t.stylex.js", "t.stylex.jsx"),
      (&["t.stylex.mjs"], "t.stylex.js", "t.stylex.mjs"),
      (&["t.stylex.cjs"], "t.stylex.js", "t.stylex.cjs"),
      (&["t.stylex.js"], "t.stylex.ts", "t.stylex.js"),
      // The file with the exact name is first.
      (
        &["t.stylex.js", "t.stylex.ts"],
        "t.stylex.ts",
        "t.stylex.ts",
      ),
      (
        &["t.stylex.cjs", "t.stylex.tsx", "t.stylex.ts"],
        "t.stylex.js",
        "t.stylex.ts",
      ),
      (
        &["t.stylex.cjs", "t.stylex.jsx"],
        "t.stylex.mjs",
        "t.stylex.jsx",
      ),
    ] {
      let import_path = format!("{directory}{import}");

      assert_eq!(
        resolve_in_project(files, &import_path, aliases).unwrap(),
        expected,
        "{import_path} with {files:?} and {aliases:?}"
      );
    }
  }
}

/// The extension can be in the alias or in its target, and not in the import.
#[test]
fn finds_a_file_with_another_code_extension_than_the_alias() {
  for (alias, target, import_path) in [
    ("theme.stylex.js", "t.stylex.js", "theme.stylex.js"),
    ("@theme.stylex", "t.stylex.js", "@theme.stylex"),
    ("@/*.js", "*.js", "@/t.stylex.js"),
  ] {
    assert_eq!(
      resolve_in_project(&["t.stylex.ts"], import_path, &[(alias, &[target])]).unwrap(),
      "t.stylex.ts",
      "{import_path} with {alias}"
    );
  }
}

/// The first target of an alias wins, also if only the second one has the exact name.
#[test]
fn tries_each_extension_of_one_alias_target_before_the_next_target() {
  assert_eq!(
    resolve_in_project(
      &["a/t.stylex.ts", "b/t.stylex.js"],
      "@/t.stylex.js",
      &[("@/*", &["a/*", "b/*"])]
    )
    .unwrap(),
    "a/t.stylex.ts"
  );
}

/// The first alias that finds a file wins, as in `@stylexjs/babel-plugin`. The more exact
/// pattern has no priority.
#[test]
fn tries_the_aliases_in_the_order_of_the_user() {
  let files = &["a/olors.stylex.js", "b/colors.stylex.js", "c/t.stylex.js"];
  let short: (&str, &[&str]) = ("@/*", &["b/*"]);
  let long: (&str, &[&str]) = ("@/c*", &["a/*"]);
  let exact: (&str, &[&str]) = ("@/colors.stylex", &["c/t.stylex"]);

  for (aliases, expected) in [
    ([short, long, exact], "b/colors.stylex.js"),
    ([short, exact, long], "b/colors.stylex.js"),
    ([long, short, exact], "a/olors.stylex.js"),
    ([long, exact, short], "a/olors.stylex.js"),
    ([exact, short, long], "c/t.stylex.js"),
    ([exact, long, short], "c/t.stylex.js"),
  ] {
    assert_eq!(
      resolve_in_project(files, "@/colors.stylex", &aliases).unwrap(),
      expected,
      "{aliases:?}"
    );
  }
}

#[test]
fn tries_the_next_alias_if_the_first_one_finds_no_file() {
  assert_eq!(
    resolve_in_project(
      &["b/colors.stylex.js"],
      "@/colors.stylex",
      &[("@/c*", &["a/*"]), ("@/*", &["b/*"])]
    )
    .unwrap(),
    "b/colors.stylex.js"
  );
}

/// A large map must not lose the order. Each alias has a file, and only the first one is
/// the correct answer.
#[test]
fn keeps_the_order_of_many_aliases() {
  let count = 300;
  let import_path = format!("{}.stylex", "a".repeat(count));
  let patterns = (0..count)
    .map(|index| {
      (
        format!("{}*", "a".repeat(index)),
        format!("{index}/t.stylex"),
      )
    })
    .collect::<Vec<_>>();
  let files = (0..count)
    .map(|index| format!("{index}/t.stylex.js"))
    .collect::<Vec<_>>();
  let files = files.iter().map(String::as_str).collect::<Vec<_>>();
  let targets = patterns
    .iter()
    .map(|(_, target)| [target.as_str()])
    .collect::<Vec<_>>();
  let mut aliases = patterns
    .iter()
    .zip(&targets)
    .map(|((alias, _), target)| (alias.as_str(), target.as_slice()))
    .collect::<Vec<_>>();

  assert_eq!(
    resolve_in_project(&files, &import_path, &aliases).unwrap(),
    "0/t.stylex.js"
  );

  aliases.reverse();

  assert_eq!(
    resolve_in_project(&files, &import_path, &aliases).unwrap(),
    "299/t.stylex.js"
  );
}

/// With no code extension in the import, the order is the one of `@stylexjs/babel-plugin`.
/// The Markdown extensions are an addition of this compiler, so they are last.
#[test]
fn tries_the_extensions_in_the_order_of_babel() {
  let files = [
    "t.stylex.js",
    "t.stylex.ts",
    "t.stylex.tsx",
    "t.stylex.jsx",
    "t.stylex.mjs",
    "t.stylex.cjs",
    "t.stylex.mdx",
    "t.stylex.md",
  ];

  for (import_path, aliases) in [
    ("./t.stylex", &[][..]),
    ("/t.stylex", &[]),
    ("@/t.stylex", &[("@/*", &["*"][..])]),
    ("@/t.stylex", &[("@/*", &["/ROOT/*"])]),
  ] {
    for first in 0..files.len() {
      assert_eq!(
        resolve_in_project(&files[first..], import_path, aliases).unwrap(),
        files[first],
        "{import_path} with {aliases:?}"
      );
    }
  }
}

#[test]
fn tries_the_extensions_of_a_package_file_in_the_order_of_babel() {
  assert_eq!(
    resolve_in_project(
      &[
        "node_modules/tokens/t.stylex.ts",
        "node_modules/tokens/t.stylex.js",
      ],
      "tokens/t.stylex",
      &[]
    )
    .unwrap(),
    "node_modules/tokens/t.stylex.js"
  );
}

/// A bundler loads the file of the alias, so the names of the variables must come from that
/// file. `@stylexjs/babel-plugin` takes the package first. This difference is deliberate.
#[test]
fn prefers_an_alias_target_with_another_extension_to_a_package() {
  assert_eq!(
    resolve_in_project(
      &["src/t.stylex.ts", "node_modules/@acme/ui/t.stylex.js"],
      "@acme/ui/t.stylex.js",
      &[("@acme/ui/*", &["src/*"])]
    )
    .unwrap(),
    "src/t.stylex.ts"
  );
}

#[test]
fn finds_a_file_of_a_package_with_another_code_extension() {
  assert_eq!(
    resolve_in_project(
      &["node_modules/tokens/t.stylex.ts"],
      "tokens/t.stylex.js",
      &[]
    )
    .unwrap(),
    "node_modules/tokens/t.stylex.ts"
  );
}

/// Only the last extension changes, and only to an extension of code.
#[test]
fn refuses_a_file_that_is_not_the_same_module() {
  for (files, import_path) in [
    (&[][..], "./t.stylex.js"),
    (&[], "@/t.stylex.js"),
    (&["t.stylex.mdx"], "./t.stylex.js"),
    (&["t.stylex.js"], "./t.stylex.mdx"),
    (&["t.stylex.js"], "@/t.stylex.mdx"),
    (&["t.ts"], "./t.stylex.js"),
  ] {
    let error = resolve_in_project(files, import_path, &[("@/*", &["*"])]).unwrap_err();

    // The message has the path that the user wrote.
    assert_eq!(error.kind(), std::io::ErrorKind::NotFound);
    assert!(error.to_string().ends_with(import_path), "{error}");
  }
}
