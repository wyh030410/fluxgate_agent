import { ref } from "vue";
import { fn_la } from "@/workbench/lib/newSessionDraft.js";

const STORAGE_KEY = 'fluxgate-agent:app-mode';

function stored() {
  try {
    const mode = localStorage.getItem(STORAGE_KEY);
    return mode === 'chat' || mode === 'code' ? mode : null;
  } catch {
    return null;
  }
}

/** 'chat'：普通聊天，只有无文件夹的会话；'code'：项目、有文件夹的会话和合并请求。 */
export const appMode = ref(stored() ?? 'chat');
let undecided = stored() === null;

export function setAppMode(mode) {
  undecided = false;
  appMode.value = mode;
  try {
    localStorage.setItem(STORAGE_KEY, mode);
  } catch {}
}

export const modeOfSession = session => session.noFolder === true ? 'chat' : 'code';

/** Nothing chosen on this computer yet: people who already work with folders start in Code, everybody else in chat. */
export function settleAppMode(sessions, projects) {
  if (!undecided) return;
  if (sessions.some(session => modeOfSession(session) === 'code') || projects.some(project => !project.noFolder && !fn_la(project.rootPath ?? ''))) setAppMode('code');
  else if (sessions.length) setAppMode('chat');
}

/** 某个模式里的会话。子会话跟着最上层的会话走，免得被拆到两边。 */
export function sessionsOfMode(sessions, mode) {
  const byId = new Map(sessions.map(session => [session.id, session]));
  return sessions.filter(session => {
    let root = session;
    for (let depth = 0; depth < 20 && byId.has(root.parentSessionId); depth++) root = byId.get(root.parentSessionId);
    return modeOfSession(root) === mode;
  });
}
