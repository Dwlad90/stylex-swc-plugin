use stylex_utils::collections::FxIndexSet;
use swc_core::{
  atoms::Wtf8Atom,
  common::{Mark, SyntaxContext},
  ecma::{
    ast::{
      BinaryOp, CallExpr, Callee, ExportAll, Expr, ImportDecl, Lit, NamedExport, Program, Str,
    },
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
/// The list has each static import, each re-export, and each dynamic import or
/// `require` call with a literal specifier. If a condition selects the
/// specifier, the list has each literal that it can select.
///
/// `unresolved_mark` is the mark that the resolver gave to a name with no
/// declaration in the module. A module in a bundled file has a `require` of its
/// own, whose specifiers name no file.
pub(crate) fn collect_imports(program: &Program, unresolved_mark: Mark) -> Vec<String> {
  let mut collector = ImportCollector {
    specifiers: FxIndexSet::default(),
    unresolved: SyntaxContext::empty().apply_mark(unresolved_mark),
  };
  program.visit_with(&mut collector);

  collector
    .specifiers
    .iter()
    // A specifier with a lone surrogate has no UTF-8 form and names no file.
    // A lossy copy would name a different module.
    .filter_map(|specifier| specifier.as_str().map(str::to_owned))
    .collect()
}

struct ImportCollector {
  /// Atoms and not strings, so that a repeated specifier costs no copy.
  specifiers: FxIndexSet<Wtf8Atom>,
  /// The context of a name with no declaration in the module.
  unresolved: SyntaxContext,
}

impl ImportCollector {
  fn add(&mut self, specifier: &Str) {
    self.specifiers.insert(specifier.value.clone());
  }

  /// Tells whether the call loads the module that its first argument names.
  fn is_import(&self, call: &CallExpr) -> bool {
    match &call.callee {
      Callee::Import(_) => true,
      Callee::Expr(callee) => matches!(
        &**callee,
        Expr::Ident(name) if name.sym == "require" && name.ctxt == self.unresolved
      ),
      Callee::Super(_) => false,
    }
  }

  /// Adds each literal that the expression can give. Only the running module
  /// knows a different value, so it is not added.
  fn add_literals(&mut self, specifier: &Expr) {
    match specifier {
      Expr::Lit(Lit::Str(specifier)) => self.add(specifier),
      Expr::Tpl(template) if template.exprs.is_empty() => {
        self.specifiers.extend(
          template
            .quasis
            .iter()
            .filter_map(|text| text.cooked.clone()),
        );
      },
      Expr::Paren(paren) => self.add_literals(&paren.expr),
      Expr::Cond(condition) => maybe_grow_default(|| {
        self.add_literals(&condition.cons);
        self.add_literals(&condition.alt);
      }),
      Expr::Bin(operation)
        if matches!(
          operation.op,
          BinaryOp::LogicalOr | BinaryOp::LogicalAnd | BinaryOp::NullishCoalescing
        ) =>
      {
        maybe_grow_default(|| {
          self.add_literals(&operation.left);
          self.add_literals(&operation.right);
        });
      },
      _ => {},
    }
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
    if self.is_import(call)
      && let Some(specifier) = call.args.first()
      && specifier.spread.is_none()
    {
      self.add_literals(&specifier.expr);
    }

    // An argument can hold an import of its own.
    call.visit_children_with(self);
  }
}

#[cfg(test)]
#[path = "tests/imports_tests.rs"]
mod tests;
