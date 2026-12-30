//! Tests for the path utility function: `relative_path`.

use std::path::PathBuf;

use crate::utils::relative_path;

/// Verifies relative path computation from a root.
#[test]
fn relative_path_basic() {
  #[cfg(unix)]
  {
    let root = PathBuf::from("/root");
    let file = root.join("src").join("file.ts");
    let result = relative_path(&file, &root);
    assert_eq!(result, PathBuf::from("src").join("file.ts"));
  }

  #[cfg(windows)]
  {
    let root = PathBuf::from(r"C:\root");
    let file = root.join("src").join("file.ts");
    let result = relative_path(&file, &root);
    assert_eq!(result, PathBuf::from("src").join("file.ts"));
  }
}

/// Verifies relative path when file is outside root (produces `../`).
#[test]
fn relative_path_with_parent() {
  #[cfg(unix)]
  {
    let root = PathBuf::from("/root");
    let file = PathBuf::from("/other").join("file.ts");
    let result = relative_path(&file, &root);
    assert_eq!(result, PathBuf::from("..").join("other").join("file.ts"));
  }

  #[cfg(windows)]
  {
    let root = PathBuf::from(r"C:\root");
    let file = PathBuf::from(r"C:\other").join("file.ts");
    let result = relative_path(&file, &root);
    assert_eq!(result, PathBuf::from("..").join("other").join("file.ts"));
  }
}
