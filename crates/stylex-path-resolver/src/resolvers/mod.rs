use log::debug;
use once_cell::sync::Lazy;
use oxc_resolver::{ResolveOptions, Resolver};
use path_clean::PathClean;
use std::{
  fs,
  path::{Path, PathBuf},
  sync::RwLock,
};
use stylex_utils::collections::Aliases;

#[cfg(test)]
#[path = "../tests/resolvers_tests.rs"]
mod tests;
#[cfg(test)]
mod unit_tests;

/// The extensions that the resolver tries for an import with no extension, in this order.
/// The path of the file is in the hash of each variable name, so the order can change a
/// class name. The code extensions come first, in the order of `EXTENSIONS` in
/// `@stylexjs/babel-plugin`. The Markdown extensions are an addition of this compiler.
pub const EXTENSIONS: [&str; 8] = [".js", ".ts", ".tsx", ".jsx", ".mjs", ".cjs", ".mdx", ".md"];

/// The number of code extensions, which are first in `EXTENSIONS`.
const CODE_EXTENSION_COUNT: usize = 6;

/// The extensions that one module can have in the source and in the output.
const CODE_EXTENSIONS: &[&str] = EXTENSIONS.split_at(CODE_EXTENSION_COUNT).0;

const MARKDOWN_EXTENSIONS: &[&str] = EXTENSIONS.split_at(CODE_EXTENSION_COUNT).1;

/// Finds the files of packages as Babel does: with the conditions `node` and `import` only.
/// A package gives each condition its own file, and the path of the file is in the hash of
/// each variable name.
///
/// It is made one time, because it keeps the files that it read.
// JS-parity: `moduleResolve` of `import-meta-resolve`.
static RESOLVER: Lazy<Resolver> = Lazy::new(|| {
  Resolver::new(ResolveOptions {
    extensions: EXTENSIONS.iter().map(|e| e.to_string()).collect(),
    condition_names: condition_names(&["node", "import", "default"]),
    // Resolve symlinks to their real paths (important for pnpm)
    symlinks: true,
    ..Default::default()
  })
});

/// Finds the file of a package that has none for `RESOLVER`, for example a package that
/// names only `require`. Babel does not find such a file.
static FALLBACK_RESOLVER: Lazy<Resolver> = Lazy::new(|| {
  RESOLVER.clone_with_options(ResolveOptions {
    condition_names: condition_names(&[
      "import",
      "require",
      "node",
      "development",
      "production",
      "default",
    ]),
    ..RESOLVER.options().clone()
  })
});

fn condition_names(names: &[&str]) -> Vec<String> {
  names.iter().map(|name| name.to_string()).collect()
}

/// Resolves a path only as it is written, as `import-meta-resolve` does. It adds no
/// extension, because the order in which `resolve_through_aliases` adds them decides
/// between two files.
static EXACT_RESOLVER: Lazy<Resolver> = Lazy::new(|| {
  RESOLVER.clone_with_options(ResolveOptions {
    extensions: vec![],
    ..RESOLVER.options().clone()
  })
});

/// Lets a thread delete the files that the resolvers keep only when no other thread searches.
/// The three resolvers share these files.
static KEPT_FILES: RwLock<()> = RwLock::new(());

pub(crate) fn file_not_found_error(import_path: &str) -> std::io::Error {
  std::io::Error::new(
    std::io::ErrorKind::NotFound,
    format!("File not found for import: {}", import_path),
  )
}

/// Resolves an import path to its filesystem location.
///
/// TypeScript code can import `./tokens.stylex.js` when the file on the disk is
/// `tokens.stylex.ts`. If no file has the exact path, this function thus tries
/// the same path with each other code extension.
///
/// # Arguments
///
/// * `root_path` — the project root used as the base for module resolution.
/// * `root_dir` — the optional `unstable_module_resolution.rootDir` option,
///   used **only** to rewrite Turbopack's `/ROOT/` placeholder in aliased
///   paths. Distinct from `root_path`; when `None`, `/ROOT/` aliases cannot be
///   resolved.
///
/// # Errors
///
/// Returns an [`std::io::Error`] when the source file path has no parent
/// directory, or [`std::io::ErrorKind::NotFound`] when the import cannot be
/// resolved to an existing file through any alias, package, or resolver branch.
pub fn resolve_file_path(
  import_path_str: &str,
  source_file_path: &str,
  root_path: &str,
  aliases: &Aliases,
  root_dir: Option<&str>,
) -> std::io::Result<PathBuf> {
  let source_file_dir = Path::new(source_file_path).parent().ok_or_else(|| {
    std::io::Error::new(
      std::io::ErrorKind::InvalidInput,
      format!(
        "Source file path '{}' has no parent directory",
        source_file_path
      ),
    )
  })?;

  let resolved = if import_path_str.starts_with('.') {
    resolve_relative_import(import_path_str, source_file_dir)
  } else {
    let root_path = Path::new(root_path);
    let root_dir = root_dir.map(Path::new);
    let search = || {
      resolve_with_kept_files(
        import_path_str,
        source_file_dir,
        root_path,
        aliases,
        root_dir,
      )
    };

    match search() {
      Some(file) => file_on_disk(file, &search),
      None => {
        forget_kept_files();
        None
      },
    }
  };

  resolved.ok_or_else(|| file_not_found_error(import_path_str))
}

/// Finds the file of an import that does not start with a dot.
fn resolve_with_kept_files(
  import_path_str: &str,
  source_file_dir: &Path,
  root_path: &Path,
  aliases: &Aliases,
  root_dir: Option<&Path>,
) -> Option<PathBuf> {
  // The lock protects no data, so it is also correct after a panic of another thread.
  let _searching = KEPT_FILES.read();

  resolve_through_aliases(import_path_str, source_file_dir, aliases, root_dir).or_else(|| {
    // The first resolver gets each extension before the second one starts, so the file
    // that Babel finds always wins.
    [&*RESOLVER, &*FALLBACK_RESOLVER]
      .into_iter()
      .find_map(|resolver| {
        with_each_code_extension(import_path_str).find_map(|import_path| {
          resolve_other_import(
            resolver,
            &import_path,
            source_file_dir,
            root_path,
            aliases,
            root_dir,
          )
        })
      })
  })
}

/// Makes the next search read the disk again.
///
/// The resolvers also keep that a file does not exist. A development server must find such a
/// file after the user adds it, or after the user gives it another extension. An import with no
/// file stops the compile, so this is rare.
fn forget_kept_files() {
  let _no_search = KEPT_FILES.write();

  RESOLVER.clear_cache();
}

/// Finds the file of an import that starts with a dot.
///
/// This reads the disk each time and does not use a resolver, because a resolver keeps its
/// answers, and a development server must see that a file moved.
fn resolve_relative_import(import_path_str: &str, source_file_dir: &Path) -> Option<PathBuf> {
  existing_file(&source_file_dir.join(import_path_str))
}

/// Gives the path of a file with no symbolic link in it, or nothing if there is no such file.
///
/// A bundler uses this path too. It is in the hash of each variable name, so the module that
/// declares a variable and the module that uses it must have the same one. Babel does not use
/// it for each import. See `docs/adr/0001`.
///
/// Some virtual drives of Windows cannot give a real path. The path of the file then stays as
/// it is.
fn real_file(path: &Path) -> Option<PathBuf> {
  let real_path = fs::canonicalize(path).unwrap_or_else(|_| path.to_path_buf());

  real_path
    .is_file()
    .then(|| without_verbatim_prefix(real_path))
}

/// Gives the real path of a file that a search found.
///
/// The resolvers can have kept a file that the user moved. If the disk does not have the file,
/// this reads the disk again with a second search.
///
/// Yarn PnP also has paths that the disk does not have. An archive does not change, so a file in
/// it needs no second search. For a virtual folder, the path of the second search stays as it is.
fn file_on_disk(file: PathBuf, search: &dyn Fn() -> Option<PathBuf>) -> Option<PathBuf> {
  if let Some(real_path) = real_file(&file) {
    return Some(real_path);
  }

  if is_in_archive(&file) {
    return Some(file);
  }

  forget_kept_files();
  search().map(|file| real_file(&file).unwrap_or(file))
}

fn is_in_archive(path: &Path) -> bool {
  path
    .iter()
    .any(|name| name.as_encoded_bytes().ends_with(b".zip"))
}

/// Removes the prefix that Windows adds to a real path. No other path of a project has it,
/// so a comparison of the two would fail.
fn without_verbatim_prefix(path: PathBuf) -> PathBuf {
  let Some(rest) = path.to_str().and_then(|path| path.strip_prefix(r"\\?\")) else {
    return path;
  };

  match rest.strip_prefix(r"UNC\") {
    Some(share) => PathBuf::from(format!(r"\\{share}")),
    None => PathBuf::from(rest),
  }
}

/// Finds the file of an import that agrees with an alias.
///
/// The order is important, because the path of the file is in the hash of each variable
/// name. `@stylexjs/babel-plugin` tries all aliases with the import as it is written, then
/// all aliases with the import and `.js`, and so on. Thus an alias can also have an
/// extension that the import does not have.
///
/// One difference is deliberate: Babel looks for a package of that name before the aliases.
// JS-parity: `filePathResolver`.
fn resolve_through_aliases(
  import_path_str: &str,
  source_file_dir: &Path,
  aliases: &Aliases,
  root_dir: Option<&Path>,
) -> Option<PathBuf> {
  if aliases.is_empty() {
    return None;
  }

  with_each_code_extension(import_path_str)
    .flat_map(|import_path| {
      let targets = alias_targets(&import_path, aliases);
      // An absolute import can also name a file itself.
      let itself = import_path.starts_with('/').then_some(import_path);

      itself.into_iter().chain(targets)
    })
    .find_map(|target| {
      resolve_absolute_target(&target, root_dir)
        // Babel does not know these files, so each alias goes before them.
        .filter(|file| !is_markdown(file))
        .or_else(|| resolve_module(&EXACT_RESOLVER, &target, source_file_dir))
    })
}

fn is_markdown(path: &Path) -> bool {
  path
    .extension()
    .is_some_and(|extension| extension == "md" || extension == "mdx")
}

/// Splits a path that ends with a code extension into its two parts.
fn split_code_extension(path: &str) -> Option<(&str, &'static str)> {
  CODE_EXTENSIONS
    .iter()
    .find_map(|extension| Some((path.strip_suffix(extension)?, *extension)))
}

/// Gives the path as it is written, and then with each other code extension. If the path has
/// no code extension, each one is added to it.
// JS-parity: `getPossibleFilePaths`.
fn with_each_code_extension(path: &str) -> impl Iterator<Item = String> {
  let (stem, current) = split_code_extension(path).unwrap_or((path, ""));
  let others = CODE_EXTENSIONS
    .iter()
    .filter(move |other| **other != current)
    .map(move |other| format!("{stem}{other}"));

  std::iter::once(path.to_string()).chain(others)
}

/// The paths of `with_each_code_extension`, and then the Markdown files, which Babel does not
/// know. A path that has a code extension is not a Markdown file.
fn with_each_extension(path: &str) -> impl Iterator<Item = String> {
  let has_code_extension = split_code_extension(path).is_some();
  let markdown = MARKDOWN_EXTENSIONS
    .iter()
    .filter(move |_| !has_code_extension)
    .map(move |extension| format!("{path}{extension}"));

  with_each_code_extension(path).chain(markdown)
}

/// Finds the file of an import that `resolve_through_aliases` does not find: a path that
/// starts at the root of the project, or a package.
///
/// The aliases have a second chance here, for the targets that Babel does not know: a
/// Markdown file, a path from the root of the project, and each file that only `resolver`
/// finds.
fn resolve_other_import(
  resolver: &Resolver,
  import_path_str: &str,
  source_file_dir: &Path,
  root_path: &Path,
  aliases: &Aliases,
  root_dir: Option<&Path>,
) -> Option<PathBuf> {
  let targets = alias_targets(import_path_str, aliases);
  let find_module = |specifier: &str| {
    [source_file_dir, root_path]
      .into_iter()
      .find_map(|directory| resolve_module(resolver, specifier, directory))
  };

  if let Some(path_from_root) = import_path_str.strip_prefix('/') {
    let file = resolve_absolute_target(import_path_str, root_dir)
      .or_else(|| {
        targets
          .iter()
          .find_map(|target| resolve_absolute_target(target, root_dir))
      })
      .or_else(|| existing_file(&root_path.join(path_from_root.trim_start_matches('/'))));

    if file.is_some() {
      return file;
    }
  }

  targets
    .iter()
    .find_map(|target| resolve_absolute_target(target, root_dir).or_else(|| find_module(target)))
    .or_else(|| find_module(import_path_str))
}

/// Tries to find the corresponding pnpm path for a resolved node_modules path.
/// pnpm stores packages in
/// `node_modules/.pnpm/<package-name>@<version>/node_modules/<package-name>`. This
/// function checks if such a path exists and returns it if found.
#[cfg_attr(coverage_nightly, coverage(off))]
fn try_resolve_pnpm_path(resolved_path: &Path) -> PathBuf {
  let resolved_str = resolved_path.to_string_lossy();

  if resolved_str.contains(".pnpm") {
    return resolved_path.to_path_buf();
  }

  // Find the node_modules directory and the package path after it
  let Some(nm_idx) = resolved_str.find("node_modules/") else {
    return resolved_path.to_path_buf();
  };

  let after_nm = &resolved_str[nm_idx + "node_modules/".len()..];
  // The name of a scoped package has a slash in it: `@org/pkg`.
  let slashes_in_name = usize::from(after_nm.starts_with('@'));
  let (package_name, rest_path) = after_nm
    .match_indices('/')
    .nth(slashes_in_name)
    .map_or((after_nm, ""), |(end, _)| {
      (&after_nm[..end], &after_nm[end + 1..])
    });

  // Construct the package directory path in node_modules
  let node_modules_base = &resolved_str[..nm_idx + "node_modules".len()];
  let package_dir = Path::new(node_modules_base).join(package_name);

  // Check if .pnpm directory exists (indicating pnpm is being used)
  let pnpm_dir = Path::new(node_modules_base).join(".pnpm");
  if !pnpm_dir.exists() || !pnpm_dir.is_dir() {
    return resolved_path.to_path_buf();
  }

  // Try to follow the symlink to get the real pnpm path
  // pnpm creates: node_modules/<pkg> -> .pnpm/<pkg>@<version>/node_modules/<pkg>
  if let Ok(real_package_dir) = fs::read_link(&package_dir) {
    // The symlink target is relative, resolve it against the node_modules directory
    let real_package_path = if real_package_dir.is_absolute() {
      real_package_dir
    } else {
      Path::new(node_modules_base).join(&real_package_dir).clean()
    };

    // Append the rest of the path to the real package directory
    let pnpm_path = if rest_path.is_empty() {
      real_package_path
    } else {
      real_package_path.join(rest_path)
    };

    if pnpm_path.exists() {
      debug!(
        "Converted to pnpm path via symlink: {} -> {}",
        resolved_path.display(),
        pnpm_path.display()
      );
      return pnpm_path;
    }
  }

  // Fallback: try to find the package in .pnpm by constructing the expected path
  // This handles cases where symlinks aren't available (e.g., some Windows
  // configs)
  let pnpm_pkg_name = package_name.replace('/', "+");

  // Try to read the package.json to get the version for direct path construction
  let package_json_path = package_dir.join("package.json");
  if let Some(version) = fs::read_to_string(&package_json_path)
    .ok()
    .and_then(|content| serde_json::from_str::<serde_json::Value>(&content).ok())
    .and_then(|pkg_json| {
      pkg_json
        .get("version")
        .and_then(|v| v.as_str())
        .map(String::from)
    })
  {
    // Construct the expected pnpm path: .pnpm/<pkg>@<version>/node_modules/<pkg>
    let pnpm_package_path = pnpm_dir
      .join(format!("{}@{}", pnpm_pkg_name, version))
      .join("node_modules")
      .join(package_name)
      .join(rest_path);

    if pnpm_package_path.exists() {
      debug!(
        "Converted to pnpm path via package.json: {} -> {}",
        resolved_path.display(),
        pnpm_package_path.display()
      );
      return pnpm_package_path;
    }
  }

  resolved_path.to_path_buf()
}

/// Finds a package, or a relative path of an alias, as Node.js does from `base_dir`.
fn resolve_module(resolver: &Resolver, specifier: &str, base_dir: &Path) -> Option<PathBuf> {
  let resolution = resolver.resolve(base_dir, specifier).ok()?;
  let path = try_resolve_pnpm_path(&resolution.full_path()).clean();

  debug!(
    "resolved '{specifier}' from {} to {}",
    base_dir.display(),
    path.display()
  );

  Some(path)
}

/// Resolves an alias target that is an absolute path, or a path that starts with the
/// `/ROOT/` placeholder of Turbopack. Such a path does not go through the module resolution,
/// which expects a relative path or a package.
fn resolve_absolute_target(target: &str, root_dir: Option<&Path>) -> Option<PathBuf> {
  let normalized_target = target.replace('\\', "/");

  let Some(rest) = normalized_target.strip_prefix("/ROOT/") else {
    let path = Path::new(target);

    return path.is_absolute().then(|| existing_file(path)).flatten();
  };

  let Some(root_dir) = root_dir else {
    // No file on the disk has such a path, so the import has no file. The log gives the
    // cause.
    debug!(
      "skipping /ROOT/ aliased path {target}: no rootDir configured in \
       unstable_module_resolution"
    );
    return None;
  };

  let path = root_dir.join(rest);
  debug!("rewrote /ROOT/ aliased path {target} -> {}", path.display());

  existing_file(&path)
}

/// Finds the real path of a file, as it is written or with another extension.
fn existing_file(path: &Path) -> Option<PathBuf> {
  with_each_extension(&path.to_string_lossy())
    .find_map(|path| real_file(&PathBuf::from(path).clean()))
}

/// The targets of each alias that agrees with the import.
// JS-parity: `possibleAliasedPaths`.
pub(crate) fn alias_targets(import_path_str: &str, aliases: &Aliases) -> Vec<String> {
  let mut result = vec![];

  for (alias, targets) in aliases {
    let Some((before, rest)) = alias.split_once('*') else {
      if alias == import_path_str {
        result.extend(targets.iter().cloned());
      }
      continue;
    };
    // Babel ignores the text after a second star.
    let after = rest.split_once('*').map_or(rest, |(after, _)| after);

    if import_path_str.starts_with(before) && import_path_str.ends_with(after) {
      // The two parts can use the same characters. Nothing is then left for the star.
      let end = (import_path_str.len() - after.len()).max(before.len());
      let replacement = &import_path_str[before.len()..end];

      result.extend(
        targets
          .iter()
          .map(|target| target.replace('*', replacement)),
      );
    }
  }

  result
}
