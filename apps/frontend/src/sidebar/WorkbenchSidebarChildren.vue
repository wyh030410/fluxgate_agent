<script setup lang="ts">
import { ChevronDownIcon, EllipsisIcon } from "lucide-vue-next";
import { computed, unref } from "vue";
import { useI18n } from "vue-i18n";
import WbProviderIcon from "@/shared/WbProviderIcon.vue";
import WbCollapsible from "@/shared/WbCollapsible.vue";
import SessionPrBadge from "@/sidebar/SessionPrBadge.vue";

const const_Ba = 3;

const props = defineProps({
  parentId: {},
  parentCollapsed: {
    type: Boolean
  },
  ordinaryRows: {},
  collabMembers: {},
  collabCollapsed: {
    type: Boolean
  },
  isMemberExpanded: {
    type: Function
  },
  childrenCountOf: {
    type: Function
  },
  isParentCollapsed: {
    type: Function
  },
  activeId: {},
  editingId: {},
  renameText: {},
  sessionMenuSessionId: {},
  actionPending: {
    type: Boolean
  },
  isSpinning: {
    type: Function
  },
  isSessionUnread: {
    type: Function
  }
});
const emit = defineEmits(['toggleParentCollapsed', 'toggleCollabGroup', 'toggleCollabMember', 'selectChild', 'openMenuAt', 'openMenuFromButton', 'beginRename', 'finishRename', 'cancelRename', 'update:renameText']);
const {
  t
} = useI18n();
const computedValue = computed(() => props.collabMembers.slice(0, const_Ba));
function fn(arg) {
  return t(`workbenchCollab.roles.${arg}`);
}
</script>

<template>
  <div class="wb-side__children" :data-children-of="parentCollapsed ? undefined : parentId">
    <div
      v-for="{ child, parentId: parentId2, depth } in ordinaryRows"
      :key="child.id"
      class="wb-side__row wb-side__child-row"
      :class="{ 'is-active': child.id === activeId, 'is-menu-open': sessionMenuSessionId === child.id, 'is-renaming': editingId === child.id }"
      :data-session-row="child.id"
      :data-child-of="parentId2"
      :style="{ marginInlineStart: `${Math.min(depth, 5) * 12}px` }"
      @contextmenu.prevent.stop="emit('openMenuAt', $event, child)"
    >
      <form v-if="editingId === child.id" class="wb-side__rename" @submit.prevent="emit('finishRename', child)">
        <input
          :value="renameText"
          data-rename-input=""
          maxlength="200"
          class="sh-rename-input wb-side__rename-input"
          :aria-label="t('workbenchSession.rename')"
          @input="emit('update:renameText', $event.target.value)"
          @keydown.esc.stop.prevent="emit('cancelRename')"
          @blur="emit('finishRename', child)"
        >
      </form>
      <template v-else>
        <button
          v-if="childrenCountOf(child.id)"
          type="button"
          class="wb-side__tree-toggle"
          :aria-expanded="!isParentCollapsed(child.id)"
          :data-parent-toggle="child.id"
          :aria-label="t(isParentCollapsed(child.id) ? 'workbenchSession.expandChildren' : 'workbenchSession.collapseChildren')"
          @click.stop="emit('toggleParentCollapsed', child.id)"
        >
          <ChevronDownIcon
            :size="12"
            class="wb-side__chev"
            :class="{ 'is-collapsed': isParentCollapsed(child.id) }"
          />
        </button>
        <button
          type="button"
          class="sh-row wb-side__select"
          :class="{ 'has-tree-toggle': childrenCountOf(child.id) > 0 }"
          :aria-current="child.id === activeId ? 'page' : undefined"
          :title="child.title"
          :data-testid="`workbench-session-${child.id}`"
          @click="emit('selectChild', parentId2, child, false, $event)"
          @dblclick="$event => !($event.altKey || $event.ctrlKey || $event.metaKey) &amp;&amp; child.id === activeId &amp;&amp; emit('beginRename', child)"
          @keydown.f2.prevent="emit('beginRename', child)"
        >
          <span class="sh-row-title">{{ child.title || t('workbenchShell.title.empty') }}</span>
          <span class="wb-sr">{{ t(`workbenchSession.state.${child.state}`) }}</span>
          <span v-if="isSessionUnread(child)" class="wb-sr">{{ t('workbenchSession.unread') }}</span>
        </button>
        <SessionPrBadge :session-id="child.id" :no-folder="!!child.noFolder" />
        <span class="wb-side__tail">
          <span class="wb-side__status-slot" aria-hidden="true">
            <span v-if="isSpinning(child)" class="wb-side__spinner sh-no-lite-anim" />
            <span v-else-if="child.state === 'waiting_approval'" class="wb-side__dot is-warn" />
            <span v-else-if="child.state === 'error'" class="wb-side__dot is-error" />
            <span v-else-if="isSessionUnread(child)" class="wb-side__dot" />
          </span>
          <button
            type="button"
            class="wb-side__more"
            :data-session-menu="child.id"
            :aria-label="t('workbenchSession.more', { title: child.title })"
            aria-haspopup="menu"
            :aria-expanded="sessionMenuSessionId === child.id"
            :disabled="actionPending"
            @click.stop="emit('openMenuFromButton', $event, child)"
          >
            <EllipsisIcon :size="15" :stroke-width="1.75" />
          </button>
        </span>
      </template>
    </div>
    <div v-if="collabMembers.length" class="wb-side__collab-group" :data-collab-group-of="parentId">
      <button
        type="button"
        class="wb-side__collab-head"
        :class="{ 'is-collapsed': collabCollapsed }"
        :aria-expanded="!collabCollapsed"
        :aria-label="t(collabCollapsed ? 'workbenchSession.expandCollabGroup' : 'workbenchSession.collapseCollabGroup')"
        :data-collab-toggle="parentId"
        @click.stop="emit('toggleCollabGroup')"
      >
        <span v-if="collabCollapsed" class="wb-side__collab-stack" aria-hidden="true">
          <span
            v-for="(item, index) in computedValue"
            :key="item.memberKey"
            class="wb-side__collab-stack-item"
            :style="{ zIndex: 10 - Number(index) }"
          >
            <WbProviderIcon :provider="item.provider" :icon="item.icon" :size="11" />
            <span v-if="item.running" class="wb-side__stack-run" />
          </span>
          <span v-if="collabMembers.length > const_Ba" class="wb-side__collab-stack-more"> +{{ collabMembers.length - const_Ba }}</span>
        </span>
        <span class="wb-side__collab-title">{{ collabCollapsed ? t('workbenchSession.collabGroupHeader', { count: collabMembers.length }) : t('workbenchSession.collabGroup') }}</span>
        <ChevronDownIcon
          :size="12"
          :stroke-width="1.85"
          class="wb-side__chev"
          :class="{ 'is-collapsed': collabCollapsed }"
          aria-hidden="true"
        />
      </button>
      <WbCollapsible :open="!collabCollapsed">
        <div class="wb-side__collab-list" :data-collab-list-of="collabCollapsed ? undefined : parentId">
          <template v-for="collabMember in collabMembers" :key="collabMember.memberKey">
            <div
              v-if="collabMember.tasks.length === 1"
              class="wb-side__row wb-side__child-row wb-side__collab-member-row"
              :class="{ 'is-active': collabMember.tasks[0].session.id === activeId, 'is-menu-open': sessionMenuSessionId === collabMember.tasks[0].session.id, 'is-renaming': editingId === collabMember.tasks[0].session.id }"
              :data-session-row="collabMember.tasks[0].session.id"
              :data-child-of="parentId"
              :data-collab-member="collabMember.memberKey"
              :data-testid="`workbench-collab-member-${collabMember.memberKey}`"
              @contextmenu.prevent.stop="emit('openMenuAt', $event, collabMember.tasks[0].session)"
            >
              <form
                v-if="editingId === collabMember.tasks[0].session.id"
                class="wb-side__rename"
                @submit.prevent="emit('finishRename', collabMember.tasks[0].session)"
              >
                <input
                  :value="renameText"
                  data-rename-input=""
                  maxlength="200"
                  class="sh-rename-input wb-side__rename-input"
                  :aria-label="t('workbenchSession.rename')"
                  @input="emit('update:renameText', $event.target.value)"
                  @keydown.esc.stop.prevent="emit('cancelRename')"
                  @blur="emit('finishRename', collabMember.tasks[0].session)"
                >
              </form>
              <template v-else>
                <button
                  type="button"
                  class="sh-row wb-side__select wb-side__collab-select"
                  :aria-current="collabMember.tasks[0].session.id === activeId ? 'page' : undefined"
                  :title="`${fn(collabMember.role)} \xB7 ${collabMember.modelLabel}`"
                  :data-testid="`workbench-session-${collabMember.tasks[0].session.id}`"
                  @click="emit('selectChild', parentId, collabMember.tasks[0].session, true, $event)"
                  @dblclick="$event => !($event.altKey || $event.ctrlKey || $event.metaKey) &amp;&amp; collabMember.tasks[0].session.id === activeId &amp;&amp; emit('beginRename', collabMember.tasks[0].session)"
                  @keydown.f2.prevent="emit('beginRename', collabMember.tasks[0].session)"
                >
                  <span class="wb-side__collab-avatar" :class="`is-${collabMember.role}`" aria-hidden="true">
                    <WbProviderIcon :provider="collabMember.provider" :icon="collabMember.icon" :size="11" />
                  </span>
                  <span class="sh-row-title">{{ fn(collabMember.role) }} · {{ collabMember.modelLabel }}</span>
                  <span class="wb-sr">{{ t(`workbenchSession.state.${collabMember.tasks[0].session.state}`) }}</span>
                  <span v-if="isSessionUnread(collabMember.tasks[0].session)" class="wb-sr">{{ t('workbenchSession.unread') }}</span>
                </button>
                <SessionPrBadge :session-id="collabMember.tasks[0].session.id" :no-folder="!!collabMember.tasks[0].session.noFolder" />
                <span class="wb-side__tail">
                  <span class="wb-side__status-slot" aria-hidden="true">
                    <span
                      v-if="collabMember.running || isSpinning(collabMember.tasks[0].session)"
                      class="wb-side__spinner sh-no-lite-anim"
                    />
                    <span
                      v-else-if="collabMember.waiting || collabMember.tasks[0].session.state === 'waiting_approval'"
                      class="wb-side__dot is-warn"
                    />
                    <span
                      v-else-if="collabMember.hasError || collabMember.tasks[0].session.state === 'error'"
                      class="wb-side__dot is-error"
                    />
                    <span v-else-if="isSessionUnread(collabMember.tasks[0].session)" class="wb-side__dot" />
                  </span>
                  <button
                    type="button"
                    class="wb-side__more"
                    :data-session-menu="collabMember.tasks[0].session.id"
                    :aria-label="t('workbenchSession.more', { title: collabMember.tasks[0].session.title })"
                    aria-haspopup="menu"
                    :aria-expanded="sessionMenuSessionId === collabMember.tasks[0].session.id"
                    :disabled="actionPending"
                    @click.stop="emit('openMenuFromButton', $event, collabMember.tasks[0].session)"
                  >
                    <EllipsisIcon :size="15" :stroke-width="1.75" />
                  </button>
                </span>
              </template>
            </div>
            <template v-else-if="collabMember.tasks.length >= 2">
              <div
                class="wb-side__row wb-side__child-row wb-side__collab-member-row"
                :class="{ 'is-active': !isMemberExpanded(collabMember.memberKey) &amp;&amp; collabMember.tasks.some(task => task.session.id === activeId) }"
                :data-collab-member="collabMember.memberKey"
              >
                <button
                  type="button"
                  class="wb-side__tree-toggle"
                  :aria-expanded="isMemberExpanded(collabMember.memberKey)"
                  :aria-label="t(isMemberExpanded(collabMember.memberKey) ? 'workbenchSession.collapseCollabMember' : 'workbenchSession.expandCollabMember')"
                  :data-collab-member-toggle="`${parentId}:${collabMember.memberKey}`"
                  @click.stop="emit('toggleCollabMember', collabMember.memberKey)"
                >
                  <ChevronDownIcon
                    :size="12"
                    :stroke-width="1.85"
                    class="wb-side__chev"
                    :class="{ 'is-collapsed': !isMemberExpanded(collabMember.memberKey) }"
                    aria-hidden="true"
                  />
                </button>
                <button
                  type="button"
                  class="sh-row wb-side__select wb-side__collab-select has-tree-toggle"
                  :aria-expanded="isMemberExpanded(collabMember.memberKey)"
                  :title="`${fn(collabMember.role)} \xB7 ${collabMember.modelLabel}`"
                  :data-testid="`workbench-collab-member-${collabMember.memberKey}`"
                  @click="emit('toggleCollabMember', collabMember.memberKey)"
                >
                  <span class="wb-side__collab-avatar" :class="`is-${collabMember.role}`" aria-hidden="true">
                    <WbProviderIcon :provider="collabMember.provider" :icon="collabMember.icon" :size="11" />
                  </span>
                  <span class="sh-row-title">{{ fn(collabMember.role) }} · {{ collabMember.modelLabel }}</span>
                </button>
                <span class="wb-side__tail">
                  <span class="wb-side__status-slot" aria-hidden="true">
                    <span v-if="collabMember.running" class="wb-side__spinner sh-no-lite-anim" />
                    <span v-else-if="collabMember.waiting" class="wb-side__dot is-warn" />
                    <span v-else-if="collabMember.hasError" class="wb-side__dot is-error" />
                    <span v-else-if="collabMember.unread" class="wb-side__dot" />
                  </span>
                </span>
              </div>
              <WbCollapsible :open="isMemberExpanded(collabMember.memberKey)">
                <div
                  class="wb-side__member-tasks"
                  :data-collab-member-tasks="isMemberExpanded(collabMember.memberKey) ? `${parentId}:${collabMember.memberKey}` : undefined"
                >
                  <div
                    v-for="task in collabMember.tasks"
                    :key="task.session.id"
                    class="wb-side__row wb-side__child-row wb-side__collab-task-row"
                    :class="{ 'is-active': task.session.id === activeId, 'is-menu-open': sessionMenuSessionId === task.session.id, 'is-renaming': editingId === task.session.id }"
                    :data-session-row="task.session.id"
                    :data-child-of="parentId"
                    :data-collab-task-of="collabMember.memberKey"
                    @contextmenu.prevent.stop="emit('openMenuAt', $event, task.session)"
                  >
                    <form
                      v-if="editingId === task.session.id"
                      class="wb-side__rename"
                      @submit.prevent="emit('finishRename', task.session)"
                    >
                      <input
                        :value="renameText"
                        data-rename-input=""
                        maxlength="200"
                        class="sh-rename-input wb-side__rename-input"
                        :aria-label="t('workbenchSession.rename')"
                        @input="emit('update:renameText', $event.target.value)"
                        @keydown.esc.stop.prevent="emit('cancelRename')"
                        @blur="emit('finishRename', task.session)"
                      >
                    </form>
                    <template v-else>
                      <button
                        type="button"
                        class="sh-row wb-side__select"
                        :aria-current="task.session.id === activeId ? 'page' : undefined"
                        :title="task.displayTitle"
                        :data-testid="`workbench-session-${task.session.id}`"
                        @click="emit('selectChild', parentId, task.session, true, $event)"
                        @dblclick="$event => !($event.altKey || $event.ctrlKey || $event.metaKey) &amp;&amp; task.session.id === activeId &amp;&amp; emit('beginRename', task.session)"
                        @keydown.f2.prevent="emit('beginRename', task.session)"
                      >
                        <span class="sh-row-title">{{ task.displayTitle }}</span>
                        <span class="wb-sr">{{ t(`workbenchSession.state.${task.session.state}`) }}</span>
                        <span v-if="isSessionUnread(task.session)" class="wb-sr">{{ t('workbenchSession.unread') }}</span>
                      </button>
                      <SessionPrBadge :session-id="task.session.id" :no-folder="!!task.session.noFolder" />
                      <span class="wb-side__tail">
                        <span class="wb-side__status-slot" aria-hidden="true">
                          <span v-if="isSpinning(task.session)" class="wb-side__spinner sh-no-lite-anim" />
                          <span
                            v-else-if="task.session.state === 'waiting_approval'"
                            class="wb-side__dot is-warn"
                          />
                          <span v-else-if="task.session.state === 'error'" class="wb-side__dot is-error" />
                          <span v-else-if="isSessionUnread(task.session)" class="wb-side__dot" />
                        </span>
                        <button
                          type="button"
                          class="wb-side__more"
                          :data-session-menu="task.session.id"
                          :aria-label="t('workbenchSession.more', { title: task.displayTitle })"
                          aria-haspopup="menu"
                          :aria-expanded="sessionMenuSessionId === task.session.id"
                          :disabled="actionPending"
                          @click.stop="emit('openMenuFromButton', $event, task.session)"
                        >
                          <EllipsisIcon :size="15" :stroke-width="1.75" />
                        </button>
                      </span>
                    </template>
                  </div>
                </div>
                <template #trigger>
                  <span class="wb-side__hidden-trigger" />
                </template>
              </WbCollapsible>
            </template>
            <div
              v-else
              class="wb-side__row wb-side__child-row wb-side__collab-member-row"
              :data-collab-member="collabMember.memberKey"
            >
              <div
                class="sh-row wb-side__select wb-side__collab-select is-static"
                :title="`${fn(collabMember.role)} \xB7 ${collabMember.modelLabel}`"
                :data-testid="`workbench-collab-member-${collabMember.memberKey}`"
              >
                <span class="wb-side__collab-avatar" :class="`is-${collabMember.role}`" aria-hidden="true">
                  <WbProviderIcon :provider="collabMember.provider" :icon="collabMember.icon" :size="11" />
                </span>
                <span class="sh-row-title">{{ fn(collabMember.role) }} · {{ collabMember.modelLabel }}</span>
              </div>
              <span class="wb-side__tail">
                <span class="wb-side__status-slot" aria-hidden="true">
                  <span v-if="collabMember.running" class="wb-side__spinner sh-no-lite-anim" />
                  <span v-else-if="collabMember.waiting" class="wb-side__dot is-warn" />
                  <span v-else-if="collabMember.hasError" class="wb-side__dot is-error" />
                </span>
              </span>
            </div>
          </template>
        </div>
        <template #trigger>
          <span class="wb-side__hidden-trigger" />
        </template>
      </WbCollapsible>
    </div>
  </div>
</template>

<style scoped>
.wb-side__hidden-trigger {
  display: none;
}

.wb-side__children {
  border-left: 1px solid var(--wb-border-control);
  display: grid;
  gap: 1px;
  margin: 1px 0 3px 16px;
  padding-left: 6px;
}

.wb-side__collab-group {
  display: grid;
  gap: 1px;
  margin-top: 2px;
}

.wb-side__collab-head {
  align-items: center;
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-sm);
  color: var(--wb-fg-3);
  cursor: pointer;
  display: flex;
  font: 500 var(--wb-text-xs)/1.3 var(--font-body,system-ui,sans-serif);
  gap: 4px;
  min-height: 22px;
  padding: 2px 6px;
  text-align: left;
  transition: background var(--wb-dur-fast) var(--wb-ease-out),color var(--wb-dur-fast) var(--wb-ease-out);
  width: 100%;
}

.wb-side__collab-head:hover {
  background: var(--wb-bg-hover);
  color: var(--wb-fg-1);
}

.wb-side__collab-head.is-collapsed {
  min-height: 26px;
  padding: 2px 6px 2px 4px;
}

.wb-side__collab-title {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-side__collab-stack {
  align-items: center;
  display: flex;
  flex-shrink: 0;
}

.wb-side__collab-stack-item {
  align-items: center;
  background: var(--wb-bg-surface);
  border: 1.5px solid var(--wb-bg-sidebar,var(--wb-bg-surface));
  border-radius: var(--wb-radius-pill,9999px);
  box-sizing: border-box;
  display: inline-flex;
  height: 16px;
  justify-content: center;
  margin-left: -4px;
  position: relative;
  width: 16px;
}

.wb-side__collab-stack-item:first-child {
  margin-left: 0;
}

.wb-side__collab-stack-more {
  align-items: center;
  background: var(--wb-bg-active);
  border-radius: var(--wb-radius-pill,9999px);
  box-sizing: border-box;
  color: var(--wb-fg-2);
  display: inline-flex;
  font: 500 11px/1 var(--font-body,system-ui,sans-serif);
  height: 16px;
  justify-content: center;
  margin-left: -3px;
  min-width: 16px;
  padding: 0 3px;
}

.wb-side__stack-run {
  animation: wb-stack-pulse 1.4s ease-in-out infinite;
  background: var(--wb-primary);
  border: 1px solid var(--wb-bg-sidebar,var(--wb-bg-surface));
  border-radius: 50%;
  bottom: -1px;
  box-sizing: border-box;
  height: 5px;
  position: absolute;
  right: -1px;
  width: 5px;
}

@keyframes wb-stack-pulse {
  0%,
  to {
    opacity: 1;
  }
  50% {
    opacity: .4;
  }
}

@media (prefers-reduced-motion:reduce) {
  .wb-side__stack-run {
    animation: none;
  }
}

html.lite .wb-side__stack-run {
  animation: none;
}

.wb-side__collab-list {
  display: grid;
  gap: 1px;
}

.wb-side__collab-select {
  gap: 6px;
}

.wb-side__collab-avatar {
  align-items: center;
  background: var(--wb-bg-surface);
  border: 1.5px solid var(--wb-border-control);
  border-radius: var(--wb-radius-pill,9999px);
  box-sizing: border-box;
  display: inline-flex;
  flex-shrink: 0;
  height: 18px;
  justify-content: center;
  width: 18px;
}

.wb-side__collab-avatar.is-collaborator {
  border-color: var(--wb-collab-collaborator);
}

.wb-side__collab-avatar.is-worker {
  border-color: var(--wb-collab-worker);
}

.wb-side__member-tasks {
  border-left: 1px solid var(--wb-border-control);
  display: grid;
  gap: 1px;
  margin: 1px 0 2px 14px;
  padding-left: 6px;
}

.wb-side__chev {
  flex-shrink: 0;
  transition: transform var(--wb-dur-normal) var(--wb-ease-out);
}

.wb-side__chev.is-collapsed {
  transform: rotate(-90deg);
}

.wb-side__row {
  align-items: center;
  border-radius: var(--wb-radius-sm);
  display: flex;
  position: relative;
  transition: opacity var(--wb-dur-fast) var(--wb-ease-out),background var(--wb-dur-fast) var(--wb-ease-out);
}

.wb-side__row.is-menu-open,
.wb-side__row:hover {
  background: var(--wb-bg-hover);
}

.wb-side__row.is-active {
  background: var(--wb-bg-surface);
  box-shadow: var(--wb-shadow-xs),inset 0 0 0 1px var(--wb-border);
}

.wb-side__row.is-renaming,
.wb-side__row.is-renaming.is-active,
.wb-side__row.is-renaming:hover {
  background: transparent;
  box-shadow: none;
}

.wb-side__tree-toggle {
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-sm);
  color: var(--wb-fg-3);
  cursor: pointer;
  display: grid;
  flex-shrink: 0;
  height: 24px;
  margin-right: -2px;
  padding: 0;
  place-items: center;
  width: 24px;
}

.wb-side__tree-toggle:hover {
  background: var(--wb-bg-active);
  color: var(--wb-fg-0);
}

.wb-side__select {
  background: transparent !important;
  border: 0;
  color: var(--wb-fg-1);
  cursor: pointer;
  flex: 1;
  font-size: var(--wb-text-sm);
  height: 32px;
  min-height: 32px;
  min-width: 0;
  padding: 0 8px;
  text-align: left;
}

.wb-side__select.has-tree-toggle {
  padding-left: 2px;
}

.wb-side__select.is-static {
  cursor: default;
}

.wb-side__row:hover .wb-side__select {
  color: var(--wb-fg-0);
}

.wb-side__row.is-active .wb-side__select {
  color: var(--wb-fg-0);
  font-weight: 500;
}

.wb-side__tail {
  display: grid;
  flex-shrink: 0;
  height: 26px;
  margin-right: 3px;
  place-items: center;
  position: relative;
  width: 26px;
}

.wb-side__tail>.wb-side__status-slot {
  grid-area: 1/1;
  justify-content: center;
  margin-right: 0;
}

.wb-side__status-slot {
  align-items: center;
  display: inline-flex;
  flex: none;
  gap: 4px;
  min-width: 0;
}

.wb-side__more {
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-sm);
  color: var(--wb-fg-2);
  cursor: pointer;
  display: grid;
  grid-area: 1/1;
  height: 26px;
  opacity: 0;
  place-items: center;
  transition: opacity var(--wb-dur-fast) var(--wb-ease-out),background var(--wb-dur-fast) var(--wb-ease-out);
  width: 26px;
}

.wb-side__more[aria-expanded=true],
.wb-side__row:focus-within .wb-side__more,
.wb-side__row:hover .wb-side__more {
  opacity: 1;
}

.wb-side__row.is-menu-open .wb-side__tail>span,
.wb-side__row:focus-within .wb-side__tail>span,
.wb-side__row:hover .wb-side__tail>span {
  opacity: 0;
}

.wb-side__more:hover {
  background: var(--wb-bg-active);
  color: var(--wb-fg-0);
}

.wb-side__dot {
  background: var(--wb-unread);
  border-radius: 50%;
  height: 6px;
  width: 6px;
}

.wb-side__dot.is-warn {
  background: var(--wb-warning);
}

.wb-side__dot.is-error {
  background: var(--wb-danger);
}

.wb-side__spinner {
  animation: wb-side-child-spin .9s linear infinite;
  border: 1.5px solid var(--wb-border);
  border-radius: 50%;
  border-top-color: var(--wb-primary);
  height: 12px;
  width: 12px;
}

.wb-side__rename {
  align-items: center;
  background: var(--wb-bg-active);
  border-radius: var(--wb-radius-sm);
  box-shadow: inset 0 0 0 1px var(--wb-border-control);
  display: flex;
  flex: 1;
  height: 32px;
  min-width: 0;
  padding: 0 8px;
  transition: background-color var(--wb-dur-fast) var(--wb-ease-out),box-shadow var(--wb-dur-fast) var(--wb-ease-out);
}

.wb-side__rename:focus-within {
  background: var(--wb-bg-surface);
  box-shadow: inset 0 0 0 1px var(--wb-border-hover),var(--wb-ring-soft);
}

.wb-side__rename-input {
  background: transparent;
  border: 0;
  box-shadow: none !important;
  color: var(--wb-fg-0);
  font-family: inherit;
  font-size: var(--wb-text-sm);
  font-weight: 500;
  height: 100%;
  line-height: 1.35;
  margin: 0;
  min-width: 0;
  outline: none;
  padding: 0;
  width: 100%;
}

.wb-sr {
  clip-path: inset(50%);
  height: 1px;
  overflow: hidden;
  position: absolute;
  white-space: nowrap;
  width: 1px;
}

button:focus-visible {
  box-shadow: var(--wb-ring-inset);
  outline: none;
}

@media (hover:none) {
  .wb-side__more {
    opacity: 1;
  }
}

@keyframes wb-side-child-spin {
  to {
    transform: rotate(1turn);
  }
}

@media (prefers-reduced-motion:reduce) {
  .wb-side__spinner {
    animation: none;
  }
  .wb-side__chev,
  .wb-side__collab-head,
  .wb-side__more,
  .wb-side__rename,
  .wb-side__row {
    transition: none;
  }
}

html.lite .wb-side__spinner {
  animation: none;
}

html.lite .wb-side__chev,
html.lite .wb-side__collab-head,
html.lite .wb-side__more,
html.lite .wb-side__rename,
html.lite .wb-side__row {
  transition: none;
}
</style>
