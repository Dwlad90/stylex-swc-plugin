import sys
p = 'crates/stylex-stylesheet/src/process.rs'
s = open(p).read()
old_start = s.index("/// What a rule's priority gains once its constants are known")
old_end = s.index("/// Every rule with the constants substituted into its texts")
new = '''/// A rule's priority once its constants are known (facebook/stylex#1989). A
/// `defineConsts` at-rule used as a condition key reaches the compile step as
/// its placeholder, `var(--x)`, and the rule's priority took `getPriority` of
/// the placeholder for it, [`PLACEHOLDER_PRIORITY`], where the literal at-rule
/// gets 30, 200 or 300. For each placeholder the text uses as a wrapper,
/// `var(--x){` (the reference's `/var\\(--[A-Za-z0-9_-]+\\)(?=\\{)/g`), whose
/// constant resolves to a text that starts with `@`, the difference is added,
/// so the rule sorts and is layered as if the at-rule were written inline.
///
/// A wrapper is corrected only while the priority still holds the
/// placeholder's share. Variable and theme rules count their at-rules in a
/// fractional priority below that share, so they keep the priority they have.
/// A placeholder of a constant the sheet does not declare, a constant that is
/// not a string and a text that is not a string change nothing.
fn adjust_const_at_rule_priority(
  text: &JsValue,
  priority: f64,
  constants: &OrderedConstants,
) -> Result<f64, ProcessStylexRulesError> {
  let JsValue::String(text) = text else {
    return Ok(priority);
  };

  let mut adjusted = priority;
  for placeholder in CONSTANT_REFERENCE.find_iter(text) {
    if !text[placeholder.end()..].starts_with('{') {
      continue;
    }
    let placeholder = placeholder.as_str();
    let Some(JsValue::String(value)) = constants.get(placeholder) else {
      continue;
    };
    // The comparison is false for a `NaN` priority, as in the reference.
    if !value.starts_with('@') || !(adjusted >= PLACEHOLDER_PRIORITY) {
      continue;
    }
    let value_priority = match at_rule_priority(value) {
      Some(value_priority) => value_priority,
      // Outside the table, `getPriority` reads the value through the
      // pseudo-class tables, which live in the compile step's crate and
      // match on `:`, and then falls back as it does for the placeholder.
      None if value.contains(':') => {
        return Err(ProcessStylexRulesError::AtRuleConstantOutsideTheTable {
          placeholder: placeholder.to_owned(),
          at_rule: value.split_whitespace().next().unwrap_or(value).to_owned(),
        });
      },
      None => PLACEHOLDER_PRIORITY,
    };
    // Added one wrapper at a time, in the reference's order, so a fractional
    // priority rounds as it does there.
    adjusted += value_priority - PLACEHOLDER_PRIORITY;
  }

  Ok(adjusted)
}

'''
s = s[:old_start] + new + s[old_end:]
s = s.replace("/// ([`const_at_rule_priority_delta`]). A rule", "/// ([`adjust_const_at_rule_priority`]). A rule")
s = s.replace('''    let delta = const_at_rule_priority_delta(&rule.style().ltr, constants)?;''',
'''    let priority = adjust_const_at_rule_priority(&rule.style().ltr, rule.priority(), constants)?;
    let priority_changed = priority.to_bits() != rule.priority().to_bits();''')
s = s.replace("if ltr.is_none() && rtl.is_none() && delta == 0.0 {", "if ltr.is_none() && rtl.is_none() && !priority_changed {")
s = s.replace("out.push(Cow::Owned(rule.rebuilt(style, rule.priority() + delta)));", "out.push(Cow::Owned(rule.rebuilt(style, priority)));")
open(p, 'w').write(s)
