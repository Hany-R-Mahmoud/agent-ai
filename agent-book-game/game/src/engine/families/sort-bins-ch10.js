// Chapter 10 decision functions for the sort-bins family; mirrors oracle/families/sort_bins_ch10.py.
const first = (f, pairs) => pairs.find(([name]) => f[name])?.[1];

export const rules = {
  'C10-K02': (f) => first(f, [['many_async_subscribers', 'bus'], ['large_or_kept_artifact', 'file'], ['small_task_wait_for_result', 'params']]),
  'C10-K10': (f) => first(f, [['private_draft', 'scratch'], ['handoff_between_members', 'shared'], ['lives_in_user_cloud', 'mounted'], ['pinned_read_only_package', 'system']]),
  'C10-K40': (f) => first(f, [['overwrote_or_broke_shared_artifact', 'file'], ['meaning_changed_in_retelling', 'cascade'], ['same_wrong_choice_repeated', 'same'],
    ['conflicting_goals_or_blame', 'goals'], ['no_stop_condition', 'loop'], ['understanding_lags_output', 'debt']]),
};
