use indexmap::IndexMap;
use log::debug;
use once_cell::sync::Lazy;
use oxc_resolver::{ResolveOptions, Resolver};
use path_clean::PathClean;
use rustc_hash::FxBuildHasher;
use std::{
  fs,
  path::{Path, PathBuf},
};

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

/// The extensions that one module can have in the source and in the output. They are the
/// first six of `EXTENSIONS`.
const CODE_EXTENSIONS: &[&str] = EXTENSIONS.split_at(6).0;

// JS-parity: `possibleAliasedPaths` walks `Object.entries(aliases)`.
/// The targets of each alias, in the order of the user. The first alias that finds a file
/// wins.
pub type Aliases = IndexMap<String, Vec<String>, FxBuildHasher>;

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
    resolve_through_aliases(import_path_str, source_file_dir, aliases, root_dir).or_else(|| {
      // The first resolver gets each extension before the second one starts, so the file
      // that Babel finds always wins.
      [&*RESOLVER, &*FALLBACK_RESOLVER]
        .into_iter()
        .find_map(|resolver| {
          std::iter::once(import_path_str.to_string())
            .chain(paths_with_other_extension(import_path_str))
            .find_map(|path| {
              resolve_exact_file_path(
                resolver,
                &path,
                source_file_dir,
                Path::new(root_path),
                aliases,
                root_dir,
              )
            })
        })
    })
  };

  resolved.ok_or_else(|| file_not_found_error(import_path_str))
}

/// Finds the file of an import that starts with a dot.
///
/// This reads the disk each time and does not use a resolver, because a resolver keeps its
/// answers, and a development server must see a new file.
fn resolve_relative_import(import_path_str: &str, source_file_dir: &Path) -> Option<PathBuf> {
  // Babel does not know the Markdown files, so they are last.
  let markdown = EXTENSIONS[CODE_EXTENSIONS.len()..]
    .iter()
    .filter(|_| split_code_extension(import_path_str).is_none())
    .map(|extension| format!("{import_path_str}{extension}"));

  std::iter::once(import_path_str.to_string())
    .chain(paths_with_other_extension(import_path_str))
    .chain(markdown)
    .find_map(|path| real_file(&source_file_dir.join(path).clean()))
}

/// Gives the path of a file with no symbolic link in it, or nothing if there is no such file.
///
/// A bundler and Babel use this path too. It is in the hash of each variable name, so the
/// module that declares a variable and the module that uses it must have the same one.
fn real_file(path: &Path) -> Option<PathBuf> {
  let real_path = fs::canonicalize(path).ok().filter(|real| real.is_file())?;

  Some(without_verbatim_prefix(real_path))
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
  root_dir: Option<&str>,
) -> Option<PathBuf> {
  if aliases.is_empty() {
    return None;
  }

  let root_dir = root_dir.map(Path::new);
  // The first path is the import itself. It can name a file only if it is absolute.
  let first_path = usize::from(!import_path_str.starts_with('/'));

  std::iter::once(import_path_str.to_string())
    .chain(paths_with_other_extension(import_path_str))
    .flat_map(|import_path| {
      possible_aliased_paths(&import_path, aliases)
        .into_iter()
        .skip(first_path)
    })
    .find_map(|path| {
      try_resolve_aliased_path(&path, root_dir)
        // Babel does not know these files, so each alias goes before them.
        .filter(|file| !is_markdown(file))
        .or_else(|| try_resolve_as_module(&EXACT_RESOLVER, &path, source_file_dir))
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

/// Gives the path with each other code extension. If the path has no code extension, each
/// one is added to it.
fn paths_with_other_extension(path: &str) -> impl Iterator<Item = String> {
  let (stem, current) = split_code_extension(path).unwrap_or((path, ""));

  CODE_EXTENSIONS
    .iter()
    .filter(move |other| **other != current)
    .map(move |other| format!("{stem}{other}"))
}

/// Resolves an import path as it is written, consulting aliases, package.json,
/// and `oxc_resolver`.
///
/// Many branches depend on real filesystem state (existence of files with
/// particular extensions, node_modules layouts, symlinks, etc.) that cannot
/// be reproduced deterministically in unit tests without an elaborate
/// in-memory FS. Excluded from coverage instrumentation for that reason.
#[cfg_attr(coverage_nightly, coverage(off))]
fn resolve_exact_file_path(
  resolver: &Resolver,
  import_path_str: &str,
  source_file_dir: &Path,
  root_path: &Path,
  aliases: &Aliases,
  root_dir: Option<&str>,
) -> Option<PathBuf> {
  let root_dir = root_dir.map(Path::new);

  // Handle absolute imports (starting with /)
  if import_path_str.starts_with('/') {
    let path_without_slash = import_path_str.trim_start_matches('/');

    // First try aliased paths
    for aliased_path in possible_aliased_paths(import_path_str, aliases) {
      if let Some(resolved) = try_resolve_aliased_path(&aliased_path, root_dir) {
        return Some(resolved);
      }
    }

    // Then try root path
    let root_based_path = root_path.join(path_without_slash);
    if let Some(resolved) = try_resolve_with_extensions(&root_based_path) {
      return Some(resolved);
    }
  }

  // Handle aliased imports (skip the first one which is the original path)
  let aliased_paths = possible_aliased_paths(import_path_str, aliases);
  for aliased_path in aliased_paths.iter().skip(1) {
    if let Some(resolved) = try_resolve_aliased_path(aliased_path, root_dir) {
      return Some(resolved);
    }

    if let Some(resolved) = try_resolve_as_module(resolver, aliased_path, source_file_dir) {
      return Some(resolved);
    }

    if let Some(resolved) = try_resolve_as_module(resolver, aliased_path, root_path) {
      return Some(resolved);
    }
  }

  // Use oxc_resolver for node_modules resolution
  debug!(
    "Resolving import '{}' from directory '{}'",
    import_path_str,
    source_file_dir.display()
  );

  if let Ok(resolution) = resolver.resolve(source_file_dir, import_path_str) {
    let resolved_path = resolution.full_path();

    debug!("oxc_resolver resolved to: {}", resolved_path.display());

    // Try to convert to pnpm path if applicable
    let pnpm_path = try_resolve_pnpm_path(&resolved_path);
    return Some(pnpm_path.clean());
  }

  // Fallback: try resolving from root path as well
  if let Ok(resolution) = resolver.resolve(root_path, import_path_str) {
    let resolved_path = resolution.full_path();

    debug!(
      "oxc_resolver resolved from root to: {}",
      resolved_path.display()
    );
    // Try to convert to pnpm path if applicable
    let pnpm_path = try_resolve_pnpm_path(&resolved_path);
    return Some(pnpm_path.clean());
  }

  None
}

/// Tries to find the corresponding pnpm path for a resolved node_modules path.
/// pnpm stores packages in
/// `node_modules/.pnpm/<package-name>@<version>/node_modules/<package-name>`. This
/// function checks if such a path exists and returns it if found.
#[cfg_attr(coverage_nightly, coverage(off))]
fn try_resolve_pnpm_path(resolved_path: &Path) -> PathBuf {
  let resolved_str = resolved_path.to_string_lossy();

  // Check if the path contains node_modules (but not .pnpm, which means it's
  // already a pnpm path)
  if !resolved_str.contains("node_modules") || resolved_str.contains(".pnpm") {
    return resolved_path.to_path_buf();
  }

  // Find the node_modules directory and the package path after it
  let Some(nm_idx) = resolved_str.find("node_modules/") else {
    return resolved_path.to_path_buf();
  };

  let after_nm = &resolved_str[nm_idx + "node_modules/".len()..];

  // Skip if already in .pnpm
  if after_nm.starts_with(".pnpm") {
    return resolved_path.to_path_buf();
  }

  // Extract package name and rest of path (handle scoped packages like @org/pkg)
  let (package_name, rest_path) = if after_nm.starts_with('@') {
    // Scoped package: @org/pkg/file.js
    let parts: Vec<&str> = after_nm.splitn(3, '/').collect();
    if parts.len() >= 2 {
      let pkg_name = format!("{}/{}", parts[0], parts[1]);
      let rest = if parts.len() > 2 { parts[2] } else { "" };
      (pkg_name, rest)
    } else {
      return resolved_path.to_path_buf();
    }
  } else {
    // Regular package: pkg/file.js
    let parts: Vec<&str> = after_nm.splitn(2, '/').collect();
    let pkg_name = parts[0].to_string();
    let rest = if parts.len() > 1 { parts[1] } else { "" };
    (pkg_name, rest)
  };

  // Construct the package directory path in node_modules
  let node_modules_base = &resolved_str[..nm_idx + "node_modules".len()];
  let package_dir = Path::new(node_modules_base).join(&package_name);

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
      .join(&package_name)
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

fn try_resolve_as_module(
  resolver: &Resolver,
  import_path: &Path,
  base_dir: &Path,
) -> Option<PathBuf> {
  let import_path = import_path.to_str()?;
  resolver
    .resolve(base_dir, import_path)
    .ok()
    .map(|resolution| try_resolve_pnpm_path(&resolution.full_path()).clean())
}

/// Resolves a single aliased candidate path against the filesystem.
///
/// Aliases that expand to absolute filesystem paths or to Turbopack's `/ROOT/`
/// placeholder are resolved directly against the filesystem rather than going
/// through module resolution, which expects relative or module-style paths.
fn try_resolve_aliased_path(aliased_path: &Path, root_dir: Option<&Path>) -> Option<PathBuf> {
  let aliased_str = aliased_path.to_string_lossy();
  let normalized_aliased_str = aliased_str.replace('\\', "/");

  // Handle /ROOT/ placeholder paths (used by Turbopack).
  // Replace /ROOT/ with the configured rootDir.
  if let Some(rest) = normalized_aliased_str.strip_prefix("/ROOT/") {
    let Some(root_dir) = root_dir else {
      // The placeholder cannot be rewritten without a configured `rootDir`. The
      // literal `/ROOT/...` path will not exist on disk, so resolution fails;
      // log it so the cause is visible rather than a silent NotFound.
      debug!(
        "skipping /ROOT/ aliased path {}: no rootDir configured in \
         unstable_module_resolution",
        aliased_str
      );
      return None;
    };

    let real_path = root_dir.join(rest);
    let real_path_display = real_path.display().to_string();
    debug!(
      "rewrote /ROOT/ aliased path {} -> {}",
      aliased_str, real_path_display
    );
    return try_resolve_with_extensions(&real_path);
  }

  if aliased_path.is_absolute() {
    return try_resolve_with_extensions(aliased_path);
  }

  None
}

/// Tries to resolve a path by checking various file extensions.
/// Handles three cases:
/// 1. Path already has a valid extension (e.g., `.js`, `.ts`) - use as-is, or
///    with a different code extension
/// 2. Path has a partial extension (e.g., `.stylex`) - append additional
///    extensions
/// 3. Path has no extension - try each extension
///
/// Returns `Some(path)` if a valid file is found, `None` otherwise.
#[cfg_attr(coverage_nightly, coverage(off))]
fn try_resolve_with_extensions(base_path: &Path) -> Option<PathBuf> {
  // First check if the path exists as-is
  if fs::metadata(base_path).is_ok() {
    return Some(base_path.to_path_buf().clean());
  }

  let path_str = base_path.to_string_lossy();

  for ext in EXTENSIONS.iter() {
    // Skip if the path already ends with this extension (we already checked it
    // above)
    if path_str.ends_with(ext) {
      continue;
    }

    let path_to_check = if let Some(existing_ext) = base_path.extension() {
      let existing_ext_str = existing_ext.to_string_lossy();
      // Check if this is already a valid extension
      if EXTENSIONS
        .iter()
        .any(|e| e.ends_with(existing_ext_str.as_ref()))
      {
        // Already has a valid extension and was checked above. The file can still have a
        // different code extension.
        return paths_with_other_extension(&path_str)
          .map(PathBuf::from)
          .find(|path| fs::metadata(path).is_ok())
          .map(|path| path.clean());
      } else {
        // Has a partial extension like .stylex, append the new extension
        PathBuf::from(format!("{}{}", base_path.display(), ext))
      }
    } else {
      // No extension, append one
      PathBuf::from(format!("{}{}", base_path.display(), ext))
    };

    if fs::metadata(&path_to_check).is_ok() {
      return Some(path_to_check.clean());
    }
  }

  None
}

// JS-parity: `possibleAliasedPaths`.
pub(crate) fn possible_aliased_paths(import_path_str: &str, aliases: &Aliases) -> Vec<PathBuf> {
  let mut result = vec![PathBuf::from(import_path_str)];

  if aliases.is_empty() {
    return result;
  }

  for (alias, values) in aliases.iter() {
    if let Some((before, rest)) = alias.split_once('*') {
      // Babel ignores the text after a second star.
      let after = rest.split_once('*').map_or(rest, |(after, _)| after);

      if import_path_str.starts_with(before) && import_path_str.ends_with(after) {
        // The two parts can use the same characters. Nothing is then left for the star.
        let end = (import_path_str.len() - after.len()).max(before.len());
        let replacement_string = &import_path_str[before.len()..end];

        for value in values {
          result.push(PathBuf::from(value.replace('*', replacement_string)));
        }
      }
    } else if alias == import_path_str {
      result.extend(values.iter().map(PathBuf::from));
    }
  }

  result
}
