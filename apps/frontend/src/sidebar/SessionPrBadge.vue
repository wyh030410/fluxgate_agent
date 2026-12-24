<script setup lang="ts">
import { GitMergeIcon, GitPullRequestClosedIcon, GitPullRequestIcon } from "lucide-vue-next";
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import WbMenu from "@/shared/WbMenu.vue";
import WbMenuItem from "@/shared/WbMenuItem.vue";
import WbTooltip from "@/shared/WbTooltip.vue";
import { overallState, sessionPullRequests } from "@/sidebar/lib/sessionPullRequests.js";

// 会话后面的合并请求标识：图标颜色是状态，数字是个数。一个时点击直接打开，多个时先列出来。
const ICONS = {
  open: GitPullRequestIcon,
  merged: GitMergeIcon,
  closed: GitPullRequestClosedIcon
};
const STATE_TEXTS = {
  open: 'workbench.pr.prOpen',
  merged: 'workbench.pr.prMerged',
  closed: 'workbench.pr.prClosed'
};
const props = defineProps({
  sessionId: {},
  noFolder: {
    type: Boolean,
    default: false
  }
});
const {
  t
} = useI18n();
const list = computed(() => props.noFolder ? [] : sessionPullRequests.value[props.sessionId] ?? []);
const state = computed(() => overallState(list.value));
function describe(item) {
  return `#${item.number}${item.title ? ` ${item.title}` : ''} · ${t(STATE_TEXTS[item.state])}`;
}
const label = computed(() => list.value.length === 1 ? describe(list.value[0]) : t('workbench.pr.badge', {
  n: list.value.length
}));
function openUrl(url) {
  window.open(url, '_blank', 'noopener,noreferrer');
}
</script>

<template>
  <WbTooltip v-if="list.length === 1" :text="label" side="top">
    <a
      class="wb-pr-badge"
      :data-pr-state="state"
      data-testid="workbench-session-pr"
      :href="list[0].url"
      target="_blank"
      rel="noopener noreferrer"
      :aria-label="label"
      @click.stop
      @dblclick.stop
    >
      <component :is="ICONS[state]" :size="14" :stroke-width="2" aria-hidden="true" />
      <span aria-hidden="true">1</span>
    </a>
  </WbTooltip>
  <WbMenu v-else-if="list.length > 1" side="bottom" align="end" :aria-label="label">
    <template #trigger>
      <button
        type="button"
        class="wb-pr-badge"
        :data-pr-state="state"
        data-testid="workbench-session-pr"
        :aria-label="label"
        :title="label"
        @dblclick.stop
      >
        <component :is="ICONS[state]" :size="14" :stroke-width="2" aria-hidden="true" />
        <span aria-hidden="true">{{ list.length }}</span>
      </button>
    </template>
    <WbMenuItem
      v-for="item in list"
      :key="item.url"
      :text-value="describe(item)"
      data-testid="workbench-session-pr-item"
      @select="openUrl(item.url)"
    >
      <template #icon>
        <component :is="ICONS[item.state]" class="wb-pr-icon" :data-pr-state="item.state" :size="14" :stroke-width="2" aria-hidden="true" />
      </template>
      {{ describe(item) }}
    </WbMenuItem>
  </WbMenu>
</template>

<style>
.wb-pr-badge {
  align-items: center;
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-sm);
  cursor: pointer;
  display: inline-flex;
  flex: none;
  font: inherit;
  font-size: var(--wb-text-xs);
  font-variant-numeric: tabular-nums;
  gap: 3px;
  height: 22px;
  padding: 0 4px;
  text-decoration: none;
}

.wb-pr-badge:hover {
  background: var(--wb-bg-active);
}

.wb-pr-badge[data-pr-state],
.wb-pr-icon[data-pr-state] {
  color: var(--wb-pr-closed);
}

.wb-pr-badge[data-pr-state=open],
.wb-pr-icon[data-pr-state=open] {
  color: var(--wb-pr-open);
}

.wb-pr-badge[data-pr-state=merged],
.wb-pr-icon[data-pr-state=merged] {
  color: var(--wb-pr-merged);
}
</style>
