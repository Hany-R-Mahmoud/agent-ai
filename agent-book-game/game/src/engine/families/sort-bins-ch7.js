// Chapter 7 decision functions for the sort-bins family; mirrors oracle/families/sort_bins_ch7.py.
// A key joins the case's rule ids with a comma when a case cites more than one rule.
export const rules = {
  'C7-K03': (f) => {
    if (f.describes_complaint) return 'ticket';
    if (f.sets_user_knowledge || f.sets_user_behavior) return 'scenario';
    if (f.sets_starting_fault) return 'state';
    if (f.sets_pass_check) return 'criteria';
  },
  'C7-K25': (f) => {
    const order = [['distorted_check', 'verification'], ['misstated_status', 'report'], ['stopped_with_goals_left', 'early'], ['bad_tool_arguments', 'tool'],
      ['missed_dependency', 'incomplete'], ['skipped_required_step', 'process'], ['output_truncated', 'anomaly']];
    return order.find(([name]) => f[name])?.[1];
  },
  'C7-K55,C7-K51,C7-K52,C7-K53,C7-K54': (f) => {
    const order = [['needs_component_contribution', 'ablation'], ['needs_product_effect', 'ab'], ['needs_fixed_condition', 'flag'],
      ['needs_prompt_text_history', 'snapshot'], ['needs_evidence_fields', 'collect']];
    return order.find(([name]) => f[name])?.[1];
  },
};
