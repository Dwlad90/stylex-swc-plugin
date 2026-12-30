//! Unit tests for path resolver internal helpers: `file_not_found_error`
//! and `alias_targets`.

use std::{
  cell::Cell,
  fs,
  path::{Path, PathBuf},
  time::{SystemTime, UNIX_EPOCH},
};

use path_clean::PathClean;
use stylex_utils::collections::Aliases;

use crate::resolvers::{
  alias_targets, file_not_found_error, file_on_disk, resolve_file_path, without_verbatim_prefix,
};

fn fixture_root(name: &str) -> PathBuf {
  PathBuf::from(env!("CARGO_MANIFEST_DIR"))
    .join("fixtures")
    .join(name)
}

fn temp_dir(prefix: &str) -> PathBuf {
  let nanos = SystemTime::now()
    .duration_since(UNIX_EPOCH)
    .unwrap()
    .as_nanos();
  let dir = std::env::temp_dir().join(format!("stylex-path-resolver-{prefix}-{nanos}"));
  fs::create_dir_all(&dir).unwrap();
  dir
}

/// file_not_found_error should create a NotFound IO error containing the import
/// path.
#[test]
fn file_not_found_error_creates_not_found() {
  let err = file_not_found_error("./foo/bar");
  assert_eq!(err.kind(), std::io::ErrorKind::NotFound);
  assert!(err.to_string().contains("./foo/bar"));
}

/// The targets of `import_path` with one alias.
fn targets_with(alias: &str, target: &str, import_path: &str) -> Vec<String> {
  alias_targets(
    import_path,
    &Aliases::from_iter([(alias.to_string(), vec![target.to_string()])]),
  )
}

#[test]
fn an_import_has_no_targets_without_aliases() {
  assert!(alias_targets("@pkg/foo", &Aliases::default()).is_empty());
}

#[test]
fn an_alias_gives_its_target_to_each_import_that_agrees_with_it() {
  for (alias, target, import_path, expected) in [
    ("@pkg/foo", "/abs/path/foo", "@pkg/foo", "/abs/path/foo"),
    ("@/*", "/src/*", "@/button.js", "/src/button.js"),
    ("@/*", "../../ui/*", "@/a/b.stylex", "../../ui/a/b.stylex"),
    // The text before the star and the text after it can use the same characters.
    ("@/*/t.ts", "/x/*y", "@/t.ts", "/x/y"),
    ("@/*/t.ts", "/x/*y", "@//t.ts", "/x/y"),
    ("@/*/t.ts", "/x/*y", "@/a/t.ts", "/x/ay"),
    ("@/*/t.ts", "/x/*y", "@/é/t.ts", "/x/éy"),
    // Only the text between the first two stars must agree with the end of the import.
    ("@/**", "/x/*", "@/t.stylex", "/x/t.stylex"),
    ("@/*.stylex*no", "/x/*/*", "@/t.stylex", "/x/t/t"),
    ("***", "/x/*", "@/t.stylex", "/x/@/t.stylex"),
    ("*", "/x/*", "", "/x/"),
  ] {
    assert_eq!(
      targets_with(alias, target, import_path),
      [expected],
      "{alias}"
    );
  }
}

#[test]
fn an_alias_gives_nothing_to_another_import() {
  for (alias, import_path) in [
    ("@other/*", "@pkg/foo"),
    ("@other/bar", "@pkg/foo"),
    ("@pkg", "@pkg/foo"),
    ("@/*.js", "@/foo.ts"),
    ("", "@pkg/foo"),
  ] {
    assert!(
      targets_with(alias, "/x/*", import_path).is_empty(),
      "{alias}"
    );
  }
}

/// Relative imports without extension should try known JS/TS extensions.
#[test]
fn resolve_file_path_resolves_relative_import_without_extension() {
  let root = fixture_root("application-pnpm");
  let source_file = root.join("src/pages/home.js");

  let aliases = Aliases::default();

  let resolved = resolve_file_path(
    "../components/button",
    source_file.to_str().unwrap(),
    root.to_str().unwrap(),
    &aliases,
    None,
  )
  .unwrap();

  assert_eq!(resolved, root.join("src/components/button.js"));
}

/// Missing relative import should return a NotFound error instead of panicking.
#[test]
fn resolve_file_path_returns_not_found_for_missing_relative_import() {
  let root = fixture_root("application-pnpm");
  let source_file = root.join("src/pages/home.js");

  let aliases = Aliases::default();

  let err = resolve_file_path(
    "../components/does-not-exist",
    source_file.to_str().unwrap(),
    root.to_str().unwrap(),
    &aliases,
    None,
  )
  .unwrap_err();

  assert_eq!(err.kind(), std::io::ErrorKind::NotFound);
  assert!(err.to_string().contains("../components/does-not-exist"));
}

/// Source file path that has no parent should be rejected early.
#[test]
fn resolve_file_path_rejects_source_path_without_parent() {
  let root = fixture_root("application-pnpm");
  let alias = ("stylex-*".to_string(), vec!["./no-such-file-*".to_string()]);

  for aliases in [Aliases::default(), Aliases::from_iter([alias])] {
    let err = resolve_file_path(
      "stylex-lib-dist-main",
      "/",
      root.to_str().unwrap(),
      &aliases,
      None,
    )
    .unwrap_err();

    assert_eq!(err.kind(), std::io::ErrorKind::InvalidInput);
  }
}

/// If resolution fails from the source directory, resolver should retry from
/// root path.
#[test]
fn resolve_file_path_falls_back_to_root_resolver() {
  let root = fixture_root("application-pnpm");
  let outside_dir = temp_dir("resolve-from-root-fallback");
  let source_file = outside_dir.join("entry.js");

  fs::write(&source_file, "export {};").unwrap();

  let aliases = Aliases::default();

  let resolved = resolve_file_path(
    "stylex-lib-dist-main",
    source_file.to_str().unwrap(),
    root.to_str().unwrap(),
    &aliases,
    None,
  )
  .unwrap();

  assert_eq!(
    resolved,
    root.join("node_modules/stylex-lib-dist-main/dist/index.jsx")
  );

  fs::remove_dir_all(outside_dir).unwrap();
}

/// Unknown bare package imports should return a NotFound error after all
/// fallbacks.
#[test]
fn resolve_file_path_returns_not_found_for_unknown_package() {
  let root = fixture_root("application-pnpm");
  let source_file = root.join("src/pages/home.js");

  let aliases = Aliases::default();

  let err = resolve_file_path(
    "stylex-lib-package-that-does-not-exist",
    source_file.to_str().unwrap(),
    root.to_str().unwrap(),
    &aliases,
    None,
  )
  .unwrap_err();

  assert_eq!(err.kind(), std::io::ErrorKind::NotFound);
  assert!(
    err
      .to_string()
      .contains("stylex-lib-package-that-does-not-exist")
  );
}

/// Aliases that expand to Turbopack's `/ROOT/` placeholder should be resolved
/// against the configured `root_dir`, mirroring how Turbopack rewrites project
/// paths. The `/ROOT/` prefix is replaced with `root_dir` and the remainder is
/// resolved with extensions.
#[test]
fn resolve_file_path_resolves_root_placeholder_alias() {
  let root = fixture_root("application-pnpm");

  let mut aliases = Aliases::default();
  aliases.insert("@consts/*".to_string(), vec!["/ROOT/src/*".to_string()]);

  let resolved = resolve_file_path(
    "@consts/colors.stylex",
    root.join("src/pages/home.js").to_str().unwrap(),
    root.to_str().unwrap(),
    &aliases,
    root.to_str(),
  )
  .unwrap();

  assert_eq!(resolved, root.join("src/colors.stylex.js"));
}

/// Windows-style separators in alias values should still be recognized as the
/// Turbopack `/ROOT/` placeholder after normalization.
#[test]
fn resolve_file_path_resolves_backslash_root_placeholder_alias() {
  let root = fixture_root("application-pnpm");

  let mut aliases = Aliases::default();
  aliases.insert("@consts/*".to_string(), vec!["\\ROOT\\src\\*".to_string()]);

  let resolved = resolve_file_path(
    "@consts/colors.stylex",
    root.join("src/pages/home.js").to_str().unwrap(),
    root.to_str().unwrap(),
    &aliases,
    root.to_str(),
  )
  .unwrap();

  assert_eq!(resolved, root.join("src/colors.stylex.js"));
}

/// Relative aliases should resolve with normal module resolution from the
/// source file directory, not by probing paths relative to the process cwd.
#[test]
fn resolve_file_path_resolves_relative_alias_via_module_resolver() {
  let root = fixture_root("application-pnpm");

  let mut aliases = Aliases::default();
  aliases.insert("@consts/*".to_string(), vec!["../*".to_string()]);

  let resolved = resolve_file_path(
    "@consts/colors.stylex",
    root.join("src/pages/home.js").to_str().unwrap(),
    root.to_str().unwrap(),
    &aliases,
    None,
  )
  .unwrap();

  assert_eq!(resolved, root.join("src/colors.stylex.js"));
}

/// No-op `log` sink whose only purpose is to let `debug!` calls fire so their
/// (lazily-evaluated) arguments are exercised.
///
/// The message itself cannot be read back here: `src/tests.rs` installs
/// `pretty_env_logger` from a constructor before any case runs, and `log` takes
/// one logger per process, so a capturing logger can never be the one in place.
/// What a case controls is the level, and the level is what decides whether the
/// arguments run: the macro builds its `format_args!` -- and with it every
/// argument expression -- as soon as `log::max_level()` admits the level.
struct DebugSink;

impl log::Log for DebugSink {
  fn enabled(&self, _metadata: &log::Metadata) -> bool {
    true
  }
  fn log(&self, _record: &log::Record) {}
  fn flush(&self) {}
}

static DEBUG_SINK: DebugSink = DebugSink;

/// Turns debug logging on, and answers the level that was in force so the case
/// can put it back.
fn enable_debug_logging() -> log::LevelFilter {
  let previous_level = log::max_level();

  let _ = log::set_logger(&DEBUG_SINK);
  log::set_max_level(log::LevelFilter::Debug);

  previous_level
}

/// Same successful `/ROOT/` rewrite as above, but with debug logging enabled so
/// the `debug!("rewrote /ROOT/ aliased path …")` in `resolve_absolute_target`
/// actually formats its arguments. `debug!` is lazy — its argument expressions
/// only run when the active level admits `Debug` — so this is the path that
/// exercises the rewritten-path log line.
#[test]
#[serial_test::serial]
fn resolve_file_path_root_placeholder_rewrite_logs_at_debug() {
  let previous_level = enable_debug_logging();

  let root = fixture_root("application-pnpm");

  let mut aliases = Aliases::default();
  aliases.insert("@consts/*".to_string(), vec!["/ROOT/src/*".to_string()]);

  let resolved = resolve_file_path(
    "@consts/colors.stylex",
    root.join("src/pages/home.js").to_str().unwrap(),
    root.to_str().unwrap(),
    &aliases,
    root.to_str(),
  )
  .unwrap();

  assert_eq!(resolved, root.join("src/colors.stylex.js"));
  log::set_max_level(previous_level);
}

/// The debug message of the module resolver reads the answer, and must not change it.
#[test]
#[serial_test::serial]
fn resolve_file_path_of_a_package_logs_at_debug() {
  let previous_level = enable_debug_logging();
  let root = fixture_root("application-pnpm");

  let resolved = resolve_file_path(
    "stylex-lib-dist-main",
    root.join("src/pages/home.js").to_str().unwrap(),
    root.to_str().unwrap(),
    &Aliases::default(),
    None,
  );

  log::set_max_level(previous_level);

  assert_eq!(
    resolved.unwrap(),
    root.join("node_modules/stylex-lib-dist-main/dist/index.jsx")
  );
}

/// When an alias expands to a `/ROOT/` placeholder but no `root_dir` is
/// configured, the placeholder cannot be rewritten. The literal `/ROOT/...`
/// path does not exist on disk, so resolution falls through and ultimately
/// fails with a NotFound error.
#[test]
fn resolve_file_path_root_placeholder_without_root_dir_is_not_found() {
  let root = fixture_root("application-pnpm");

  let mut aliases = Aliases::default();
  aliases.insert("@consts/*".to_string(), vec!["/ROOT/src/*".to_string()]);

  let err = resolve_file_path(
    "@consts/colors.stylex",
    root.join("src/pages/home.js").to_str().unwrap(),
    root.to_str().unwrap(),
    &aliases,
    None,
  )
  .unwrap_err();

  assert_eq!(err.kind(), std::io::ErrorKind::NotFound);
  assert!(err.to_string().contains("@consts/colors.stylex"));
}

/// The same unrewritable placeholder as above, with debug logging on, so the
/// `debug!("skipping /ROOT/ aliased path ...")` that explains the failure
/// formats its arguments. Without a logger the message is never built, and a
/// resolution that fails for this reason gives the reader nothing to go on.
#[test]
#[serial_test::serial]
fn resolve_file_path_root_placeholder_without_root_dir_says_why_at_debug() {
  let previous_level = enable_debug_logging();

  let root = fixture_root("application-pnpm");

  let mut aliases = Aliases::default();
  aliases.insert("@consts/*".to_string(), vec!["/ROOT/src/*".to_string()]);

  let err = resolve_file_path(
    "@consts/colors.stylex",
    root.join("src/pages/home.js").to_str().unwrap(),
    root.to_str().unwrap(),
    &aliases,
    None,
  )
  .unwrap_err();

  log::set_max_level(previous_level);

  assert_eq!(err.kind(), std::io::ErrorKind::NotFound);
}

/// When a `/ROOT/` alias is rewritten against a configured `root_dir` but the
/// target file does not exist under it, resolution must fail with NotFound. In
/// particular it must NOT silently fall back to probing the literal `/ROOT/...`
/// path on disk.
#[test]
fn resolve_file_path_root_placeholder_missing_target_is_not_found() {
  let root = fixture_root("application-pnpm");

  let mut aliases = Aliases::default();
  aliases.insert("@consts/*".to_string(), vec!["/ROOT/src/*".to_string()]);

  let err = resolve_file_path(
    "@consts/does-not-exist.stylex",
    root.join("src/pages/home.js").to_str().unwrap(),
    root.to_str().unwrap(),
    &aliases,
    root.to_str(),
  )
  .unwrap_err();

  assert_eq!(err.kind(), std::io::ErrorKind::NotFound);
  assert!(err.to_string().contains("@consts/does-not-exist.stylex"));
}

/// Windows adds a prefix to each real path, and no other path of a project has it.
#[test]
fn without_verbatim_prefix_gives_the_usual_path() {
  for (path, expected) in [
    (r"\\?\C:\app\t.stylex.js", r"C:\app\t.stylex.js"),
    (
      r"\\?\UNC\server\share\t.stylex.js",
      r"\\server\share\t.stylex.js",
    ),
    (r"C:\app\t.stylex.js", r"C:\app\t.stylex.js"),
    ("/app/t.stylex.js", "/app/t.stylex.js"),
    ("", ""),
  ] {
    assert_eq!(
      super::without_verbatim_prefix(PathBuf::from(path)),
      PathBuf::from(expected)
    );
  }
}

/// A development server is one long process, and the resolvers keep what they read. A file that
/// got another extension must thus not have its old path.
#[test]
fn resolve_file_path_follows_a_file_that_gets_another_extension() {
  let dir = temp_dir("renamed ü 😀");
  let source_file = dir.join("pages/home.js");
  let package = dir.join("node_modules/tokens");

  fs::create_dir_all(dir.join("pages")).unwrap();
  fs::create_dir_all(&package).unwrap();
  // macOS keeps its temporary directory behind a symbolic link.
  let real_dir = fs::canonicalize(&dir).unwrap();

  let relative_alias = Aliases::from_iter([("@/*".to_string(), vec!["../*".to_string()])]);

  for (import_path, directory, aliases) in [
    ("@/colors.stylex", ".", &relative_alias),
    (
      "tokens/colors.stylex",
      "node_modules/tokens",
      &Aliases::default(),
    ),
  ] {
    let file_with = |extension: &str| {
      real_dir
        .join(directory)
        .join(format!("colors.stylex.{extension}"))
        .clean()
    };
    let resolve = || {
      resolve_file_path(
        import_path,
        source_file.to_str().unwrap(),
        dir.to_str().unwrap(),
        aliases,
        None,
      )
      .map(|file| without_verbatim_prefix(fs::canonicalize(&file).unwrap_or(file)))
      .ok()
    };

    fs::write(file_with("ts"), "").unwrap();

    // The second round goes back to files that the resolvers know as absent.
    for (old, new) in [
      ("ts", "tsx"),
      ("tsx", "js"),
      ("js", "ts"),
      ("ts", "jsx"),
      ("jsx", "ts"),
    ] {
      assert_eq!(resolve(), Some(without_verbatim_prefix(file_with(old))));
      fs::rename(file_with(old), file_with(new)).unwrap();
      assert_eq!(
        resolve(),
        Some(without_verbatim_prefix(file_with(new))),
        "{import_path}: {old} to {new}"
      );
    }

    fs::remove_file(file_with("ts")).unwrap();
    assert_eq!(resolve(), None);
  }

  fs::remove_dir_all(dir).unwrap();
}

/// Yarn PnP keeps a package in an archive, which the file system does not open. Its virtual
/// folders are not on the disk, but a file in one can move.
#[test]
fn file_on_disk_searches_again_only_for_a_file_that_can_move() {
  let archive = "/app/.yarn/cache/ui-npm-1.0.0.zip/node_modules/ui/t.stylex.js";
  let virtual_archive = "/app/.yarn/__virtual__/ui-1a/0/cache/ui.zip/node_modules/ui/t.stylex.js";
  let virtual_folder = "/app/.yarn/__virtual__/ui-1a/1/packages/ui/t.stylex.js";
  let manifest = Path::new(env!("CARGO_MANIFEST_DIR")).join("Cargo.toml");
  let real = without_verbatim_prefix(fs::canonicalize(manifest).unwrap());

  for (path, second_result, expected, searches) in [
    (archive, None, Some(archive), 0),
    (virtual_archive, None, Some(virtual_archive), 0),
    (real.to_str().unwrap(), None, real.to_str(), 0),
    (
      virtual_folder,
      Some(virtual_folder),
      Some(virtual_folder),
      1,
    ),
    ("/app/moved/t.stylex.js", real.to_str(), real.to_str(), 1),
    ("/app/deleted/t.zip.js", None, None, 1),
    ("", None, None, 1),
  ] {
    let count = Cell::new(0);
    let search = || {
      count.set(count.get() + 1);
      second_result.map(PathBuf::from)
    };

    assert_eq!(
      file_on_disk(PathBuf::from(path), &search),
      expected.map(PathBuf::from),
      "{path}"
    );
    assert_eq!(count.get(), searches, "{path}");
  }
}
