//! A `stylex.props` call that has the same structure as a JSX spread call.
//!
//! JSX spreads are recorded by structure. Thus a call outside a JSX spread
//! attribute gets the static result of an equal JSX spread call in the same
//! file. The call must compile to the object that its JSX attributes spell.
//! This is the output of `@stylexjs/babel-plugin` 0.19.2. Each snapshot in
//! this file must be equal to the Babel output for the same source.

use crate::utils::prelude::*;
use swc_core::common::FileName;

fn stylex_transform(comments: TestComments) -> impl Pass {
  build_test_transform(comments, |b| b)
}

stylex_test!(
  a_props_call_in_an_object_spread_compiles_like_its_jsx_spread_twin,
  |tr| stylex_transform(tr.comments.clone()),
  r#"
    import * as stylex from '@stylexjs/stylex';
    const styles = stylex.create({ base: { color: 'red' }, inv: { color: 'blue' } });
    export function T({ focus, xstyle }) {
      const a = <Link linkStyleProps={{ ...stylex.props(styles.inv), ...focus }} />;
      return (
        <span {...stylex.props(styles.base, xstyle)}>
          {a}
          <button {...stylex.props(styles.inv)} />
        </span>
      );
    }
  "#
);

stylex_test!(
  a_props_call_in_a_variable_compiles_like_its_jsx_spread_twin,
  |tr| stylex_transform(tr.comments.clone()),
  r#"
    import * as stylex from '@stylexjs/stylex';
    const styles = stylex.create({ inv: { color: 'blue' } });
    export function T() {
      const p = stylex.props(styles.inv);
      return <div {...stylex.props(styles.inv)}>{p.className}</div>;
    }
  "#
);

stylex_test!(
  an_attrs_call_in_an_object_spread_compiles_like_its_jsx_spread_twin,
  |tr| stylex_transform(tr.comments.clone()),
  r#"
    import * as stylex from '@stylexjs/stylex';
    const styles = stylex.create({ inv: { color: 'blue' } });
    export function T({ focus }) {
      const a = <Link linkStyleProps={{ ...stylex.attrs(styles.inv), ...focus }} />;
      return <div {...stylex.attrs(styles.inv)}>{a}</div>;
    }
  "#
);

stylex_test!(
  a_props_call_after_its_jsx_spread_twin_compiles_without_another_live_namespace,
  |tr| stylex_transform(tr.comments.clone()),
  r#"
    import * as stylex from '@stylexjs/stylex';
    const styles = stylex.create({ inv: { color: 'blue' } });
    export function T({ focus }) {
      const b = <button {...stylex.props(styles.inv)} />;
      const a = <Link linkStyleProps={{ ...stylex.props(styles.inv), ...focus }} />;
      return <>{a}{b}</>;
    }
  "#
);

stylex_test!(
  a_props_call_in_an_object_spread_keeps_every_dev_attribute_of_its_twin,
  |tr| build_test_transform(tr.comments.clone(), |b| {
    b.with_filename(FileName::Real("/html/js/FooBar.react.js".into()))
      .with_dev(true)
  }),
  r#"
    import * as stylex from '@stylexjs/stylex';
    const styles = stylex.create({ inv: { color: 'blue' } });
    export function T({ focus }) {
      const a = <Link linkStyleProps={{ ...stylex.props(styles.inv), ...focus }} />;
      return <div {...stylex.props(styles.inv)}>{a}</div>;
    }
  "#
);

stylex_test!(
  a_props_call_as_a_function_argument_compiles_like_its_jsx_spread_twin,
  |tr| stylex_transform(tr.comments.clone()),
  r#"
    import * as stylex from '@stylexjs/stylex';
    const styles = stylex.create({ inv: { color: 'blue' } });
    export function T({ wrap }) {
      const a = wrap(stylex.props(styles.inv));
      return <div {...stylex.props(styles.inv)}>{a}</div>;
    }
  "#
);

stylex_test!(
  a_props_call_as_a_jsx_attribute_value_compiles_like_its_jsx_spread_twin,
  |tr| stylex_transform(tr.comments.clone()),
  r#"
    import * as stylex from '@stylexjs/stylex';
    const styles = stylex.create({ inv: { color: 'blue' } });
    export function T() {
      const a = <A x={stylex.props(styles.inv)} />;
      return <div {...stylex.props(styles.inv)}>{a}</div>;
    }
  "#
);

stylex_test!(
  a_named_props_import_compiles_like_its_jsx_spread_twin,
  |tr| stylex_transform(tr.comments.clone()),
  r#"
    import { create, props } from '@stylexjs/stylex';
    const styles = create({ inv: { color: 'blue' } });
    export function T({ focus }) {
      const a = <Link linkStyleProps={{ ...props(styles.inv), ...focus }} />;
      return <div {...props(styles.inv)}>{a}</div>;
    }
  "#
);

stylex_test!(
  a_props_call_in_an_object_spread_inside_a_jsx_spread_compiles_like_its_twin,
  |tr| stylex_transform(tr.comments.clone()),
  r#"
    import * as stylex from '@stylexjs/stylex';
    const styles = stylex.create({ inv: { color: 'blue' } });
    export function T() {
      const inner = <b {...{ ...stylex.props(styles.inv) }} />;
      return <div {...stylex.props(styles.inv)}>{inner}</div>;
    }
  "#
);

stylex_test!(
  a_props_call_twin_that_cannot_compile_stays_a_runtime_call,
  |tr| stylex_transform(tr.comments.clone()),
  r#"
    import * as stylex from '@stylexjs/stylex';
    const styles = stylex.create({ inv: { color: 'blue' } });
    export function T({ x, focus }) {
      const a = <Link linkStyleProps={{ ...stylex.props(styles.inv, x), ...focus }} />;
      return <div {...stylex.props(styles.inv, x)}>{a}</div>;
    }
  "#
);

stylex_test!(
  a_conditional_props_call_twin_compiles_to_an_indexed_object,
  |tr| stylex_transform(tr.comments.clone()),
  r#"
    import * as stylex from '@stylexjs/stylex';
    const styles = stylex.create({ inv: { color: 'blue' } });
    export function T({ c, focus }) {
      const a = <Link linkStyleProps={{ ...stylex.props(c && styles.inv), ...focus }} />;
      return <div {...stylex.props(c && styles.inv)}>{a}</div>;
    }
  "#
);
