// Chapter 4 decision functions for the sort-bins family; mirrors oracle/families/sort_bins_ch4.py.
export const rules = {
  'C4-K02': (f) => {
    if (f.wakes_on_event) return 'event';
    if (f.replies_to_user) return 'communication';
    if (f.delegates) return 'collaboration';
    if (f.changes_state || f.runs_computation) return 'execution'; // a general executor is execution even when it only reads
    if (f.reads_info) return 'perception';
  },
  'C4-K05': (f) => {
    if (f.needs_audit || f.hides_platform_diffs || f.very_frequent || f.complex_params) return 'dedicated';
    if (f.workflow_changes_often) return 'skill';
    if (f.open_ended_computation) return 'executor';
  },
  'C4-K06': (f) => {
    if (f.vague) return 'weak';
    if (f.states_result) return 'result';
    if (f.has_format_example) return 'format';
    if (f.states_scope) return 'scope';
    if (f.states_when) return 'purpose';
  },
};
