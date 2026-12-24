import { ref } from "vue";

const STORAGE_KEY = 'fluxgate-agent:app-mode';

function stored() {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'chat' ? 'chat' : 'code';
  } catch {
    return 'code';
  }
}

/** 'chat'：普通聊天，只有无文件夹的会话；'code'：项目、有文件夹的会话和合并请求。 */
export const appMode = ref(stored());

export function setAppMode(mode) {
  if (appMode.value === mode) return;
  appMode.value = mode;
  try {
    localStorage.setItem(STORAGE_KEY, mode);
  } catch {}
}

export const modeOfSession = session => session.noFolder === true ? 'chat' : 'code';

/** 某个模式里的会话。子会话跟着最上层的会话走，免得被拆到两边。 */
export function sessionsOfMode(sessions, mode) {
  const byId = new Map(sessions.map(session => [session.id, session]));
  return sessions.filter(session => {
    let root = session;
    for (let depth = 0; depth < 20 && byId.has(root.parentSessionId); depth++) root = byId.get(root.parentSessionId);
    return modeOfSession(root) === mode;
  });
}
