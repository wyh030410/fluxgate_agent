<script setup lang="ts">
import { ChevronRightIcon } from "lucide-vue-next";
import { computed, onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from "vue";
import { useI18n } from "vue-i18n";
import { request } from "@/shared/lib/api.js";
import WbButton from "@/shared/WbButton.vue";
import WbSelect from "@/shared/WbSelect.vue";
import WbSpinner from "@/shared/WbSpinner.vue";
import { agoText, compactsSoon, contextRows, notInEffect, rowLabel, shareText, thresholds, tokenText } from "@/workbench/lib/contextRows.js";
import { fn_Gr, fn_Kr } from "@/workbench/lib/newSessionDraft.js";

/** What fills the context, from how many tokens it is compacted, and compacting it now. */
const props = defineProps<{ context: any; requestStatus: string; requestError: string | null; readonly: boolean; running: boolean; disabled: boolean }>();
const emit = defineEmits<{ reload: [start: boolean]; compact: [] }>();
const { t, locale } = useI18n();
const path = '/workbench/settings-behaviors/auto-compact';
const heading = useTemplateRef<HTMLElement>('heading');
const opened = ref<Record<string, boolean>>({});
const setting = ref<{ enabled: boolean; window: number | null } | null>(null);
const saveFailed = ref(false);
/** The report that was there when the threshold was changed: its limit is the old one. */
const oldReport = ref<string | null>(null);
const saved = ref(false);
const state = computed(() => fn_Kr(props.context));
const rows = computed(() => contextRows(props.context));
const groups = computed(() => props.context?.groups ?? []);
const loading = computed(() => props.requestStatus === 'loading');
const compacting = computed(() => props.context?.compaction === 'running');
const size = (n: number) => tokenText(n, locale.value);
const share = (n: number) => shareText(n, props.context?.contextWindow);
const label = (row: { id?: string; name?: string }) => rowLabel(row, t);
const options = computed(() => {
  const auto = setting.value?.enabled && setting.value.window === null && (!saved.value || props.context?.reportId !== oldReport.value) && props.context?.contextWindow ? t('workbench.tasks.compactAutoAt', { size: size(props.context.contextWindow) }) : t('workbench.tasks.compactAuto');
  return [{ value: 'auto', label: auto }, ...thresholds(props.context?.modelWindow, setting.value?.window).map(n => ({ value: String(n), label: size(n) })), { value: 'off', label: t('workbench.tasks.compactOff') }];
});
const chosen = computed(() => !setting.value ? undefined : !setting.value.enabled ? 'off' : String(setting.value.window ?? 'auto'));
const ago = computed(() => {
  if (!props.context?.compactedAt) return '';
  const text = agoText(props.context.compactedAt, locale.value);
  return text === null ? t('workbench.tasks.compactedNow') : text && t('workbench.tasks.compactedAgo', { ago: text });
});
const fileName = (name: string) => name.split(/[\\/]/).filter(Boolean).at(-1) ?? name;

async function choose(value: string) {
  if (value === chosen.value) return;
  saveFailed.value = false;
  try {
    setting.value = await request('POST', path, value === 'off' ? { enabled: false, window: null } : { enabled: true, window: value === 'auto' ? null : Number(value) });
    saved.value = true;
    oldReport.value = props.context?.reportId ?? null;
    // The engine reads it when it starts: an idle one does so now, and its report shows the new limit.
    if (!props.running) emit('reload', true);
  } catch {
    saveFailed.value = true;
  }
}
onMounted(async () => {
  // Without an answer the choice is left out; everything else of the panel works.
  setting.value = await request('GET', path).catch(() => null);
});
// The rows are those before the turn. An engine that waited with a new threshold ends right after it, so not at once.
let later: ReturnType<typeof setTimeout> | undefined;
watch(() => props.running, (now) => {
  clearTimeout(later);
  if (!now && !props.readonly) later = setTimeout(() => emit('reload', saved.value), 1000);
});
onBeforeUnmount(() => clearTimeout(later));
defineExpose({ focus: () => heading.value?.focus() });
</script>

<template>
  <div class="wb-ctxpanel" data-testid="context-panel">
    <strong ref="heading" class="wb-ctxpanel-title" tabindex="-1" data-context-heading="">{{ t('workbench.tasks.contextTitle') }}</strong>
    <div class="wb-ctxpanel-total" :class="`is-${state}`" data-testid="context-total">
      <span>{{ state === 'unknown' ? t('workbench.tasks.contextUnknown') : t('workbench.tasks.contextUsedPercent', { percent: fn_Gr(context) }) }}</span>
      <span>{{ size(context?.usedTokens) }} / {{ size(context?.contextWindow) }}</span>
    </div>
    <div class="wb-ctxpanel-bar" aria-hidden="true">
      <i v-for="row in rows.used" :key="row.name" :class="`is-${row.id}`" :style="{ width: share(row.tokens) }" />
      <i v-if="!rows.used.length && context?.percent" class="is-messages" :style="{ width: `${Math.min(100, context.percent)}%` }" />
    </div>
    <p v-if="loading && !rows.used.length" class="wb-context-note is-loading" role="status" data-context-state="loading"><WbSpinner :size="13" /><span>{{ t('workbench.tasks.contextLoading') }}</span></p>
    <p v-else-if="requestStatus === 'error'" class="wb-context-note is-error" role="alert" data-context-state="error">{{ t('workbench.tasks.contextError') }}<template v-if="requestError"> ({{ requestError }})</template><button type="button" class="wb-context-link" @click="emit('reload', false)">{{ t('workbench.tasks.retry') }}</button></p>
    <p v-if="state === 'over'" class="wb-context-note is-error" role="alert" data-context-state="over">{{ t('workbench.tasks.contextOver') }}</p>
    <template v-if="setting && context?.autoCompact != null">
      <div class="wb-ctxpanel-threshold">
        <span>{{ t('workbench.tasks.compactAt') }}</span>
        <WbSelect
          size="sm"
          trigger-variant="ghost"
          align="end"
          :model-value="chosen"
          :options="options"
          :aria-label="t('workbench.tasks.compactAt')"
          :disabled="readonly"
          data-testid="context-threshold"
          content-test-id="context-threshold-list"
          @update:model-value="choose"
        />
      </div>
      <p class="wb-ctxpanel-hint">{{ t('workbench.tasks.compactAtHint') }}</p>
      <p v-if="saveFailed" class="wb-context-note is-error" role="alert">{{ t('workbench.tasks.compactSaveFailed') }}</p>
      <p v-else-if="saved && running" class="wb-ctxpanel-hint" role="status">{{ t('workbench.tasks.compactAfterTurn') }}</p>
      <p v-else-if="!running && !loading && notInEffect(setting, context)" class="wb-ctxpanel-hint" role="status" data-context-state="not-in-effect">{{ t('workbench.tasks.compactNotYet') }}</p>
    </template>
    <template v-if="rows.used.length">
      <ul v-for="(part, at) in [rows.used, [...rows.rest, ...rows.deferred]]" :key="at" class="wb-ctxpanel-rows">
        <li v-for="row in part" :key="row.name" :data-context-row="row.id ?? row.name">
          <i :class="`is-${row.id}`" aria-hidden="true" />
          <button v-if="groups.some(g => g.id === row.id)" type="button" :aria-expanded="!!opened[row.id]" @click="opened[row.id] = !opened[row.id]">{{ label(row) }}</button>
          <span v-else>{{ label(row) }}</span>
          <span>{{ size(row.tokens) }}</span>
          <span>{{ row.kind === 'deferred' ? '—' : share(row.tokens) }}</span>
        </li>
      </ul>
      <div v-if="groups.length" class="wb-ctxpanel-groups">
        <template v-for="group in groups" :key="group.id">
          <button type="button" class="wb-ctxpanel-group" :aria-expanded="!!opened[group.id]" :data-context-group="group.id" @click="opened[group.id] = !opened[group.id]">
            <ChevronRightIcon :size="14" aria-hidden="true" />
            <span>{{ label(group) }}</span>
            <span>{{ group.count.toLocaleString(locale) }}</span>
          </button>
          <ul v-if="opened[group.id]" class="wb-ctxpanel-items">
            <li v-for="item in group.items" :key="item.name" :title="item.name">
              <span>{{ group.id === 'memory_files' ? fileName(item.name) : item.name }}<small v-if="item.count"> · {{ t('workbench.tasks.contextTools', { n: item.count }) }}</small></span>
              <span>{{ size(item.tokens) }}</span>
            </li>
          </ul>
        </template>
      </div>
    </template>
    <p v-else-if="!loading" class="wb-context-note">{{ t('workbench.tasks.contextNoCategories') }}</p>
    <p v-if="readonly" class="wb-context-note" data-context-state="readonly">{{ t('workbench.tasks.contextReadonly') }}</p>
    <footer v-else class="wb-ctxpanel-foot">
      <div>
        <p v-if="compacting" role="status" data-context-state="compacting"><WbSpinner :size="13" /> {{ t('workbench.tasks.contextCompacting') }}</p>
        <p v-else-if="context?.compaction === 'failed'" class="is-error" role="alert">{{ t('workbench.tasks.contextCompactFailed') }}</p>
        <p v-else-if="compactsSoon(context)" data-context-state="soon">{{ t('workbench.tasks.compactSoon') }}</p>
        <p v-else-if="state === 'warning' && !context?.autoCompact">{{ t('workbench.tasks.contextNearLimit') }}</p>
        <p v-if="ago && !compacting" data-testid="context-compacted">{{ ago }}</p>
      </div>
      <WbButton size="sm" :variant="state === 'over' ? 'default' : 'outline'" data-context-action="compact" :disabled="disabled" @click="emit('compact')">{{ t('workbench.tasks.compactNow') }}</WbButton>
    </footer>
  </div>
</template>

<style>
.wb-ctxpanel {
  color: var(--wb-fg-1);
  display: grid;
  font-size: var(--wb-text-sm);
  font-variant-numeric: tabular-nums;
  gap: 8px;
}

.wb-ctxpanel p,
.wb-ctxpanel ul {
  list-style: none;
  margin: 0;
  padding: 0;
}

.wb-ctxpanel-title {
  color: var(--wb-fg-0);
  font-weight: 600;
  outline: none;
}

.wb-ctxpanel-total,
.wb-ctxpanel-threshold,
.wb-ctxpanel-foot,
.wb-ctxpanel-items li {
  align-items: center;
  display: flex;
  gap: 12px;
  justify-content: space-between;
}

.wb-ctxpanel-total.is-warning>:first-child {
  color: var(--wb-warning);
}

.wb-ctxpanel-total.is-over>:first-child,
.wb-ctxpanel-foot .is-error {
  color: var(--wb-danger-fg);
}

/* Small pixel blocks, one colour for each row below. */
.wb-ctxpanel-bar {
  background: var(--wb-bg-active);
  display: flex;
  gap: 1px;
  height: 6px;
  overflow: hidden;
}

.wb-ctxpanel-bar i {
  flex: 0 1 auto;
  min-width: 2px;
}

.wb-ctxpanel i {
  background: #8d8a84;
}

.wb-ctxpanel i.is-messages {
  background: #3d8ee6;
}

.wb-ctxpanel i.is-system_tools {
  background: #e2692f;
}

.wb-ctxpanel i.is-mcp_tools {
  background: #1f9f7f;
}

.wb-ctxpanel i.is-system_prompt {
  background: #d1960f;
}

.wb-ctxpanel-rows i:is(.is-free_space,.is-mcp_tools_deferred,.is-system_tools_deferred,.is-autocompact_buffer,.is-compact_buffer) {
  background: #5d5a55;
}

.wb-ctxpanel-hint {
  color: var(--wb-fg-2);
  font-size: var(--wb-text-xs);
  line-height: 1.5;
}

.wb-ctxpanel .wb-ctxpanel-rows {
  display: grid;
  gap: 4px;
  padding: 4px 0;
}

.wb-ctxpanel-rows li {
  align-items: center;
  display: grid;
  gap: 10px;
  grid-template-columns: 9px minmax(0,1fr) auto 3.6em;
  min-height: 24px;
}

.wb-ctxpanel-rows li>i {
  height: 9px;
  width: 9px;
}

.wb-ctxpanel-rows li>:nth-child(2) {
  justify-self: start;
}

.wb-ctxpanel-rows li>:nth-child(n+3) {
  color: var(--wb-fg-2);
  text-align: end;
}

.wb-ctxpanel-rows li>:last-child {
  color: var(--wb-fg-1);
}

.wb-ctxpanel-group,
.wb-ctxpanel-rows button {
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-xs);
  color: inherit;
  cursor: pointer;
  font: inherit;
  outline: none;
  padding: 0;
  text-align: start;
}

.wb-ctxpanel-rows button {
  min-height: 24px;
  text-decoration: underline dotted;
  text-underline-offset: 3px;
}

.wb-ctxpanel-group:focus-visible,
.wb-ctxpanel-rows button:focus-visible {
  box-shadow: var(--wb-ring);
}

.wb-ctxpanel-group {
  align-items: center;
  display: grid;
  gap: 8px;
  grid-template-columns: 14px minmax(0,1fr) auto;
  min-height: 28px;
  width: 100%;
}

.wb-ctxpanel-group:hover {
  color: var(--wb-fg-0);
}

.wb-ctxpanel-group>:last-child {
  color: var(--wb-fg-2);
}

.wb-ctxpanel-group[aria-expanded=true] svg {
  transform: rotate(90deg);
}

.wb-ctxpanel .wb-ctxpanel-items {
  color: var(--wb-fg-2);
  display: grid;
  font-size: var(--wb-text-xs);
  gap: 5px;
  max-height: 180px;
  overflow-y: auto;
  padding: 2px 0 8px 22px;
}

.wb-ctxpanel-items li>:first-child {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-ctxpanel-foot {
  color: var(--wb-fg-2);
  font-size: var(--wb-text-xs);
}

.wb-ctxpanel-foot>div {
  display: grid;
  gap: 4px;
}
</style>
