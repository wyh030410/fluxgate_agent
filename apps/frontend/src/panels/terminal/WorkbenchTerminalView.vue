<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import WbButton from "@/shared/WbButton.vue";
import WbAlert from "@/shared/WbAlert.vue";
import { Class_Sh, Class_yh } from "@/vendor/xterm.js";
import { Class_Hh2 } from "@/panels/terminal/lib/terminalSocket.js";

const props = defineProps({
  terminalId: {},
  api: {},
  active: {
    type: Boolean,
    default: true
  },
  label: {
    default: ''
  }
});
const emit = defineEmits(['state']);
const {
  t
} = useI18n();
const hostRef = ref(null);
const state = ref('idle');
const exitCode = ref(null);
const state2 = ref(false);
let value = null;
let value2 = null;
let value3 = null;
let resizeObserver = null;
let mutationObserver = null;
let value4 = null;
// The terminal keeps its text from the start; it is drawn from the moment its tab is first seen.
let drawn = false;
let wantsFocus = false;
const variant = computed(() => state.value === 'failed' ? 'danger' : state.value === 'reconnecting' ? 'warning' : 'info');
const description = computed(() => {
  switch (state.value) {
    case 'idle':
    case 'connecting':
      return t('workbench.terminal.state.connecting');
    case 'reconnecting':
      return t('workbench.terminal.state.reconnecting');
    case 'exited':
      return exitCode.value === null ? t('workbench.terminal.state.exitedNoCode') : t('workbench.terminal.state.exited', {
        code: exitCode.value
      });
    case 'closed':
      return t('workbench.terminal.state.closed');
    case 'failed':
      return t('workbench.terminal.state.failed');
    default:
      return '';
  }
});
function fn(arg, arg2) {
  const value7 = hostRef.value ?? document.documentElement;
  return getComputedStyle(value7).getPropertyValue(arg).trim() || arg2;
}
const value5 = {
  black: '#000000',
  red: '#cd3131',
  green: '#107c10',
  yellow: '#949800',
  blue: '#0451a5',
  magenta: '#bc05bc',
  cyan: '#0598bc',
  white: '#555555',
  brightBlack: '#666666',
  brightRed: '#cd3131',
  brightGreen: '#14a314',
  brightYellow: '#8a6d00',
  brightBlue: '#0451a5',
  brightMagenta: '#bc05bc',
  brightCyan: '#0598bc',
  brightWhite: '#7a7a7a'
};
const value6 = {
  black: '#000000',
  red: '#cd3131',
  green: '#0dbc79',
  yellow: '#e5e510',
  blue: '#2472c8',
  magenta: '#bc3fbc',
  cyan: '#11a8cd',
  white: '#e5e5e5',
  brightBlack: '#666666',
  brightRed: '#f14c4c',
  brightGreen: '#23d18b',
  brightYellow: '#f5f543',
  brightBlue: '#3b8eea',
  brightMagenta: '#d670d6',
  brightCyan: '#29b8db',
  brightWhite: '#e5e5e5'
};
function fn2(arg) {
  let count = 255,
    count2 = 255,
    count3 = 255;
  const value7 = arg.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (value7) {
    const value8 = value7[1].length === 3 ? value7[1].split('').map(item => item + item).join('') : value7[1];
    count = parseInt(value8.slice(0, 2), 16);
    count2 = parseInt(value8.slice(2, 4), 16);
    count3 = parseInt(value8.slice(4, 6), 16);
  } else {
    const value8 = arg.match(/rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/i);
    if (value8) {
      count = +value8[1];
      count2 = +value8[2];
      count3 = +value8[3];
    }
  }
  return (0.2126 * count + 0.7152 * count2 + 0.0722 * count3) / 255;
}
function fn3() {
  const cursorAccent = fn('--wb-code-bg', fn('--wb-bg-surface', '#f5f5f5')),
    foreground = fn('--wb-code-fg', fn('--wb-fg-0', '#171717')),
    value7 = fn2(cursorAccent) < 0.5;
  return {
    ...(value7 ? value6 : value5),
    background: cursorAccent,
    foreground,
    cursor: foreground,
    cursorAccent,
    selectionBackground: value7 ? 'rgba(255, 255, 255, 0.22)' : 'rgba(0, 0, 0, 0.16)'
  };
}
function fn4() {
  value?.write('[?25l');
}
function fn5() {
  if (value4) {
    clearTimeout(value4);
  }
  value4 = setTimeout(fn6, 50);
}
function fn6() {
  value4 = null;
  const value7 = hostRef.value;
  if (!(!value || !value2 || !props.active || !value7 || value7.clientWidth === 0 || value7.clientHeight === 0)) {
    if (!drawn) {
      drawn = true;
      value.open(value7);
      if (wantsFocus) value.focus();
    }
    try {
      value2.fit();
    } catch {
      return;
    }
    value3?.resize(value.cols, value.rows);
  }
}
function focus() {
  fn6();
  wantsFocus = !drawn;
  if (drawn) value?.focus();
}
function output(arg) {
  if (!value) return;
  if (!state2.value) {
    value.write(arg);
    return;
  }
  const viewportY = value.buffer.active.viewportY;
  value.write(arg, () => value?.scrollToLine(viewportY));
}
function handleClick() {
  value3?.connect();
}
onMounted(() => {
  const value7 = hostRef.value;
  value = new Class_Sh({
    allowProposedApi: false,
    convertEol: false,
    cursorBlink: true,
    fontFamily: fn('--wb-code-font-family', fn('--font-mono', 'Consolas, monospace')),
    fontSize: Number.parseInt(fn('--wb-code-font-size', '14px'), 10) || 14,
    lineHeight: 1.2,
    scrollback: 5000,
    theme: fn3()
  });
  value2 = new Class_yh();
  value.loadAddon(value2);
  document.documentElement.addEventListener('workbench:code-appearance-changed', fn7);
  value.attachCustomKeyEventHandler(arg => arg.type !== 'keydown' ? true : (arg.ctrlKey || arg.metaKey) && arg.key.toLowerCase() === 'c' && (arg.shiftKey || value.hasSelection()) ? (navigator.clipboard?.writeText(value.getSelection()).catch(() => {}), false) : true);
  value.onData(arg => value3?.input(arg));
  value3 = new Class_Hh2({
    api: props.api,
    terminalId: props.terminalId,
    handlers: {
      ready(arg, arg2) {
        if (value) {
          value.reset();
          try {
            value.resize(arg.cols, arg.rows);
          } catch {}
          if (arg2) {
            value.write(arg2);
          }
          fn5();
        }
      },
      output,
      exit(value8) {
        exitCode.value = value8;
        fn4();
      },
      state(state3) {
        state.value = state3;
        exitCode.value = value3?.exitCode ?? exitCode.value;
        if (state3 !== 'open') {
          fn4();
        }
        emit('state', {
          state: state3,
          exitCode: exitCode.value
        });
      }
    }
  });
  fn6();
  value3.connect();
  resizeObserver = new ResizeObserver(fn5);
  resizeObserver.observe(value7);
  mutationObserver = new MutationObserver(() => {
    if (value) {
      value.options.theme = fn3();
    }
  });
  mutationObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme', 'data-wb-code-theme', 'class']
  });
});
watch(() => props.active, arg => {
  if (arg) {
    fn5();
    focus();
  } else {
    wantsFocus = false;
  }
}, {
  // Its tab is in sight by then.
  flush: 'post'
});
onBeforeUnmount(() => {
  if (typeof document < 'u') {
    document.documentElement.removeEventListener('workbench:code-appearance-changed', fn7);
  }
  if (value4) {
    clearTimeout(value4);
  }
  resizeObserver?.disconnect();
  mutationObserver?.disconnect();
  value3?.dispose();
  value?.dispose();
  value3 = null;
  value = null;
  value2 = null;
});
function fn7(arg) {
  if (!value) return;
  value.options.theme = fn3();
  const detail = arg.detail;
  if (detail?.family !== undefined) {
    value.options.fontFamily = detail.family || fn('--font-mono', 'Consolas, monospace');
  }
  if (typeof detail?.size == 'number') {
    value.options.fontSize = detail.size;
  }
  fn6();
}
defineExpose({
  focus,
  clear: () => value?.clear(),
  text: () => {
    if (!value) return '';
    const active2 = value.buffer.active,
      list = [];
    for (let count = 0; count < active2.length; count++) {
      list.push(active2.getLine(count)?.translateToString(true) ?? '');
    }
    for (; list.length && !list[list.length - 1];) {
      list.pop();
    }
    return list.join(`
`);
  },
  lastLine: () => {
    const active2 = value?.buffer.active;
    for (let count = (active2?.length ?? 0) - 1; count >= 0; count--) {
      const line = active2.getLine(count)?.translateToString(true).trim();
      if (line) return line;
    }
    return '';
  },
  setScrollLock: value7 => {
    state2.value = value7;
  }
});
</script>

<template>
  <div class="wbt-view" :class="`is-${state}`" data-testid="workbench-terminal-view">
    <div ref_key="hostRef" ref="hostRef" class="wbt-xterm" :aria-label="label" />
    <div v-if="description" class="wbt-status-bar" data-testid="workbench-terminal-status">
      <WbAlert :variant="variant" :description="description" class="wbt-status-alert">
        <template v-if="state === 'failed'" #action>
          <WbButton variant="outline" size="xs" @click="handleClick">{{ t('workbench.terminal.reconnect') }}</WbButton>
        </template>
      </WbAlert>
    </div>
  </div>
</template>

<style scoped>
.wbt-view {
  background: var(--wb-code-bg,var(--wb-bg-surface));
  color: var(--wb-code-fg,var(--wb-fg-1));
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  position: relative;
  width: 100%;
}

/* The number of columns is counted from the computed width: with the padding in it, the last one is under the scrollbar. */
.wbt-xterm {
  box-sizing: content-box;
  flex: 1 1 auto;
  min-height: 0;
  overflow: hidden;
  padding: 8px;
}

/* xterm measures its letters in here: the spacing of the page would make each line wider than its columns. */
.wbt-xterm :deep(.xterm) {
  height: 100%;
  letter-spacing: 0;
}

.wbt-xterm :deep(.xterm-viewport) {
  background: transparent !important;
}

.wbt-status-bar {
  background: var(--wb-bg-surface);
  border-top: 1px solid var(--wb-border);
  color: var(--wb-fg-1);
  padding: 8px;
}

.wbt-status-alert {
  padding: 6px 10px;
}

@media (prefers-reduced-motion:reduce) {
  .wbt-view :deep(*) {
    transition: none !important;
  }
}
</style>
