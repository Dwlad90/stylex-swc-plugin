# Review: rollup options made once (item 2a)

Change: compiler options normalized once at plugin creation; a module that
needs an input source map gets its own copy. New test `reads each module
through its own source map` fails when the map leaks into the shared object.

- Standards: `needsInputSourceMap` → `fetchCombinedMap` (it now means "fetch").
  include/exclude read live while other options are fixed → read once too.
- Spec: correct; shared options never written; user map precedence unchanged.
  Options are fixed at plugin creation (the Rollup contract) → comment says so.
- Performance: nothing slower; the per-module normalize and its allocations are
  gone; NAPI reads options by value either way.
- Security: none; the native side gets its own copy.
