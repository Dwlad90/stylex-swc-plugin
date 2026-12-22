
/// A `defineVars` variable and a `createTheme` override under an imported
/// media constant: each counts the at-rule in its own fractional priority
/// (0.2 and 0.6), below the placeholder's share, so both keep it, and each
/// conditional rule follows its default in the same layer. The rules of the
/// test of the same name, measured on the published plugin.
#[test]
fn variable_and_theme_rules_under_an_imported_at_rule_constant_keep_their_priorities() {
  let rules = [
    constant("x1r2wpmh", text("@media (max-width: 600px)")),
    rule("x1mmh4rn", ":root, .x1mmh4rn{--x1jwwzce:blue;}", None, 0.1),
    rule(
      "x1mmh4rn-1kkhlgn",
      "var(--x1r2wpmh){:root, .x1mmh4rn{--x1jwwzce:red;}}",
      None,
      0.2,
    ),
    rule("x14qsmo4", ".x14qsmo4, .x14qsmo4:root{--x1jwwzce:green;}", None, 0.5),
    rule(
      "x14qsmo4-1kkhlgn",
      "var(--x1r2wpmh){.x14qsmo4, .x14qsmo4:root{--x1jwwzce:yellow;}}",
      None,
      0.6000000000000001,
    ),
  ];

  let body = ":root, .x1mmh4rn{--x1jwwzce:blue;}\n\
     @media (max-width: 600px){:root, .x1mmh4rn{--x1jwwzce:red;}}\n\
     .x14qsmo4.x14qsmo4, .x14qsmo4.x14qsmo4:root{--x1jwwzce:green;}\n\
     @media (max-width: 600px){.x14qsmo4.x14qsmo4, .x14qsmo4.x14qsmo4:root{--x1jwwzce:yellow;}}";

  assert_eq!(
    sheet(&rules, &ProcessStylexRulesConfig::from(true)),
    format!("\n@layer priority1;\n@layer priority1{{\n{body}\n}}")
  );
  assert_eq!(sheet(&rules, &without_layers()), body);
}

/// The share is checked again before each wrapper, against the priority as
/// corrected so far: a rule at 3400 under two media constants is corrected
/// once, to 600, and then no longer holds the share, so the inner wrapper
/// leaves it there; one at 6400 is corrected for both, to 800. Measured on
/// the published plugin.
#[test]
fn a_wrapper_is_corrected_only_while_the_priority_holds_the_placeholder_share() {
  let rules = [
    constant("xm", text("@media (min-width: 10rem)")),
    constant("xn", text("@media (max-width: 20rem)")),
    rule("a", ".a{color:red}", None, 3000.0),
    rule("b", "var(--xm){var(--xn){.b.b{color:red}}}", None, 6400.0),
    rule("d", "var(--xm){var(--xn){.d.d{color:red}}}", None, 3400.0),
    rule("e", ".e{color:red}", None, 500.0),
  ];

  assert_eq!(
    sheet(&rules, &ProcessStylexRulesConfig::from(true)),
    "\n@layer priority1, priority2;\n@layer priority1{\n.e{color:red}\n\
     @media (min-width: 10rem){@media (max-width: 20rem){.d.d{color:red}}}\n\
     @media (min-width: 10rem){@media (max-width: 20rem){.b.b{color:red}}}\n}\n\
     @layer priority2{\n.a{color:red}\n}"
  );
}
