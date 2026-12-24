/**
 * Slash commands of the message box: which ones exist, what the menu shows, and what a typed one does.
 *
 * A command is either handled by the app (APP_COMMANDS, by opening the matching screen) or sent to the
 * engine. The menu offers an engine command only when the engine lists it, so that no entry leads to
 * "isn't available in this environment".
 */

/**
 * args: 'engine' = with an argument the engine takes it; 'app' = the app takes the argument;
 *       'ignore' = an argument makes no difference.
 * draft: also usable before the session exists. hidden: understood when typed, not offered.
 */
export const APP_COMMANDS = [
  { name: 'btw', action: 'btw', args: 'app' },
  { name: 'code-review', aliases: ['review'], action: 'review', args: 'app' },
  { name: 'deep-review', action: 'deepReview', args: 'app' },
  { name: 'clear', aliases: ['reset', 'new'], action: 'clear', args: 'app' },
  { name: 'config', aliases: ['settings'], action: 'config', args: 'engine', draft: true },
  { name: 'context', action: 'context', args: 'ignore' },
  { name: 'copy', action: 'copy', args: 'app' },
  { name: 'diff', action: 'diff', args: 'ignore' },
  { name: 'effort', action: 'effort', args: 'app', draft: true },
  { name: 'export', action: 'export', args: 'app' },
  { name: 'fork', aliases: ['branch'], action: 'fork', args: 'ignore' },
  { name: 'help', action: 'help', args: 'ignore', draft: true },
  { name: 'hooks', action: 'plugins', args: 'ignore', draft: true },
  { name: 'mcp', action: 'plugins', args: 'engine', draft: true },
  { name: 'memory', action: 'memory', args: 'ignore' },
  { name: 'model', action: 'model', args: 'app', draft: true },
  { name: 'output-style', action: 'outputStyle', args: 'app' },
  { name: 'permissions', aliases: ['allowed-tools'], action: 'permissions', args: 'ignore', draft: true },
  { name: 'plugin', aliases: ['plugins', 'marketplace'], action: 'plugins', args: 'ignore', draft: true },
  { name: 'rename', aliases: ['name'], action: 'rename', args: 'app' },
  { name: 'resume', aliases: ['continue'], action: 'resume', args: 'app', draft: true },
  { name: 'rewind', aliases: ['checkpoint', 'undo'], action: 'rewind', args: 'app' },
  { name: 'skills', action: 'plugins', args: 'ignore', draft: true },
  { name: 'status', action: 'status', args: 'ignore' },
  { name: 'tasks', aliases: ['bashes'], action: 'tasks', args: 'ignore' },
  { name: 'agents', action: 'plugins', args: 'ignore', draft: true, hidden: true },
  { name: 'login', aliases: ['logout'], action: 'account', args: 'ignore', draft: true, hidden: true },
  { name: 'theme', action: 'appearance', args: 'ignore', draft: true, hidden: true },
  { name: 'keybindings', action: 'help', args: 'ignore', draft: true, hidden: true }
];

/** Commands of the terminal interface: the engine would only answer that it does not have them here. */
const TERMINAL_ONLY = new Set(['add-dir', 'bug', 'chrome', 'desktop', 'exit', 'feedback', 'files', 'ide', 'install', 'install-github-app', 'install-slack-app', 'mobile', 'passes', 'plan', 'privacy-settings', 'quit', 'release-notes', 'remote-env', 'sandbox', 'statusline', 'stickers', 'terminal-setup', 'uninstall', 'upgrade', 'vim', 'voice']);

/** Engine commands that only serve its own tests, launches, terminal look or a claude.ai account; /loop needs the engine's own timer tools, which sessions here do not have. */
const HIDDEN = new Set(['heapdump', 'workflow-launch-exec', 'design-consent', 'design-revoke', 'design', 'design-sync', 'focus', 'color', 'agents', 'loop']);

/** The name (or another name) of a command that the app handles itself. */
export const isAppCommand = name => !!appCommand(name);

export const isHiddenCommand = name => name.startsWith('__') || HIDDEN.has(name.toLowerCase());

/** Built-in engine commands offered until the engine has reported its own list. */
const ENGINE_DEFAULTS = ['batch', 'compact', 'debug', 'init', 'security-review', 'simplify', 'usage'];

const clean = name => (typeof name == 'string' ? name.trim().replace(/^\/+/, '') : '');

const appCommand = name => {
  const wanted = name.toLowerCase();
  return APP_COMMANDS.find(item => item.name === wanted || item.aliases?.includes(wanted)) ?? null;
};

/** 'mcp__server__prompt' and 'plugin:command' come from elsewhere; the rest is built in or a skill. */
function sourceOf(item) {
  if (item.name.includes(':') || item.name.startsWith('mcp__')) return 'plugin';
  return item.builtin ? 'builtin' : 'skill';
}

/**
 * The entries of the `/` menu. `engine` is the list of `engine.commands`; sessions of an earlier version
 * only have the bare names (`names`, `skills`). `own` names what the folder and the imports bring: known before the
 * engine starts, and no built-in once it has. `added` are those that came after its list (the folder was trusted just
 * now): the engine of the next message has them. `actions` tells which app actions exist (see slashActions.js).
 */
export function buildSlashCommands({ engine = [], names = [], skills = [], own = [], added = [], actions = null, draft = false, app = true } = {}) {
  const entries = new Map();
  const add = entry => {
    const key = entry.name.toLowerCase();
    if (!entries.has(key)) entries.set(key, { description: '', argumentHint: '', aliases: [], ...entry });
  };
  const reported = engine.length > 0;
  if (app) {
    for (const item of APP_COMMANDS) {
      if (item.hidden || draft && !item.draft || actions && !actions.has(item.action)) continue;
      const known = engine.find(entry => entry.name === item.name);
      add({
        name: item.name,
        aliases: item.aliases ?? [],
        // An argument that the engine takes is worth showing; for the others the screen asks.
        argumentHint: item.args === 'ignore' ? '' : known?.argumentHint ?? '',
        source: ['btw', 'code-review', 'deep-review'].includes(item.name) ? 'local' : 'builtin'
      });
    }
  }
  const taken = name => app && !!appCommand(name);
  const ownNames = new Set(own.map(clean).filter(Boolean));
  for (const item of engine) {
    if (isHiddenCommand(item.name) || taken(item.name)) continue;
    add({ ...item, source: sourceOf(ownNames.has(item.name) ? { ...item, builtin: false } : item) });
  }
  if (!reported) {
    const skillNames = new Set([...skills.map(clean).filter(Boolean), ...ownNames]);
    const listed = names.map(clean).filter(Boolean);
    for (const name of listed.length ? listed : ENGINE_DEFAULTS) {
      if (isHiddenCommand(name) || taken(name)) continue;
      add({ name, source: sourceOf({ name, builtin: !skillNames.has(name) }) });
    }
    for (const name of skillNames) if (!isHiddenCommand(name) && !taken(name)) add({ name, source: sourceOf({ name, builtin: false }) });
  }
  for (const name of added.map(clean)) if (name && !isHiddenCommand(name) && !taken(name)) add({ name, source: sourceOf({ name, builtin: false }) });
  return [...entries.values()];
}

/** Rank of a command for what was typed; null = no match. Lower is better. */
export function commandRank(item, query, description = item.description) {
  const wanted = query.trim().toLowerCase();
  if (!wanted) return 0;
  if (/\s/.test(wanted)) return null;
  const name = item.name.toLowerCase();
  if (name === wanted) return 0;
  if (name.startsWith(wanted)) return 1;
  const bare = name.slice(name.lastIndexOf(':') + 1);
  if (bare !== name && bare.startsWith(wanted)) return 2;
  if ((item.aliases ?? []).some(alias => alias.toLowerCase().startsWith(wanted))) return 3;
  if (name.includes(wanted)) return 4;
  return wanted.length > 1 && (description ?? '').toLowerCase().includes(wanted) ? 5 : null;
}

export function filterCommands(items, query, describe = item => item.description) {
  if (!query.trim()) return items.slice();
  return items.map((item, index) => ({ item, index, rank: commandRank(item, query, describe(item)) }))
    .filter(entry => entry.rank !== null)
    .sort((a, b) => a.rank - b.rank || a.index - b.index)
    .map(entry => entry.item);
}

/** What a typed message does: `message` goes to the engine, `action` to the app, `unavailable` nowhere. */
export function resolveSlash(text, { engine = [], names = [], draft = false } = {}) {
  const value = text.trim();
  const match = /^\/([^\s/]+)(?:\s+([\s\S]*))?$/.exec(value);
  if (!match) return { kind: 'message' };
  const name = match[1];
  const arg = (match[2] ?? '').trim();
  const command = appCommand(name);
  if (command && !(draft && !command.draft) && !(command.args === 'engine' && arg)) return { kind: 'action', action: command.action, name: command.name, arg };
  if (command) return { kind: 'message' };
  const listed = engine.some(item => item.name === name) || names.map(clean).includes(name);
  return !listed && TERMINAL_ONLY.has(name.toLowerCase()) ? { kind: 'unavailable' } : { kind: 'message' };
}
