# Review: put-off refusal on a losing operand (item 3)

Bug: in a callback, `true || mk()` with `function mk(){}` failed the build
("Cannot carry the function 'mk' into a fold"); the reference compiles `true`.

Three review rounds (standards, spec, performance, security each time):
1. Whole right side deferred. Findings: keyframes before an uncarriable part
   lost (Babel declares it); docs said "callback" only; `??` order unpinned;
   duplicated put-off fact; error mapping in the wrong module; repeated arms.
2. Redesign: refusal deferred per part (`__sxPutOff(<position>)`). Findings:
   over-refusal via a declaration's default; IndexMap overwrite on rollback;
   Rewrite vs Ordinals on duplicate spans; naming; data clump (FoldScript);
   allocations; ADR for the thrown-number invariant; nested-logical gap.
3. Final: no blocking defects. Notes applied: method-receiver difference
   documented; "never holds" claim corrected; comment on the Rewrite arm.

Documented differences (pinned by tests): a hole/spread/shorthand/computed key/
method in a literal, a method refused by its name, and a refusal inside a
callback on the losing side.

Gate: nextest 10590, doc, clippy, fmt, coverage 0, harvest, rs-compiler test,
parity 0 unexpected, markdown format + lint.
