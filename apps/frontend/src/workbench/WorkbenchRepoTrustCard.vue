<script setup lang="ts">
import { ShieldAlertIcon } from "lucide-vue-next";
import { unref, useId } from "vue";
import { useI18n } from "vue-i18n";
import WbButton from "@/shared/WbButton.vue";
import WbFrame from "@/shared/WbFrame.vue";
import WbAlert from "@/shared/WbAlert.vue";
import WbBadge from "@/shared/WbBadge.vue";

defineProps({
  state: {},
  busy: {
    type: Boolean,
    default: false
  },
  error: {
    default: null
  },
  done: {
    type: Boolean,
    default: false
  }
});
const emit = defineEmits(['trust', 'dismiss']);
const {
  t
} = useI18n();
const ariaLabelledby = `wb-trust-title-${useId()}`;
</script>

<template>
  <WbFrame
    class="wb-trust"
    panel-padding="md"
    role="region"
    :aria-labelledby="ariaLabelledby"
    data-testid="workbench-repo-trust"
  >
    <header class="wb-trust__head">
      <ShieldAlertIcon :size="16" :stroke-width="1.75" aria-hidden="true" />
      <h3 :id="ariaLabelledby">{{ t('workbenchW3.trust.title') }}</h3>
    </header>
    <template v-if="!done">
      <p class="wb-trust__body">{{ t('workbenchW3.trust.body') }}</p>
      <div v-if="state.findings.length" class="wb-trust__findings">
        <p class="wb-trust__label">{{ t('workbenchW3.trust.findings') }}</p>
        <ul>
          <li v-for="finding in state.findings" :key="finding.key" data-testid="workbench-repo-trust-finding">
            <WbBadge variant="neutral" size="sm" class="wb-trust__kind">{{ t(`workbenchW3.trust.kind.${finding.kind}`) }}</WbBadge>
            <code>{{ finding.key }}<template v-if="finding.value"> = {{ finding.value }}</template></code>
          </li>
        </ul>
      </div>
      <WbAlert v-if="error" variant="danger" compact="">{{ t('workbenchW3.trust.failed', { reason: error }) }}</WbAlert>
      <footer class="wb-trust__actions">
        <WbButton
          variant="ghost"
          size="sm"
          :disabled="busy"
          data-testid="workbench-repo-trust-dismiss"
          @click="emit('dismiss')"
        >{{ t('workbenchW3.trust.keep') }}</WbButton>
        <WbButton
          variant="default"
          size="sm"
          :loading="busy"
          :disabled="busy"
          data-testid="workbench-repo-trust-accept"
          @click="emit('trust')"
        >{{ t('workbenchW3.trust.trust') }}</WbButton>
      </footer>
    </template>
    <p v-else class="wb-trust__body" role="status">{{ t('workbenchW3.trust.trusted') }}</p>
  </WbFrame>
</template>

<style scoped>
.wb-trust {
  animation: wb-trust-in var(--wb-dur-fast) var(--wb-ease-out);
  background: var(--wb-bg-surface);
  border-color: var(--wb-warning-border);
  box-sizing: border-box;
  color: var(--wb-fg-1);
  display: grid;
  gap: 10px;
  margin: 10px auto 0;
  width: min(880px,calc(100% - 32px));
}

.wb-trust__head {
  align-items: center;
  color: var(--wb-warning-fg);
  display: flex;
  gap: 8px;
}

.wb-trust__head h3 {
  color: var(--wb-fg-0);
  font-size: var(--wb-text-base);
  font-weight: 600;
  line-height: 1.45;
  margin: 0;
}

.wb-trust__body {
  color: var(--wb-fg-2);
  font-size: var(--wb-text-sm);
  line-height: 1.55;
  margin: 0;
}

.wb-trust__label {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
  margin: 0 0 6px;
}

.wb-trust__findings ul {
  display: grid;
  gap: 6px;
  list-style: none;
  margin: 0;
  max-height: min(200px, 22vh);
  overflow-y: auto;
  padding: 0;
}

.wb-trust__findings li {
  align-items: baseline;
  display: flex;
  gap: 8px;
  min-width: 0;
}

.wb-trust__kind {
  flex-shrink: 0;
}

.wb-trust__findings code {
  color: var(--wb-fg-1);
  font-family: var(--wb-font-mono);
  font-size: var(--wb-text-xs);
  line-height: 1.5;
  min-width: 0;
  overflow-wrap: anywhere;
}

.wb-trust__actions {
  display: flex;
  gap: 8px;
  justify-content: flex-end;
}

@keyframes wb-trust-in {
  0% {
    opacity: 0;
    transform: translateY(-3px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

@media (prefers-reduced-motion:reduce) {
  .wb-trust {
    animation: none !important;
  }
}
</style>
