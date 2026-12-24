<script setup>
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import { fn_yxe } from "@/shared/lib/modelSettings.js";
import Tip from "@/shared/Tip.vue";

const props = defineProps({
  segments: {
    type: Array,
    default: () => []
  },
  dim: {
    type: Boolean,
    default: false
  }
});
const {
  t,
  locale
} = useI18n();
const computedValue = computed(() => props.segments.map((segment, index) => {
  const duration = Math.max(1, Number(typeof segment == 'number' ? segment : segment?.duration) || 1),
    tip = typeof segment == 'object' && segment?.tip ? segment.tip : t('storyboardStage.segTip', {
      n: index + 1,
      sec: duration
    });
  return {
    duration,
    tip
  };
}));
const computedValue2 = computed(() => computedValue.value.reduce((total2, item) => total2 + item.duration, 0));
const total = computed(() => fn_yxe(computedValue2.value, locale.value));
const ariaLabel = computed(() => t('storyboardStage.barsAria', {
  n: computedValue.value.length,
  total: total.value
}));
</script>

<template>
  <div class="db" :class="{ dim: dim }">
    <div class="db-track" role="img" :aria-label="ariaLabel">
      <Tip
        v-for="(item, index) in computedValue"
        :key="index"
        class="db-seg-wrap"
        :style="{ flexGrow: item.duration, flexBasis: 0 }"
        :text="item.tip"
      >
        <span class="db-seg" :style="{ animationDelay: `${Math.min(index, 30) * 18}ms` }" />
      </Tip>
    </div>
    <div class="db-axis mono">
      <span>0</span>
      <span>{{ total }}</span>
    </div>
  </div>
</template>

<style scoped>
.db {
  flex-direction: column;
  gap: 5px;
}

.db,
.db-track {
  display: flex;
  min-width: 0;
}

.db-track {
  gap: 2px;
  height: 12px;
}

.db-seg-wrap {
  display: flex;
  min-width: 3px;
}

.db-seg {
  animation: dbGrow .36s var(--ease-out) both;
  background: var(--brand);
  border-radius: 3px;
  display: block;
  height: 100%;
  opacity: .72;
  transform-origin: left center;
  transition: opacity .16s var(--ease-out),transform .16s var(--ease-out);
  width: 100%;
}

.db-seg-wrap:hover .db-seg {
  opacity: 1;
  transform: scaleY(1.35);
}

.db.dim .db-seg {
  background: var(--text-3);
  opacity: .55;
}

.db-axis {
  color: var(--text-3);
  display: flex;
  font-size: 11.5px;
  justify-content: space-between;
}

@keyframes dbGrow {
  0% {
    opacity: 0;
    transform: scaleX(0);
  }
  to {
    opacity: .72;
    transform: scaleX(1);
  }
}

@media (prefers-reduced-motion:reduce) {
  .db-seg {
    animation: none;
    transition: none;
  }
}
</style>
