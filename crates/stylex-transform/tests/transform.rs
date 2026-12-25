// Only this binary measures memory, so only this one gets the allocator that records.
#[path = "utils/allocations.rs"]
pub(crate) mod allocations;
#[macro_use]
pub(crate) mod utils;

mod evaluation;
mod legacy;
mod metadata_test;
mod performance_fixture;
mod transform_import_export_test;
mod transform_misc_test;
mod transform_named_api_imports_test;
mod transform_override_vars_test;
mod transform_polyfills_test;
mod transform_stylex_attrs_test;
mod transform_stylex_create_test;
mod transform_stylex_create_theme_nested_test;
mod transform_stylex_create_theme_test;
mod transform_stylex_define_consts_nested_test;
mod transform_stylex_define_consts_test;
mod transform_stylex_define_marker_test;
mod transform_stylex_define_vars_nested_test;
mod transform_stylex_define_vars_test;
mod transform_stylex_env_test;
mod transform_stylex_keyframes_test;
mod transform_stylex_position_try_test;
mod transform_stylex_stylex_props_test;
mod transform_stylex_view_transition_class_test;
mod transform_stylex_when_test;
mod transform_value_normalization_test;
mod validation_argument_spread_test;
mod validation_hashable_file_name_test;
mod validation_import_export_test;
mod validation_stylex_create_test;
mod validation_stylex_create_theme_nested_test;
mod validation_stylex_create_theme_test;
mod validation_stylex_define_consts_nested_test;
mod validation_stylex_define_consts_test;
mod validation_stylex_define_marker_test;
mod validation_stylex_define_vars_nested_test;
mod validation_stylex_define_vars_test;
mod validation_stylex_keyframes_test;
mod validation_when_functions_test;
