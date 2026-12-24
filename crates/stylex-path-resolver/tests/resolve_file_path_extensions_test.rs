//! `resolve_file_path` with an import that names a different code extension than
//! the file on the disk.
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
    .collect::<FxHashMap<String, Vec<String>>>();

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
