<script setup lang="ts">
import { EllipsisIcon } from "lucide-vue-next";
import { computed, nextTick, reactive, ref, unref } from "vue";
import { useI18n } from "vue-i18n";
import { showError } from "@/shared/lib/diagnostics.js";
import ConfirmDialog from "@/shared/ConfirmDialog.vue";
import AppMenuItem from "@/ui/app-menu/AppMenuItem.vue";
import AppMenu from "@/ui/app-menu/AppMenu.vue";
import { fn_copilotStageWithEpisode, fn_threads, threadBadge } from "@/ui/app-menu/lib/assistantThreads.js";

defineProps({
  projectKey: {},
  view: {},
  showAll: {
    type: Boolean
  }
});
defineEmits(['open', 'toggle-all']);
const {
  t
} = useI18n();
const value = fn_threads();
const value2 = threadBadge;
const fn = arg => fn_copilotStageWithEpisode(arg, t);
const state2 = ref(0);
const id = ref(0);
const state3 = ref('');
const renameInput = ref(null);
async function fn2(arg) {
  state2.value = 0;
  state3.value = fn(arg);
  id.value = arg.id;
  await nextTick();
  renameInput.value?.[0]?.select();
}
async function fn3(arg) {
  if (id.value !== arg.id) return;
  id.value = 0;
  const title = state3.value.trim();
  if (!(!title || title === fn(arg))) try {
    await value.update(arg.id, {
      title
    });
  } catch (error) {
    showError(error);
  }
}
const state4 = reactive({
  open: false,
  kind: 'clear',
  loading: false,
  row: null
});
const message = computed(() => {
  const pending_proposal_count = state4.row?.pending_proposal_count ?? 0;
  return pending_proposal_count ? t('copilot.confirm.pending', {
    n: pending_proposal_count
  }) : state4.kind === 'delete' ? t('copilot.confirm.deleteMessage') : t('copilot.confirm.clearMessage');
});
function fn4(kind, row) {
  state2.value = 0;
  state4.kind = kind;
  state4.row = row;
  state4.open = true;
}
async function handleConfirm() {
  const row = state4.row;
  if (row) {
    state4.loading = true;
    try {
      if (state4.kind === 'clear') {
        await value.clear(row.id, true);
      } else {
        await value.remove(row.id, true);
      }
    } catch (error) {
      showError(error);
    } finally {
      state4.loading = false;
      state4.open = false;
    }
  }
}
</script>

<template>
  <div class="sb-branches" role="group" :data-testid="`sidebar-branches-${projectKey}`">
    <template v-for="row in view.rows" :key="row.id">
      <div v-if="id === row.id" class="sb-branch is-renaming" @click.stop>
        <input
          ref_key="renameInput"
          ref="renameInput"
          v-model="state3"
          type="text"
          class="sb-branch-input"
          maxlength="60"
          data-testid="sidebar-branch-rename-input"
          @keydown.enter.prevent="fn3(row)"
          v-on:keydown.esc.stop.prevent="id = 0"
          @blur="fn3(row)"
        >
      </div>
      <div
        v-else
        role="button"
        tabindex="0"
        class="sb-branch"
        :class="{ 'is-menu-open': state2 === row.id }"
        :data-testid="`sidebar-branch-${row.id}`"
        :data-status="value2(row)?.kind || 'idle'"
        @click="$emit('open', row)"
        @keydown.enter.prevent="$emit('open', row)"
        v-on:keydown.space.prevent="$emit('open', row)"
      >
        <span class="sb-branch-title">{{ fn(row) }}</span>
        <span class="sb-branch-tail" @click.stop>
          <span
            v-if="value2(row)?.kind === 'running'"
            class="sb-branch-status"
            :data-testid="`sidebar-branch-running-${row.id}`"
            aria-hidden="true"
          >
            <span class="sb-ring sh-no-lite-anim" />
          </span>
          <span
            v-else-if="value2(row)?.kind === 'pending'"
            class="sb-branch-status sb-count"
            :title="t('copilot.sidebar.pending', { n: row.pending_proposal_count })"
            :data-testid="`sidebar-branch-pending-${row.id}`"
          >{{ row.pending_proposal_count }}</span>
          <span
            v-else-if="value2(row)?.kind === 'unread'"
            class="sb-branch-status"
            :data-testid="`sidebar-branch-unread-${row.id}`"
            aria-hidden="true"
          >
            <span class="sb-dot" />
          </span>
          <AppMenu
            :open="state2 === row.id"
            placement="bottom-end"
            :min-width="160"
            @update:open="state2 = $event ? row.id : 0"
          >
            <AppMenuItem data-testid="sidebar-branch-rename" @click="fn2(row)">{{ t('copilot.menu.rename') }}</AppMenuItem>
            <AppMenuItem data-testid="sidebar-branch-clear" @click="fn4('clear', row)">{{ t('copilot.menu.clear') }}</AppMenuItem>
            <AppMenuItem danger="" data-testid="sidebar-branch-delete" @click="fn4('delete', row)">{{ t('copilot.menu.delete') }}</AppMenuItem>
            <template #trigger>
              <button
                type="button"
                class="sb-branch-more"
                :title="t('shell.sidebar.more')"
                :aria-label="t('shell.sidebar.more')"
                :data-testid="`sidebar-branch-more-${row.id}`"
              >
                <EllipsisIcon :size="15" :stroke-width="1.75" />
              </button>
            </template>
          </AppMenu>
        </span>
      </div>
    </template>
    <button
      v-if="view.hidden > 0 || showAll"
      type="button"
      class="sb-branch sb-branch-all"
      :data-testid="`sidebar-branches-all-${projectKey}`"
      @click.stop="$emit('toggle-all')"
    >{{ showAll ? t('copilot.sidebar.showLess') : t('copilot.sidebar.showAll', { n: view.total }) }}</button>
    <ConfirmDialog
      :open="state4.open"
      :title="state4.kind === 'delete' ? t('copilot.confirm.deleteTitle') : t('copilot.confirm.clearTitle')"
      :message="message"
      :confirm-text="state4.kind === 'delete' ? t('copilot.menu.delete') : t('copilot.menu.clear')"
      :loading="state4.loading"
      @confirm="handleConfirm"
      @cancel="state4.open = false"
    />
  </div>
</template>

<style scoped>
.sb-branches {
  border-left: 1px solid var(--border);
  flex-direction: column;
  gap: 1px;
  margin: 1px 0 3px 19px;
  padding-left: 9px;
}

.sb-branch,
.sb-branches {
  display: flex;
  position: relative;
}

.sb-branch {
  align-items: center;
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background: transparent;
  border: none;
  border-radius: 8px;
  color: var(--text-2);
  cursor: pointer;
  font: 400 13px/1 var(--font-body);
  gap: 6px;
  height: 30px;
  min-height: 30px;
  padding: 0 6px 0 8px;
  text-align: left;
  transition: background var(--sh-dur-hover) var(--sh-ease),color var(--sh-dur-hover) var(--sh-ease);
  width: 100%;
}

.sb-branch.is-menu-open,
.sb-branch:hover {
  background: var(--sh-sidebar-hover);
  color: var(--text-0);
}

.sb-branch:focus-visible {
  outline: 1px solid var(--border-focus);
  outline-offset: -1px;
}

.sb-branch-title {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.sb-branch-tail {
  justify-content: flex-end;
  position: relative;
}

.sb-branch-status,
.sb-branch-tail {
  align-items: center;
  display: inline-flex;
  height: 24px;
  min-width: 24px;
}

.sb-branch-status {
  justify-content: center;
}

.sb-ring {
  animation: sb-spin .9s linear infinite;
  border: 1.5px solid var(--border-strong);
  border-radius: 50%;
  border-top-color: var(--text-1);
  height: 11px;
  width: 11px;
}

@keyframes sb-spin {
  to {
    transform: rotate(1turn);
  }
}

.sb-dot {
  border-radius: 50%;
  height: 6px;
  width: 6px;
}

.sb-count,
.sb-dot {
  background: var(--text-1);
}

.sb-count {
  border-radius: var(--sh-radius-pill);
  color: var(--sh-bg-sidebar);
  font: 600 10px/16px var(--font-body);
  font-variant-numeric: tabular-nums;
  height: 16px;
  min-width: 16px;
  padding: 0 4px;
}

.sb-branch-more {
  align-items: center;
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background: transparent;
  border: none;
  border-radius: 6px;
  color: var(--text-2);
  cursor: pointer;
  display: none;
  height: 24px;
  justify-content: center;
  padding: 0;
  width: 24px;
}

.sb-branch-more:hover {
  background: var(--sh-sidebar-active);
  color: var(--text-0);
}

.sb-branch.is-menu-open .sb-branch-more,
.sb-branch:focus-within .sb-branch-more,
.sb-branch:hover .sb-branch-more {
  display: inline-flex;
}

.sb-branch.is-menu-open .sb-branch-status,
.sb-branch:focus-within .sb-branch-status,
.sb-branch:hover .sb-branch-status {
  display: none;
}

.sb-branch.is-renaming {
  cursor: default;
  padding-right: 4px;
}

.sb-branch-input {
  background: var(--sh-bg-float);
  border: 1px solid var(--border-focus);
  border-radius: 6px;
  color: var(--text-0);
  flex: 1;
  font: 400 13px/1 var(--font-body);
  height: 24px;
  min-width: 0;
  outline: none;
  padding: 0 6px;
}

.sb-branch-all {
  color: var(--text-3);
  font-size: 12px;
}
</style>

<style>
html.lite {
  animation: none;
}
</style>
