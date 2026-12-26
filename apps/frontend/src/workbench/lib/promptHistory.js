/**
 * Up / Down in the message box: earlier messages of the session, newest first. The unfinished text is
 * kept and comes back at the end of the way down.
 */
export function createPromptHistory() {
  let index = -1;
  let draft = '';
  return {
    get active() {
      return index >= 0;
    },
    reset() {
      index = -1;
      draft = '';
    },
    /** `entries`: newest first. Returns the text to show, or null when there is nothing further. */
    move(direction, entries, current) {
      if (direction < 0) {
        if (index + 1 >= entries.length) return null;
        if (index < 0) draft = current;
        index += 1;
        return entries[index];
      }
      if (index < 0) return null;
      index -= 1;
      if (index >= 0) return entries[index];
      const back = draft;
      draft = '';
      return back;
    }
  };
}

/** Texts of the user's messages, newest first, without repeats in a row. */
export function promptEntries(transcript) {
  const out = [];
  for (let i = (transcript?.length ?? 0) - 1; i >= 0; i--) {
    const item = transcript[i];
    if (item.type !== 'user' || item.brief || item.fromCollabHost || item.autoFix || !item.text?.trim() || out[out.length - 1] === item.text) continue;
    out.push(item.text);
  }
  return out;
}

/** The caret stands on the first (or last) line, so Up (Down) has nowhere to go inside the text. */
export function caretOnEdge(text, start, end, direction) {
  if (start !== end) return false;
  return direction < 0 ? !text.slice(0, start).includes('\n') : !text.slice(end).includes('\n');
}
