# stylex-rs-compiler

The NAPI-RS boundary: the whole pipeline packaged as one Node-callable
`transform`, plus the TypeScript wrapper shipped alongside it. Both sides of the
boundary live here, and the vocabulary is where they have to agree.

## Language

**Transform result**:
`StyleXTransformResult` — `{ code, metadata, map, imports }`. The single return
shape every bundler plugin in `packages/` consumes.
_Avoid_: output, compile result, artifact

**Import list**:
The `imports` field of the transform result: the specifiers of the modules that
the source imports, read after the import elision and before the StyleX
transform. So it has no type-only import and no import that the transform adds.
With `swcPlugins`, it describes the output of the plugins. It is absent when the
file filter skips the file. `moduleImports` gives the same list without a StyleX
transform and without output code, for a caller that knows that the module does
not use StyleX. It does not run `swcPlugins` and has no file filter.
_Avoid_: dependencies, dependency graph, module requests

**Metadata tuple**:
The serialized form of a
[MetaData](../stylex-types/CONTEXT.md) — a three-element array
`[className, { ltr, rtl }, priority]`. `rtl` is always set, and is `null` where
the rule has no mirrored counterpart. A `Const` entry carries `constKey` and
`constVal` as well. An array rather than an object, for parity with the
JavaScript StyleX ecosystem.
_Avoid_: rule, style entry, injected style

**Stylesheet step**:
`processStylexRules(rules, config)`, exported beside `transform`: every
metadata tuple a build emitted, assembled into the one sheet the bundler plugins
write, through [stylex-stylesheet](../stylex-stylesheet/CONTEXT.md). `config`
is the reference's, a boolean standing for `useLayers` or its options object.
The same bytes and the same errors as `@stylexjs/babel-plugin`'s export for
every input: a **gate** in JavaScript packs the rules for the native sheet when
it can prove that sheet is the reference's, and the **fallback** runs a
vendored copy of the reference for every other input. `parity:sheets` holds the
sheets on every pull request.

A panic in the native sheet answers `null`, so the fallback writes the sheet.
A panic in `mediaQueryWidthBound`, which the fallback's sort calls, throws a
JavaScript error that holds the message of the panic: a `null` there would sort
the rule as if it had no bound and hide the fault. A `rules` array from
another realm (a Jest `vm` context, for example) always takes the fallback,
which is about two times slower but correct. The coverage gate excludes this
crate, so the panic arms and the NAPI entries are held by the JS suite, not by
the gate.
_Avoid_: CSS generation, sheet writer, post-processing

**Native binding**:
Three build artifacts, not one. `napi build` emits the addon as
`dist/rs-compiler.<platform>-<arch>.node`, plus a generated loader
`dist/transform.js` and its `.d.ts`, which picks the right addon for the host.
`build:ts` then emits the wrapper `dist/index.js`, the package `main`.
`src/index.ts` imports the loader, never a `.node` directly, and the JS test
suite imports `dist/index.js` — so a stale addon or a stale wrapper makes that
suite meaningless.
_Avoid_: addon, dll, wasm

**Chained map**:
An input source map from earlier tooling, passed as `orig` so the emitted map
describes the authored file rather than the code the transform received.
`sourcesContent` has to be seeded onto it explicitly: on the chained path the
builder returns `orig` verbatim, so nothing it would otherwise have inlined
survives.
_Avoid_: input map, source map, remapping

**Const enum shim**:
The frozen objects `index.ts` exports for `SourceMaps` and
`PropertyValidationMode`, because TypeScript erases `const enum`s and ESM
consumers would get no runtime values. Both are `Object.freeze`d and keyed
`Throw` / `Warn` / `Silent` style, but they differ in what they hold:
`SourceMaps` is typed as the native enum, so passing one still typechecks, and
its values are `'True'`, `'False'` and `'Inline'`; `PropertyValidationMode` is
`as const` over the lowercase `'throw'`, `'warn'` and `'silent'`.
_Avoid_: constants, enum export

**File filter**:
`shouldTransformFile` — the include/exclude check applied in TypeScript before
the native call, so a file outside the pattern never crosses the boundary.
_Avoid_: matcher, glob check, guard

**Import elision**:
The type-stripping pass that drops an import specifier nothing in the module
references as a _value_. It is TypeScript's own rule and wrong for a JavaScript
input, which has no type-only imports to remove, so `is_javascript_input`
decides. The pass runs between the resolver and the StyleX transform, so what it
elides the transform never sees. See
[ADR 0001](./docs/adr/0001-a-typescript-module-reads-an-unreferenced-import-as-a-type.md).
_Avoid_: tree shaking, dead import removal, pruning

**Target allocator**:
The `#[global_allocator]` a published `.node` links, which is a property of the
target rather than of the code. `swc_malloc` chooses one for six of the eight
targets `napi.targets` lists and declines every musl target, so the addon names
mimalloc itself for `x86_64-unknown-linux-musl` and
`aarch64-unknown-linux-musl`. `src/tests/allocator_tests.rs` holds the
declaration to the published list, and the workspace manifest carries the
measurement. Adding a musl target is a decision, not a copied line: mimalloc
segfaulted on ARM64 musl before v2.0.5.
_Avoid_: memory allocator setting, malloc flag, mimalloc feature

**glibc floor**:
The oldest glibc that a published linux-gnu `.node` loads on: 2.34, the version
that Amazon Linux 2023 ships. A binary needs the highest glibc version of the
symbols it links, and a new glibc can add a new version of an old symbol.
`src/glibc_compat.rs` binds such a symbol to its old version, and
`.github/scripts/check-glibc-floor.mjs` stops a release whose binary needs more.
The release then tests each linux-gnu binding on Amazon Linux 2023, so the test
suite also runs against the C library of the floor.
_Avoid_: minimum glibc, glibc requirement

**Env nesting budget**:
`MAX_ENV_NESTING_DEPTH` — how far `napi_value_to_expr` descends into the
`stylex.env` object before it reads a value as null. The reader recurses once
per object or array, and a stack overflow aborts the process rather than
panicking, so `catch_unwind` never sees it and JavaScript gets no error. The
budget is stated because the stack it must fit is not: the main thread gets 8 MB
on macOS and 1 MB on Windows. A cycle in the object is the same case with no
bottom at all.
_Avoid_: recursion limit, max depth, stack guard

**Child script harness**:
`__test__/nodeScript.ts` — runs a generated script in a child Node process from
a file on disk. A test that must observe an abort of a process cannot make the
assertion inside that process. The file matters as much as the child: Windows
caps a command line at 32767 characters, and Node gives `-e` source to its
TypeScript parser, which needs more stack than a Windows main thread has.
_Avoid_: spawn helper, subprocess runner, eval harness
