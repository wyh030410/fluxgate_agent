<script setup>
import { InfoIcon } from "lucide-vue-next";
import { computed, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import Tip from "@/shared/Tip.vue";
import LiveStatusLine from "@/ui/live-status/LiveStatusLine.vue";

const props = defineProps({
  review: {
    type: Object,
    default: null
  },
  running: {
    type: Boolean,
    default: false
  },
  step: {
    type: String,
    default: 'reviewing_script'
  },
  hintCount: {
    type: Number,
    default: 0
  },
  cancellable: {
    type: Boolean,
    default: false
  },
  applying: {
    type: Boolean,
    default: false
  },
  locked: {
    type: Boolean,
    default: false
  },
  busy: {
    type: Boolean,
    default: false
  },
  canRun: {
    type: Boolean,
    default: true
  }
});
const emit = defineEmits(['run', 'apply', 'cancel']);
const {
  t,
  locale
} = useI18n();
const computedValue = computed(() => props.review?.result || null);
const computedValue2 = computed(() => computedValue.value?.issues || []);
const set = ref(new Set());
watch(() => props.review?.id, () => {
  set.value = new Set(computedValue2.value.map((item, index) => item.severity === 'major' && item.certain ? index : -1).filter(item => item >= 0));
}, {
  immediate: true
});
const computedValue3 = computed(() => !props.locked && !props.review?.stale && !props.applying && !props.running);
const checked = computed(() => computedValue2.value.length > 0 && set.value.size === computedValue2.value.length);
const computedValue4 = computed(() => computedValue3.value && !props.busy && set.value.size > 0);
function fn(arg) {
  const set2 = new Set(set.value);
  if (set2.has(arg)) {
    set2.delete(arg);
  } else {
    set2.add(arg);
  }
  set.value = set2;
}
function handleChange() {
  set.value = checked.value ? new Set() : new Set(computedValue2.value.map((item, index) => index));
}
function handleClick() {
  if (computedValue4.value) {
    emit('apply', [...set.value].sort((value3, value4) => value3 - value4));
  }
}
const title = computed(() => props.locked ? t('review.lockedTip') : props.busy ? t('rewrite.episode.busyTip') : t('review.applyTip'));
const value = {
  major: () => t('review.severity.major'),
  minor: () => t('review.severity.minor')
};
const value2 = {
  logic: () => t('review.kind.logic'),
  reaction: () => t('review.kind.reaction'),
  hook: () => t('review.kind.hook'),
  clarity: () => t('review.kind.clarity'),
  hard_to_shoot: () => t('review.kind.hard_to_shoot')
};
function fn2(arg) {
  return (value[arg] || value.minor)();
}
function fn3(arg) {
  return value2[arg] ? value2[arg]() : arg;
}
const computedValue5 = computed(() => computedValue.value?.verdict === 'pass' ? t('review.verdict.pass') : t('review.verdict.revise'));
const computedValue6 = computed(() => {
  const review2 = props.review;
  if (!review2) return '';
  let localeString = '';
  try {
    localeString = new Date(review2.created_at).toLocaleString(locale.value === 'en' ? 'en-US' : 'zh-CN', {
      month: 'numeric',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch {
    localeString = review2.created_at;
  }
  return [review2.model, localeString].filter(Boolean).join(' · ');
});
</script>

<template>
  <div class="rv" :class="{ 'rv-busy': running &amp;&amp; review }">
    <div v-if="review?.stale" class="rv-stale" role="status">
      <svg
        width="12"
        height="12"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d="M21 12a9 9 0 1 1-2.64-6.36" />
        <polyline points="21 3 21 9 15 9" />
      </svg>
      <span>{{ t('review.stale') }}</span>
      <button type="button" class="btn btn-sm" :disabled="!canRun" @click="$emit('run')">{{ t('review.rerun') }}</button>
    </div>
    <div v-if="running" class="rv-progress" role="status">
      <LiveStatusLine
        :step="step || 'reviewing_script'"
        :hint-count="hintCount"
        :cancellable="cancellable"
        @cancel="$emit('cancel')"
      />
      <span class="rv-progress-bar" aria-hidden="true" />
    </div>
    <div v-if="running &amp;&amp; !review" class="rv-skeleton" aria-hidden="true">
      <span v-for="item in 3" :key="item" class="rv-skel-line" />
    </div>
    <div v-else-if="computedValue" class="rv-grid">
      <section class="rv-summary">
        <div class="rv-summary-head">
          <span class="rv-verdict" :class="`rv-verdict-${computedValue.verdict}`"><svg
              v-if="computedValue.verdict === 'pass'"
              width="11"
              height="11"
              viewBox="0 0 12 12"
              fill="none"
              stroke="currentColor"
              stroke-width="2.4"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <polyline points="2,6 5,9 10,3" />
            </svg> {{ computedValue5 }}</span>
          <Tip :text="t('review.about')" placement="bottom">
            <span class="rv-info" tabindex="0">
              <InfoIcon :size="12" />
            </span>
          </Tip>
        </div>
        <dl class="rv-facts">
          <dt>{{ t('review.oneLine') }}</dt>
          <dd>{{ computedValue.one_line }}</dd>
          <dt>{{ t('review.hook') }}</dt>
          <dd>
            <span>{{ computedValue.hook.opening }}</span>
            <span class="rv-hook-tag" :class="computedValue.hook.strong ? 'strong' : 'weak'">{{ computedValue.hook.strong ? t('review.hookStrong') : t('review.hookWeak') }}</span>
            <span v-if="computedValue.hook.note" class="rv-hook-note">{{ computedValue.hook.note }}</span>
          </dd>
        </dl>
        <span class="rv-meta mono">{{ computedValue6 }}</span>
      </section>
      <section class="rv-issues-col">
        <p v-if="!computedValue2.length" class="rv-empty">{{ t('review.noIssues') }}</p>
        <ul v-else class="rv-issues">
          <li
            v-for="(item, index) in computedValue2"
            :key="`${review.id}-${index}`"
            class="rv-issue"
            :class="{ on: set.has(index), disabled: !computedValue3 }"
          >
            <label class="rv-issue-head">
              <input
                type="checkbox"
                class="rv-check"
                :checked="set.has(index)"
                :disabled="!computedValue3"
                @change="fn(index)"
              >
              <span class="rv-scene mono">{{ item.scene }}</span>
              <span class="rv-sev" :class="`rv-sev-${item.severity}`">{{ fn2(item.severity) }}</span>
              <span class="rv-kind">{{ fn3(item.kind) }}</span>
              <span v-if="!item.certain" class="rv-unsure">{{ t('review.uncertain') }}</span>
            </label>
            <p class="rv-problem">{{ item.problem }}</p>
            <p class="rv-fix"><span class="rv-fix-label">{{ t('review.fix') }}</span>{{ item.suggestion }}</p>
          </li>
        </ul>
        <footer v-if="computedValue2.length" class="rv-foot">
          <label class="rv-all">
            <input
              type="checkbox"
              class="rv-check"
              :checked="checked"
              :indeterminate.prop="set.size > 0 &amp;&amp; !checked"
              :disabled="!computedValue3"
              @change="handleChange"
            >
            <span>{{ t('review.selectAll') }}</span>
          </label>
          <span class="rv-count mono">{{ t('review.selected', { n: set.size }) }}</span>
          <button
            type="button"
            class="btn btn-sm btn-primary rv-apply"
            :disabled="!computedValue4"
            :title="title"
            @click="handleClick"
          ><span v-if="applying" class="ring-spinner sm" /> {{ t('review.apply') }}</button>
        </footer>
      </section>
    </div>
  </div>
</template>

<style scoped>
.rv {
  display: flex;
  flex-direction: column;
  min-height: 200px;
}

.rv-stale {
  align-items: center;
  animation: rv-in .2s var(--ease-out);
  background: var(--warning-bg);
  border-bottom: 1px solid var(--border);
  color: var(--warning);
  display: flex;
  font-size: 12px;
  gap: 8px;
  padding: 7px 16px;
}

.rv-stale svg {
  flex-shrink: 0;
}

.rv-stale .btn {
  margin-left: auto;
}

.rv-progress {
  align-items: center;
  border-bottom: 1px solid var(--border);
  color: var(--text-2);
  display: flex;
  font-size: 12px;
  gap: 8px;
  overflow: hidden;
  padding: 8px 16px;
  position: relative;
}

.rv-progress-bar {
  animation: rv-slide 1.4s ease-in-out infinite;
  background: var(--brand);
  bottom: -1px;
  height: 2px;
  left: 0;
  position: absolute;
  width: 30%;
}

@keyframes rv-slide {
  0% {
    transform: translate(-100%);
  }
  to {
    transform: translate(340%);
  }
}

.rv-busy .rv-grid {
  opacity: .45;
  pointer-events: none;
  transition: opacity .2s var(--ease-out);
}

.rv-skeleton {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 18px 16px;
}

.rv-skel-line {
  animation: rv-shimmer 1.4s ease-in-out infinite;
  background: var(--bg-2);
  border-radius: 6px;
  height: 12px;
}

.rv-skel-line:first-child {
  width: 62%;
}

.rv-skel-line:nth-child(2) {
  width: 84%;
}

.rv-skel-line:nth-child(3) {
  width: 48%;
}

@keyframes rv-shimmer {
  0%,
  to {
    opacity: .5;
  }
  50% {
    opacity: 1;
  }
}

.rv-grid {
  animation: rv-in .22s var(--ease-out);
  display: grid;
  grid-template-columns: minmax(220px,32%) 1fr;
  min-height: 200px;
}

@media (max-width:860px) {
  .rv-grid {
    grid-template-columns: 1fr;
  }
  .rv-summary {
    border-bottom: 1px solid var(--border);
    border-right: none;
  }
}

.rv-summary {
  border-right: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 0;
  padding: 14px 16px;
}

.rv-summary-head {
  align-items: center;
  display: flex;
  gap: 8px;
}

.rv-verdict {
  align-items: center;
  border: 1px solid var(--border);
  border-radius: var(--radius-pill);
  display: inline-flex;
  font-size: 12px;
  font-weight: 600;
  gap: 5px;
  padding: 3px 10px;
}

.rv-verdict-pass {
  background: var(--success-bg);
  border-color: color-mix(in srgb,var(--success) 35%,var(--border));
  color: var(--success);
}

.rv-verdict-revise {
  background: var(--warning-bg);
  border-color: color-mix(in srgb,var(--warning) 35%,var(--border));
  color: var(--warning);
}

.rv-info {
  color: var(--text-3);
  cursor: help;
  display: inline-flex;
}

.rv-info:focus-visible,
.rv-info:hover {
  color: var(--text-0);
  outline: none;
}

.rv-facts {
  display: grid;
  font-size: 12.5px;
  gap: 8px 10px;
  grid-template-columns: auto 1fr;
  line-height: 1.6;
  margin: 0;
}

.rv-facts dt {
  color: var(--text-3);
  font-weight: 600;
  white-space: nowrap;
}

.rv-facts dd {
  color: var(--text-0);
  margin: 0;
  min-width: 0;
}

.rv-hook-tag {
  border: 1px solid var(--border);
  border-radius: var(--radius-pill);
  display: inline-block;
  font-size: 11px;
  line-height: 18px;
  margin-left: 6px;
  padding: 0 7px;
  vertical-align: 1px;
}

.rv-hook-tag.strong {
  color: var(--success);
}

.rv-hook-tag.weak {
  color: var(--warning);
}

.rv-hook-note {
  color: var(--text-2);
  display: block;
  font-size: 12px;
  margin-top: 2px;
}

.rv-meta {
  color: var(--text-3);
  font-size: 11px;
  margin-top: auto;
}

.rv-issues-col {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.rv-empty {
  color: var(--text-3);
  font-size: 13px;
  margin: 0;
  padding: 28px 16px;
  text-align: center;
}

.rv-issues {
  list-style: none;
  margin: 0;
  max-height: 420px;
  overflow-y: auto;
  padding: 6px 0;
}

.rv-issue {
  animation: rv-in .22s var(--ease-out);
  border-left: 2px solid transparent;
  padding: 10px 16px 10px 14px;
  transition: background .15s var(--ease-out),border-color .15s var(--ease-out);
}

.rv-issue+.rv-issue {
  border-top: 1px solid var(--border);
}

.rv-issue:hover {
  background: var(--bg-hover);
}

.rv-issue.on {
  background: var(--brand-bg);
  border-left-color: var(--brand);
}

.rv-issue.disabled {
  cursor: default;
}

.rv-issue-head {
  align-items: center;
  cursor: pointer;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  -webkit-user-select: none;
  -moz-user-select: none;
  user-select: none;
}

.rv-issue.disabled .rv-issue-head {
  cursor: default;
}

.rv-check {
  accent-color: var(--text-0);
  cursor: inherit;
  height: 14px;
  margin: 0 4px 0 0;
  width: 14px;
}

.rv-scene {
  color: var(--text-0);
  font-size: 11.5px;
  font-weight: 700;
}

.rv-kind,
.rv-sev,
.rv-unsure {
  border: 1px solid var(--border);
  border-radius: var(--radius-pill);
  font-size: 11px;
  line-height: 18px;
  padding: 0 7px;
  white-space: nowrap;
}

.rv-sev-major {
  background: var(--error-bg);
  border-color: color-mix(in srgb,var(--error) 30%,var(--border));
  color: var(--error);
  font-weight: 600;
}

.rv-sev-minor {
  background: var(--bg-2);
}

.rv-kind,
.rv-sev-minor {
  color: var(--text-2);
}

.rv-unsure {
  border-style: dashed;
  color: var(--text-3);
}

.rv-problem {
  color: var(--text-0);
  font-size: 13px;
  line-height: 1.6;
  margin: 6px 0 0 24px;
}

.rv-fix {
  color: var(--text-2);
  font-size: 12.5px;
  line-height: 1.6;
  margin: 4px 0 0 24px;
}

.rv-fix-label {
  color: var(--text-1);
  font-weight: 600;
  margin-right: 6px;
}

.rv-foot {
  border-top: 1px solid var(--border);
  display: flex;
  gap: 12px;
  margin-top: auto;
  padding: 10px 16px;
}

.rv-all,
.rv-foot {
  align-items: center;
}

.rv-all {
  color: var(--text-2);
  cursor: pointer;
  display: inline-flex;
  font-size: 12px;
  gap: 2px;
  -webkit-user-select: none;
  -moz-user-select: none;
  user-select: none;
}

.rv-count {
  color: var(--text-3);
  font-size: 11.5px;
}

.rv-apply {
  margin-left: auto;
}

@keyframes rv-in {
  0% {
    opacity: 0;
    transform: translateY(4px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (prefers-reduced-motion:reduce) {
  .rv-grid,
  .rv-issue,
  .rv-progress-bar,
  .rv-skel-line,
  .rv-stale {
    animation: none;
  }
}
</style>
