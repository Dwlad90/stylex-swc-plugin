use indexmap::IndexSet;
use rustc_hash::FxHashMap;
use serde::Deserialize;
use std::{
  fs::read_to_string,
  path::{Path, PathBuf},
};
use stylex_macros::stylex_panic;

use crate::file_system::find_closest_path;

/// The fields of a package.json that the compiler reads. The other ones can have any type.
#[derive(Deserialize, Debug, Default, Clone)]
pub struct PackageJsonExtended {
  pub name: Option<String>,
}

/// Reads a package.json file, or gives the answer that `package_json_seen` has for it.
#[cfg_attr(coverage_nightly, coverage(off))]
pub fn get_package_json(
  file: &Path,
  package_json_seen: &mut FxHashMap<String, PackageJsonExtended>,
) -> PackageJsonExtended {
  let file_path = file.to_string_lossy();

  if let Some(package_json) = package_json_seen.get(file_path.as_ref()) {
    return package_json.clone();
  }

  let Ok(text) = read_to_string(file) else {
    stylex_panic!("Failed to read package.json file: {}", file_path);
  };
  let package_json = match serde_json::from_str::<PackageJsonExtended>(&text) {
    Ok(package_json) => package_json,
    Err(error) => stylex_panic!(
      "Failed to parse `{}` file. Error: {}.\n\nPossible reasons:\n\
        - The JSON structure might be incorrect.\n\
        - There might be a syntax error in the JSON.\n\
        - Ensure all required fields are present and correctly formatted.",
      file_path,
      error
    ),
  };

  package_json_seen.insert(file_path.into_owned(), package_json.clone());

  package_json
}

pub fn find_closest_package_json(path: &Path) -> Option<PathBuf> {
  find_closest_path(path, "package.json")
}

pub fn find_closest_node_modules(path: &Path) -> Option<PathBuf> {
  find_closest_path(path, "node_modules")
}

/// Recursively locates `node_modules` directories from `path` up to the
/// repository root. All branches depend on real filesystem state (`exists()`,
/// `find_closest_path`) that cannot be reproduced deterministically in unit
/// tests without an in-memory FS shim.
#[cfg_attr(coverage_nightly, coverage(off))]
pub fn recursive_find_node_modules(
  path: &Path,
  known_git_dir: Option<PathBuf>,
) -> IndexSet<PathBuf> {
  let mut node_modules_paths = IndexSet::new();

  if path.eq(Path::new("/")) {
    // Root-level `node_modules` lookup is environment-dependent and excluded from
    // coverage.
    let root_node_modules = path.join("node_modules");

    if root_node_modules.exists() {
      node_modules_paths.insert(root_node_modules);
    }

    return node_modules_paths;
  }

  let Some(closest_node_modules_path) = find_closest_node_modules(path) else {
    return node_modules_paths;
  };

  node_modules_paths.insert(closest_node_modules_path.clone());

  if let Some(repository_git_dir) = known_git_dir.or_else(|| find_closest_path(path, ".git")) {
    let repository_root = repository_git_dir.parent().unwrap_or(Path::new("/"));

    let closest_modules_parent = closest_node_modules_path
      .parent()
      .and_then(|p| p.parent())
      .unwrap_or(Path::new("/"));

    if repository_root.eq(closest_modules_parent) {
      let root_node_modules = repository_root.join("node_modules");

      if root_node_modules.exists() {
        node_modules_paths.insert(root_node_modules);
      }
    } else if closest_modules_parent.starts_with(repository_root) {
      node_modules_paths.extend(recursive_find_node_modules(
        closest_modules_parent,
        Some(repository_git_dir),
      ));
    }
  }

  node_modules_paths
}

#[cfg(test)]
mod tests;
