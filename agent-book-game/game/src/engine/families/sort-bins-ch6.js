// Chapter 6 decision functions for the sort-bins family; mirrors oracle/families/sort_bins_ch6.py.
export const rules = {
  'C6-K16': (f) => {
    if (f.stop_command) return 'cancel';
    if (f.independent && f.needs_timely_reply) return 'parallel';
    if (f.routine_addition || f.progress_update) return 'queue';
  },
  'C6-K40,C6-K38,C6-K39': (f) => {
    if (f.structure_complete) return 'index';
    if (f.grounding_trained) return 'coords';
    if (f.general_vision) return 'som';
  },
  'C6-K46': (f) => {
    if (f.safety_limit || f.tracking) return 'low';
    if (f.skill_motion) return 'skill';
    if (f.orders_tasks) return 'planning';
  },
};
