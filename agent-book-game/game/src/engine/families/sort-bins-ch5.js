// Chapter 5 decision functions for the sort-bins family; mirrors oracle/families/sort_bins_ch5.py.
// A key joins the case's rule ids with a comma when a case cites more than one rule.
export const rules = {
  'C5-K10': (f) => {
    if (f.no_progress || f.recursive_recovery) return 'escalate'; // repeated work without progress: stop or hand over
    if (f.permission_denied) return 'authorize';
    if (f.tool_missing) return 'other';
    if (f.invalid_args) return 'fix';
    if (f.transient) return 'retry';
  },
  'C5-K23,C5-K21,C5-K22': (f) => {
    if (f.line_edit) return f.stale_version ? 'conflict' : 'applied';
    if (f.no_match) return 'none';
    if (f.many_matches) return f.replace_all ? 'applied' : 'many';
    if (f.unique_match) return 'applied';
  },
  'C5-K35': (f) => {
    if (f.hard_dimensions && f.natural_form) return 'both';
    if (f.hard_dimensions || f.repeated_precise_edits) return 'code';
    if (f.natural_form) return 'model';
  },
};
