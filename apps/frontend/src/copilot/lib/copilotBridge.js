import { inject, markRaw, provide, reactive } from "vue";
import { sameTarget } from "@/ui/app-menu/lib/copilotStages.js";

function createCopilotBridge(hooks = {}) {
  const set2 = new Set(),
    set3 = new Set(),
    state = reactive({
      enabled: false,
      active: null,
      quote: null,
      openTick: 0,
      proposals: [],
      focus: {
        proposalId: 0,
        tick: 0
      },
      locked: false,
      busyProposalId: 0
    });
  return {
    state,
    hooks,
    decide: null,
    register(arg) {
      return markRaw(arg), set2.add(arg), () => {
        set2.delete(arg);
        if (state.active === arg) {
          state.active = null;
        }
      };
    },
    find(arg) {
      if (arg) {
        for (const item of set2) if (sameTarget(item.target(), arg)) return item;
      }
    },
    ask(active, text, label) {
      state.active = active;
      state.quote = {
        text,
        ...(label ? {
          label
        } : {})
      };
      state.openTick++;
    },
    onReveal(arg) {
      return set3.add(arg), () => {
        set3.delete(arg);
      };
    },
    async reveal(arg) {
      if (hooks.reveal && (await hooks.reveal(arg)) !== false) return true;
      for (const item of set3) if (item(arg)) return true;
      return false;
    }
  };
}

const const_Ot = Symbol('copilot-bridge');

export function fn_Sr(arg = {}) {
  const copilotBridge = createCopilotBridge(arg);
  return provide(const_Ot, copilotBridge), copilotBridge;
}

export function useCopilotBridge() {
  return inject(const_Ot, () => createCopilotBridge(), true);
}

export const fn_Yo = arg => `${arg.trigger || '@'}${arg.value}`;

export function fn_ht(arg) {
  const map = new Map();
  for (const item of arg) {
    const value = fn_Yo(item);
    if (item.value && !map.has(value)) {
      map.set(value, item.kind === 'voice' ? 'voice' : item.kind === 'scene' ? 'scene' : 'role');
    }
  }
  for (const item of arg) for (const alias of item.aliases || []) {
    const value = `${item.trigger || '@'}${alias}`;
    if (!map.has(value)) {
      map.set(value, item.kind === 'voice' ? 'voice' : 'role');
    }
  }
  return [...map.entries()].sort((value, value2) => value2[0].length - value[0].length);
}

export function fn_wr(arg, arg2, arg3) {
  const value = arg.slice(0, arg2).match(/([@#])([^\s@#]{0,100})$/);
  return value && arg3 && fn_ht(arg3).some(([arg4]) => value[0].startsWith(arg4)) && !arg3.some(item => (item.trigger || '@') === value[1] && String(item.value).toLowerCase().includes(value[2].toLowerCase())) ? null : value ? {
    start: arg2 - value[0].length,
    trigger: value[1],
    query: value[2]
  } : null;
}

const escapeHtml = arg => arg.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const fn_Jo = arg => arg.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export function fn_Qo(arg, arg2) {
  const value = fn_ht(arg2);
  if (!value.length) return escapeHtml(arg) + (arg.endsWith(`
`) ? '​' : '');
  const regExp = new RegExp(value.map(([arg3]) => fn_Jo(arg3)).join('|'), 'g'),
    map = new Map(value);
  let value2 = '',
    count = 0;
  for (const item of arg.matchAll(regExp)) {
    value2 += escapeHtml(arg.slice(count, item.index));
    value2 += `<span class="mention-token mention-token-${map.get(item[0])}">${escapeHtml(item[0])}</span>`;
    count = item.index + item[0].length;
  }
  return value2 + escapeHtml(arg.slice(count)) + (arg.endsWith(`
`) ? '​' : '');
}

export function fn_Cr(arg, start, arg2, arg3) {
  for (const [item] of fn_ht(arg2)) {
    if (arg3 && arg.slice(0, start).endsWith(item)) return {
      start: start - item.length,
      end: start
    };
    if (!arg3 && arg.slice(start).startsWith(item)) return {
      start,
      end: start + item.length
    };
  }
  return null;
}
