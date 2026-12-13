// Chapter 9 decision functions for the sort-bins family; mirrors oracle/families/sort_bins_ch9.py.
const first = (f, pairs) => pairs.find(([name]) => f[name])?.[1];
export const rules = {
  'C9-K05': (f) => first(f, [['stale_fact', 'knowledge'], ['needs_context_judgment', 'prompt'], ['needs_hard_check', 'program'], ['needs_learned_perception', 'params']]),
  'C9-K13': (f) => first(f, [['harness_blocks', 'harness'], ['skill_guides', 'skill'], ['user_input_judgment', 'model']]),
  'C9-K33': (f) => first(f, [['duplicate_entries', 'merge'], ['domain_local_rule', 'move'], ['unused_tool', 'revalidate'], ['overturned_knowledge', 'retire'], ['accumulated_drift', 'retrain']]),
};
