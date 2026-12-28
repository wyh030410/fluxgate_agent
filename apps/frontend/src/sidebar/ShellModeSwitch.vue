<script setup lang="ts">
import { CodeIcon, MessagesSquareIcon } from "lucide-vue-next";
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import { useRoute, useRouter } from "vue-router";
import WbTooltip from "@/shared/WbTooltip.vue";
import { useWorkbenchHost } from "@/shared/lib/uiMode.js";
import { appMode, modeOfSession, sessionsOfMode, setAppMode } from "@/sidebar/lib/appMode.js";

// 普通聊天 / Code 切换。
const props = defineProps({
  vertical: {
    type: Boolean
  }
});
const {
  t
} = useI18n();
const route = useRoute();
const router = useRouter();
const host = useWorkbenchHost();
const items = computed(() => [{
  value: 'chat',
  icon: MessagesSquareIcon,
  short: t('workbenchShell.mode.chatShort'),
  label: t('workbenchShell.mode.chat')
}, {
  value: 'code',
  icon: CodeIcon,
  short: t('workbenchShell.mode.codeShort'),
  label: t('workbenchShell.mode.code')
}]);
// 另一个模式的会话看不见，所以有等批准或没读的内容时在按钮上点一个点。
const waiting = computed(() => {
  const rows = sessionsOfMode(host.sessions.value, appMode.value === 'chat' ? 'code' : 'chat').filter(session => session.state !== 'archived');
  return rows.some(session => session.state === 'waiting_approval') ? 'warn' : rows.some(session => session.unread) ? 'unread' : null;
});
function choose(mode) {
  // On the old works pages neither mode is open, so both buttons lead back.
  const already = mode === appMode.value && route.path.startsWith('/workbench');
  // Also the open one: a click on it is a choice that the lists arriving later must not undo.
  setAppMode(mode);
  if (already) return;
  const open = host.sessions.value.find(session => session.id === route.params.sessionId);
  // 正打开的会话不属于这个模式：回到新会话页。
  if (route.path !== '/workbench' && (!open || modeOfSession(open) !== mode)) router.push('/workbench');
}
</script>

<template>
  <div
    class="sh-mode-switch app-no-drag"
    :class="{ 'is-vertical': vertical }"
    role="group"
    :aria-label="t('workbenchShell.mode.label')"
  >
    <WbTooltip v-for="item in items" :key="item.value" :text="item.label" :side="vertical ? 'right' : 'bottom'">
      <button
        type="button"
        class="sh-mode-switch__item"
        :aria-label="item.label"
        :aria-pressed="appMode === item.value"
        :data-testid="`shell-mode-${item.value}`"
        @click="choose(item.value)"
      >
        <span v-if="!vertical" class="sh-mode-switch__word">{{ item.short }}</span>
        <component :is="item.icon" class="sh-mode-switch__icon" :size="15" :stroke-width="1.75" aria-hidden="true" />
        <span v-if="appMode !== item.value &amp;&amp; waiting" class="sh-mode-switch__dot" :class="`is-${waiting}`" />
      </button>
    </WbTooltip>
  </div>
</template>

<style scoped>
.sh-mode-switch {
  background: var(--wb-bg-subtle);
  border-radius: 8px;
  display: inline-flex;
  flex-shrink: 0;
  padding: 2px;
}

.sh-mode-switch.is-vertical {
  flex-direction: column;
}

.sh-mode-switch__item {
  background: transparent;
  border: 0;
  border-radius: 6px;
  color: var(--wb-fg-3);
  cursor: pointer;
  display: grid;
  height: 24px;
  place-items: center;
  position: relative;
  width: 30px;
}

/* Beside the brand the words are shown; the icons only when the sidebar is too narrow for them. */
.sh-mode-switch__word {
  font-size: var(--wb-text-sm);
  white-space: nowrap;
}

@container sh-head (min-width: 268px) {
  .sh-mode-switch:not(.is-vertical) .sh-mode-switch__item {
    padding: 0 10px;
    width: auto;
  }
  .sh-mode-switch:not(.is-vertical) .sh-mode-switch__icon {
    display: none;
  }
}

@container sh-head (max-width: 267.98px) {
  .sh-mode-switch__word {
    display: none;
  }
}

/* The window buttons of a Mac stand in this row, and the name of the brand has gone: the words still fit. */
@container sh-head (min-width: 196px) {
  html.os-darwin .sh-mode-switch:not(.is-vertical) .sh-mode-switch__item {
    padding: 0 10px;
    width: auto;
  }
  html.os-darwin .sh-mode-switch:not(.is-vertical) .sh-mode-switch__word {
    display: inline;
  }
  html.os-darwin .sh-mode-switch:not(.is-vertical) .sh-mode-switch__icon {
    display: none;
  }
}

.sh-mode-switch.is-vertical .sh-mode-switch__item {
  height: 26px;
  width: 26px;
}

.sh-mode-switch__item:hover {
  color: var(--wb-fg-1);
}

.sh-mode-switch__item[aria-pressed=true] {
  background: var(--wb-bg-active);
  color: var(--wb-fg-0);
}

.sh-mode-switch__dot {
  border-radius: 50%;
  height: 6px;
  position: absolute;
  right: 3px;
  top: 2px;
  width: 6px;
}

.sh-mode-switch__dot.is-unread {
  background: var(--wb-unread);
}

.sh-mode-switch__dot.is-warn {
  background: var(--wb-warning);
}
</style>
