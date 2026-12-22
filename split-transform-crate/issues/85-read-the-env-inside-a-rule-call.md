# 85 — Read the env inside a rule call

**What to fix:** `stylex.env.<name>` folds inside `stylex.create` and refuses
inside the three rule calls -- `keyframes`, `positionTry` and
`viewTransitionClass`. The reference folds it in all four.

Measured with the probe against `@stylexjs/babel-plugin` 0.19.0, with
`env: { brandPrimary: '#123456' }`:

| Source                                                        | Here                                                             | Upstream                        |
| ------------------------------------------------------------- | ---------------------------------------------------------------- | ------------------------------- |
| `stylex.create({ a: { color: stylex.env.brandPrimary } })`      | `{ a: { kMwMTN: "x1tfn4g9", $$css: true } }`                     | the same                        |
| `stylex.keyframes({ from: { color: stylex.env.brandPrimary } })`| REFUSED: `Only static values are allowed inside of a keyframes() call.` | `"xvc6sa4-B"`            |
| `stylex.positionTry({ top: stylex.env.brandPrimary, ... })`     | REFUSED: `Only static values are allowed inside of a positionTry() call.` | `"--xl9eqvh"`           |

A build that writes one theme value in a `create` and the same value in a
`keyframes` stops on the second, and the author has no way to tell from the
sentence that the first one worked.

**Where it starts.** `build_rule_call_eval_config` in
`transform/stylex/visitor_utils.rs` folds `StateManager::apply_stylex_env` into
the map, which registers `env` as a *member* of the namespace. That is not what
makes `stylex.env.<name>` resolve; `register_env_in_namespace_fold` is, and it
is called only where a `create` call sets its evaluation up.

**What makes it hard.** `register_env_in_namespace_fold` names the reason it is
not called for the rule calls: registering the namespace there turned four
refusals into silent drops, because a bare `stylex` written where a static
value belongs then materializes into an object. So the answer is not to call it
in `build_rule_call_eval_config`; it is to make the two-level member read
resolve without registering the bare namespace, and to keep a bare `stylex`
refusing.

**How old it is.** Not introduced by the crate split. `register_env_in_namespace_fold`
carries the trade on `develop` as well.

**Blocked by:** None.

**Status:** resolved

- [x] `stylex.env.<name>` folds inside all three rule calls
- [x] A bare `stylex` written where a static value belongs still refuses, in all
      four calls
- [x] A parity corpus row covers one rule call reading the env

## Comments

Found while recording the preconditions the cached rule-call function map rests
on ([83](./83-build-the-keyframes-function-map-once.md)). The case that found it
was meant to measure that the second rule call of a module still reads the env;
it cannot, because the first one does not read it either. The cache precondition
is measured against the builder instead, by
`the_env_survives_into_every_map_the_module_asks_for`.

### Where it landed

`35cb3c916 fix(stylex_evaluator): read the env inside every call that folds a
style`, then `5af637a7d test(parity): compile a corpus row under an environment
of its own`.

The two-level read is answered by the evaluator, off the map of what the
namespace *has* rather than off the namespace as a value:
`namespace_env_object` in `crates/stylex-evaluator/src/evaluate/nodes/member_expression.rs`.
`apply_stylex_env` already registered `env` as a member of every namespace in
every map, so nothing in the call handlers changed and
`register_env_in_namespace_fold` stays a `create`-only registration -- which is
what keeps a bare `stylex` refusing in the other three calls.

Two readings went with it:

- A name the map binds as a value wins over the namespace of the same name.
  That is the rule the map already had, and it is why a read off the namespace's
  entries cannot look past a binding. It is not what a dynamic style's parameter
  does: the map is keyed by name and not by binding, so a parameter spelled
  `stylex` reads the import on both compilers -- deliberately, and unchanged
  here.
- The theme-reference fast path no longer asks a namespace for its value. That
  is what made the chain refuse before this: the fast path evaluated the base
  of `stylex.env.brandPrimary` and the base is deliberately bound to nothing.

Only an environment entry is answered this way. Every other entry a namespace
carries stands for a helper, and a helper read with no call around it refuses
as it did before.

### The three calls the ticket did not name

Measured while the rule calls were taken, and the same defect: `defineVars`,
`createTheme` and their nested forms refused the read too. Those maps do bind
the namespace name -- the fold carries `types` -- so the member surface is not
what they were missing; the fold was one key short. `build_eval_config` and the
`createTheme` builder now register `env` in the fold beside `types`, through the
same `register_env_in_namespace_fold` the `create` call uses.

`defineConsts` needed nothing: its map binds no namespace name, so the member
surface answers it as it answers the rule calls.

So the environment now reads the same way in all ten producers: `create`,
`keyframes`, `positionTry`, `viewTransitionClass`, `defineVars`, `defineConsts`,
`createTheme` and the three nested forms.

### What both compilers now print

Measured against `@stylexjs/babel-plugin` 0.19.0 with
`env: { brandPrimary: '#123456' }`. Every class name below is the reference
compiler's own.

| Source                                                           | Both                |
| ---------------------------------------------------------------- | ------------------- |
| `stylex.create({ a: { color: stylex.env.brandPrimary } })`         | `x1tfn4g9`          |
| `stylex.keyframes({ from: { color: stylex.env.brandPrimary } })`   | `xm0x84f-B`         |
| `stylex.positionTry({ positionAnchor: '--anchor', top: … })`       | `--x1fv2sc5`        |
| `stylex.viewTransitionClass({ group: { color: … } })`              | `x1o824iq`          |
| `keyframes({ from: { color: env.brandPrimary } })`, named import   | `xm0x84f-B`         |
| `sx.keyframes({ from: { color: sx.env.brandPrimary } })`           | `xm0x84f-B`         |
| `stylex['env']` and `stylex[key]`, one key two spellings           | `xm0x84f-B`         |
| `firstThatWorks('var(--a)', stylex.env.brandPrimary)` in a step    | `x1t91c3g-B`        |
| `stylex.defineVars({ brand: stylex.env.brandPrimary })`            | `x1g6q80m`          |
| `stylex.defineConsts({ brand: stylex.env.brandPrimary })`          | `xrsebnu`           |
| `stylex.createTheme(vars, { brand: stylex.env.brandPrimary })`     | `x1gposiy`          |

Five corpus rows carry the calls a corpus subject can write, under a new
per-row `env` setting -- the one option a subject cannot state in its own
source. They read `identical`, and the run stays at 0 unexpected.
`defineVars` and `defineConsts` are not among them: both are allowed only in a
module that declares variables, and the harness compiles every subject under one
file name.

### Two divergences measured and left alone

Both are about a value the configuration does not hold, and neither is this
ticket:

- A bare `stylex` inside a rule call refuses here and is dropped upstream, which
  writes an empty step under a name the module goes on using. The refusal is
  what the ticket asked to keep.
- An `env` name the configuration has not got refuses here and reads as
  `undefined` upstream, which drops the declaration. A `create` call refuses it
  on both sides, with sentences worded differently.
