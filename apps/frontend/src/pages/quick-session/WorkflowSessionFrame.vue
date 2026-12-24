<script setup lang="ts">
import { SlidersHorizontalIcon, XIcon } from "lucide-vue-next";
import { onBeforeUnmount, onMounted, ref, watch } from "vue";

const props = defineProps({
  panelLabel: {},
  closeLabel: {},
  panelOpen: {
    type: Boolean,
    default: false
  },
  narrowBelow: {
    default: 1100
  }
});
const emit = defineEmits(['update:panelOpen', 'narrow-change']);
const isNarrow = ref(false);
const resultsRef = ref(null);
function fn(arg) {
  emit('update:panelOpen', arg);
}
function fn2() {
  if (typeof window > 'u') return;
  const value = window.innerWidth < props.narrowBelow;
  if (value !== isNarrow.value) {
    isNarrow.value = value;
    emit('narrow-change', value);
  }
}
function fn3(arg) {
  if (arg.key === 'Escape' && isNarrow.value && props.panelOpen) {
    fn(false);
  }
}
onMounted(() => {
  fn2();
  emit('narrow-change', isNarrow.value);
  window.addEventListener('resize', fn2);
  document.addEventListener('keydown', fn3);
});
onBeforeUnmount(() => {
  window.removeEventListener('resize', fn2);
  document.removeEventListener('keydown', fn3);
});
watch(() => props.narrowBelow, fn2);
defineExpose({
  scrollResultsToTop() {
    if (resultsRef.value) {
      resultsRef.value.scrollTop = 0;
    }
  }
});
</script>

<template>
  <div
    class="wf-frame"
    :class="{ 'is-narrow': isNarrow, 'is-panel-open': panelOpen }"
    :data-narrow="isNarrow ? '1' : '0'"
    data-testid="workflow-frame"
  >
    <div
      v-if="isNarrow &amp;&amp; panelOpen"
      class="wf-backdrop"
      data-testid="workflow-backdrop"
      @click="fn(false)"
    />
    <Transition name="wf-panel">
      <aside
        class="wf-config"
        :aria-label="panelLabel"
        data-testid="workflow-config"
        v-show="!isNarrow || panelOpen"
      >
        <div v-if="isNarrow" class="wf-config-head">
          <span class="wf-config-title">{{ panelLabel }}</span>
          <button
            type="button"
            class="sh-icon-btn"
            :title="closeLabel"
            :aria-label="closeLabel"
            data-testid="workflow-config-close"
            @click="fn(false)"
          >
            <XIcon :size="16" :stroke-width="1.75" />
          </button>
        </div>
        <div class="wf-config-scroll sh-scroll">
          <slot name="config" />
        </div>
        <footer class="wf-config-foot">
          <slot name="footer" />
        </footer>
      </aside>
    </Transition>
    <section class="wf-results">
      <div v-if="isNarrow" class="wf-results-bar">
        <button
          type="button"
          class="sh-btn sh-btn-secondary sh-btn-sm"
          :aria-expanded="panelOpen"
          data-testid="workflow-config-toggle"
          @click="fn(!panelOpen)"
        >
          <SlidersHorizontalIcon :size="14" :stroke-width="1.75" />
          <span>{{ panelLabel }}</span>
        </button>
        <slot name="bar" />
      </div>
      <div
        ref_key="resultsRef"
        ref="resultsRef"
        class="wf-results-scroll sh-scroll"
        data-testid="workflow-results"
      >
        <slot name="results" />
      </div>
    </section>
  </div>
</template>

<style scoped>
.wf-frame {
  flex: 1;
  position: relative;
}

.wf-config,
.wf-frame {
  background: var(--sh-bg-page);
  display: flex;
  min-height: 0;
}

.wf-config {
  border-right: 1px solid var(--border);
  flex-direction: column;
  flex-shrink: 0;
  width: 380px;
}

.wf-config-scroll {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 20px 24px 24px;
}

.wf-config-foot {
  background: var(--sh-bg-page);
  border-top: 1px solid var(--border);
  flex-shrink: 0;
  padding: 12px 24px 16px;
}

.wf-config-head {
  align-items: center;
  border-bottom: 1px solid var(--border);
  display: flex;
  flex-shrink: 0;
  height: 44px;
  justify-content: space-between;
  padding: 0 16px 0 24px;
}

.wf-config-title {
  color: var(--text-0);
  font: 600 var(--sh-font-body)/1 var(--font-body);
}

.wf-results {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
  min-width: 0;
}

.wf-results-bar {
  align-items: center;
  display: flex;
  flex-shrink: 0;
  gap: 8px;
  padding: 12px 24px 0;
}

.wf-results-scroll {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 24px;
}

.wf-frame.is-narrow .wf-config {
  background: var(--sh-bg-float);
  border-right: none;
  bottom: 0;
  box-shadow: var(--sh-shadow-float);
  left: 0;
  max-width: 100%;
  position: absolute;
  top: 0;
  z-index: 6;
}

.wf-frame.is-narrow .wf-config-foot {
  background: var(--sh-bg-float);
}

.wf-backdrop {
  background: transparent;
  inset: 0;
  position: absolute;
  z-index: 5;
}

.wf-frame.is-narrow .wf-results-scroll {
  padding: 16px 24px 24px;
}

.wf-panel-enter-active,
.wf-panel-leave-active {
  transition: transform var(--sh-dur-panel) var(--sh-ease),opacity var(--sh-dur-panel) var(--sh-ease);
}

.wf-panel-enter-from,
.wf-panel-leave-to {
  opacity: 0;
  transform: translate(-12px);
}

:global(html.lite .wf-panel-enter-active),
:global(html.lite .wf-panel-leave-active) {
  transition: none !important;
}

@media (prefers-reduced-motion:reduce) {
  .wf-panel-enter-active,
  .wf-panel-leave-active {
    transition: none;
  }
}
</style>
