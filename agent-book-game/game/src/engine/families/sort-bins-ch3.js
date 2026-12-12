export const rules = {
  'C3-K03': (f) => {
    if (f.unstated_check) return 'proactive';
    if (f.entity_choices) return 'sessions';
    if (f.stated_fact) return 'recall';
  },
  'C3-K05': (f) => {
    if (f.field_update) return f.needs_provenance ? 'advanced' : 'json';
    if (f.needs_background) return 'enhanced';
    if (f.standalone_fact) return 'simple';
  },
  'C3-K10': (f) => {
    if (f.credential || f.identifies_person) return 'redact';
    if (f.diagnostic) return 'retain';
  },
  'C3-K12': (f) => {
    if (f.uses_structure) return 'structure';
    if (f.uses_topic_shift) return 'semantic';
    if (f.uses_token_count) return 'fixed';
  },
  'C3-K15': (f) => {
    if (f.exact_match_matters && f.different_wording) return 'hybrid';
    if (f.exact_match_matters) return 'sparse';
    if (f.different_wording) return 'dense';
  },
  'C3-K17': (f) => {
    if (f.edge_chain) return 'graph';
    if (f.exact_detail) return 'source';
    if (f.breadth) return 'summary';
  },
  'C3-K18': (f) => {
    if (f.known_path) return 'navigate';
    if (f.known_identifier) return 'keyword';
    if (f.only_meaning_known) return 'semantic';
  },
  'C3-K21': (f) => {
    if (f.in_chunk) return 'original';
    if (f.in_document && f.resolves_scope) return 'prefix';
    if (f.unsupported || f.unrelated) return 'omit';
  },
};
