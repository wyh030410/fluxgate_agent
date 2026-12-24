<script setup lang="ts">
import { computed, nextTick, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import WbMenuRadioGroup from "@/shared/WbMenuRadioGroup.vue";
import WbMenuRadioItem from "@/shared/WbMenuRadioItem.vue";
import WbMenuSeparator from "@/shared/WbMenuSeparator.vue";
import WbMenuSub from "@/shared/WbMenuSub.vue";
import WbMenuItem from "@/shared/WbMenuItem.vue";
import { fn_Wt } from "@/ssh/lib/sessionSidebarState.js";
import WbKbd from "@/ui/kbd/WbKbd.vue";
import WbContextMenu from "@/ui/context-menu/WbContextMenu.vue";

const props = defineProps({
  open: {
    type: Boolean
  },
  session: {},
  x: {},
  y: {},
  archived: {
    type: Boolean,
    default: false
  },
  pinned: {
    type: Boolean,
    default: false
  },
  manualUnread: {
    type: Boolean,
    default: false
  },
  canOpenSplit: {
    type: Boolean,
    default: true
  },
  canMoveUp: {
    type: Boolean,
    default: false
  },
  canMoveDown: {
    type: Boolean,
    default: false
  },
  sections: {
    default: () => []
  },
  currentSectionId: {
    default: null
  },
  parentCandidates: {
    default: () => []
  },
  currentManualParentId: {
    default: null
  },
  errorText: {
    default: null
  },
  focusLast: {
    type: Boolean,
    default: false
  }
});
const emit = defineEmits(['close', 'action', 'moveToSection', 'createSection', 'moveUnder']);
const {
  t
} = useI18n();
const open2 = ref(false);
const open3 = ref(false);
const open4 = ref(false);
const state2 = ref(false);
const state3 = ref('');
const newSectionInput = ref(null);
const position = computed(() => ({
  x: props.x,
  y: props.y
}));
function fn(arg) {
  emit('action', arg);
}
function handleUpdateOpen(arg) {
  if (!arg && props.open) {
    emit('close', false);
  }
}
async function fn2() {
  state2.value = true;
  state3.value = '';
  open3.value = true;
  await nextTick();
  newSectionInput.value?.focus();
}
function fn3() {
  const value = fn_Wt(state3.value);
  if (value) {
    state2.value = false;
    open3.value = false;
    emit('createSection', value);
  }
}
function fn4(arg) {
  const value = arg;
  if (value.key === 'Enter' && !value.isComposing) {
    value.preventDefault();
    fn3();
    return;
  }
  if (value.key === 'Escape') {
    value.preventDefault();
    state2.value = false;
    state3.value = '';
    nextTick(() => {
      document.querySelector('[data-testid="workbench-move-section-new"]')?.focus();
    });
  }
}
function fn5(arg) {
  return arg ? Array.from(arg.querySelectorAll('[role="menuitem"], [role="menuitemradio"], [role="menuitemcheckbox"]')).filter(item => item.getAttribute('aria-disabled') !== 'true' && !item.hasAttribute('data-disabled')) : [];
}
function handleKeydown(arg) {
  if (arg.isComposing || state2.value) return;
  const currentTarget = arg.currentTarget,
    value = fn5(currentTarget),
    value2 = value.indexOf(document.activeElement);
  if (arg.key === 'Escape') {
    arg.preventDefault();
    arg.stopPropagation();
    emit('close', true);
    return;
  }
  if (arg.key === 'Tab') {
    arg.preventDefault();
    arg.stopPropagation();
    emit('close', true);
    return;
  }
  if (arg.key === 'ArrowDown' || arg.key === 'ArrowUp') {
    if (arg.preventDefault(), arg.stopPropagation(), !value.length) return;
    const value3 = value2 < 0 ? arg.key === 'ArrowDown' ? 0 : value.length - 1 : (value2 + (arg.key === 'ArrowDown' ? 1 : -1) + value.length) % value.length;
    value[value3]?.focus();
    return;
  }
  if (arg.key === 'Home' && value.length) {
    arg.preventDefault();
    arg.stopPropagation();
    value[0]?.focus();
    return;
  }
  if (arg.key === 'End' && value.length) {
    arg.preventDefault();
    arg.stopPropagation();
    value.at(-1)?.focus();
    return;
  }
  if (!props.archived && !arg.ctrlKey && !arg.metaKey && !arg.altKey) {
    const lowerCase = arg.key.toLowerCase();
    if (lowerCase === 'p') {
      arg.preventDefault();
      arg.stopPropagation();
      fn('pin');
      return;
    }
    if (lowerCase === 'u') {
      arg.preventDefault();
      arg.stopPropagation();
      fn('unread');
      return;
    }
    if (lowerCase === 'r') {
      arg.preventDefault();
      arg.stopPropagation();
      fn('rename');
      return;
    }
    if (lowerCase === 'f') {
      arg.preventDefault();
      arg.stopPropagation();
      fn('fork');
      return;
    }
    if (lowerCase === 'a') {
      arg.preventDefault();
      arg.stopPropagation();
      fn('archive');
      return;
    }
    if (lowerCase === 'd') {
      arg.preventDefault();
      arg.stopPropagation();
      fn('delete');
      return;
    }
  }
}
watch(() => [props.open, props.session?.id, props.x, props.y], async ([arg]) => {
  if (open2.value = false, open3.value = false, open4.value = false, state2.value = false, state3.value = '', !arg) return;
  await nextTick();
  await nextTick();
  const element = document.querySelector('[data-testid="workbench-session-context-menu"]'),
    value = fn5(element);
  (props.focusLast ? value.at(-1) : value[0])?.focus();
}, {
  immediate: true
});
</script>

<template>
  <WbContextMenu
    :open="open &amp;&amp; !!session"
    :position="position"
    :aria-label="session ? t('workbenchSession.more', { title: session.title }) : undefined"
    content-class="wb-session-ctx-menu"
    data-testid="workbench-session-context-menu"
    @update:open="handleUpdateOpen"
    @keydown="handleKeydown"
  >
    <template v-if="session &amp;&amp; archived">
      <WbMenuItem data-testid="workbench-session-restore" @select="fn('restore')">{{ t('workbenchSession.restore') }}</WbMenuItem>
      <WbMenuItem variant="destructive" data-testid="workbench-session-delete" @select="fn('delete')">{{ t('workbenchSession.delete') }}</WbMenuItem>
    </template>
    <template v-else-if="session">
      <WbMenuSub
        v-model:open="open2"
        :label="t('workbenchSession.openIn')"
        :align-offset="-5"
        data-testid="workbench-menu-open-in"
        content-test-id="workbench-submenu-openIn"
      >
        <WbMenuItem v-if="canOpenSplit" data-testid="workbench-session-open-split" @select="fn('openSplit')">{{ t('workbenchSplit.split') }}</WbMenuItem>
        <WbMenuItem data-testid="workbench-session-open-window" @select="fn('openWindow')">{{ t('workbenchSplit.window') }}</WbMenuItem>
      </WbMenuSub>
      <WbMenuSeparator />
      <WbMenuItem aria-keyshortcuts="P" data-testid="workbench-session-pin" @select="fn('pin')">
        <span class="wb-ctx-label">{{ t(pinned ? 'workbenchSession.unpin' : 'workbenchSession.pin') }}</span>
        <WbKbd class="wb-ctx-kbd" aria-hidden="true">P</WbKbd>
      </WbMenuItem>
      <WbMenuItem aria-keyshortcuts="U" data-testid="workbench-session-unread" @select="fn('unread')">
        <span class="wb-ctx-label">{{ t(manualUnread ? 'workbenchSession.markRead' : 'workbenchSession.markUnread') }}</span>
        <WbKbd class="wb-ctx-kbd" aria-hidden="true">U</WbKbd>
      </WbMenuItem>
      <WbMenuItem aria-keyshortcuts="R" data-testid="workbench-session-rename" @select="fn('rename')">
        <span class="wb-ctx-label">{{ t('workbenchSession.rename') }}</span>
        <WbKbd class="wb-ctx-kbd" aria-hidden="true">R</WbKbd>
      </WbMenuItem>
      <WbMenuItem aria-keyshortcuts="F" data-testid="workbench-session-fork" @select="fn('fork')">
        <span class="wb-ctx-label">{{ t('workbenchSession.fork') }}</span>
        <WbKbd class="wb-ctx-kbd" aria-hidden="true">F</WbKbd>
      </WbMenuItem>
      <WbMenuItem data-testid="workbench-session-export" @select="fn('export')">
        <span class="wb-ctx-label">{{ t('workbenchSession.export') }}</span>
      </WbMenuItem>
      <WbMenuItem v-if="session.noFolder" data-testid="workbench-session-relocate" @select="fn('relocate')">
        <span class="wb-ctx-label">{{ t('workbenchShell.sidebar.relocateFolder') }}</span>
      </WbMenuItem>
      <WbMenuSeparator />
      <WbMenuItem v-if="canMoveUp" data-testid="workbench-session-move-up" @select="fn('moveUp')">{{ t('workbenchSession.moveUp') }}</WbMenuItem>
      <WbMenuItem v-if="canMoveDown" data-testid="workbench-session-move-down" @select="fn('moveDown')">{{ t('workbenchSession.moveDown') }}</WbMenuItem>
      <WbMenuSub
        v-model:open="open3"
        :label="t('workbenchSession.moveToSection')"
        :align-offset="-5"
        data-testid="workbench-menu-move-section"
        content-test-id="workbench-submenu-section"
      >
        <WbMenuRadioGroup v-if="sections.length" :model-value="currentSectionId ?? ''">
          <WbMenuRadioItem
            v-for="section in sections"
            :key="section.id"
            :value="section.id"
            :data-testid="`workbench-move-section-${section.id}`"
            @select="emit('moveToSection', section.id)"
          >{{ section.name }}</WbMenuRadioItem>
        </WbMenuRadioGroup>
        <WbMenuSeparator v-if="sections.length" />
        <form v-if="state2" class="wb-ctx-new-section" @submit.prevent="fn3" @click.stop>
          <input
            ref_key="newSectionInput"
            ref="newSectionInput"
            v-model="state3"
            type="text"
            class="wb-ctx-new-section__input"
            :maxlength="60"
            :placeholder="t('workbenchSession.newSectionPlaceholder')"
            data-testid="workbench-new-section-input"
            @keydown.stop="fn4"
          >
        </form>
        <WbMenuItem v-else data-testid="workbench-move-section-new" @select.prevent="fn2">{{ t('workbenchSession.newSectionEllipsis') }}</WbMenuItem>
        <WbMenuItem
          v-if="currentSectionId"
          data-testid="workbench-move-section-default"
          @select="emit('moveToSection', null)"
        >{{ t('workbenchSession.moveBackToSessions') }}</WbMenuItem>
      </WbMenuSub>
      <WbMenuSub
        v-model:open="open4"
        :label="t('workbenchSession.moveUnderSession')"
        :align-offset="-5"
        data-testid="workbench-menu-move-under"
        content-test-id="workbench-submenu-parent"
      >
        <template v-if="currentManualParentId">
          <WbMenuItem data-testid="workbench-move-under-out" @select="emit('moveUnder', null)">{{ t('workbenchSession.moveOut') }}</WbMenuItem>
          <WbMenuSeparator v-if="parentCandidates.length" />
        </template>
        <p v-if="!parentCandidates.length" class="wb-ctx-empty">{{ t('workbenchSession.noTargetSessions') }}</p>
        <WbMenuRadioGroup v-else :model-value="currentManualParentId ?? ''">
          <WbMenuRadioItem
            v-for="parentCandidate in parentCandidates"
            :key="parentCandidate.id"
            :value="parentCandidate.id"
            :data-testid="`workbench-move-under-${parentCandidate.id}`"
            @select="emit('moveUnder', parentCandidate.id)"
          >{{ parentCandidate.title }}</WbMenuRadioItem>
        </WbMenuRadioGroup>
      </WbMenuSub>
      <WbMenuSeparator />
      <WbMenuItem aria-keyshortcuts="A" data-testid="workbench-session-archive" @select="fn('archive')">
        <span class="wb-ctx-label">{{ t('workbenchSession.archive') }}</span>
        <WbKbd class="wb-ctx-kbd" aria-hidden="true">A</WbKbd>
      </WbMenuItem>
      <WbMenuItem
        variant="destructive"
        aria-keyshortcuts="D"
        data-testid="workbench-session-delete"
        @select="fn('delete')"
      >
        <span class="wb-ctx-label">{{ t('workbenchSession.delete') }}</span>
        <WbKbd class="wb-ctx-kbd" aria-hidden="true">D</WbKbd>
      </WbMenuItem>
      <p v-if="errorText" class="wb-ctx-error" role="alert">{{ errorText }}</p>
    </template>
  </WbContextMenu>
</template>

<style scoped>
.wb-ctx-label {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-ctx-kbd {
  flex-shrink: 0;
  margin-left: auto;
}

.wb-ctx-new-section {
  padding: 4px;
}

.wb-ctx-new-section__input {
  background: var(--wb-bg-surface);
  border: 1px solid var(--wb-border-control);
  border-radius: var(--wb-radius-sm);
  box-sizing: border-box;
  color: var(--wb-fg-0);
  font-family: var(--font-body,system-ui,sans-serif);
  font-size: var(--wb-text-sm);
  height: 30px;
  outline: none;
  padding: 0 8px;
  width: 100%;
}

.wb-ctx-new-section__input:focus {
  border-color: var(--wb-ring-border);
  box-shadow: 0 0 0 3px var(--wb-ring-soft);
}

.wb-ctx-empty {
  color: var(--wb-fg-2);
  font-size: var(--wb-text-xs);
  margin: 0;
  padding: 8px 10px;
}

.wb-ctx-error {
  color: var(--wb-danger-fg);
  font-size: var(--wb-text-xs);
  line-height: 1.4;
  margin: 4px 8px;
}
</style>
