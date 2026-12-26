<script lang="ts">
import { computed, unref } from "vue";
import { useI18n } from "vue-i18n";
import { fn_Gr, fn_Qr, fn_Yr } from "@/workbench/lib/newSessionDraft.js";

function fn_Sw(arg, arg2) {
  return arg2 == null || !Number.isFinite(arg2) || arg2 <= 0 || !Number.isFinite(arg) || arg < 0 ? null : Math.round(arg / arg2 * 1000) / 10;
}
</script>

<script setup lang="ts">
import { rowLabel } from "@/workbench/lib/contextRows.js";

const props = defineProps({
  sessionId: {},
  context: {},
  status: {
    default: 'ready'
  },
  error: {
    default: null
  }
});
const emit = defineEmits(['retry']);
const {
  t,
  locale
} = useI18n();
const computedValue = computed(() => fn_Yr(props.context));
const computedValue2 = computed(() => fn_Gr(props.context));
function fn(arg) {
  return fn_Qr(arg);
}
function fn2(arg) {
  const value = fn_Sw(arg, props.context?.contextWindow);
  return value == null ? '--' : `${value}%`;
}
</script>

<template>
  <section class="wb-context-report" :aria-busy="status === 'loading' ? 'true' : 'false'" data-context-report="">
    <header>
      <strong>/context</strong>
      <span>{{ t(context?.stale ? 'workbench.tasks.contextStale' : 'workbench.tasks.contextEngineReport') }}</span>
    </header>
    <p v-if="status === 'loading'" class="wb-context-report-note" role="status">{{ t('workbench.tasks.contextLoading') }}</p>
    <p v-else-if="status === 'error'" class="wb-context-report-note is-error" role="alert">{{ t('workbench.tasks.contextError') }}<template v-if="error"> ({{ error }})</template><button type="button" @click="emit('retry', { sessionId: sessionId })">{{ t('workbench.tasks.retry') }}</button></p>
    <template v-else-if="context">
      <p class="wb-context-report-total">
        <span>{{ t('workbench.tasks.contextUsed') }}</span>
        <strong>{{ fn(context.usedTokens) }} / {{ fn(context.contextWindow) }} · {{ computedValue2 }}</strong>
      </p>
      <table v-if="context.categories.length">
        <thead>
          <tr>
            <th scope="col">{{ t('workbench.tasks.contextCategory') }}</th>
            <th scope="col">{{ t('workbench.tasks.contextTokens') }}</th>
            <th scope="col">{{ t('workbench.tasks.contextShare') }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="category in context.categories" :key="category.name">
            <th scope="row">{{ rowLabel(category, t) }}</th>
            <td>{{ category.tokens.toLocaleString(locale) }}</td>
            <td>{{ fn2(category.tokens) }}</td>
          </tr>
        </tbody>
        <tfoot>
          <tr>
            <th scope="row">{{ t('workbench.tasks.contextTotal') }}</th>
            <td>{{ computedValue == null ? '--' : computedValue.toLocaleString(locale) }}</td>
            <td />
          </tr>
        </tfoot>
      </table>
      <p v-else class="wb-context-report-note">{{ t('workbench.tasks.contextNoCategories') }}</p>
    </template>
  </section>
</template>

<style scoped>
.wb-context-report {
  animation: wb-report-in .18s var(--ease-out,ease-out);
  background: var(--bg-1);
  border: 1px solid var(--border);
  border-radius: var(--radius,8px);
  color: var(--text-1);
  font-size: 13px;
  max-width: 560px;
  padding: 12px 14px;
}

header {
  align-items: baseline;
  display: flex;
  gap: 8px;
  margin-bottom: 8px;
}

header strong {
  font: 600 13px var(--font-mono);
}

.wb-context-report-note,
header span {
  color: var(--text-3);
  font-size: 12px;
}

.wb-context-report-note {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin: 4px 0;
}

.wb-context-report-note.is-error {
  color: var(--wb-status-error,var(--action-danger));
}

.wb-context-report-note button {
  background: transparent;
  border: 0;
  color: var(--text-1);
  cursor: pointer;
  font: inherit;
  padding: 0;
  text-decoration: underline;
}

.wb-context-report-total {
  color: var(--text-2);
  display: flex;
  gap: 12px;
  justify-content: space-between;
  margin: 0 0 8px;
}

.wb-context-report-total strong {
  color: var(--text-0);
  font: 500 13px var(--font-mono);
}

table {
  border-collapse: collapse;
  font-variant-numeric: tabular-nums;
  width: 100%;
}

td,
th {
  border-top: 1px solid var(--border);
  font-weight: 400;
  padding: 4px 0;
  text-align: right;
}

th:first-child {
  color: var(--text-2);
  text-align: left;
}

thead th {
  border-top: 0;
  color: var(--text-3);
  font-size: 12px;
}

td {
  font-family: var(--font-mono);
}

tfoot td,
tfoot th {
  color: var(--text-0);
  font-weight: 500;
}

@keyframes wb-report-in {
  0% {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

html.lite .wb-context-report {
  animation: none;
}

@media (prefers-reduced-motion:reduce) {
  .wb-context-report {
    animation: none;
  }
}
</style>
