p = 'crates/stylex-stylesheet/src/process.rs'
s = open(p).read()
old = '''    // The comparison is false for a `NaN` priority, as in the reference.
    if !value.starts_with('@') || !(adjusted >= PLACEHOLDER_PRIORITY) {
      continue;
    }
    let value_priority = match at_rule_priority(value) {'''
new = '''    // A `NaN` priority is never at least the share, so it is kept.
    let holds_placeholder_share = adjusted >= PLACEHOLDER_PRIORITY;
    if !value.starts_with('@') || !holds_placeholder_share {
      continue;
    }
    let value_priority = match at_rule_priority(value) {'''
assert old in s
s = s.replace(old, new)
s = s.replace("/// A rule's priority once its constants are known (facebook/stylex#1989). A\n/// `defineConsts` at-rule", "/// A rule's priority once its constants are known. A `defineConsts` at-rule\n///")
open(p, 'w').write(s)
