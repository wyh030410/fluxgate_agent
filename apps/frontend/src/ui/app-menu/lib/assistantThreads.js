import { computed, reactive, ref } from "vue";
import { request } from "@/shared/lib/api.js";
import { fn_fs2, isAbortError } from "@/shared/lib/assistantStream.js";
import { const_copilotStagePlan } from "@/ui/app-menu/lib/copilotStages.js";

export const const_assistant = {
  get: arg => request('GET', `/assistant${arg}`),
  post: (arg, arg2) => request('POST', `/assistant${arg}`, arg2 ?? {}),
  put: (arg, arg2) => request('PUT', `/assistant${arg}`, arg2 ?? {}),
  del: arg => request('DELETE', `/assistant${arg}`)
};

const states = reactive(new Map());

const map = new Map();

const set = new Set();

function fn_Ae(arg) {
  return set.add(arg), () => {
    set.delete(arg);
  };
}

const fn_I = () => {
  for (const item of set) {
    item();
  }
};

function absorb(arg, arg2) {
  const value = states.get(arg.thread.id),
    value2 = {
      thread: arg.thread,
      messages: arg.messages,
      proposals: arg.proposals,
      project_memo: arg.project_memo,
      live: arg2 !== undefined ? arg2 : arg.thread.status === 'streaming' ? value?.live ?? null : null
    };
  if (value2.live) {
    const value3 = value2.messages.find(message => message.id === value2.live.message_id);
    if (value3 && value2.live.content.length > value3.content.length) {
      value3.content = value2.live.content;
    }
  }
  return states.set(arg.thread.id, value2), states.get(arg.thread.id);
}

async function refresh(arg) {
  const value = absorb(await const_assistant.get(`/threads/${arg}`));
  return value.thread.status === 'streaming' && fn_assistantThreads(arg), value;
}

function fn_assistantThreads(arg) {
  if (map.has(arg)) return;
  const abortController = new AbortController();
  map.set(arg, abortController);
  (async () => {
    try {
      for (let count = 0; count < 20; count++) {
        let value = false;
        try {
          await fn_fs2(`/assistant/threads/${arg}/live`, {
            signal: abortController.signal,
            onEvent(arg2, arg3) {
              const value3 = states.get(arg);
              if (arg2 === 'snapshot') {
                absorb(arg3, arg3.live ?? null);
                if (!arg3.live) {
                  value = true;
                }
              } else if (arg2 === 'refresh') {
                absorb(arg3);
              } else if (arg2 === 'done') {
                absorb(arg3, null);
                value = true;
                fn_I();
              } else if (arg2 === 'phase' && value3) {
                value3.live = {
                  ...(value3.live ?? {
                    message_id: arg3.message_id,
                    content: ''
                  }),
                  ...arg3,
                  content: value3.live?.content ?? arg3.content ?? ''
                };
              } else if (arg2 === 'delta' && value3) {
                if (!value3.live) {
                  value3.live = {
                    message_id: arg3.message_id,
                    content: '',
                    phase: 'writing'
                  };
                }
                value3.live.message_id = arg3.message_id;
                value3.live.content += arg3.text;
                const value4 = value3.messages.find(message => message.id === arg3.message_id);
                if (value4) {
                  value4.content = value3.live.content;
                }
              }
            }
          });
        } catch (error) {
          if (isAbortError(error)) return;
        }
        if (value || (await new Promise(resolve => setTimeout(resolve, 800)), abortController.signal.aborted)) return;
        const value2 = await refresh(arg).catch(() => null);
        if (value2 && value2.thread.status !== 'streaming') return;
      }
    } finally {
      if (map.get(arg) === abortController) {
        map.delete(arg);
      }
    }
  })();
}

export function fn_threads() {
  return {
    states,
    refresh,
    async open(arg, fresh = false) {
      const value = absorb(await const_assistant.post('/threads', {
        ...arg,
        fresh
      }));
      return value.thread.status === 'streaming' && fn_assistantThreads(value.thread.id), fresh && fn_I(), value;
    },
    async update(arg, arg2) {
      return absorb(await const_assistant.put(`/threads/${arg}`, arg2));
    },
    async send(arg, arg2) {
      const value = absorb(await const_assistant.post(`/threads/${arg}/chat`, arg2), {
        message_id: 0,
        content: '',
        phase: 'starting'
      });
      return fn_assistantThreads(arg), value;
    },
    async stop(arg) {
      await const_assistant.post(`/threads/${arg}/stop`);
    },
    async clear(arg, arg2 = false) {
      const value = absorb(await const_assistant.post(`/threads/${arg}/clear${arg2 ? '?confirmed=1' : ''}`), null);
      return fn_I(), value;
    },
    async remove(arg, arg2 = false) {
      await const_assistant.del(`/threads/${arg}${arg2 ? '?confirmed=1' : ''}`);
      map.get(arg)?.abort();
      states.delete(arg);
      fn_I();
    },
    async decide(arg, arg2, arg3 = {}) {
      const value = await const_assistant.post(`/proposals/${arg}/${arg2}`, arg3);
      return value?.detail && absorb(value.detail), value;
    },
    async rollback(arg, arg2) {
      const value = await const_assistant.post(`/threads/${arg}/rollback`, arg2);
      return value?.detail && absorb(value.detail), value;
    },
    absorb
  };
}

export function fn_copilotStageWithEpisode(arg, arg2) {
  if (arg.title_customized) return arg.title;
  const value = const_copilotStagePlan[arg.stage_key],
    stage = value ? arg2(value) : arg.title;
  return arg.episode_number ? arg2('copilot.stage.withEpisode', {
    stage,
    n: arg.episode_number
  }) : stage;
}

const const_z = 6;

function fn_Ce(arg) {
  const map2 = new Map();
  for (const item of arg) {
    const value = `${item.project_type}:${item.project_id}`,
      value2 = map2.get(value);
    if (value2) {
      value2.push(item);
    } else {
      map2.set(value, [item]);
    }
  }
  for (const item of map2.values()) {
    item.sort((value, value2) => value.updated_at === value2.updated_at ? value2.id - value.id : value.updated_at < value2.updated_at ? 1 : -1);
  }
  return map2;
}

export function fn_Me(arg, arg2, arg3) {
  const lowerCase = arg2.trim().toLowerCase();
  return lowerCase ? (arg3 ?? arg.title).toLowerCase().includes(lowerCase) : false;
}

export function fn_Ye(rows, arg = {}) {
  const value = (arg.keyword || '').trim();
  return value ? {
    rows: arg.projectMatches ? rows : rows.filter(row => fn_Me(row, value, arg.titleOf?.(row))),
    hidden: 0,
    total: rows.length
  } : arg.showAll || rows.length <= const_z ? {
    rows,
    hidden: 0,
    total: rows.length
  } : {
    rows: rows.slice(0, const_z),
    hidden: rows.length - const_z,
    total: rows.length
  };
}

export function fn_Ge(arg, arg2, arg3 = {}) {
  return arg3.forced ? true : arg2 in arg ? arg[arg2] : !!arg3.isActive;
}

export function threadPath(arg) {
  const value = `copilotThread=${arg.id}&copilotStage=${encodeURIComponent(arg.stage_key)}`;
  return arg.stage_key === 'ep_storyboard' ? `/drama/${arg.project_id}?stage=storyboard${arg.episode_id ? `&focus=${arg.episode_id}` : ''}&${value}` : arg.stage_key.startsWith('ep_') && arg.episode_number ? `/drama/${arg.project_id}/episode/${arg.episode_number}?${value}` : `/drama/${arg.project_id}?stage=${encodeURIComponent(arg.stage_key)}&${value}`;
}

export function threadBadge(arg) {
  return arg.status === 'streaming' ? {
    kind: 'running'
  } : arg.pending_proposal_count > 0 ? {
    kind: 'pending',
    count: arg.pending_proposal_count
  } : arg.unread ? {
    kind: 'unread'
  } : null;
}

const studioSidebarExpandedProjectsKey = 'studio:sidebar:expandedProjects';

const const_se3 = ref([]);

const remembered = ref({});

let const_F = false;

let const_Y = false;

let const_H = null;

function fn_Be() {
  if (!(const_F || typeof localStorage > 'u')) {
    const_F = true;
    try {
      const value = JSON.parse(localStorage.getItem(studioSidebarExpandedProjectsKey) || '{}');
      if (value && typeof value == 'object') {
        remembered.value = value;
      }
    } catch {}
  }
}

async function refresh2() {
  try {
    const_se3.value = await const_assistant.get('/threads/sidebar-summary');
  } catch {}
}

function fn_Pe() {
  if (const_H) {
    clearTimeout(const_H);
  }
  const_H = setTimeout(() => {
    const_H = null;
    refresh2();
  }, 150);
}

const const_ae = computed(() => {
  const value = fn_threads(),
    map2 = new Map(const_se3.value.map(item => [item.id, item]));
  for (const item of value.states.values()) {
    const thread = item.thread;
    if (thread.is_archived || thread.message_count <= 0) {
      map2.delete(thread.id);
      continue;
    }
    const value2 = map2.get(thread.id);
    map2.set(thread.id, {
      id: thread.id,
      project_type: value2?.project_type ?? 'drama',
      project_id: thread.project_id,
      episode_id: thread.episode_id,
      episode_number: thread.episode_number,
      stage_key: thread.stage_key,
      title: thread.title,
      title_customized: thread.title_customized,
      status: thread.status,
      unread: thread.unread,
      pending_proposal_count: thread.pending_proposal_count,
      updated_at: thread.updated_at || value2?.updated_at || ''
    });
  }
  return [...map2.values()];
});

const byProject = computed(() => fn_Ce(const_ae.value));

const streamingProjectIds = computed(() => new Set(const_ae.value.filter(item => item.status === 'streaming').map(item => item.project_id)));

const link = reactive({
  threadId: 0,
  stageKey: '',
  tick: 0
});

export function fn_Xe(arg) {
  const threadId = Number(Array.isArray(arg?.copilotThread) ? arg?.copilotThread[0] : arg?.copilotThread);
  if (!Number.isSafeInteger(threadId) || threadId <= 0) return '';
  const copilotStage = arg?.copilotStage;
  return link.threadId = threadId, link.stageKey = String(Array.isArray(copilotStage) ? copilotStage[0] : copilotStage || ''), link.tick++, link.stageKey;
}

export function fn_Ze(arg) {
  return !arg || link.threadId !== arg ? false : (link.threadId = 0, link.stageKey = '', true);
}

export function fn_qe() {
  return fn_Be(), const_Y || (const_Y = true, fn_Ae(fn_Pe)), {
    byProject,
    streamingProjectIds,
    remembered,
    link,
    refresh: refresh2,
    setExpanded(arg, arg2) {
      remembered.value = {
        ...remembered.value,
        [arg]: arg2
      };
      try {
        localStorage.setItem(studioSidebarExpandedProjectsKey, JSON.stringify(remembered.value));
      } catch {}
    }
  };
}
