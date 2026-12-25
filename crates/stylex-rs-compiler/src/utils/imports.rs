use rustc_hash::FxBuildHasher;
use swc_core::{
  atoms::Wtf8Atom,
  ecma::{
    ast::{CallExpr, Callee, ExportAll, Expr, ImportDecl, Lit, NamedExport, Program, Str},
    utils::stack_size::maybe_grow_default,
    visit::{Visit, VisitWith},
  },
};

/// The specifiers of the modules that `program` imports, in source order and
/// without duplicates.
///
/// Call this after the type strip and before the StyleX transform. Before the
/// strip, the module still has type-only imports. After the StyleX transform,
/// the module can have an import that the source does not have.
///
/// The list has each static import, each re-export, and each dynamic import
/// with a literal specifier. It does not have a `require` call. The strip
/// changes `import a = require('./a')` to such a call, so that form is not in
/// the list.
pub(crate) fn collect_imports(program: &Program) -> Vec<String> {
  let mut collector = ImportCollector::default();
  program.visit_with(&mut collector);

  collector
    .specifiers
    .iter()
    // A specifier with a lone surrogate has no UTF-8 form and names no file.
    // A lossy copy would name a different module.
    .filter_map(|specifier| specifier.as_str().map(str::to_owned))
    .collect()
}

/// Holds atoms and not strings, so that a repeated specifier costs no copy.
#[derive(Default)]
struct ImportCollector {
  specifiers: indexmap::IndexSet<Wtf8Atom, FxBuildHasher>,
}

impl ImportCollector {
  fn add(&mut self, specifier: &Str) {
    self.specifiers.insert(specifier.value.clone());
  }
}

impl Visit for ImportCollector {
  fn visit_import_decl(&mut self, import: &ImportDecl) {
    self.add(&import.src);
  }

  fn visit_export_all(&mut self, export: &ExportAll) {
    self.add(&export.src);
  }

  fn visit_named_export(&mut self, export: &NamedExport) {
    if let Some(src) = &export.src {
      self.add(src);
    }
  }

  fn visit_expr(&mut self, expression: &Expr) {
    // Generated code can have a chain of thousands of operands, one inside the other.
    maybe_grow_default(|| expression.visit_children_with(self));
  }

  fn visit_call_expr(&mut self, call: &CallExpr) {
    // Only the running module knows a computed specifier, so it is not added.
    if matches!(call.callee, Callee::Import(_))
      && let Some(specifier) = call.args.first()
      && let Some(specifier) = literal_specifier(&specifier.expr)
    {
      self.specifiers.insert(specifier);
    }

    // An argument can hold an import of its own.
    call.visit_children_with(self);
  }
}

/// The text of a specifier that is a string, or a template with no expression.
fn literal_specifier(specifier: &Expr) -> Option<Wtf8Atom> {
  match specifier {
    Expr::Lit(Lit::Str(specifier)) => Some(specifier.value.clone()),
    Expr::Tpl(template) if template.exprs.is_empty() => template.quasis.first()?.cooked.clone(),
    Expr::Paren(paren) => literal_specifier(&paren.expr),
    _ => None,
  }
}

#[cfg(test)]
#[path = "../tests/imports_tests.rs"]
mod tests;
