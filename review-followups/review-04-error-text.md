# Item 4: error-text parity

Worklist: the parity harness's 27 "both reject (diverged)" rows.
- 7: the reference's text is an engine crash or JS internal → keep ours.
- 2: lone surrogate, refused at different stages (pinned family) → keep.
- 16: the reference says only "Unsupported expression: CallExpression"; ours
  names the function or rule → keep (repo's documented choice).
- Changed: a read of `constructor` now gets the reference's
  BLOCKED_PROPERTY_ACCESS text. `constructor` left the escaping set, so the
  two sets do not overlap; the escaping sentence is for call/apply/bind.

Review: no blocking defects; the set of refused names is unchanged. Nits
applied: `constructor` removed from ESCAPING_PROPERTIES; formatter test uses
`call`. Parity row modules-15 now both-reject; prototype-sweep account renamed.
