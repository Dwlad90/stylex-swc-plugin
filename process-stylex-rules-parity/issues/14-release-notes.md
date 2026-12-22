# 14 — Release notes

**Status:** in-review

The changelog is generated from pull request labels (`.github/release.yml`).
Label the pull request `BREAKING CHANGE` and put this in its body:

> **`processStylexRules` throws the reference's errors.** The export now
> mirrors `@stylexjs/babel-plugin` for every input, errors included. A
> caller that matched `/could not be read/` or the `processStylexRules:`
> prefix sees the reference's own `Error` or `TypeError` now.
>
> **Rust API changes in `stylex_stylesheet::process`:**
>
> - `Rule` and `ClassName` keep their fields private: build them with
>   `Rule::new` and `ClassName::from`.
> - The `RuleStyle` fields are `JsValue`, and `LayerOptions.prefix` is
>   `Option<String>`.
> - The serde `Deserialize` impls of the rule types are gone; `JsValue`
>   deserializes behind the `stylex_js` `serde` feature.
> - `compare_width_sort_keys` returns `f64`.
> - `ProcessStylexRulesError::CharacterCutInTwo` is new.
> - When two reads fail, `process_stylex_rule_values` returns the error the
>   reference meets first.
