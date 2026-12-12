export const rules = {
  'C1-K02': (f) => {
    if (f.chooses_next_call && f.uses_current_input) return 'model';
    if (f.can_be_invoked && f.exposes_operation) return 'tools';
    if (f.included_in_request && f.available_to_decider) return 'context';
    if (f.holds_live_state && f.outside_request) return 'environment';
  },
  'C1-K03': (f) => {
    if (f.received_by_system && f.read_allowed) return 'observation';
    if (f.issued_by_system && f.operation_allowed) return 'action';
  },
  'C1-K12': (f) => {
    if (f.route_predefined && !f.can_choose_new_route) return 'workflow';
    if (f.uses_feedback && f.can_choose_new_route && !f.route_predefined) return 'agent';
  },
  'C1-K18': (f) => {
    if (f.decision_pending && f.depends_on_decision) return 'wait';
    if (f.already_authorized && f.within_preset_rules && !f.depends_on_decision) return 'continue';
  },
  'C1-K14': (f) => {
    if (f.failure_detected && f.changes_next_step) return 'correction';
    if (f.after_execution && f.compares_actual_state) return 'verification';
    if (f.before_execution && f.enforces_policy) return 'constraints';
    if (f.exposes_operation && f.adapts_arguments) return 'tools';
    if (f.before_request && f.includes_relevant_material) return 'context';
  },
};
