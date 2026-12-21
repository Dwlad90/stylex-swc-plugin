#[cfg(test)]
mod live_declarations {
  use rustc_hash::FxHashSet;
  use swc_core::{
    common::{DUMMY_SP, SyntaxContext},
    ecma::ast::{
      AssignPatProp, BindingIdent, Decl, Expr, Ident, IdentName, MemberExpr, MemberProp, Module,
      ModuleItem, ObjectLit, ObjectPat, ObjectPatProp, Pat, Prop, PropName, PropOrSpread, Stmt,
      VarDecl, VarDeclKind, VarDeclarator,
    },
  };

  use crate::shared::utils::live_declarations::{build_decl_use_graph, compute_live_set};
  use stylex_state::state_manager::{DeclId, StateManager};

  fn ident(name: &str) -> Ident {
    Ident {
      span: DUMMY_SP,
      sym: name.into(),
      optional: false,
      ctxt: SyntaxContext::empty(),
    }
  }

  fn id(name: &str) -> DeclId {
    ident(name).to_id()
  }

  fn ident_expr(name: &str) -> Expr {
    Expr::Ident(ident(name))
  }

  fn var_decl_item(name: &str, init: Expr) -> ModuleItem {
    ModuleItem::Stmt(Stmt::Decl(Decl::Var(Box::new(VarDecl {
      span: DUMMY_SP,
      ctxt: SyntaxContext::empty(),
      kind: VarDeclKind::Const,
      declare: false,
      decls: vec![VarDeclarator {
        span: DUMMY_SP,
        name: Pat::Ident(BindingIdent {
          id: ident(name),
          type_ann: None,
        }),
        init: Some(Box::new(init)),
        definite: false,
      }],
    }))))
  }

  fn module(body: Vec<ModuleItem>) -> Module {
    Module {
      span: DUMMY_SP,
      body,
      shebang: None,
    }
  }

  fn assert_set_eq(actual: &FxHashSet<DeclId>, expected: &[DeclId]) {
    let expected: FxHashSet<DeclId> = expected.iter().cloned().collect();
    assert_eq!(actual, &expected);
  }

  #[test]
  fn compute_live_set_handles_cycles_self_refs_transitive_and_disconnected_graphs() {
    let mut self_ref_state = StateManager::default();
    self_ref_state
      .decl_uses
      .insert(id("A"), [id("A")].into_iter().collect());
    self_ref_state.roots.insert(id("A"));
    assert_set_eq(&compute_live_set(&self_ref_state), &[id("A")]);

    let mut cycle_state = StateManager::default();
    cycle_state
      .decl_uses
      .insert(id("A"), [id("B")].into_iter().collect());
    cycle_state
      .decl_uses
      .insert(id("B"), [id("A")].into_iter().collect());
    cycle_state.roots.insert(id("A"));
    assert_set_eq(&compute_live_set(&cycle_state), &[id("A"), id("B")]);

    let mut transitive_state = StateManager::default();
    transitive_state
      .decl_uses
      .insert(id("A"), [id("B")].into_iter().collect());
    transitive_state
      .decl_uses
      .insert(id("B"), [id("C")].into_iter().collect());
    transitive_state.roots.insert(id("A"));
    assert_set_eq(
      &compute_live_set(&transitive_state),
      &[id("A"), id("B"), id("C")],
    );

    let mut disconnected_state = StateManager::default();
    disconnected_state
      .decl_uses
      .insert(id("A"), FxHashSet::default());
    disconnected_state
      .decl_uses
      .insert(id("B"), [id("C")].into_iter().collect());
    disconnected_state.roots.insert(id("A"));
    disconnected_state.roots.insert(id("B"));
    assert_set_eq(
      &compute_live_set(&disconnected_state),
      &[id("A"), id("B"), id("C")],
    );

    let mut empty_roots_state = StateManager::default();
    empty_roots_state
      .decl_uses
      .insert(id("A"), [id("B")].into_iter().collect());
    assert!(compute_live_set(&empty_roots_state).is_empty());
  }

  #[test]
  fn build_decl_use_graph_excludes_property_keys_and_member_properties() {
    let mut state = StateManager::default();
    let object_init = Expr::Object(ObjectLit {
      span: DUMMY_SP,
      props: vec![PropOrSpread::Prop(Box::new(Prop::KeyValue(
        swc_core::ecma::ast::KeyValueProp {
          key: PropName::Ident(IdentName::new("foo".into(), DUMMY_SP)),
          value: Box::new(ident_expr("bar")),
        },
      )))],
    });
    let member_init = Expr::Member(MemberExpr {
      span: DUMMY_SP,
      obj: Box::new(ident_expr("obj")),
      prop: MemberProp::Ident(IdentName::new("baz".into(), DUMMY_SP)),
    });
    let module = module(vec![
      var_decl_item("x", object_init),
      var_decl_item("y", member_init),
    ]);

    build_decl_use_graph(&module, &mut state);

    assert_set_eq(state.decl_uses.get(&id("x")).unwrap(), &[id("bar")]);
    assert_set_eq(state.decl_uses.get(&id("y")).unwrap(), &[id("obj")]);
  }

  #[test]
  fn build_decl_use_graph_routes_non_ident_destructuring_uses_to_roots() {
    let mut state = StateManager::default();
    let destructuring_decl = VarDeclarator {
      span: DUMMY_SP,
      name: Pat::Object(ObjectPat {
        span: DUMMY_SP,
        props: vec![ObjectPatProp::Assign(AssignPatProp {
          span: DUMMY_SP,
          key: BindingIdent {
            id: ident("a"),
            type_ann: None,
          },
          value: None,
        })],
        optional: false,
        type_ann: None,
      }),
      init: Some(Box::new(ident_expr("b"))),
      definite: false,
    };
    let module = module(vec![ModuleItem::Stmt(Stmt::Decl(Decl::Var(Box::new(
      VarDecl {
        span: DUMMY_SP,
        ctxt: SyntaxContext::empty(),
        kind: VarDeclKind::Const,
        declare: false,
        decls: vec![destructuring_decl],
      },
    ))))]);

    build_decl_use_graph(&module, &mut state);

    assert!(state.decl_uses.is_empty());
    assert!(state.roots.contains(&id("b")));
  }
}

/// The JSX attribute `name` with no value.
#[cfg(test)]
fn valueless_attr(name: &str) -> swc_core::ecma::ast::JSXAttrOrSpread {
  use stylex_ast::ast::factories::{create_ident_name, create_jsx_attr_or_spread};
  use swc_core::{
    common::DUMMY_SP,
    ecma::ast::{JSXAttr, JSXAttrName},
  };

  create_jsx_attr_or_spread(JSXAttr {
    span: DUMMY_SP,
    name: JSXAttrName::Ident(create_ident_name(name)),
    value: None,
  })
}

/// The mark step of the finalize phase, and the JSX spread substitution that
/// rides with it. The fixtures reach this walk, but no unit test did.
#[cfg(test)]
mod mark_style_vars_to_keep {
  use swc_core::{
    common::DUMMY_SP,
    ecma::ast::{
      Expr, JSXAttrName, JSXAttrOrSpread, JSXElement, JSXElementName, JSXOpeningElement, Module,
      ModuleItem, Stmt,
    },
  };

  use super::valueless_attr;
  use crate::shared::utils::live_declarations::mark_style_vars_to_keep;
  use stylex_ast::ast::factories::{create_ident, create_ident_call_expr, create_jsx_spread_attr};
  use stylex_state::state_manager::StateManager;

  /// One JSX element holding `attrs`, as the only statement of a module.
  fn module_with_attrs(attrs: Vec<JSXAttrOrSpread>) -> Module {
    let element = JSXElement {
      span: DUMMY_SP,
      opening: JSXOpeningElement {
        span: DUMMY_SP,
        name: JSXElementName::Ident(create_ident("div")),
        attrs,
        self_closing: true,
        type_args: None,
      },
      children: vec![],
      closing: None,
    };

    Module {
      span: DUMMY_SP,
      shebang: None,
      body: vec![ModuleItem::Stmt(Stmt::Expr(
        swc_core::ecma::ast::ExprStmt {
          span: DUMMY_SP,
          expr: Box::new(Expr::JSXElement(Box::new(element))),
        },
      ))],
    }
  }

  /// The attribute names an element carries, with a spread written as `...`.
  fn attr_names(module: &Module) -> Vec<String> {
    let ModuleItem::Stmt(Stmt::Expr(statement)) = &module.body[0] else {
      return vec![];
    };
    let Expr::JSXElement(element) = statement.expr.as_ref() else {
      return vec![];
    };

    element
      .opening
      .attrs
      .iter()
      .map(|entry| match entry {
        JSXAttrOrSpread::SpreadElement(_) => "...".to_string(),
        JSXAttrOrSpread::JSXAttr(attr) => match &attr.name {
          JSXAttrName::Ident(name) => name.sym.to_string(),
          JSXAttrName::JSXNamespacedName(_) => "namespaced".to_string(),
        },
      })
      .collect()
  }

  #[test]
  fn a_spread_the_state_never_recorded_stays_a_spread() {
    let mut state = StateManager::default();
    let mut module = module_with_attrs(vec![
      valueless_attr("id"),
      create_jsx_spread_attr(Expr::Call(create_ident_call_expr("unrecorded", vec![]))),
    ]);

    mark_style_vars_to_keep(&mut module, &mut state);

    assert_eq!(attr_names(&module), vec!["id", "..."]);
  }

  #[test]
  fn a_recorded_spread_becomes_the_attributes_recorded_for_it() {
    let mut state = StateManager::default();
    let spread_call = create_ident_call_expr("props", vec![]);
    let spread = Expr::Call(spread_call.clone());

    state.seed_jsx_spread_expr(&spread);
    assert!(state.set_jsx_spread_replacement(
      &spread_call,
      vec![valueless_attr("className"), valueless_attr("style")]
    ));

    let mut module = module_with_attrs(vec![valueless_attr("id"), create_jsx_spread_attr(spread)]);

    mark_style_vars_to_keep(&mut module, &mut state);

    assert_eq!(attr_names(&module), vec!["id", "className", "style"]);
  }

  /// A spread the state recorded but never gave attributes to keeps the spread
  /// the author wrote. Dropping it would lose whatever the call gives back.
  #[test]
  fn a_recorded_spread_with_no_attributes_keeps_the_spread() {
    let mut state = StateManager::default();
    let spread = Expr::Call(create_ident_call_expr("props", vec![]));

    state.seed_jsx_spread_expr(&spread);

    let mut module = module_with_attrs(vec![create_jsx_spread_attr(spread)]);

    mark_style_vars_to_keep(&mut module, &mut state);

    assert_eq!(attr_names(&module), vec!["..."]);
  }

  #[test]
  fn a_module_with_no_jsx_is_left_alone() {
    let mut state = StateManager::default();
    let mut module = Module {
      span: DUMMY_SP,
      shebang: None,
      body: vec![],
    };

    mark_style_vars_to_keep(&mut module, &mut state);

    assert!(module.body.is_empty());
    assert!(state.style_vars_to_keep.is_empty());
  }
}

/// A consumer call that is not a JSX spread, but is equal to a JSX spread. The
/// state holds the attributes of that spread for the call. The sweep changes
/// the call into the object that the call returns only when each attribute is a
/// plain `name="value"`. An object holds only names with string values, so for
/// each other shape the call stays a runtime call.
#[cfg(test)]
mod consumer_call_outside_a_spread {
  use swc_core::{
    atoms::{Wtf8Atom, wtf8::Wtf8Buf},
    common::DUMMY_SP,
    ecma::ast::{
      Expr, ExprStmt, JSXAttr, JSXAttrName, JSXAttrOrSpread, JSXAttrValue, JSXExpr,
      JSXExprContainer, JSXNamespacedName, Lit, Module, ModuleItem, Prop, PropName, PropOrSpread,
      Stmt, Str,
    },
  };

  use super::valueless_attr;
  use crate::shared::utils::live_declarations::mark_style_vars_to_keep;
  use stylex_ast::ast::factories::{
    create_ident, create_ident_call_expr, create_ident_name, create_jsx_attr,
    create_jsx_attr_or_spread, create_jsx_spread_attr, create_string_lit,
  };
  use stylex_state::state_manager::{ImportKind, StateManager};

  /// What the call became: the object's `(key, value)` pairs in order, or
  /// `None` when it is still a call.
  type Outcome = Option<Vec<(String, String)>>;

  /// `name="value"`, the only attribute shape the compiler records.
  fn plain(name: &str, value: &str) -> JSXAttrOrSpread {
    create_jsx_attr_or_spread(create_jsx_attr(name, JSXAttrValue::Str(value.into())))
  }

  /// `name={"value"}`: the same text, but in an expression container.
  fn in_container(name: &str, value: &str) -> JSXAttrOrSpread {
    create_jsx_attr_or_spread(create_jsx_attr(
      name,
      JSXAttrValue::JSXExprContainer(JSXExprContainer {
        span: DUMMY_SP,
        expr: JSXExpr::Expr(Box::new(Expr::Lit(create_string_lit(value)))),
      }),
    ))
  }

  /// `xlink:href="value"`: a string value under a namespaced name.
  fn namespaced(value: &str) -> JSXAttrOrSpread {
    create_jsx_attr_or_spread(JSXAttr {
      span: DUMMY_SP,
      name: JSXAttrName::JSXNamespacedName(JSXNamespacedName {
        span: DUMMY_SP,
        ns: create_ident_name("xlink"),
        name: create_ident_name("href"),
      }),
      value: Some(JSXAttrValue::Str(value.into())),
    })
  }

  /// `name="a\uD83Db"`: a string value with a lone surrogate. JavaScript can
  /// hold it, but it has no UTF-8 form, so it cannot become a Rust string.
  fn ill_formed(name: &str) -> JSXAttrOrSpread {
    let value = Wtf8Atom::from(Wtf8Buf::from_ill_formed_utf16(&[0x0061, 0xD83D, 0x0062]));
    assert!(
      value.as_str().is_none(),
      "the value must have no UTF-8 form"
    );

    create_jsx_attr_or_spread(create_jsx_attr(
      name,
      JSXAttrValue::Str(Str {
        span: DUMMY_SP,
        value,
        raw: None,
      }),
    ))
  }

  /// `...rest`: a spread in place of an attribute.
  fn rest_spread() -> JSXAttrOrSpread {
    create_jsx_spread_attr(Expr::Ident(create_ident("rest")))
  }

  /// Records `attrs` for `callee()`, puts that call alone in a module, runs
  /// the sweep, and reads back what the call became.
  fn run(callee: &str, attrs: Vec<JSXAttrOrSpread>) -> Outcome {
    // `props` is the named StyleX import, so `props()` is a consumer call.
    let mut state = StateManager::default();
    state.insert_stylex_api_import(ImportKind::Props, "props".into());

    let consumer = create_ident_call_expr(callee, vec![]);
    state.seed_jsx_spread_expr(&Expr::Call(consumer.clone()));
    assert!(state.set_jsx_spread_replacement(&consumer, attrs));

    let mut module = Module {
      span: DUMMY_SP,
      shebang: None,
      body: vec![ModuleItem::Stmt(Stmt::Expr(ExprStmt {
        span: DUMMY_SP,
        expr: Box::new(Expr::Call(consumer)),
      }))],
    };

    mark_style_vars_to_keep(&mut module, &mut state);

    let ModuleItem::Stmt(Stmt::Expr(statement)) = &module.body[0] else {
      panic!("the sweep removed the statement");
    };
    match statement.expr.as_ref() {
      Expr::Call(_) => None,
      Expr::Object(object) => Some(object.props.iter().map(key_and_value).collect()),
      other => panic!("unexpected expression: {other:?}"),
    }
  }

  /// The key and the string value of one property of the object. Any other
  /// shape fails the test, because the sweep must make only these.
  fn key_and_value(prop: &PropOrSpread) -> (String, String) {
    let Some(Prop::KeyValue(key_value)) = prop.as_prop().map(AsRef::as_ref) else {
      panic!("not a key-value property: {prop:?}");
    };
    let key = match &key_value.key {
      PropName::Ident(name) => name.sym.to_string(),
      PropName::Str(text) => text.value.to_string_lossy().into_owned(),
      other => panic!("unexpected key: {other:?}"),
    };
    let Some(Lit::Str(value)) = key_value.value.as_lit() else {
      panic!("not a string value: {:?}", key_value.value);
    };
    (key, value.value.to_string_lossy().into_owned())
  }

  /// The outcome for an object with these `(key, value)` pairs, in order.
  fn pairs(entries: &[(&str, &str)]) -> Outcome {
    Some(
      entries
        .iter()
        .map(|(key, value)| (key.to_string(), value.to_string()))
        .collect(),
    )
  }

  #[test]
  fn plain_attributes_become_the_object_in_their_order() {
    let outcome = run(
      "props",
      vec![
        plain("className", "x1 x2"),
        plain("data-style-src", "a.js:3"),
      ],
    );

    assert_eq!(
      outcome,
      pairs(&[("className", "x1 x2"), ("data-style-src", "a.js:3")])
    );
  }

  /// The sweep copies each value as text. An empty value, quotes, `$` and a
  /// brace do not change.
  #[test]
  fn plain_values_are_copied_as_written() {
    let outcome = run(
      "props",
      vec![
        plain("className", ""),
        plain("style", "a\"b'c $& ${x} }"),
        plain("title", "é😀"),
      ],
    );

    assert_eq!(
      outcome,
      pairs(&[
        ("className", ""),
        ("style", "a\"b'c $& ${x} }"),
        ("title", "é😀"),
      ])
    );
  }

  /// A name that occurs two times stays two keys, in order. In JSX and in an
  /// object literal the last value is the result, so the object gives the
  /// same result.
  #[test]
  fn a_repeated_name_keeps_each_value_in_order() {
    assert_eq!(
      run(
        "props",
        vec![plain("className", "x1"), plain("className", "x2")]
      ),
      pairs(&[("className", "x1"), ("className", "x2")])
    );
  }

  #[test]
  fn an_attribute_with_no_value_keeps_the_call() {
    assert_eq!(run("props", vec![valueless_attr("hidden")]), None);
  }

  /// The sweep reads only a bare string. It does not read the same text in an
  /// expression container.
  #[test]
  fn a_value_in_an_expression_container_keeps_the_call() {
    assert_eq!(run("props", vec![in_container("className", "x1")]), None);
  }

  #[test]
  fn a_namespaced_attribute_keeps_the_call() {
    assert_eq!(run("props", vec![namespaced("#a")]), None);
  }

  /// The object needs a Rust string for each value. A plain name with a value
  /// that has no UTF-8 form keeps the call. The compiler cannot record such a
  /// value, because it makes each value from a Rust string.
  #[test]
  fn a_value_with_no_utf8_form_keeps_the_call() {
    assert_eq!(run("props", vec![ill_formed("className")]), None);
  }

  /// A spread in the recorded attributes has no key to give the object.
  #[test]
  fn a_recorded_spread_keeps_the_call() {
    assert_eq!(run("props", vec![rest_spread()]), None);
  }

  /// One attribute that the object cannot hold refuses all the attributes, at
  /// each position. An object with fewer properties does not give the same
  /// result as the call.
  #[test]
  fn one_attribute_that_is_not_plain_keeps_the_call_wherever_it_stands() {
    let refusals = [
      valueless_attr("hidden"),
      in_container("style", "x"),
      namespaced("#a"),
      ill_formed("title"),
      rest_spread(),
    ];

    let plain_attrs = vec![plain("className", "x1"), plain("style", "x2")];

    // The plain attributes alone give the object, so each refusal below comes
    // from the extra attribute.
    assert_eq!(
      run("props", plain_attrs.clone()),
      pairs(&[("className", "x1"), ("style", "x2")])
    );

    for refusal in refusals {
      // A list of n attributes has n + 1 positions for one more attribute:
      // before each attribute and after the last one.
      for position in 0..=plain_attrs.len() {
        let mut attrs = plain_attrs.clone();
        attrs.insert(position, refusal.clone());

        assert_eq!(run("props", attrs), None, "refusal at position {position}");
      }
    }
  }

  /// An empty list means that the compiler made no attributes for the call.
  /// It does not mean an empty object.
  #[test]
  fn no_recorded_attributes_keep_the_call() {
    assert_eq!(run("props", vec![]), None);
  }

  /// The sweep does not apply the attributes of a call that is not a StyleX
  /// consumer, also when they are plain.
  #[test]
  fn a_call_that_is_not_a_consumer_is_left_alone() {
    assert_eq!(run("unrelated", vec![plain("className", "x1")]), None);
  }

  /// Many attributes, then the same list with one refusal at the end. The
  /// sweep reads the refusal only after it reads each plain attribute.
  #[test]
  fn a_very_long_list_compiles_in_order_or_is_refused_whole() {
    const COUNT: usize = 10_000;
    let plain_attrs: Vec<_> = (0..COUNT)
      .map(|index| plain(&format!("data-a{index}"), &"x".repeat(index % 64)))
      .collect();

    let Some(object) = run("props", plain_attrs.clone()) else {
      panic!("a list of plain attributes was refused");
    };
    assert_eq!(object.len(), COUNT);
    for (index, (key, value)) in object.iter().enumerate() {
      assert_eq!(key, &format!("data-a{index}"));
      assert_eq!(value.len(), index % 64);
    }

    let mut refused = plain_attrs;
    refused.push(valueless_attr("hidden"));
    assert_eq!(run("props", refused), None);
  }
}
