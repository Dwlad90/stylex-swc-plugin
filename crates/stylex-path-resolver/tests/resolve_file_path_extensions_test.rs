//! `resolve_file_path` when more than one file can be the target of an import: an
//! import that names a different code extension than the file on the disk, an import
//! with no code extension, and an import that matches more than one alias.

use std::{
  fs,
  path::{Path, PathBuf},
  sync::atomic::{AtomicUsize, Ordering},
};

use stylex_path_resolver::resolvers::resolve_file_path;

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

/// The real path of a directory, without the prefix that Windows adds. A temporary directory can
/// have a link or a short Windows name in its path.
fn real_directory(directory: &Path) -> PathBuf {
  let real_path = directory.canonicalize().unwrap();

  match real_path
    .to_str()
    .and_then(|path| path.strip_prefix(r"\\?\"))
  {
    Some(path) => PathBuf::from(path),
    None => real_path,
  }
}

/// Writes `files` into a new project, and gives the path in the project of the file that
/// `import_path` finds from `page.js`. An alias target starts at the project directory,
/// or it is a `/ROOT/` path, a relative path, or the package `pkg`.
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
        .map(|target| {
          let is_complete = ["/ROOT/", "./", "pkg/"]
            .iter()
            .any(|start| target.starts_with(start));

          match is_complete {
            true => target.to_string(),
            false => format!("{}/{target}", root.display()),
          }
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
  )
  .map(|path| {
    path
      .strip_prefix(real_directory(&root))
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

/// The import has no extension, but the alias has one.
#[test]
fn finds_an_alias_that_has_an_extension() {
  for target in [
    "t.stylex.ts",
    "./t.stylex.ts",
    "/ROOT/t.stylex",
    "pkg/t.stylex.ts",
  ] {
    let resolved = resolve_in_project(
      &["t.stylex.ts", "node_modules/pkg/t.stylex.ts"],
      "@/colors.stylex",
      &[("@/colors.stylex.js", &[target])],
    )
    .unwrap();

    assert!(
      resolved.ends_with("t.stylex.ts"),
      "{target} gives {resolved}"
    );
  }
}

/// For a relative path or a package, one extension is tried with all aliases before the
/// next extension. A path that starts at the root has all its extensions first.
#[test]
fn tries_one_extension_with_all_aliases_that_go_through_the_module_resolver() {
  for (first, second, expected) in [
    ("./a/*", "./b/*", "b/t.stylex.js"),
    ("pkg/*", "./b/*", "b/t.stylex.js"),
    ("./a/*", "pkg/*", "node_modules/pkg/t.stylex.js"),
    ("a/*", "./b/*", "a/t.stylex.ts"),
    ("/ROOT/a/*", "./b/*", "a/t.stylex.ts"),
  ] {
    let package_file = match first {
      "pkg/*" => "node_modules/pkg/t.stylex.ts",
      _ => "node_modules/pkg/t.stylex.js",
    };

    assert_eq!(
      resolve_in_project(
        &["a/t.stylex.ts", "b/t.stylex.js", package_file],
        "@/t.stylex",
        &[("@/*", &[first]), ("@/t*", &[&second.replace('*', "t*")])]
      )
      .unwrap(),
      expected,
      "{first} and then {second}"
    );
  }
}

/// Only this compiler reads a Markdown file, so it is the last answer.
#[test]
fn tries_all_aliases_before_a_markdown_file() {
  let aliases: [(&str, &[&str]); 1] = [("@/*", &["a/*", "b/*"])];

  for (files, expected) in [
    (&["a/t.stylex.md", "b/t.stylex.js"][..], "b/t.stylex.js"),
    (&["a/t.stylex.mdx"], "a/t.stylex.mdx"),
  ] {
    assert_eq!(
      resolve_in_project(files, "@/t.stylex", &aliases).unwrap(),
      expected
    );
  }
}

/// An import can start at the root of the project. An alias goes before it, also an alias to a
/// Markdown file.
#[test]
fn tries_an_alias_before_a_path_from_the_root() {
  let aliases: [(&str, &[&str]); 1] = [("/*", &["a/*"])];

  for (files, expected) in [
    (&["a/t.stylex.md", "t.stylex.js"][..], Some("a/t.stylex.md")),
    (&["b/t.stylex.md", "t.stylex.js"], Some("t.stylex.js")),
    (&["b/t.stylex.js"], None),
  ] {
    let resolved = resolve_in_project(files, "/t.stylex", &aliases);

    assert_eq!(resolved.ok().as_deref(), expected, "{files:?}");
  }
}

/// Babel looks for the package first. Here the alias of the user wins, as in a bundler.
#[test]
fn tries_an_alias_before_a_package() {
  assert_eq!(
    resolve_in_project(
      &["a/t.stylex.ts", "node_modules/pkg/t.stylex.js"],
      "pkg/t.stylex",
      &[("pkg/*", &["./a/*"])]
    )
    .unwrap(),
    "a/t.stylex.ts"
  );
}

/// An import that starts at the root can be a file, and then no alias has an effect.
#[test]
fn tries_a_path_from_the_root_before_the_aliases() {
  let directory = temp_dir().canonicalize().unwrap();
  let file = directory.join("t.stylex.ts");
  fs::write(&file, "").unwrap();

  let resolved = resolve_file_path(
    directory.join("t.stylex").to_str().unwrap(),
    directory.join("page.js").to_str().unwrap(),
    directory.to_str().unwrap(),
    &[("/*".to_string(), vec!["./other/*".to_string()])]
      .into_iter()
      .collect(),
    None,
  );

  fs::remove_dir_all(&directory).unwrap();
  assert_eq!(resolved.unwrap(), file);
}

/// A folder can have the name of a token file.
#[test]
fn takes_only_a_file() {
  for import_path in ["./t.stylex", "./t.stylex.js", "@/t.stylex", "/t.stylex"] {
    assert_eq!(
      resolve_in_project(
        &["t.stylex/index.js", "t.stylex.js/index.js", "t.stylex.ts"],
        import_path,
        &[("@/*", &["/ROOT/*"])]
      )
      .unwrap(),
      "t.stylex.ts",
      "{import_path}"
    );
  }
}

/// A package manager can link a token file, and a bundler loads its real path. The module
/// that declares the variables and the module that uses them must agree.
#[cfg(unix)]
#[test]
fn gives_the_real_path_of_a_linked_file() {
  let directory = temp_dir().canonicalize().unwrap();
  let file = directory.join("real/t.stylex.ts");
  fs::create_dir_all(directory.join("real")).unwrap();
  fs::write(&file, "").unwrap();
  std::os::unix::fs::symlink(&file, directory.join("link.stylex.ts")).unwrap();
  std::os::unix::fs::symlink(directory.join("real"), directory.join("folder")).unwrap();
  std::os::unix::fs::symlink("absent.ts", directory.join("broken.stylex.ts")).unwrap();

  // Babel gives the path of the link for the three aliases, so its two names do not agree.
  let aliases = [
    ("@absolute/*", directory.join("*").to_str().unwrap()),
    ("@root/*", "/ROOT/*"),
    ("@relative/*", "./*"),
  ]
  .map(|(alias, target)| (alias.to_string(), vec![target.to_string()]))
  .into_iter()
  .collect();
  let resolve = |import_path: &str| {
    resolve_file_path(
      import_path,
      directory.join("page.js").to_str().unwrap(),
      directory.to_str().unwrap(),
      &aliases,
      directory.to_str(),
    )
  };
  let resolved = [
    "./link.stylex",
    "./link.stylex.js",
    "./folder/t.stylex",
    "./folder/../real/t.stylex",
    "@absolute/link.stylex",
    "@absolute/link.stylex.js",
    "@absolute/folder/t.stylex",
    "@root/link.stylex",
    "@root/folder/t.stylex",
    "@relative/link.stylex",
    "@relative/folder/t.stylex",
    "/folder/t.stylex",
    directory.join("folder/t.stylex").to_str().unwrap(),
  ]
  .map(|import_path| (import_path.to_string(), resolve(import_path).ok()));
  let broken = ["./", "@absolute/", "@root/", "/"]
    .map(|start| resolve(&format!("{start}broken.stylex")).is_err());

  fs::remove_dir_all(&directory).unwrap();

  for (import_path, path) in resolved {
    assert_eq!(path.as_ref(), Some(&file), "{import_path}");
  }
  assert_eq!(broken, [true; 4]);
}

/// Some disks ignore the letter case of a path. The hash of a variable name does not, so each
/// import gives the letter case of the disk.
#[test]
fn gives_the_letter_case_of_the_disk() {
  let files = ["shared/t.stylex.ts", "node_modules/pkg/t.stylex.ts"];
  let ignores_case = resolve_in_project(&files, "./Shared/T.stylex", &[]).is_ok();

  for (import_path, target, expected) in [
    ("./Shared/T.stylex", "", files[0]),
    ("@/T.stylex", "/ROOT/Shared/*", files[0]),
    ("@/T.stylex", "./Shared/*", files[0]),
    ("@/T.stylex", "pkg/*", files[1]),
    ("pkg/T.stylex", "", files[1]),
    ("/Shared/T.stylex", "", files[0]),
  ] {
    let resolved = resolve_in_project(&files, import_path, &[("@/*", &[target])]).ok();

    assert_eq!(
      resolved.as_deref(),
      ignores_case.then_some(expected),
      "{import_path} to {target}"
    );
  }
}
