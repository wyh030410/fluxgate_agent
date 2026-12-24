/** Kinds of a config folder's parts, in the order they are shown; `key` is the name in scan, request and record. */
export const IMPORT_KINDS = ['skills', 'commands', 'agents', 'outputStyles', 'rules'];
export const RULE_KINDS = ['deny', 'ask', 'allow'];

/** What a record holds, as [key, count] for the summary line. Older records know skills, agents and hooks only. */
export function recordCounts(record) {
  const rules = record.permissionsSnapshot,
    counts = IMPORT_KINDS.map(kind => [kind, record[kind]?.length ?? 0]);
  counts.push(['memory', record.hasMemory ? 1 : 0], ['permissions', rules ? RULE_KINDS.reduce((sum, kind) => sum + (rules[kind]?.length ?? 0), 0) : 0], ['hooks', record.enabledHookIds.length]);
  return counts.filter(([, count]) => count > 0);
}

/** First choice in the preview: everything that acts only when asked or that forbids; what an earlier import had, on update. */
export function initialChoice(scan, record) {
  const usable = kind => (scan[kind] ?? []).filter(item => !item.problem).map(item => item.name),
    known = record?.permissionsSnapshot ?? {},
    rules = scan.permissions ?? { allow: [], deny: [], ask: [] };
  return {
    items: Object.fromEntries(IMPORT_KINDS.map(kind => [kind, usable(kind)])),
    includeMemory: !!scan.memory && (!record || record.hasMemory),
    rules: {
      allow: rules.allow.filter(rule => known.allow?.includes(rule)),
      deny: [...rules.deny],
      ask: [...rules.ask]
    },
    hooks: scan.hooks.filter(hook => record?.enabledHookIds.includes(hook.id)).map(hook => hook.id)
  };
}
