<script setup lang="ts">
import { computed, unref } from "vue";
import { useI18n } from "vue-i18n";
import { fn_uc, fn_ype } from "@/shared/lib/usageApi.js";
import { fn_Tr } from "@/workbench/lib/sessionCreate.js";

const props = defineProps({
  model: {},
  loading: {
    type: Boolean,
    default: false
  },
  error: {
    type: Boolean,
    default: false
  }
});
const value = fn_Tr(() => props.model?.review?.expiresAt);
const emit = defineEmits(['retry']);
const {
  t,
  locale
} = useI18n();
const computedValue = computed(() => fn_ype(props.model, value.value));
const computedValue2 = computed(() => {
  const capabilities = props.model?.capabilities;
  return ['vision', 'pdf', 'thinking', 'auto'].map(item => {
    const value2 = !computedValue.value || !capabilities ? null : item === 'thinking' ? capabilities.thinking.kind === 'unknown' ? null : capabilities.thinking.kind !== 'unsupported' : capabilities[item];
    return {
      key: item,
      status: value2 === true ? 'supported' : value2 === false ? 'unsupported' : 'unknown'
    };
  });
});
</script>

<template>
  <section
    class="wb-capabilities"
    :aria-label="t('workbench.usage.capabilitiesTitle')"
    data-testid="model-capabilities"
  >
    <p v-if="loading" role="status">{{ t('workbench.usage.loading') }}</p>
    <p v-else-if="error" role="alert">{{ t('workbench.usage.capabilitiesError') }} <button class="sh-btn" type="button" @click="emit('retry')">{{ t('workbench.usage.retry') }}</button></p>
    <template v-else-if="model">
      <h3>{{ model.label || model.id }}</h3>
      <p v-if="model.available === false">{{ t('workbench.usage.modelUnavailable') }}</p>
      <dl>
        <template v-for="item in computedValue2" :key="item.key">
          <dt>{{ t(`workbench.usage.feature.${item.key}`) }}</dt>
          <dd :data-testid="`capability-${item.key}`">{{ t(`workbench.usage.${item.status}`) }}</dd>
        </template>
      </dl>
      <p v-if="computedValue &amp;&amp; model.review">{{ t('workbench.usage.reviewSource') }}: {{ t(`workbench.usage.review.${model.review.source}`) }} · {{ model.review.revision }}</p>
      <p v-if="computedValue &amp;&amp; model.review">{{ t('workbench.usage.reviewedAt') }}: {{ fn_uc(model.review.reviewedAt, locale) }}</p>
      <p v-else>{{ t('workbench.usage.unreviewed') }}</p>
    </template>
    <p v-else>{{ t('workbench.usage.noModel') }}</p>
  </section>
</template>

<style scoped>
.wb-capabilities {
  color: var(--text-0);
  font-size: 13px;
  overflow-wrap: anywhere;
}

h3 {
  font-size: 14px;
  margin: 0 0 10px;
}

dl {
  display: grid;
  gap: 8px;
  grid-template-columns: minmax(0,1fr) minmax(0,1fr);
}

dd,
dt {
  margin: 0;
}

dd {
  text-align: end;
}

p {
  color: var(--text-2);
  line-height: 1.5;
}
</style>
