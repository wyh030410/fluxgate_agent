/** Description of a command in the menu and in /help: ours for built-in ones (translated), else the engine's. */
export function commandText(item, t, te) {
  const key = `slash.desc.${item.name}`;
  if (item.source !== 'skill' && item.source !== 'plugin' && te(key)) return t(key);
  return item.description || '';
}
