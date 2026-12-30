use swc_core::{
  common::{DUMMY_SP, util::take::Take},
  ecma::{
    ast::{Callee, Decorator, Expr, MemberProp, ParenExpr},
    utils::stack_size::maybe_grow_default,
    visit::{VisitMut, VisitMutWith},
  },
};

/// Tells whether the source can have a decorator that starts with a parenthesis. White space
/// and comments can be between the `@` and the parenthesis.
///
/// A module can have this text for a different reason, so the answer can be a false `true`.
pub(crate) fn has_decorator_parentheses(source: &str) -> bool {
  source.split('@').skip(1).any(|rest| {
    rest.starts_with(|next: char| matches!(next, '(' | '\u{feff}') || next.is_whitespace())
      || rest.starts_with("/*")
      || rest.starts_with("//")
  })
}

/// Puts the parentheses back around the expression of a decorator that needs them.
///
/// The `fixer` pass removes them, because it does not know the grammar of a decorator. But
/// `@(a[0]) b` and `@a[0] b` are different code: the second one declares a member `[0]`.
///
/// Run it after the `fixer` pass.
#[derive(Default)]
pub(crate) struct DecoratorParentheses;

impl VisitMut for DecoratorParentheses {
  fn visit_mut_decorator(&mut self, decorator: &mut Decorator) {
    decorator.visit_mut_children_with(self);

    if !needs_no_parentheses(&decorator.expr) {
      *decorator.expr = Expr::Paren(ParenExpr {
        span: DUMMY_SP,
        expr: decorator.expr.take(),
      });
    }
  }

  fn visit_mut_expr(&mut self, expression: &mut Expr) {
    // Generated code can have a chain of thousands of operands, one inside the other.
    maybe_grow_default(|| expression.visit_mut_children_with(self));
  }
}

/// A decorator is a name with members, `@a.b`, and at most one call, `@a.b()`. All other
/// expressions need parentheses.
fn needs_no_parentheses(expression: &Expr) -> bool {
  match expression {
    Expr::Call(call) => matches!(&call.callee, Callee::Expr(callee) if is_member_path(callee)),
    Expr::Paren(_) => true,
    _ => is_member_path(expression),
  }
}

fn is_member_path(expression: &Expr) -> bool {
  match expression {
    Expr::Ident(_) => true,
    Expr::Member(member) => {
      !matches!(member.prop, MemberProp::Computed(_)) && is_member_path(&member.obj)
    },
    _ => false,
  }
}
