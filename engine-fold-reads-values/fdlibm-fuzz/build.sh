#!/usr/bin/env bash
# Builds the fuzz binary from the fdlibm ports of the worktree in $1.
# Usage: build.sh <worktree> <output binary>
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
src="$1/crates/stylex-evaluator/src/evaluate/engine_fold/math"
work="$(mktemp -d)"
mkdir -p "$work/fdlibm"
cp "$here/fz/src/main.rs" "$work/main.rs"
cp "$src/fdlibm.rs" "$work/fdlibm.rs"
for f in "$src"/fdlibm/*.rs; do cp "$f" "$work/fdlibm/"; done
rustc --edition 2024 -O -C overflow-checks=on -A dead_code -A unused "$work/main.rs" -o "$2"
rm -rf "$work"
