/** Description of a command in the menu and in /help: ours for built-in ones (translated), else the engine's. */
/**
 * How the skills that come with the app begin to describe themselves (resources/builtin-skills), to Claude and at
 * length. A skill of the user with such a name has another text, which is shown as it is.
 */
const SHIPPED = {
  docx: 'Use this skill whenever the user wants to create, read, edit',
  pdf: 'Use this skill whenever the user wants to do anything with PDF',
  pptx: 'Use this skill any time a .pptx',
  xlsx: 'Use this skill any time a spreadsheet file',
  'skill-creator': 'Create new skills, modify and improve existing skills'
};

export function commandText(item, t, te) {
  const key = `slash.desc.${item.name}`;
  if (item.source !== 'skill' && item.source !== 'plugin' && te(key)) return t(key);
  // Without a text: the engine has not told it yet.
  if (SHIPPED[item.name] && (!item.description || item.description.startsWith(SHIPPED[item.name])) && te(key)) return t(key);
  return item.description || '';
}
