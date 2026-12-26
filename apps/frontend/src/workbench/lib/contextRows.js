// The rows of the context panel and of the /context card, from the engine's report.
const KNOWN = ['messages', 'system_tools', 'mcp_tools', 'system_prompt', 'skills', 'mcp_instructions', 'memory_files', 'custom_agents', 'autocompact_buffer', 'compact_buffer', 'free_space', 'mcp_tools_deferred', 'system_tools_deferred'];

// Reports of earlier versions and of SSH hosts have only the engine's English names.
const NAMES = { 'system prompt': 'system_prompt', 'system tools': 'system_tools', 'mcp tools': 'mcp_tools', 'mcp server instructions': 'mcp_instructions', 'mcp tools (deferred)': 'mcp_tools_deferred', 'system tools (deferred)': 'system_tools_deferred', 'custom agents': 'custom_agents', 'memory files': 'memory_files', skills: 'skills', messages: 'messages', 'autocompact buffer': 'autocompact_buffer', 'compact buffer': 'compact_buffer', 'free space': 'free_space' };
export function knownRow(row) {
  const id = row.id ?? NAMES[row.name?.toLowerCase()];
  return { ...row, id, kind: row.kind ?? (id === 'free_space' ? 'free' : /_buffer$/.test(id) ? 'buffer' : /_deferred$/.test(id) || /\(deferred\)$/.test(row.name) ? 'deferred' : 'used') };
}

/** What the engine calls a row, in the language of the interface; a row it added later keeps its English name. */
export function rowLabel(row, t) {
  const { id, name } = knownRow(row);
  return KNOWN.includes(id) ? t(`workbench.tasks.contextRow.${id}`) : name;
}

/** Largest first: what is in the context; then what is kept free; then what is only loaded when needed. */
export function contextRows(context) {
  const all = (context?.categories ?? []).map(knownRow), of = (...kinds) => all.filter(row => kinds.includes(row.kind) && row.tokens > 0);
  return {
    used: of('used').sort((a, b) => b.tokens - a.tokens),
    rest: [...of('buffer'), ...of('free')],
    deferred: of('deferred').sort((a, b) => b.tokens - a.tokens)
  };
}

/** 35.6万 in Chinese, 356k otherwise; below ten thousand every digit. */
export function tokenText(n, locale) {
  if (n == null || !Number.isFinite(n)) return '--';
  if (n < 10000) return Math.round(n).toLocaleString(locale);
  const short = value => String(Math.round(value * 10) / 10);
  if (/^zh/.test(locale)) return `${short(n / 10000)}万`;
  return n < 1000000 ? `${short(n / 1000)}k` : `${short(n / 1000000)}M`;
}

export const shareText = (tokens, window) => window > 0 ? `${(tokens / window * 100).toFixed(1)}%` : '--';

/** The engine compacts by itself soon: less than 20,000 tokens are left until then. */
export const compactsSoon = context => !!context?.autoCompact && context.compactAt > 0 && context.usedTokens != null && context.usedTokens >= context.compactAt - 20000;

/** The report is of an engine that does not go by the choice: it could not start again yet, or the folder has a threshold of its own. */
export function notInEffect(setting, context) {
  if (!setting || context?.autoCompact == null || !context.limit) return false;
  if (setting.enabled !== context.autoCompact) return true;
  if (!setting.enabled || !setting.window) return false;
  return context.limit > setting.window || context.limit < Math.min(setting.window, context.modelWindow ?? 0);
}

const SIZES = [100000, 200000, 300000, 400000, 500000, 700000, 1000000];
/** Thresholds to choose from: none above what the model can hold; the one that is set is always among them. */
export const thresholds = (modelWindow, current) => [...new Set([...SIZES.filter(n => !modelWindow || n <= modelWindow), ...current ? [current] : []])].sort((a, b) => a - b);

/** null: less than a minute ago. */
export function agoText(ts, locale, now = Date.now()) {
  const minutes = Math.round((now - new Date(ts).getTime()) / 60000), format = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });
  return !Number.isFinite(minutes) ? '' : minutes < 1 ? null : minutes < 60 ? format.format(-minutes, 'minute') : minutes < 1440 ? format.format(-Math.floor(minutes / 60), 'hour') : format.format(-Math.floor(minutes / 1440), 'day');
}
