import { reactive } from "vue";

/** What another part of the window asked for: the /resume dialog, and a message to show once its session is open. */
export const sessionJumps = reactive({ resumeOpen: false, resumeQuery: '', message: null });

export function openResume(query = '') {
  sessionJumps.resumeQuery = query.trim();
  sessionJumps.resumeOpen = true;
}
export function showMessage(sessionId, messageId, blockIndex) {
  sessionJumps.message = { sessionId, id: blockIndex == null ? messageId : `${messageId}:${blockIndex}` };
}
/** `/resume` or `/resume words`: what to look for; null for anything else. */
export function resumeQueryOf(text) {
  const match = /^\s*\/resume(?:\s+(.*))?\s*$/i.exec(text);
  return match ? (match[1] ?? '').trim() : null;
}
