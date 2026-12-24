<script setup lang="ts">
import { BookMarkedIcon, FilePenLineIcon, Undo2Icon } from "lucide-vue-next";
import { computed, unref } from "vue";
import { useI18n } from "vue-i18n";

defineEmits(['decide', 'undo', 'locate']);
const value = {
  pending: 'copilot.proposal.status.pending',
  accepted: 'copilot.proposal.status.accepted',
  partially_accepted: 'copilot.proposal.status.partially_accepted',
  rejected: 'copilot.proposal.status.rejected',
  auto_applied: 'copilot.proposal.status.auto_applied',
  undone: 'copilot.proposal.status.undone',
  conflicted: 'copilot.proposal.status.conflicted'
};
const value2 = {
  add: 'copilot.proposal.memoAdd',
  update: 'copilot.proposal.memoUpdate',
  remove: 'copilot.proposal.memoRemove'
};
const props = defineProps({
  proposal: {},
  busy: {
    type: Boolean
  },
  readonly: {
    type: Boolean
  }
});
const {
  t
} = useI18n();
const computedValue = computed(() => props.proposal.proposal_type === 'project_memo');
const computedValue2 = computed(() => props.proposal.edits.slice(0, 3));
const computedValue3 = computed(() => props.proposal.edits.filter(edit => edit.decision === 'pending').length);
const computedValue4 = computed(() => !computedValue.value && !!props.proposal.before_version_id && !!props.proposal.applied_version_id && ['accepted', 'auto_applied', 'partially_accepted'].includes(props.proposal.status));
const fn = arg => arg.length > 60 ? `${arg.slice(0, 60)}\u2026` : arg;
</script>

<template>
  <article
    class="cp-card"
    :class="`is-${proposal.status}`"
    data-testid="copilot-proposal"
    :data-status="proposal.status"
  >
    <template v-if="computedValue">
      <header class="cp-card-head">
        <BookMarkedIcon :size="14" :stroke-width="1.75" />
        <span class="cp-card-title">{{ t(value2[proposal.memo?.action || 'add']) }}</span>
      </header>
      <p v-if="proposal.memo?.text" class="cp-card-memo">{{ proposal.memo.text }}</p>
      <p v-if="proposal.memo?.reason" class="cp-card-reason">{{ proposal.memo.reason }}</p>
    </template>
    <template v-else>
      <header class="cp-card-head">
        <FilePenLineIcon :size="14" :stroke-width="1.75" />
        <span class="cp-card-title">{{ proposal.summary || t('copilot.proposal.untitled') }}</span>
      </header>
      <p class="cp-card-meta">{{ proposal.target_label }} · {{ t('copilot.proposal.editCount', { n: proposal.edits.length }) }}</p>
      <ul class="cp-card-hunks">
        <li v-for="item in computedValue2" :key="item.idx" :class="`is-${item.decision}`">
          <del v-if="item.old_text">{{ fn(item.old_text) }}</del>
          <ins>{{ fn(item.new_text) }}</ins>
        </li>
        <li v-if="proposal.edits.length > computedValue2.length" class="cp-card-more">{{ t('copilot.proposal.more', { n: proposal.edits.length - computedValue2.length }) }}</li>
      </ul>
    </template>
    <footer class="cp-card-foot">
      <span v-if="proposal.status !== 'pending'" class="cp-card-status">{{ t(value[proposal.status] || 'copilot.proposal.status.pending') }}</span>
      <span class="cp-card-space" />
      <template v-if="!readonly">
        <template v-if="proposal.status === 'pending'">
          <button
            v-if="!computedValue"
            type="button"
            class="sh-btn sh-btn-sm sh-btn-ghost"
            data-testid="copilot-proposal-locate"
            @click="$emit('locate')"
          >{{ t('copilot.proposal.locate') }}</button>
          <button
            type="button"
            class="sh-btn sh-btn-sm sh-btn-secondary"
            :disabled="busy"
            data-testid="copilot-proposal-reject"
            @click="$emit('decide', 'reject')"
          >{{ computedValue ? t('copilot.proposal.ignore') : t('copilot.reject') }}</button>
          <button
            type="button"
            class="sh-btn sh-btn-sm sh-btn-primary"
            :disabled="busy"
            data-testid="copilot-proposal-accept"
            @click="$emit('decide', 'apply')"
          >{{ computedValue ? t('copilot.proposal.addMemo') : computedValue3 < proposal.edits.length ? t('copilot.proposal.acceptRest') : t('copilot.proposal.acceptAll') }}</button>
        </template>
        <button
          v-else-if="computedValue4"
          type="button"
          class="sh-btn sh-btn-sm sh-btn-ghost"
          :disabled="busy"
          data-testid="copilot-proposal-undo"
          @click="$emit('undo')"
        ><Undo2Icon :size="14" :stroke-width="1.75" />{{ t('copilot.proposal.undo') }}</button>
      </template>
    </footer>
  </article>
</template>

<style scoped>
.cp-card {
  background: var(--sh-bg-panel);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-md);
  display: grid;
  gap: 6px;
  margin-top: 10px;
  padding: 12px;
}

.cp-card-head {
  align-items: center;
  color: var(--text-2);
  display: flex;
  gap: 6px;
}

.cp-card-title {
  color: var(--text-1);
  flex: 1;
  font-size: var(--sh-font-sub);
  font-weight: 600;
  min-width: 0;
  overflow-wrap: anywhere;
}

.cp-card-meta,
.cp-card-reason {
  color: var(--text-3);
  font-size: var(--sh-font-xs);
  line-height: 1.5;
  margin: 0;
}

.cp-card-memo {
  color: var(--text-1);
  font-family: var(--font-content);
  font-size: var(--sh-font-sub);
  line-height: 1.6;
  margin: 0;
}

.cp-card-hunks {
  display: grid;
  gap: 4px;
  list-style: none;
  margin: 0;
  padding: 0;
}

.cp-card-hunks li {
  color: var(--text-1);
  font-family: var(--font-content);
  font-size: var(--sh-font-xs);
  line-height: 1.6;
  overflow-wrap: anywhere;
}

.cp-card-hunks li.is-conflicted,
.cp-card-hunks li.is-rejected {
  opacity: .5;
}

.cp-card-hunks del {
  background: var(--cp-del-bg);
  color: var(--text-3);
  margin-right: 4px;
  text-decoration: line-through;
}

.cp-card-hunks ins {
  background: var(--cp-ins-bg);
  text-decoration: none;
}

.cp-card-more {
  color: var(--text-3);
  font-family: var(--font-body) !important;
}

.cp-card-foot {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.cp-card-space {
  flex: 1;
}

.cp-card-status {
  color: var(--text-3);
  font-size: var(--sh-font-xs);
}

.cp-card.is-accepted .cp-card-status,
.cp-card.is-auto_applied .cp-card-status {
  color: var(--success);
}

.cp-card.is-conflicted .cp-card-status {
  color: var(--warning);
}
</style>
