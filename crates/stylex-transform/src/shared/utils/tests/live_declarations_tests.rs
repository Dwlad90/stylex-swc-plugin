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

/// The mark step of the finalize phase, and the JSX spread substitution that
/// rides with it. The fixtures reach this walk, but no unit test did.
#[cfg(test)]
mod mark_style_vars_to_keep {
  use swc_core::{
    common::{DUMMY_SP, SyntaxContext},
    ecma::ast::{
      CallExpr, Callee, Expr, Ident, IdentName, JSXAttr, JSXAttrName, JSXAttrOrSpread, JSXElement,
      JSXElementName, JSXOpeningElement, Module, ModuleItem, Stmt,
    },
  };

  use crate::shared::utils::live_declarations::mark_style_vars_to_keep;
  use stylex_ast::ast::factories::{create_jsx_attr_or_spread, create_jsx_spread_attr};
  use stylex_state::state_manager::StateManager;

  fn ident(name: &str) -> Ident {
    Ident {
      span: DUMMY_SP,
      sym: name.into(),
      optional: false,
      ctxt: SyntaxContext::empty(),
    }
  }

  /// A call the state can record a spread replacement against.
  fn call(name: &str) -> CallExpr {
    CallExpr {
      span: DUMMY_SP,
      ctxt: SyntaxContext::empty(),
      callee: Callee::Expr(Box::new(Expr::Ident(ident(name)))),
      args: vec![],
      type_args: None,
    }
  }

  fn attr(name: &str) -> JSXAttrOrSpread {
    create_jsx_attr_or_spread(JSXAttr {
      span: DUMMY_SP,
      name: JSXAttrName::Ident(IdentName {
        span: DUMMY_SP,
        sym: name.into(),
      }),
      value: None,
    })
  }

  /// One JSX element holding `attrs`, as the only statement of a module.
  fn module_with_attrs(attrs: Vec<JSXAttrOrSpread>) -> Module {
    let element = JSXElement {
      span: DUMMY_SP,
      opening: JSXOpeningElement {
        span: DUMMY_SP,
        name: JSXElementName::Ident(ident("div")),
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
      attr("id"),
      create_jsx_spread_attr(Expr::Call(call("unrecorded"))),
    ]);

    mark_style_vars_to_keep(&mut module, &mut state);

    assert_eq!(attr_names(&module), vec!["id", "..."]);
  }

  #[test]
  fn a_recorded_spread_becomes_the_attributes_recorded_for_it() {
    let mut state = StateManager::default();
    let spread_call = call("props");
    let spread = Expr::Call(spread_call.clone());

    state.seed_jsx_spread_expr(&spread);
    assert!(state.set_jsx_spread_replacement(&spread_call, vec![attr("className"), attr("style")]));

    let mut module = module_with_attrs(vec![attr("id"), create_jsx_spread_attr(spread)]);

    mark_style_vars_to_keep(&mut module, &mut state);

    assert_eq!(attr_names(&module), vec!["id", "className", "style"]);
  }

  /// A spread the state recorded but never gave attributes to keeps the spread
  /// the author wrote. Dropping it would lose whatever the call gives back.
  #[test]
  fn a_recorded_spread_with_no_attributes_keeps_the_spread() {
    let mut state = StateManager::default();
    let spread = Expr::Call(call("props"));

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

/// A consumer call that is not a JSX spread, but has attributes recorded for
/// it because it reads like one. It becomes the object the call would return
/// only when every attribute is a plain `name="value"`. Otherwise it stays a
/// runtime call, because no object can say what the other attributes say.
#[cfg(test)]
mod consumer_call_outside_a_spread {
  use swc_core::{
    common::DUMMY_SP,
    ecma::ast::{
      Expr, ExprStmt, IdentName, JSXAttr, JSXAttrName, JSXAttrOrSpread, JSXAttrValue, JSXExpr,
      JSXExprContainer, JSXNamespacedName, Lit, Module, ModuleItem, Prop, PropName, PropOrSpread,
      Stmt,
    },
  };

  use crate::shared::utils::live_declarations::mark_style_vars_to_keep;
  use stylex_ast::ast::factories::{
    create_ident, create_ident_call_expr, create_jsx_attr, create_jsx_attr_or_spread,
    create_jsx_spread_attr,
  };
  use stylex_state::state_manager::{ImportKind, StateManager};

  /// What the call became: the object's `(key, value)` pairs in order, or
  /// `None` when it is still a call.
  type Outcome = Option<Vec<(String, String)>>;

  /// A state that knows `props` as the named `props` import of StyleX.
  fn state_with_props_import() -> StateManager {
    let mut state = StateManager::default();
    state.insert_stylex_api_import(ImportKind::Props, "props".into());
    state
  }

  /// `name="value"`, the only attribute shape the compiler records.
  fn plain(name: &str, value: &str) -> JSXAttrOrSpread {
    create_jsx_attr_or_spread(create_jsx_attr(name, JSXAttrValue::Str(value.into())))
  }

  /// `name` with no value.
  fn bare(name: &str) -> JSXAttrOrSpread {
    create_jsx_attr_or_spread(JSXAttr {
      span: DUMMY_SP,
      name: JSXAttrName::Ident(IdentName::from(name)),
      value: None,
    })
  }

  /// `name={"value"}`: the same text, but in an expression container.
  fn in_container(name: &str, value: &str) -> JSXAttrOrSpread {
    create_jsx_attr_or_spread(create_jsx_attr(
      name,
      JSXAttrValue::JSXExprContainer(JSXExprContainer {
        span: DUMMY_SP,
        expr: JSXExpr::Expr(Box::new(Expr::Lit(Lit::Str(value.into())))),
      }),
    ))
  }

  /// `xlink:href="value"`: a string value under a namespaced name.
  fn namespaced(value: &str) -> JSXAttrOrSpread {
    create_jsx_attr_or_spread(JSXAttr {
      span: DUMMY_SP,
      name: JSXAttrName::JSXNamespacedName(JSXNamespacedName {
        span: DUMMY_SP,
        ns: IdentName::from("xlink"),
        name: IdentName::from("href"),
      }),
      value: Some(JSXAttrValue::Str(value.into())),
    })
  }

  /// Records `attrs` for `callee()`, puts that call alone in a module, runs
  /// the sweep, and reads back what the call became.
  fn run(state: &mut StateManager, callee: &str, attrs: Vec<JSXAttrOrSpread>) -> Outcome {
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

    mark_style_vars_to_keep(&mut module, state);

    let ModuleItem::Stmt(Stmt::Expr(statement)) = &module.body[0] else {
      panic!("the sweep removed the statement");
    };
    match statement.expr.as_ref() {
      Expr::Call(_) => None,
      Expr::Object(object) => Some(object.props.iter().map(key_and_value).collect()),
      other => panic!("unexpected expression: {other:?}"),
    }
  }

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
    let mut state = state_with_props_import();

    let outcome = run(
      &mut state,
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

  /// The value is copied as text, so an empty value and characters that
  /// mean something elsewhere (quotes, `$`, a brace) survive as they are.
  #[test]
  fn plain_values_are_copied_as_written() {
    let mut state = state_with_props_import();

    let outcome = run(
      &mut state,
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

  #[test]
  fn an_attribute_with_no_value_keeps_the_call() {
    let mut state = state_with_props_import();

    assert_eq!(run(&mut state, "props", vec![bare("hidden")]), None);
  }

  /// Only a bare string is read. The same text in an expression container is
  /// another shape, and is not guessed at.
  #[test]
  fn a_value_in_an_expression_container_keeps_the_call() {
    let mut state = state_with_props_import();

    assert_eq!(
      run(&mut state, "props", vec![in_container("className", "x1")]),
      None
    );
  }

  #[test]
  fn a_namespaced_attribute_keeps_the_call() {
    let mut state = state_with_props_import();

    assert_eq!(run(&mut state, "props", vec![namespaced("#a")]), None);
  }

  /// A spread in the recorded attributes has no key to give the object.
  #[test]
  fn a_recorded_spread_keeps_the_call() {
    let mut state = state_with_props_import();

    assert_eq!(
      run(
        &mut state,
        "props",
        vec![create_jsx_spread_attr(Expr::Ident(create_ident("rest")))]
      ),
      None
    );
  }

  /// One attribute the object cannot hold refuses all of them, wherever it
  /// stands. Half an object would drop what the call returns.
  #[test]
  fn one_attribute_that_is_not_plain_keeps_the_call_wherever_it_stands() {
    let refusals = [
      bare("hidden"),
      in_container("style", "x"),
      namespaced("#a"),
      create_jsx_spread_attr(Expr::Ident(create_ident("rest"))),
    ];

    // The plain attributes alone compile, so a refusal below is the extra one.
    let mut state = state_with_props_import();
    assert!(
      run(
        &mut state,
        "props",
        vec![plain("className", "x1"), plain("style", "x2")]
      )
      .is_some()
    );

    for refusal in refusals {
      for position in 0..3 {
        let mut attrs = vec![plain("className", "x1"), plain("style", "x2")];
        attrs.insert(position, refusal.clone());

        let mut state = state_with_props_import();
        assert_eq!(
          run(&mut state, "props", attrs),
          None,
          "refusal at position {position}"
        );
      }
    }
  }

  /// No attributes means nothing was compiled for the call, not an empty
  /// object.
  #[test]
  fn no_recorded_attributes_keep_the_call() {
    let mut state = state_with_props_import();

    assert_eq!(run(&mut state, "props", vec![]), None);
  }

  /// Attributes recorded for a call that is not a StyleX consumer are never
  /// applied, plain or not.
  #[test]
  fn a_call_that_is_not_a_consumer_is_left_alone() {
    let mut state = state_with_props_import();

    assert_eq!(
      run(&mut state, "unrelated", vec![plain("className", "x1")]),
      None
    );
  }

  /// Many attributes, then the same list with one refusal at the very end, so
  /// the refusal is read only after every plain one.
  #[test]
  fn a_very_long_list_compiles_in_order_or_is_refused_whole() {
    const COUNT: usize = 10_000;
    let plain_attrs: Vec<_> = (0..COUNT)
      .map(|index| plain(&format!("data-a{index}"), &"x".repeat(index % 64)))
      .collect();

    let mut state = state_with_props_import();
    let Some(object) = run(&mut state, "props", plain_attrs.clone()) else {
      panic!("a list of plain attributes was refused");
    };
    assert_eq!(object.len(), COUNT);
    for (index, (key, value)) in object.iter().enumerate() {
      assert_eq!(key, &format!("data-a{index}"));
      assert_eq!(value.len(), index % 64);
    }

    let mut refused = plain_attrs;
    refused.push(bare("hidden"));
    let mut state = state_with_props_import();
    assert_eq!(run(&mut state, "props", refused), None);
  }
}
