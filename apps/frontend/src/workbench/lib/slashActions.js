/**
 * What the app does for /clear, /rename, /rewind, /export and /output-style. One small place on purpose: a richer screen for one
 * of them only has to replace its function here. An action that is null is not offered in the menu.
 *
 * `session` is the controller of sideSession.js, `ui` the functions of the page (see WorkbenchSessionContent).
 */
export const SLASH_ACTIONS = {
  /** The engine starts with an empty context; the old conversation stays above. */
  clear: ({ session, arg }) => session.sendRaw(arg ? `/clear ${arg}` : '/clear'),
  rename: ({ session, ui, arg }) => (arg ? session.simple('session.rename', { title: arg.slice(0, 200) }) : ui.startRename()),
  loop: ({ session, arg }) => session.loopTyped(arg),
  rewind: ({ session }) => session.rewind.openList(),
  export: ({ session, arg }) => session.exportTo(arg.replace(/^(["'])(.*)\1$/, '$2'), `/export ${arg}`),
  outputStyle: ({ session, ui, arg }) => (arg ? session.setOutputStyle(arg) : ui.outputStyles())
};

/** Actions that have a handler: those of the page, those above, and the ones of the session itself. */
export function availableActions(ui = {}) {
  const own = Object.keys(SLASH_ACTIONS).filter(name => SLASH_ACTIONS[name]);
  const page = Object.keys(ui).filter(name => typeof ui[name] == 'function');
  return new Set(['btw', 'context', 'config', 'copy', 'deepReview', 'review', 'fork', ...own, ...page]);
}

export function runSlashAction(name, context) {
  const own = SLASH_ACTIONS[name];
  if (own) return own(context);
  return context.ui[name]?.(context.arg, context.name);
}
