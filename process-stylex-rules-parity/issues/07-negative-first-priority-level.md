# 07 — A first rule at priority level -1 throws upstream

**Status:** in-review

The reference starts its grouping with `lastKPri = -1` and no group, so when
the first sorted rule has `Math.floor(priority / 1000) === -1` (a priority from
-1000 to less than 0), `acc[acc.length - 1].push` throws. The port wrote the
rule.

- [x] `ProcessStylexRulesError::FirstRuleBelowZero`
- [x] Tests for -1, -0.5, -1000, -999.999 (refused) and -1001, a later rule at
      level -1, `-0` (written)
