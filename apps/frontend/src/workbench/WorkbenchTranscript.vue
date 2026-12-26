<script lang="ts">
import ThinkingSpark from "@/workbench/ThinkingSpark.vue";
import { ArrowDownIcon } from "lucide-vue-next";
import { computed, nextTick, onBeforeUnmount, onMounted, provide, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { fn_C2e } from "@/shared/lib/collabConfig.js";
import WbSkeleton from "@/shared/WbSkeleton.vue";
import { const_td as const_td2, effectiveViewMode } from "@/ssh/lib/workbenchUiState.js";
import { retryCause } from "@/workbench/lib/engineMessages.js";
import { fn_ao, fn_gg } from "@/workbench/lib/newSessionDraft.js";
import WorkbenchTranscriptRow from "@/workbench/WorkbenchTranscriptRow.vue";
import { FIND_TARGET } from "@/workbench/lib/findInTranscript.js";
import WorkbenchApprovalDock from "@/workbench/WorkbenchApprovalDock.vue";

function fn_fg(arg, arg2) {
  if (!arg2) return arg;
  const value = arg2.trim();
  if (!value) return arg;
  const value2 = arg.trimEnd();
  return value2 ? value2.includes(value) ? value2 : `${value2}

${value}` : value;
}
function fn_So(arg, arg2) {
  const value = Date.parse(arg),
    value2 = Date.parse(arg2);
  return Number.isFinite(value) && Number.isFinite(value2) && value !== value2 ? value - value2 : arg.localeCompare(arg2);
}
function fn_vg(arg) {
  return arg.kind === 'tool' ? arg.tool.ts : arg.kind === 'group' ? arg.tools[arg.tools.length - 1].ts : arg.item.ts;
}
function fn_pg(arg, arg2) {
  const after = new Map();
  if (!arg2?.length) return {
    before: [],
    after,
    fallback: []
  };
  const fallback = arg2.map((entry, index) => ({
    entry,
    index
  })).sort((value, value2) => fn_So(value.entry.createdAt, value2.entry.createdAt) || value.index - value2.index).map(item => item.entry);
  if (arg.length === 0) return {
    before: [],
    after,
    fallback
  };
  const map2 = new Map();
  for (const item of arg) if (item.kind === 'tool') {
    map2.set(item.tool.id, item.key);
  } else if (item.kind === 'group') for (const tool of item.tools) {
    map2.set(tool.id, item.key);
  }
  const before = [];
  for (const item of fallback) {
    const above = item.aboveToolId ? arg.findIndex(row => row.key === map2.get(item.aboveToolId)) : -1;
    if (above === 0) {
      before.push(item);
      continue;
    }
    const value = above > 0 ? arg[above - 1].key : item.toolUseId ? map2.get(item.toolUseId) : undefined;
    if (value) {
      const value3 = after.get(value) ?? [];
      value3.push(item);
      after.set(value, value3);
      continue;
    }
    let value2 = -1;
    for (let count = 0; count < arg.length; count++) {
      const value3 = arg[count];
      if (value3.kind === 'item' && value3.item.type === 'user' && fn_So(value3.item.ts, item.createdAt) > 0) {
        value2 = count;
        break;
      }
    }
    if (value2 === 0) {
      before.push(item);
    } else {
      const value3 = value2 > 0 ? value2 - 1 : arg.length - 1;
      let value4 = value3;
      if (item.inlineByTime) {
        let count = 0;
        for (let value8 = value3; value8 >= 0; value8--) {
          const value9 = arg[value8];
          if (value9.kind === 'item' && value9.item.type === 'user') {
            count = value8;
            break;
          }
        }
        let value7 = -1;
        for (let value8 = count; value8 <= value3; value8++) {
          if (fn_So(fn_vg(arg[value8]), item.createdAt) <= 0) {
            value7 = value8;
          }
        }
        if (value7 >= 0) {
          value4 = value7;
        }
      }
      const value5 = arg[value4],
        value6 = after.get(value5.key) ?? [];
      value6.push(item);
      after.set(value5.key, value6);
    }
  }
  return {
    before,
    after,
    fallback: []
  };
}
const const_yg = 56;
function fn__g(arg) {
  const stick = ref(true),
    hasNewContent = ref(false);
  // The browser moves the text by itself too: rows that are left out or drawn anew get another height, a card below comes
  // or goes. Only what the user does leaves the end: the wheel, a key, the scrollbar or a selection drawn upwards.
  let userUntil = 0,
    held = false,
    toggledUntil = 0,
    // After a jump from far up the last rows are drawn and find their height.
    settling = 0;
  let scrollTop = 0,
    clientHeight = 0,
    scrollHeight = 0,
    wheelTimer = null,
    value = null,
    value2 = null;
  function fn(arg2) {
    const requestAnimationFrame2 = globalThis.requestAnimationFrame;
    return typeof requestAnimationFrame2 == 'function' ? requestAnimationFrame2(arg2) : setTimeout(arg2, 4);
  }
  function cancelFrame() {
    if (value !== null) {
      const cancelAnimationFrame2 = globalThis.cancelAnimationFrame;
      if (typeof cancelAnimationFrame2 == 'function' && typeof value == 'number') {
        cancelAnimationFrame2(value);
      } else {
        clearTimeout(value);
      }
      value = null;
    }
    if (value2) {
      clearTimeout(value2);
      value2 = null;
    }
  }
  function isNearBottom(arg2) {
    return arg2.scrollHeight - arg2.scrollTop - arg2.clientHeight <= const_yg;
  }
  function fn2(arg2) {
    arg2.scrollTop = arg2.scrollHeight;
    scrollTop = arg2.scrollTop;
    clientHeight = arg2.clientHeight;
    scrollHeight = arg2.scrollHeight;
  }
  function scheduleStick() {
    if (!stick.value) {
      hasNewContent.value = true;
      return;
    }
    if (value === null) {
      value = fn(() => {
        value = null;
        const value3 = arg.value;
        if (value3 && stick.value) {
          fn2(value3);
        }
        if (value2) {
          clearTimeout(value2);
        }
        value2 = setTimeout(() => {
          value2 = null;
          const value4 = arg.value;
          if (value4 && stick.value) {
            fn2(value4);
          }
        }, 220);
      });
    }
  }
  function handleScroll() {
    const value3 = arg.value;
    if (!value3) return;
    const scrollTop2 = value3.scrollTop,
      byUser = held || Date.now() < userUntil,
      byLayout = value3.clientHeight !== clientHeight || value3.scrollHeight !== scrollHeight || Date.now() < settling;
    clientHeight = value3.clientHeight;
    scrollHeight = value3.scrollHeight;
    if (scrollTop2 < scrollTop - 1 && (byUser || !byLayout)) {
      stick.value &&= isNearBottom(value3) && (byLayout || !byUser);
      if (!stick.value) cancelFrame();
    } else if (isNearBottom(value3) && scrollTop2 >= scrollTop) {
      stick.value = true;
    } else if (stick.value) {
      scheduleStick();
    }
    if (stick.value) {
      hasNewContent.value = false;
    }
    scrollTop = scrollTop2;
  }
  /** The conversation or the room for it has another height: who is at the end stays there. */
  function handleResize() {
    const value3 = arg.value;
    // Who has just opened a card reads it from its top.
    if (!value3 || held || Date.now() < toggledUntil) return;
    const atEnd = value3.scrollHeight - value3.scrollTop - value3.clientHeight <= 1;
    if (atEnd && Date.now() >= userUntil) stick.value = true;
    else if (!atEnd && stick.value) fn2(value3);
  }
  function handleWheel(arg2) {
    const value3 = arg.value;
    if (arg2.deltaY >= 0 || !value3 || value3.scrollTop <= 0) return;
    const before = value3.scrollTop, following = stick.value;
    settling = 0;
    userUntil = Date.now() + 600;
    stick.value = false;
    cancelFrame();
    clearTimeout(wheelTimer);
    // The wheel turned something inside a card, not the conversation.
    if (!following) return;
    const look = () => {
      if (stick.value || value3.scrollTop < before) return;
      userUntil = 0;
      stick.value = true;
      scheduleStick();
    };
    // The conversation moves with the next frames, which can be late when the computer is busy.
    wheelTimer = setTimeout(() => fn(() => fn(() => { wheelTimer = setTimeout(look, 50); })), 250);
  }
  function handleKeydown(arg2) {
    if (['PageUp', 'Home', 'ArrowUp', ' ', 'Tab'].includes(arg2.key)) {
      settling = 0;
      userUntil = Date.now() + 600;
    }
  }
  function handlePointer(arg2) {
    // On the scrollbar, or with text being selected.
    held = arg2.type === 'pointerdown' ? arg2.target === arg.value : arg2.buttons === 1;
    if (held) window.addEventListener('pointerup', letGo, { once: true, capture: true });
  }
  function letGo() {
    held = false;
  }
  function handleDisclosureToggle(arg2) {
    const target = arg2.target;
    if (!target || typeof target.closest != 'function' || !target.closest('button[aria-expanded], summary')) return;
    const value3 = arg.value;
    toggledUntil = Date.now() + 1000;
    if (value3 && (!isNearBottom(value3) || value3.scrollHeight - value3.scrollTop - value3.clientHeight > 8)) {
      stick.value = false;
      cancelFrame();
    }
  }
  function jumpToLatest() {
    clearTimeout(wheelTimer);
    toggledUntil = userUntil = 0;
    settling = Date.now() + 500;
    stick.value = true;
    hasNewContent.value = false;
    cancelFrame();
    const value3 = arg.value;
    if (value3) {
      fn2(value3);
      scheduleStick();
    }
  }
  function resetPinned() {
    stick.value = true;
    hasNewContent.value = false;
    scrollTop = 0;
  }
  function releaseStick() {
    clearTimeout(wheelTimer);
    settling = 0;
    stick.value = false;
    cancelFrame();
  }
  function stop() {
    clearTimeout(wheelTimer);
    window.removeEventListener('pointerup', letGo, true);
    cancelFrame();
  }
  return {
    stick,
    hasNewContent,
    isNearBottom,
    scheduleStick,
    onScroll: handleScroll,
    onWheel: handleWheel,
    onKeydown: handleKeydown,
    onPointer: handlePointer,
    onResize: handleResize,
    onDisclosureToggle: handleDisclosureToggle,
    jumpToLatest,
    resetPinned,
    releaseStick,
    stop
  };
}
const const_Sg2 = 80;
const const_Zr = 180;
const const_xg = 1400;
const const_Cg = 50;
const const_Sg3 = 12;
const const_pi = 400;
function fn_Ig(arg) {
  if (arg.estimatedHeight !== undefined) return arg.estimatedHeight;
  let count = 0,
    count2 = 0;
  for (const item of arg.heights.values()) {
    if (typeof item == 'number' && Number.isFinite(item) && item > 0) {
      count += item;
      count2 += 1;
    }
  }
  if (count2 === 0) return const_Zr;
  const value = count / count2;
  return Math.max(64, Math.min(420, Math.round(value)));
}
function fn_Pg2(arg) {
  const end = arg.itemKeys.length,
    threshold = arg.threshold ?? const_Sg2;
  if (end <= threshold) return {
    virtualized: false,
    start: 0,
    end,
    topSpacerPx: 0,
    bottomSpacerPx: 0
  };
  const value = fn_Ig(arg),
    overscanPx = arg.overscanPx ?? const_xg,
    tailCount = arg.tailCount ?? const_Cg,
    value2 = Math.max(1, arg.chunkSize ?? const_Sg3),
    float64Array = new Float64Array(end + 1);
  for (let count = 0; count < end; count++) {
    const value3 = arg.heights.get(arg.itemKeys[count]);
    float64Array[count + 1] = float64Array[count] + (typeof value3 == 'number' && Number.isFinite(value3) && value3 > 0 ? value3 : value);
  }
  let start = 0,
    end2 = end;
  if (arg.stick || arg.viewportHeight <= 0) {
    start = Math.max(0, end - tailCount);
    end2 = end;
  } else {
    const value3 = typeof arg.prevStart == 'number' && typeof arg.prevEnd == 'number' && arg.forcedIndex == null && arg.prevEnd > arg.prevStart && arg.prevStart >= 0 && arg.prevEnd <= end,
      value4 = Math.max(0, arg.scrollTop - const_pi),
      value5 = arg.scrollTop + arg.viewportHeight + const_pi;
    if (value3 && (arg.prevStart === 0 || float64Array[arg.prevStart] <= value4) && (arg.prevEnd === end || float64Array[arg.prevEnd] >= value5)) {
      start = arg.prevStart;
      end2 = arg.prevEnd;
    } else {
      const value6 = Math.max(0, arg.scrollTop - overscanPx),
        value7 = arg.scrollTop + arg.viewportHeight + overscanPx;
      for (; start < end && float64Array[start + 1] < value6;) {
        start++;
      }
      for (end2 = start; end2 < end && float64Array[end2] <= value7;) {
        end2++;
      }
      if (end2 <= start) {
        end2 = Math.min(end, start + 1);
      }
      start = Math.floor(start / value2) * value2;
      end2 = Math.min(end, Math.ceil(end2 / value2) * value2);
      if (end2 <= start) {
        end2 = Math.min(end, start + value2);
      }
    }
  }
  const forcedIndex = arg.forcedIndex;
  if (typeof forcedIndex == 'number' && Number.isInteger(forcedIndex) && forcedIndex >= 0 && forcedIndex < end) {
    start = Math.min(start, Math.max(0, forcedIndex - 6));
    end2 = Math.max(end2, Math.min(end, forcedIndex + 12));
  }
  const topSpacerPx = Math.round(float64Array[start]),
    bottomSpacerPx = Math.round(Math.max(0, float64Array[end] - float64Array[end2]));
  return {
    virtualized: true,
    start,
    end: end2,
    topSpacerPx,
    bottomSpacerPx
  };
}
</script>

<script setup lang="ts">
const props = defineProps({
  items: {},
  mode: {
    default: 'normal'
  },
  running: {
    type: Boolean,
    default: false
  },
  rateLimitLabel: {},
  // The failed request being tried again: { attempt, maxRetries, until, code, httpStatus, noResponse }.
  retry: {
    default: null
  },
  // What the engine is doing when it is not simply answering.
  runningLabel: {
    default: null
  },
  loading: {
    type: Boolean,
    default: false
  },
  archived: {
    type: Boolean,
    default: false
  },
  overrideIds: {
    default: null
  },
  expiredPermissionIds: {
    default: null
  },
  externalApprovalDock: {
    type: Boolean,
    default: false
  },
  anchoredEntries: {
    default: null
  },
  inlineDecisionQuestions: {
    default: null
  }
});
const emit = defineEmits(['recover', 'turnAction', 'openLink', 'copy']);
const {
  t,
  te
} = useI18n();
const computedValue = computed(() => (props.items ?? []).map(item => item.type === 'assistant' ? {
  ...item,
  text: fn_fg(fn_C2e(item.text), props.inlineDecisionQuestions?.get(item.id))
} : item));
const fn = () => new Set(computedValue.value.filter(item => item.type === 'error').map(item => item.id));
const state2 = ref(fn());
watch(() => props.loading, () => {
  state2.value = fn();
});
const state3 = ref(false);
const state4 = ref('');
const computedValue2 = computed(() => computedValue.value.findLast(item => item.type === 'assistant' && !item.parentToolUseId));
const computedValue3 = computed(() => computedValue2.value?.type === 'assistant' && computedValue2.value.streaming);
// Said once a run: an answer in twenty pieces would talk over itself.
let replied = false;
watch([state3, () => props.loading, () => props.running, () => computedValue2.value?.id, computedValue3], ([arg, arg2, arg3, arg4, arg5], [, arg6, arg7, arg8, arg9]) => {
  if (!arg) return;
  const value7 = computedValue.value.at(-1);
  if (arg2) {
    state4.value = 'workbenchChat.transcript.loading';
  } else {
    if (!arg6 && arg7 && !arg3 && (value7?.type === 'error' || value7?.type === 'turn' && value7.stopReason === 'error')) {
      state4.value = '';
    } else {
      if (arg3 && !arg7) replied = false;
      if (!arg6 && arg4 === arg8 && arg9 && !arg5) replied = true;
      if (!arg3 && !arg6 && replied) {
        replied = false;
        state4.value = 'workbenchChat.transcript.replyReady';
      } else {
        if (arg3) {
          state4.value = 'workbenchChat.transcript.running';
        } else {
          if (arg6) {
            state4.value = 'workbenchChat.transcript.loaded';
          } else {
            if (arg7 && state4.value !== 'workbenchChat.transcript.replyReady') {
              state4.value = 'workbenchChat.transcript.ended';
            }
          }
        }
      }
    }
  }
});
const mode2 = computed(() => effectiveViewMode(props.mode, computedValue.value));
const splitAfterToolIds = computed(() => {
  const anchoredEntries2 = props.anchoredEntries;
  if (!anchoredEntries2?.length) return null;
  let set23 = null;
  for (const item of anchoredEntries2) {
    if (item.toolUseId) {
      set23 ??= new Set();
      set23.add(item.toolUseId);
    }
  }
  return set23;
});
const computedValue4 = computed(() => fn_gg(computedValue.value, mode2.value, {
  expiredPermissionIds: props.expiredPermissionIds,
  splitAfterToolIds: splitAfterToolIds.value
}));
const computedValue5 = computed(() => fn_pg(computedValue4.value, props.anchoredEntries));
const computedValue6 = computed(() => computedValue4.value.map(row => ({
  key: row.key,
  row,
  after: computedValue5.value.after.get(row.key) ?? []
})));
const items2 = computed(() => props.archived ? [] : fn_ao(computedValue.value, props.expiredPermissionIds));
const computedValue7 = computed(() => !props.externalApprovalDock && items2.value.length > 0);
const listRef = ref(null);
const map2 = new Map();
const state5 = ref(0);
const scrollTop = ref(0);
const viewportHeight = ref(0);
const hasFadeTop = ref(false);
const hasFadeBottom = ref(false);
const forcedIndex = ref(null);
let value = null;
let resizeObserver = null;
let value2 = null;
let value3 = null;
let value4 = {
  total: 0,
  start: 0,
  end: 0
};
const computedValue8 = computed(() => {
  state5.value;
  const value7 = computedValue6.value,
    total = value7.length,
    value8 = value4.total === total && value4.end > value4.start,
    value9 = fn_Pg2({
      itemKeys: value7.map(item => item.key),
      heights: map2,
      scrollTop: scrollTop.value,
      viewportHeight: viewportHeight.value,
      stick: stick.value,
      forcedIndex: forcedIndex.value,
      ...(value8 ? {
        prevStart: value4.start,
        prevEnd: value4.end
      } : {})
    });
  return value4 = {
    total,
    start: value9.start,
    end: value9.end
  }, value9;
});
const computedValue9 = computed(() => computedValue6.value.slice(computedValue8.value.start, computedValue8.value.end));
let id = computedValue.value[0]?.id;
const set21 = new Set(computedValue4.value.map(item => item.key));
const set22 = ref(new Set());
let value5 = null;
watch([() => computedValue.value[0]?.id, () => computedValue4.value.length, () => computedValue4.value[computedValue4.value.length - 1]?.key], ([arg]) => {
  if (arg !== id) {
    id = arg;
    set21.clear();
    for (const item of computedValue4.value) {
      set21.add(item.key);
    }
    set22.value = new Set();
    return;
  }
  const list = [];
  for (const item of computedValue4.value) {
    if (!set21.has(item.key)) {
      set21.add(item.key);
      list.push(item.key);
    }
  }
  if (list.length) {
    const set23 = new Set(set22.value);
    for (const item of list) {
      set23.add(item);
    }
    set22.value = set23;
    if (value5) {
      clearTimeout(value5);
    }
    value5 = setTimeout(() => {
      set22.value = new Set();
      value5 = null;
    }, 260);
  }
});
const computedValue10 = computed(() => {
  const set23 = new Set(),
    list = [];
  for (const item of computedValue.value) if (item.type === 'user' && !item.delivered) {
    list.push(item.id);
  } else if (item.type === 'error' || item.type === 'turn') {
    for (const item2 of list) {
      set23.add(item2);
    }
    list.length = 0;
  }
  return set23;
});
provide(const_td2, computedValue10);
const actionableTurnId = computed(() => {
  if (props.running || props.archived) return null;
  for (let value7 = computedValue.value.length - 1; value7 >= 0; value7--) {
    const value8 = computedValue.value[value7];
    if (value8.type === 'user') return null;
    if (value8.type === 'turn') return value8.stopReason === 'end_turn' ? null : value8.id;
  }
  return null;
});
const scroller = ref(null);
const {
  stick,
  hasNewContent,
  scheduleStick,
  onScroll,
  onWheel,
  onKeydown,
  onPointer,
  onResize,
  onDisclosureToggle,
  jumpToLatest,
  resetPinned,
  releaseStick,
  stop
} = fn__g(scroller);
function fn2(arg = false) {
  const value7 = scroller.value;
  if (!value7) return;
  const scrollTop2 = value7.scrollTop || 0,
    clientHeight = value7.clientHeight || 0,
    scrollHeight = value7.scrollHeight || 0;
  if (arg || Math.abs(scrollTop2 - scrollTop.value) >= 160 || scrollTop2 <= 4 || scrollHeight - scrollTop2 - clientHeight <= 4) {
    scrollTop.value = scrollTop2;
  }
  if (arg || Math.abs(clientHeight - viewportHeight.value) >= 16) {
    viewportHeight.value = clientHeight;
  }
  const value8 = scrollTop2 > 2,
    value9 = scrollHeight - scrollTop2 - clientHeight > 2;
  if (hasFadeTop.value !== value8) {
    hasFadeTop.value = value8;
  }
  if (hasFadeBottom.value !== value9) {
    hasFadeBottom.value = value9;
  }
}
function fn3() {
  const value7 = listRef.value;
  if (!value7 || typeof value7.children > 'u') return;
  const map3 = new Map();
  for (const item of Array.from(value7.children)) {
    const value9 = item.getAttribute?.('data-unit-key');
    if (!value9) continue;
    const value10 = typeof item.getBoundingClientRect == 'function' ? item.getBoundingClientRect().height : 0;
    if (value10 > 0) {
      map3.set(value9, (map3.get(value9) ?? 0) + value10);
    }
  }
  let value8 = false;
  for (const [item, item2] of map3) {
    if (Math.abs((map2.get(item) ?? 0) - item2) > 8) {
      map2.set(item, item2);
      value8 = true;
    }
  }
  if (value8) {
    state5.value += 1;
  }
}
function fn4(arg = 180) {
  if (value3) {
    clearTimeout(value3);
  }
  value3 = setTimeout(() => {
    value3 = null;
    fn3();
  }, arg);
}
function handleScroll() {
  if (onScroll(), value3 && (clearTimeout(value3), value3 = null), typeof requestAnimationFrame != 'function') {
    fn2();
    fn4(220);
    return;
  }
  if (value2 === null) {
    value2 = requestAnimationFrame(() => {
      value2 = null;
      fn2();
      fn4(220);
    });
  }
}
function jumpToLatest2() {
  forcedIndex.value = null;
  jumpToLatest();
  fn2(true);
}
const computedValue11 = computed(() => {
  const map3 = new Map(),
    fn5 = (arg, arg2) => {
      if (arg.kind === 'group') {
        for (const tool of arg.tools) {
          map3.set(tool.id, arg2);
          if (tool.permissionRequestId) {
            map3.set(tool.permissionRequestId, arg2);
          }
        }
        if (arg.approvals) for (const item of arg.approvals.values()) {
          map3.set(item.item.id, arg2);
        }
      } else if (arg.kind === 'tool') {
        map3.set(arg.tool.id, arg2);
        if (arg.tool.permissionRequestId) {
          map3.set(arg.tool.permissionRequestId, arg2);
        }
        if (arg.approval) {
          map3.set(arg.approval.item.id, arg2);
        }
        for (const item of arg.children) {
          fn5(item, arg2);
        }
      } else {
        map3.set(arg.item.id, arg2);
      }
    };
  for (const item of computedValue4.value) {
    fn5(item, item.key);
  }
  const map4 = new Map(computedValue.value.map(item => [item.id, item]));
  for (const item of computedValue.value) {
    if (map3.has(item.id)) continue;
    let value7 = item.type === 'tool' || item.type === 'assistant' || item.type === 'thinking' ? item.parentToolUseId : null;
    for (let count = 0; value7 && !map3.has(value7) && count < 8; count++) {
      const value8 = map4.get(value7);
      value7 = value8 && (value8.type === 'tool' || value8.type === 'assistant') ? value8.parentToolUseId : null;
    }
    if (value7 && map3.has(value7)) {
      map3.set(item.id, map3.get(value7));
    }
  }
  return map3;
});
const state6 = ref(null);
let value6 = null;
function locate(arg) {
  const value7 = computedValue11.value.get(arg);
  if (!value7) return false;
  const value8 = `[data-row-key="${globalThis.CSS?.escape ? CSS.escape(value7) : value7}"]`,
    value9 = scroller.value?.querySelector?.(value8);
  if (value9) return releaseStick(), value9.scrollIntoView?.({
    block: 'center',
    behavior: 'smooth'
  }), state6.value = value7, value6 && clearTimeout(value6), value6 = setTimeout(() => {
    state6.value = null;
    value6 = null;
  }, 1600), true;
  const index = computedValue6.value.findIndex(item => item.key === value7);
  if (index < 0) return false;
  releaseStick();
  forcedIndex.value = index;
  if (value) {
    clearTimeout(value);
  }
  value = setTimeout(() => {
    forcedIndex.value = null;
    value = null;
  }, 2000);
  const value10 = scroller.value;
  if (value10) {
    let count = 0;
    for (let count2 = 0; count2 < index; count2++) {
      count += map2.get(computedValue6.value[count2].key) ?? const_Zr;
    }
    value10.scrollTop = Math.max(0, count - Math.round((value10.clientHeight || 400) / 3));
    fn2();
  }
  return nextTick(() => {
    scroller.value?.querySelector?.(value8)?.scrollIntoView?.({
      block: 'center',
      behavior: 'smooth'
    });
    state6.value = value7;
    if (value6) {
      clearTimeout(value6);
    }
    value6 = setTimeout(() => {
      state6.value = null;
      value6 = null;
    }, 1600);
  }), true;
}
// For the find bar: the card that has to be open, and a jump without the ring and the animation of locate().
const findTarget = ref(null);
provide(FIND_TARGET, findTarget);
const rowOf = arg => computedValue6.value.findIndex(item => item.key === computedValue11.value.get(arg));
function reveal(arg) {
  const index = rowOf(arg),
    value7 = scroller.value;
  if (index < 0 || !value7) return;
  releaseStick();
  if (value7.querySelector(`[data-row-key="${CSS.escape(computedValue6.value[index].key)}"]`)) return;
  forcedIndex.value = index;
  clearTimeout(value);
  value = setTimeout(() => {
    forcedIndex.value = null;
    value = null;
  }, 2000);
  const estimate = fn_Ig({
    heights: map2
  });
  value7.scrollTop = Math.max(0, computedValue6.value.slice(0, index).reduce((sum, item) => sum + (map2.get(item.key) ?? estimate), 0) - value7.clientHeight / 3);
  fn2(true);
}
/** Index of the first row in the view. */
function firstVisibleRow() {
  const value7 = scroller.value?.getBoundingClientRect().top ?? 0;
  const row = [...listRef.value?.children ?? []].find(item => item.dataset.rowKey && item.getBoundingClientRect().bottom > value7 + 8);
  return row ? computedValue6.value.findIndex(item => item.key === row.dataset.rowKey) : 0;
}
defineExpose({
  locate,
  jumpToLatest: jumpToLatest2,
  // Following the conversation: what comes is shown without a jump.
  atEnd: () => stick.value,
  rows: () => computedValue4.value.filter(row => !(row.kind === 'item' && props.overrideIds?.has(row.item.id))),
  scroller: () => scroller.value,
  setFindTarget: arg => {
    findTarget.value = arg;
  },
  rowOf,
  reveal,
  firstVisibleRow
});
const computedValue12 = computed(() => {
  const value7 = computedValue.value,
    value8 = value7[value7.length - 1];
  let id2 = '';
  return value8 && (id2 = value8.id, (value8.type === 'assistant' || value8.type === 'thinking' || value8.type === 'user') && (id2 += `:${value8.text.length}`), value8.type === 'tool' && (id2 += `:${value8.status}:${value8.result?.content.length ?? 0}`)), `${value7.length}|${id2}|${props.anchoredEntries?.length ?? 0}|${props.running ? 1 : 0}|${props.loading ? 1 : 0}`;
});
watch(computedValue12, () => {
  nextTick(() => {
    scheduleStick();
    fn2(true);
    fn4(120);
  });
});
watch(() => computedValue.value[0]?.id, () => {
  map2.clear();
  value4 = {
    total: 0,
    start: 0,
    end: 0
  };
  state5.value += 1;
  forcedIndex.value = null;
  resetPinned();
  nextTick(() => {
    fn3();
    scheduleStick();
    fn2(true);
  });
});
onMounted(() => {
  state3.value = true;
  fn3();
  scheduleStick();
  fn2(true);
  // The list may come later than this: the column around it is there from the start.
  const column = scroller.value?.querySelector('.wb-transcript__column');
  if (typeof ResizeObserver == 'function' && column) {
    let width = column.clientWidth;
    resizeObserver = new ResizeObserver(() => {
      onResize();
      // A panel beside the conversation makes the lines wrap anew; who was at the end stays at the end.
      const wrapped = column.clientWidth !== width;
      width = column.clientWidth;
      if (wrapped && stick.value) {
        jumpToLatest();
      }
      fn2();
      fn4(180);
    });
    resizeObserver.observe(scroller.value);
    resizeObserver.observe(column);
  }
});
onBeforeUnmount(() => {
  stop();
  if (value2 !== null && typeof cancelAnimationFrame == 'function') {
    cancelAnimationFrame(value2);
    value2 = null;
  }
  if (value3) {
    clearTimeout(value3);
    value3 = null;
  }
  resizeObserver?.disconnect();
  resizeObserver = null;
  if (value6) {
    clearTimeout(value6);
  }
  if (value5) {
    clearTimeout(value5);
  }
  if (value) {
    clearTimeout(value);
  }
});
const computedValue13 = computed(() => !stick.value && computedValue.value.length > 0);
const askedAt = computed(() => props.items.findLast(item => item.type === 'user')?.ts ?? null);
const awaitsApproval = computed(() => props.items.some(item => item.type === 'permission' && item.status === 'pending' && !props.expiredPermissionIds?.has(item.id)));
const runningNote = computed(() => {
  const retry = props.retry;
  if (!retry) return props.rateLimitLabel || props.runningLabel;
  const cause = props.rateLimitLabel || t(`workbenchMsg.retry.${retryCause(retry)}`);
  return t('workbenchMsg.retry.line', {
    cause: cause.replace(/[.。…]+$/, ''),
    n: retry.attempt,
    max: retry.maxRetries
  });
});
const isPill = computed(() => (hasNewContent.value || props.running) && te('workbenchChat.transcript.newContent'));
const computedValue14 = computed(() => computedValue.value.length === 0 && !props.loading && computedValue5.value.fallback.length === 0);
</script>

<template>
  <div class="wb-transcript-shell">
    <section
      ref_key="scroller"
      ref="scroller"
      class="wb-transcript"
      :class="{ 'has-fade-top': hasFadeTop, 'has-fade-bottom': hasFadeBottom }"
      :aria-label="t('workbenchChat.transcript.label')"
      data-testid="workbench-transcript"
      @scroll="handleScroll"
      @wheel.passive="onWheel"
      @keydown="onKeydown"
      @pointerdown="onPointer"
      @pointermove="onPointer"
    >
      <div class="wb-transcript__column">
        <slot v-if="computedValue14" name="empty" />
        <div
          v-else-if="loading &amp;&amp; computedValue.length === 0"
          class="wb-transcript__loading"
          aria-hidden="true"
          data-testid="workbench-transcript-loading"
        >
          <div class="wb-transcript__skel-user">
            <WbSkeleton width="42%" height="34px" rounded="lg" />
          </div>
          <div class="wb-transcript__skel-assistant">
            <WbSkeleton width="78%" height="14px" />
            <WbSkeleton width="64%" height="14px" />
            <WbSkeleton width="48%" height="14px" />
          </div>
          <span class="wb-transcript__hint">{{ t('workbenchChat.transcript.loading') }}</span>
        </div>
        <template v-else>
          <ol
            ref_key="listRef"
            ref="listRef"
            class="wb-transcript__list"
            :aria-busy="loading || undefined"
            @click="onDisclosureToggle"
          >
            <template v-if="computedValue8.start === 0">
              <li
                v-for="entry in computedValue5.before"
                :key="`anchor:${entry.key}`"
                class="is-anchored"
                data-anchor-pos="before"
              >
                <slot name="anchor" :entry="entry" />
              </li>
            </template>
            <li
              v-if="computedValue8.topSpacerPx > 0"
              class="wb-transcript__spacer"
              :style="{ height: `${computedValue8.topSpacerPx}px` }"
              aria-hidden="true"
              data-testid="workbench-transcript-spacer-top"
            />
            <template v-for="item in computedValue9" :key="item.key">
              <li
                :class="[`is-${item.row.kind === 'item' ? item.row.item.type : item.row.kind}`, { 'is-located': state6 === item.row.key, 'is-entering': set22.has(item.row.key) }]"
                :data-row-key="item.row.key"
                :data-unit-key="item.key"
              >
                <slot
                  v-if="item.row.kind === 'item' &amp;&amp; overrideIds?.has(item.row.item.id) &amp;&amp; $slots.override"
                  name="override"
                  :item="item.row.item"
                />
                <WorkbenchTranscriptRow
                  v-else
                  :announce-error="!loading &amp;&amp; item.row.kind === 'item' &amp;&amp; !state2.has(item.row.item.id)"
                  :row="item.row"
                  :mode="mode2"
                  :actionable-turn-id="actionableTurnId"
                  @recover="(arg, arg2) => emit('recover', arg, arg2)"
                  @turn-action="(arg, arg2) => emit('turnAction', arg, arg2)"
                  @open-link="(arg, arg2) => emit('openLink', arg, arg2)"
                  @copy="emit('copy', $event)"
                >
                  <template v-if="$slots.permission" #permission="{ item: item2 }">
                    <slot name="permission" :item="item2" />
                  </template>
                </WorkbenchTranscriptRow>
              </li>
              <li
                v-for="entry in item.after"
                :key="`anchor:${entry.key}`"
                class="is-anchored"
                :data-anchor-after="item.row.key"
                :data-unit-key="item.key"
              >
                <slot name="anchor" :entry="entry" />
              </li>
            </template>
            <li
              v-if="computedValue8.bottomSpacerPx > 0"
              class="wb-transcript__spacer"
              :style="{ height: `${computedValue8.bottomSpacerPx}px` }"
              aria-hidden="true"
              data-testid="workbench-transcript-spacer-bottom"
            />
            <li
              v-for="entry in computedValue5.fallback"
              :key="`anchor:${entry.key}`"
              class="is-anchored"
              data-anchor-pos="fallback"
            >
              <slot name="anchor" :entry="entry" />
            </li>
          </ol>
          <div v-if="$slots.tail" class="wb-transcript__tail">
            <slot name="tail" />
          </div>
          <p v-if="archived" class="wb-transcript__archived">{{ t('workbenchChat.transcript.archived') }}</p>
        </template>
        <div
          v-if="running &amp;&amp; !loading"
          class="wb-transcript__running"
          aria-hidden="true"
          data-testid="workbench-transcript-running"
        ><ThinkingSpark :label="runningNote || (awaitsApproval ? t('workbenchChat.transcript.permissionPending') : null)" :since="askedAt" :until="retry ? retry.until : null" /></div>
      </div>
      <div role="status" aria-atomic="true" class="sr-only">{{ !loading && awaitsApproval ? t('workbenchChat.transcript.permissionPending') : running && !loading && runningNote ? runningNote : state4 ? t(state4) : '' }}</div>
      <div class="wb-transcript__jump-wrap">
        <button
          v-if="computedValue13"
          type="button"
          class="wb-transcript__jump"
          :class="{ 'is-pill': isPill }"
          :aria-label="t('workbenchChat.transcript.jumpToLatest')"
          data-testid="workbench-transcript-jump"
          @click="jumpToLatest2"
        >
          <ArrowDownIcon :size="15" :stroke-width="1.85" aria-hidden="true" />
          <span v-if="isPill" class="wb-transcript__jump-text">{{ t('workbenchChat.transcript.newContent') }}</span>
        </button>
      </div>
    </section>
    <div v-if="computedValue7" class="wb-transcript__dock">
      <div class="wb-transcript__dock-inner">
        <WorkbenchApprovalDock :items="items2" v-slot="{ item }">
          <slot name="permission" :item="item">
            <p class="wb-row-permission" data-testid="workbench-permission-fallback">{{ item.title || t('workbenchChat.transcript.permissionPending') }}</p>
          </slot>
        </WorkbenchApprovalDock>
      </div>
    </div>
  </div>
</template>

<style>
.wb-composer__edit textarea.has-fade-top:not(.has-fade-bottom) {
  -webkit-mask-image: linear-gradient(180deg,transparent,#000 10px);
  mask-image: linear-gradient(180deg,transparent,#000 10px);
}

.wb-composer__edit textarea.has-fade-bottom:not(.has-fade-top) {
  -webkit-mask-image: linear-gradient(0deg,transparent,#000 10px);
  mask-image: linear-gradient(0deg,transparent,#000 10px);
}

.wb-composer__edit textarea.has-fade-top.has-fade-bottom {
  -webkit-mask-image: linear-gradient(180deg,transparent,#000 10px,#000 calc(100% - 10px),transparent);
  mask-image: linear-gradient(180deg,transparent,#000 10px,#000 calc(100% - 10px),transparent);
}
</style>

<style scoped>
.wb-transcript-shell {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  min-width: 0;
  overflow: hidden;
}

.wb-transcript-shell>section.wb-transcript {
  color: var(--wb-fg-1);
  flex: 1 1 0;
  min-height: 0;
  min-width: 0;
  overflow-x: hidden;
  overflow-y: auto;
  overscroll-behavior: contain;
  position: relative;
}

.wb-transcript-shell>section.wb-transcript.has-fade-top {
  -webkit-mask-image: linear-gradient(180deg,transparent 0,#000 16px,#000);
  mask-image: linear-gradient(180deg,transparent 0,#000 16px,#000);
}

.wb-transcript-shell>section.wb-transcript.has-fade-bottom {
  -webkit-mask-image: linear-gradient(180deg,#000 0,#000 calc(100% - 16px),transparent);
  mask-image: linear-gradient(180deg,#000 0,#000 calc(100% - 16px),transparent);
}

.wb-transcript-shell>section.wb-transcript.has-fade-top.has-fade-bottom {
  -webkit-mask-image: linear-gradient(180deg,transparent 0,#000 16px,#000 calc(100% - 16px),transparent);
  mask-image: linear-gradient(180deg,transparent 0,#000 16px,#000 calc(100% - 16px),transparent);
}

.wb-transcript__dock {
  background: var(--wb-bg-canvas);
  box-sizing: border-box;
  flex: 0 0 auto;
  max-width: 100%;
  min-width: 0;
  padding: 6px 12px 4px;
}

.wb-transcript__dock-inner {
  box-sizing: border-box;
  margin: 0 auto;
  max-width: 880px;
  min-width: 0;
  width: 100%;
}

.wb-row-permission {
  color: var(--wb-warning-fg);
  font-size: 13.5px;
  margin: 0;
}

.wb-transcript__column {
  box-sizing: border-box;
  margin: 0 auto;
  max-width: 880px;
  padding: 24px 24px 32px;
  width: 100%;
}

.wb-transcript__list {
  display: grid;
  gap: 14px;
  grid-template-columns: minmax(0,1fr);
  list-style: none;
  margin: 0;
  min-width: 0;
  padding: 0;
}

.wb-transcript__list>li {
  contain-intrinsic-size: auto 180px;
  content-visibility: auto;
  min-width: 0;
}

.wb-transcript__list>li.wb-transcript__spacer {
  contain-intrinsic-size: none;
  content-visibility: visible;
  pointer-events: none;
}

.wb-transcript__list>li.is-entering {
  animation: wb-transcript-in var(--wb-dur-fast,.15s) var(--wb-ease-out);
}

.wb-transcript__list>li.is-user {
  margin-block: 10px;
}

.wb-transcript__list>li.is-user:first-child {
  margin-top: 0;
}

.wb-transcript__list>li.is-group+li.is-tool,
.wb-transcript__list>li.is-thinking+li.is-group,
.wb-transcript__list>li.is-thinking+li.is-tool,
.wb-transcript__list>li.is-tool+li.is-group,
.wb-transcript__list>li.is-tool+li.is-tool {
  margin-top: -8px;
}

.wb-transcript__list>li.is-located {
  border-radius: var(--wb-radius-md,8px);
  box-shadow: var(--wb-ring);
  transition: box-shadow var(--wb-dur-fast,.15s) var(--wb-ease-out);
}

.wb-transcript__tail {
  display: grid;
  gap: 10px;
  margin-top: 14px;
}

.wb-transcript__tail:empty {
  display: none;
}

.wb-transcript__running {
  align-items: center;
  color: var(--wb-fg-3);
  display: flex;
  font-size: 13.5px;
  gap: 8px;
  margin-top: 14px;
}

.wb-transcript__archived {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs,12px);
  margin: 18px 0 0;
}

.wb-transcript__loading {
  display: grid;
  gap: 14px;
  padding-top: 8px;
}

.wb-transcript__skel-user {
  display: flex;
  justify-content: flex-end;
}

.wb-transcript__skel-assistant {
  display: grid;
  gap: 8px;
}

.wb-transcript__hint {
  color: var(--wb-fg-3);
  font-size: 13.5px;
}

.wb-transcript__jump-wrap {
  bottom: 12px;
  display: flex;
  height: 0;
  justify-content: center;
  pointer-events: none;
  position: sticky;
  z-index: 1;
}

.wb-transcript__jump {
  align-items: center;
  animation: wb-jump-in var(--wb-dur-fast,.15s) var(--wb-ease-out);
  background: var(--wb-bg-popover);
  border: 1px solid var(--wb-border-control);
  border-radius: var(--wb-radius-pill,9999px);
  box-shadow: var(--wb-shadow-md);
  color: var(--wb-fg-1);
  cursor: pointer;
  display: inline-flex;
  gap: 6px;
  height: 32px;
  justify-content: center;
  min-width: 32px;
  padding: 0 9px;
  pointer-events: auto;
  position: relative;
  transform: translateY(-100%);
  transition: background-color var(--wb-dur-fast,.15s) var(--wb-ease-out),color var(--wb-dur-fast,.15s) var(--wb-ease-out);
}

.wb-transcript__jump:before {
  border-radius: inherit;
  box-shadow: var(--wb-rim);
  content: "";
  inset: 0;
  pointer-events: none;
  position: absolute;
}

.wb-transcript__jump.is-pill {
  font-size: var(--wb-text-xs,12px);
  font-weight: 500;
  padding: 0 12px;
}

.wb-transcript__jump:hover {
  background: var(--wb-bg-popover);
  color: var(--wb-fg-0);
}

.wb-transcript__jump:focus-visible {
  box-shadow: var(--wb-ring);
  outline: none;
}

@keyframes wb-jump-in {
  0% {
    opacity: 0;
    transform: translateY(calc(-100% + 6px)) scale(.95);
  }
  to {
    opacity: 1;
    transform: translateY(-100%) scale(1);
  }
}

@keyframes wb-transcript-in {
  0% {
    opacity: 0;
    transform: translateY(4px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

@media (max-width:899px) {
  .wb-transcript__column {
    padding-inline: 12px;
  }
}

html.lite .wb-transcript__jump,
html.lite .wb-transcript__list>li.is-entering {
  animation: none;
}

html.lite .wb-transcript__jump {
  background: var(--wb-bg-popover);
  box-shadow: none;
  transition: none;
}

html.lite .wb-transcript-shell>section.wb-transcript {
  -webkit-mask-image: none;
  mask-image: none;
}

@media (prefers-reduced-motion:reduce) {
  .wb-transcript__jump,
  .wb-transcript__list>li.is-entering {
    animation: none;
  }
}
</style>
