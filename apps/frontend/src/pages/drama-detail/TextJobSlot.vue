<script>
import { computed, unref } from "vue";
import { useI18n } from "vue-i18n";
import Tip from "@/shared/Tip.vue";
import TextJobPanel from "@/pages/drama-detail/TextJobPanel.vue";

const jobsTextJobPanelVue = Object.freeze(Object.defineProperty({
  __proto__: null,
  default: TextJobPanel
}, Symbol.toStringTag, {
  value: 'Module'
}));
</script>

<script setup>
const props = defineProps({
  job: {
    type: Object,
    required: true
  },
  label: {
    type: String,
    default: ''
  }
});
const {
  t
} = useI18n();
const value = Object.values(Object.assign({
  '../jobs/TextJobPanel.vue': jobsTextJobPanelVue
}))[0]?.default || null;
const job2 = computed(() => props.job?.job?.value || null);
const computedValue = computed(() => (job2.value?.items || []).filter(item => ['done', 'failed', 'skipped', 'cancelled'].includes(item.status)).length);
const computedValue2 = computed(() => {
  const status = job2.value?.status;
  return status ? t(`workbench.job.status.${status}`) : '';
});
function fn(arg) {
  const value2 = arg.episode_number ? t('workbench.epShort', {
      n: String(arg.episode_number).padStart(2, '0')
    }) : '',
    value3 = t(`workbench.job.item.${arg.status}`);
  return [value2, value3, arg.error || arg.skip_reason || ''].filter(Boolean).join(' · ');
}
</script>

<template>
  <Transition name="tjs">
    <div v-if="job2" class="tjs-wrap">
      <component
        v-if="value"
        :is="value"
        :job="job2"
        :title="label || undefined"
        :live-summary="job.liveSummary?.value || null"
        :on-cancel="job.cancel"
        :on-resume="job.resume"
      />
      <div v-else class="tjs-card" :class="`is-${job2.status}`">
        <div class="tjs-head">
          <span class="tjs-title">{{ label }}</span>
          <span class="tjs-status">{{ computedValue2 }}</span>
          <span class="tjs-count mono">{{ computedValue }}/{{ job2.total }}</span>
          <span class="ml-auto" />
          <button v-if="job.active.value" type="button" class="btn btn-sm btn-ghost" @click="job.cancel()">{{ t('workbench.job.cancel') }}</button>
          <button
            v-else-if="job2.status === 'interrupted'"
            type="button"
            class="btn btn-sm"
            @click="job.resume()"
          >{{ t('workbench.job.resume') }}</button>
        </div>
        <div class="progress">
          <i :style="{ width: `${job2.total ? Math.round(computedValue / job2.total * 100) : 0}%` }" />
        </div>
        <div v-if="job2.items?.length" class="tjs-dots">
          <Tip v-for="item in job2.items" :key="item.id" :text="fn(item)">
            <span class="tjs-dot" :class="`d-${item.status}`" />
          </Tip>
        </div>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.tjs-wrap {
  margin-bottom: 14px;
}

.tjs-card {
  background: var(--surface-raised);
  border: 1px solid var(--card-border);
  border-radius: var(--radius-lg);
  box-shadow: var(--card-shadow);
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 10px 14px 12px;
}

.tjs-head {
  align-items: center;
  display: flex;
  font-size: 12.5px;
  gap: 10px;
  min-height: 30px;
}

.tjs-title {
  color: var(--text-0);
  font-weight: 650;
}

.tjs-status {
  color: var(--text-2);
}

.tjs-count {
  color: var(--text-3);
  font-size: 11.5px;
}

.tjs-dots {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}

.tjs-dot {
  background: var(--bg-3);
  border-radius: 50%;
  display: block;
  height: 9px;
  transition: background .2s var(--ease-out),transform .2s var(--ease-out);
  width: 9px;
}

.tjs-dot:hover {
  transform: scale(1.3);
}

.d-running {
  animation: pulse 1.2s ease-in-out infinite;
  background: transparent;
  box-shadow: inset 0 0 0 2px var(--text-0);
}

.d-done {
  background: var(--text-0);
}

.d-failed {
  background: var(--action-danger);
}

.d-skipped {
  background: transparent;
  box-shadow: inset 0 0 0 1px var(--border-strong);
}

.d-cancelled {
  background: var(--bg-3);
  opacity: .5;
}

.tjs-enter-active,
.tjs-leave-active {
  transition: opacity .2s var(--ease-out),transform .2s var(--ease-out);
}

.tjs-enter-from,
.tjs-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}

@media (prefers-reduced-motion:reduce) {
  .tjs-enter-active,
  .tjs-leave-active {
    transition: none;
  }
  .d-running {
    animation: none;
  }
}
</style>
