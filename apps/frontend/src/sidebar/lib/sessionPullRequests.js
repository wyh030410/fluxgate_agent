import { shallowRef } from "vue";
import { request } from "@/shared/lib/api.js";

const POLL_MS = 60000;
const EVENT_DELAY_MS = 2000;
const STATES = new Set(['open', 'merged', 'closed']);

/** 会话 id → 它的合并请求（从早到晚）。侧边栏打开时由 watchSessionPullRequests 保持最新。 */
export const sessionPullRequests = shallowRef({});

/** 只接受 https 地址；数据来自命令输出和 GitHub，不直接信任。 */
function safeUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : null;
  } catch {
    return null;
  }
}
function readSessions(body) {
  const sessions = (body?.data ?? body)?.sessions,
    result = {};
  if (!sessions || typeof sessions != 'object') return null;
  for (const [id, items] of Object.entries(sessions)) {
    if (!Array.isArray(items)) continue;
    const list = items.filter(item => item && Number.isSafeInteger(item.number) && STATES.has(item.state) && safeUrl(item.url)).map(item => ({
      number: item.number,
      state: item.state,
      title: typeof item.title == 'string' ? item.title : '',
      url: safeUrl(item.url)
    }));
    if (list.length > 0) result[id] = list;
  }
  return result;
}

/** 整组的状态：有一个还开着就是 open，否则有合并过的就是 merged，都关闭了才是 closed。 */
export function overallState(list) {
  return ['open', 'merged'].find(state => list.some(item => item.state === state)) ?? 'closed';
}

/** 开始更新列表；返回停止函数。读的是本机后台，不直接访问 GitHub。 */
export function watchSessionPullRequests(host) {
  let stopped = false,
    round = 0,
    timer = null;
  async function load() {
    const current = ++round;
    try {
      const result = readSessions(await request('GET', '/workbench/pull-requests'));
      if (result && !stopped && current === round) sessionPullRequests.value = result;
    } catch {
      // 读不到时保留上一次的内容，下一轮再试。
    }
  }
  function loadSoon() {
    timer ??= setTimeout(() => {
      timer = null;
      load();
    }, EVENT_DELAY_MS);
  }
  function onVisible() {
    if (!document.hidden) load();
  }
  const stopEvents = host.onEvents((sessionId, events) => {
      if (events.some(event => event?.kind === 'turn.completed' || event?.kind === 'tool.result' && String(event.payload?.content ?? '').includes('/pull/'))) loadSoon();
    }),
    interval = setInterval(onVisible, POLL_MS);
  document.addEventListener('visibilitychange', onVisible);
  load();
  return {
    /** 换了账号：旧账号的内容立刻清掉。 */
    reset() {
      sessionPullRequests.value = {};
      load();
    },
    stop() {
      stopped = true;
      stopEvents();
      clearInterval(interval);
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', onVisible);
    }
  };
}
