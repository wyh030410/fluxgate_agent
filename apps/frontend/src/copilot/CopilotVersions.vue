<script setup lang="ts">
import { ArrowLeftIcon } from "lucide-vue-next";
import { computed, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { showError } from "@/shared/lib/diagnostics.js";
import { fn_Oe, targetKey } from "@/ui/app-menu/lib/copilotStages.js";
import { const_assistant } from "@/ui/app-menu/lib/assistantThreads.js";

defineEmits(['close']);
const value = {
  before_ai_snapshot: 'copilot.versions.source.before_ai_snapshot',
  ai_apply: 'copilot.versions.source.ai_apply',
  ai_auto_apply: 'copilot.versions.source.ai_auto_apply',
  rollback: 'copilot.versions.source.rollback',
  manual_checkpoint: 'copilot.versions.source.manual_checkpoint'
};
const props = defineProps({
  threadId: {},
  initialTarget: {},
  readonly: {
    type: Boolean
  },
  rollback: {
    type: Function
  }
});
const {
  t,
  locale
} = useI18n();
const state = ref([]);
const state2 = ref('');
const versions = ref([]);
const content = ref('');
const content_hash = ref('');
const state3 = ref(false);
const disabled = ref(false);
const state4 = ref(null);
const computedValue = computed(() => state.value.find(item => item.key === state2.value)?.target ?? null);
const computedValue2 = computed(() => state4.value?.content === undefined ? [] : fn_Oe(content.value, state4.value.content));
const fn = arg => `type=${encodeURIComponent(arg.type)}&id=${arg.id}${arg.field ? `&field=${encodeURIComponent(arg.field)}` : ''}`;
function fn2(arg) {
  const date = new Date(arg);
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleString(locale.value, {
    month: 'numeric',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}
async function fn3() {
  const value2 = computedValue.value;
  if (state4.value = null, !value2) {
    versions.value = [];
    return;
  }
  state3.value = true;
  try {
    const value3 = await const_assistant.get(`/threads/${props.threadId}/versions?${fn(value2)}`);
    versions.value = value3.versions;
    content.value = value3.content;
    content_hash.value = value3.content_hash;
  } catch (error) {
    showError(error);
  } finally {
    state3.value = false;
  }
}
async function fn4() {
  try {
    state.value = await const_assistant.get(`/threads/${props.threadId}/targets`);
    const value2 = targetKey(props.initialTarget);
    state2.value = state.value.some(item => item.key === value2) ? value2 : state.value[0]?.key ?? '';
  } catch (error) {
    showError(error);
  }
}
async function fn5(arg) {
  const value2 = computedValue.value;
  if (value2) try {
    state4.value = await const_assistant.get(`/threads/${props.threadId}/versions?${fn(value2)}&version_id=${arg.id}`);
  } catch (error) {
    showError(error);
  }
}
async function handleClick() {
  const value2 = computedValue.value;
  if (!(!value2 || !state4.value)) {
    disabled.value = true;
    try {
      if (await props.rollback(value2, state4.value.id)) {
        await fn3();
      }
    } finally {
      disabled.value = false;
    }
  }
}
watch(() => props.threadId, fn4, {
  immediate: true
});
watch(state2, fn3);
</script>

<template>
  <section class="cp-versions" data-testid="copilot-versions">
    <header class="cp-drawer-head">
      <button
        type="button"
        class="sh-icon-btn"
        :title="t('common.back')"
        :aria-label="t('common.back')"
        @click="state4 ? state4 = null : $emit('close')"
      >
        <ArrowLeftIcon :size="16" :stroke-width="1.75" />
      </button>
      <span class="cp-drawer-title">{{ state4 ? t('copilot.versions.compare', { n: state4.version_no }) : t('copilot.versions.title') }}</span>
    </header>
    <div v-if="!state4" class="cp-versions-body sh-scroll">
      <label v-if="state.length > 1" class="cp-versions-target">
        <span>{{ t('copilot.versions.target') }}</span>
        <select v-model="state2" class="sh-input">
          <option v-for="item in state" :key="item.key" :value="item.key">{{ item.label }}</option>
        </select>
      </label>
      <p v-else-if="state.length === 1" class="cp-versions-single">{{ state[0].label }}</p>
      <p v-if="state3" class="cp-versions-empty">{{ t('common.loading') }}</p>
      <p v-else-if="!state.length" class="cp-versions-empty">{{ t('copilot.versions.noTarget') }}</p>
      <p v-else-if="!versions.length" class="cp-versions-empty">{{ t('copilot.versions.empty') }}</p>
      <ul v-else class="cp-versions-list">
        <li v-for="(version, index) in versions" :key="version.id">
          <button type="button" class="cp-version-row" data-testid="copilot-version-row" @click="fn5(version)">
            <span class="cp-version-no">v{{ version.version_no }}</span>
            <span class="cp-version-main">
              <span class="cp-version-summary">{{ version.summary || t(value[version.source] || 'copilot.versions.source.ai_apply') }}</span>
              <span class="cp-version-meta">{{ t(value[version.source] || 'copilot.versions.source.ai_apply') }} · {{ fn2(version.created_at) }} · {{ t('copilot.versions.chars', { n: version.chars }) }}</span>
            </span>
            <span v-if="index === 0 &amp;&amp; version.content_hash === content_hash" class="cp-version-current">{{ t('copilot.versions.current') }}</span>
          </button>
        </li>
      </ul>
    </div>
    <div v-else class="cp-versions-body sh-scroll">
      <p class="cp-versions-legend">{{ t('copilot.versions.legend') }}</p>
      <div class="cp-version-diff" data-testid="copilot-version-diff">
        <template v-for="(item, index) in computedValue2" :key="index">
          <del v-if="item.op === 'del'" class="cp-del">{{ item.text }}</del>
          <ins v-else-if="item.op === 'ins'" class="cp-ins">{{ item.text }}</ins>
          <span v-else>{{ item.text }}</span>
        </template>
      </div>
    </div>
    <footer v-if="state4 &amp;&amp; !readonly" class="cp-versions-foot">
      <span v-if="state4.content_hash === content_hash" class="cp-versions-same">{{ t('copilot.versions.same') }}</span>
      <button
        v-else
        type="button"
        class="sh-btn sh-btn-primary"
        :disabled="disabled"
        data-testid="copilot-version-restore"
        @click="handleClick"
      >{{ t('copilot.versions.restore', { n: state4.version_no }) }}</button>
    </footer>
  </section>
</template>

<style scoped>
.cp-versions {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
}

.cp-drawer-head {
  align-items: center;
  border-bottom: 1px solid var(--border);
  display: flex;
  flex-shrink: 0;
  gap: 6px;
  height: 40px;
  padding: 0 8px;
}

.cp-drawer-title {
  color: var(--text-1);
  font-size: var(--sh-font-sub);
  font-weight: 600;
}

.cp-versions-body {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 12px;
}

.cp-versions-target {
  color: var(--text-3);
  display: grid;
  font-size: var(--sh-font-xs);
  gap: 4px;
  margin-bottom: 12px;
}

.cp-versions-target select {
  font-size: var(--sh-font-sub);
  height: var(--sh-btn-h);
}

.cp-versions-single {
  color: var(--text-1);
  font-size: var(--sh-font-sub);
  font-weight: 500;
  margin: 0 0 12px;
}

.cp-versions-empty,
.cp-versions-legend {
  color: var(--text-3);
  font-size: var(--sh-font-xs);
  line-height: 1.6;
  margin: 0;
}

.cp-versions-legend {
  margin-bottom: 10px;
}

.cp-versions-list {
  display: grid;
  gap: 2px;
  list-style: none;
  margin: 0;
  padding: 0;
}

.cp-version-row {
  align-items: center;
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background: transparent;
  border: none;
  border-radius: var(--sh-radius-sm);
  color: inherit;
  cursor: pointer;
  display: flex;
  gap: 10px;
  padding: 8px;
  text-align: left;
  transition: background var(--sh-dur-hover) var(--sh-ease);
  width: 100%;
}

.cp-version-row:hover {
  background: var(--accent-bg);
}

.cp-version-no {
  color: var(--text-2);
  font-size: var(--sh-font-xs);
  font-variant-numeric: tabular-nums;
  font-weight: 600;
  min-width: 28px;
}

.cp-version-main {
  display: grid;
  flex: 1;
  gap: 2px;
  min-width: 0;
}

.cp-version-summary {
  color: var(--text-1);
  font-size: var(--sh-font-sub);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.cp-version-meta {
  color: var(--text-3);
  font-size: 12px;
  font-variant-numeric: tabular-nums;
}

.cp-version-current {
  color: var(--text-3);
  font-size: 12px;
  white-space: nowrap;
}

.cp-version-diff {
  color: var(--text-1);
  font-family: var(--font-content);
  font-size: var(--sh-font-sub);
  line-height: 1.8;
  overflow-wrap: anywhere;
  white-space: pre-wrap;
}

.cp-del {
  background: var(--cp-del-bg);
  color: var(--text-2);
  text-decoration: line-through;
  text-decoration-color: var(--cp-del-line);
}

.cp-ins {
  background: var(--cp-ins-bg);
  text-decoration: none;
}

.cp-versions-foot {
  align-items: center;
  border-top: 1px solid var(--border);
  display: flex;
  flex-shrink: 0;
  justify-content: flex-end;
  padding: 10px 12px;
}

.cp-versions-same {
  color: var(--text-3);
  font-size: var(--sh-font-xs);
}
</style>
