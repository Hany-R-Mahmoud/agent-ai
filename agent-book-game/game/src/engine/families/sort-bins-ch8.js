// Chapter 8 decision functions for the sort-bins family; mirrors oracle/families/sort_bins_ch8.py.
export const rules = {
  'C8-K05': (f) => {
    if (f.generated_at_deployment) return 'loss';
    if (f.supplied_at_deployment) return 'context';
  },
  'C8-K19': (f) => {
    if (f.baseline_meets_need || f.dynamic_facts) return 'keep';
    if (f.weak_domain) return 'mid';
    if (f.unstable_format || f.offline_demos_only) return 'sft';
    if (f.occasional_success) return 'rl';
  },
  'C8-K36': (f) => {
    if (f.student_states && f.teacher_token_probs) return 'opd';
    if (f.student_states && f.reward_signal) return 'rl';
    if (f.demo_states) return 'sft';
  },
};
