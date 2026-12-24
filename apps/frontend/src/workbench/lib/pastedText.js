/** Long pastes become a text attachment; the text stays here so that it can be put into the message instead. */
export const PASTE_AS_FILE_OVER = 10000;

const texts = new Map();
let count = 0;

export function pastedFile(text) {
  const name = `pasted-text-${++count}.txt`;
  texts.set(name, text);
  return new File([text], name, { type: 'text/plain' });
}

export const pastedText = name => texts.get(name) ?? null;

export const forgetPastedText = name => texts.delete(name);
