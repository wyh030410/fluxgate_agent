<script setup lang="ts">
import { ChevronRightIcon, GlobeIcon, ScrollTextIcon, SquareIcon } from "lucide-vue-next";
import { computed, ref, unref } from "vue";
import { useI18n } from "vue-i18n";
import WbButton from "@/shared/WbButton.vue";
import WbTooltip from "@/shared/WbTooltip.vue";
import WbBadge from "@/shared/WbBadge.vue";

const props = defineProps({
  server: {},
  sessionId: {},
  archived: {
    type: Boolean,
    default: false
  },
  browserAvailable: {
    type: Boolean,
    default: true
  },
  openServer: {
    type: [Function, null],
    default: null
  },
  stopServer: {
    type: [Function, null],
    default: null
  },
  fetchLogs: {
    type: [Function, null],
    default: null
  }
});
const emit = defineEmits(['open', 'stop']);
const {
  t
} = useI18n();
const loading = ref(false);
const loading2 = ref(false);
const state2 = ref('');
const ariaExpanded = ref(false);
const state3 = ref(false);
const state4 = ref('');
const state5 = ref([]);
const computedValue = computed(() => {
  if (props.server.name?.trim()) return props.server.name.trim();
  if (props.server.url) try {
    return new URL(props.server.url).host;
  } catch {
    return props.server.url;
  }
  return props.server.serverId;
});
const title = computed(() => props.server.url ? props.server.url : props.server.port ? `http://localhost:${props.server.port}` : '');
const computedValue2 = computed(() => {
  const preferredPort = props.server.preferredPort,
    port = props.server.port;
  return preferredPort && port && preferredPort !== port ? t('workbenchChat.preview.portMoved', {
    from: preferredPort,
    to: port
  }) : '';
});
const variant = computed(() => {
  switch (props.server.status) {
    case 'running':
      return 'success';
    case 'starting':
      return 'warning';
    case 'failed':
      return 'danger';
    default:
      return 'neutral';
  }
});
const computedValue3 = computed(() => t(`workbenchChat.preview.status.${props.server.status}`));
const computedValue4 = computed(() => {
  if (state2.value) return state2.value;
  const error = props.server.error;
  return error ? typeof error == 'string' ? error : typeof error == 'object' && 'message' in error && typeof error.message == 'string' ? error.message : '' : '';
});
const computedValue5 = computed(() => !!title.value && props.browserAvailable && props.server.status !== 'stopped' && props.server.status !== 'failed');
const computedValue6 = computed(() => (props.server.status === 'running' || props.server.status === 'starting') && !props.server.attached);
async function handleClick() {
  if (!(!computedValue5.value || loading.value || !title.value)) {
    loading.value = true;
    state2.value = '';
    try {
      emit('open', {
        sessionId: props.sessionId,
        url: title.value
      });
      if (props.openServer) {
        await props.openServer(title.value);
      }
    } catch (error) {
      state2.value = error instanceof Error && error.message ? error.message : t('workbenchChat.preview.actionFailed');
    } finally {
      loading.value = false;
    }
  }
}
async function handleClick2() {
  if (!(!computedValue6.value || props.archived || loading2.value)) {
    loading2.value = true;
    state2.value = '';
    try {
      emit('stop', {
        sessionId: props.sessionId,
        serverId: props.server.serverId
      });
      if (props.stopServer) {
        await props.stopServer(props.server.serverId);
      }
    } catch (error) {
      state2.value = error instanceof Error && error.message ? error.message : t('workbenchChat.preview.actionFailed');
    } finally {
      loading2.value = false;
    }
  }
}
async function handleClick3() {
  if (ariaExpanded.value = !ariaExpanded.value, !(!ariaExpanded.value || !props.fetchLogs)) {
    state3.value = true;
    state4.value = '';
    try {
      const logs = await props.fetchLogs(props.server.serverId);
      state5.value = (logs.lines ?? []).slice(-30).map(item => item.text);
    } catch (error) {
      state4.value = error instanceof Error && error.message ? error.message : t('workbenchChat.preview.actionFailed');
    } finally {
      state3.value = false;
    }
  }
}
</script>

<template>
  <section
    class="wb-preview-card"
    :data-status="server.status"
    :data-server-id="server.serverId"
    data-testid="workbench-preview-card"
  >
    <div class="wb-preview-card__top">
      <div class="wb-preview-card__main">
        <div class="wb-preview-card__title-row">
          <span class="wb-preview-card__dot" :class="`is-${server.status}`" aria-hidden="true" />
          <strong class="wb-preview-card__name" data-testid="workbench-preview-card-name">{{ computedValue }}</strong>
          <WbBadge :variant="variant" size="sm" data-testid="workbench-preview-card-status">{{ computedValue3 }}</WbBadge>
        </div>
        <div v-if="title || server.command" class="wb-preview-card__meta">
          <span
            v-if="title"
            class="wb-preview-card__url"
            :title="title"
            data-testid="workbench-preview-card-url"
          >{{ title }}</span>
          <span v-if="title &amp;&amp; server.command" class="wb-preview-card__sep" aria-hidden="true">·</span>
          <code
            v-if="server.command"
            class="wb-preview-card__cmd"
            :title="server.command"
            data-testid="workbench-preview-card-cmd"
          >{{ server.command }}</code>
        </div>
        <p v-if="computedValue2" class="wb-preview-card__note">{{ computedValue2 }}</p>
        <p v-if="server.attached &amp;&amp; server.status === 'running'" class="wb-preview-card__note">{{ t('workbenchChat.preview.attached') }}</p>
      </div>
      <div class="wb-preview-card__actions">
        <WbTooltip
          :text="browserAvailable ? t('workbenchChat.preview.openInBrowser') : t('workbenchChat.preview.browserUnavailable')"
        >
          <span class="wb-preview-card__action-wrap">
            <WbButton
              variant="outline"
              size="sm"
              :disabled="!computedValue5 || loading"
              :loading="loading"
              data-testid="workbench-preview-card-open"
              @click="handleClick"
            ><template #icon>
                <GlobeIcon :size="14" :stroke-width="1.75" aria-hidden="true" />
              </template> {{ t('workbenchChat.preview.openInBrowser') }}</WbButton>
          </span>
        </WbTooltip>
        <WbButton
          v-if="computedValue6"
          variant="ghost"
          size="sm"
          :disabled="archived || loading2"
          :loading="loading2"
          data-testid="workbench-preview-card-stop"
          @click="handleClick2"
        ><template #icon>
            <SquareIcon :size="12" :stroke-width="1.75" aria-hidden="true" />
          </template> {{ loading2 ? t('workbenchChat.preview.stopping') : t('workbenchChat.preview.stop') }}</WbButton>
        <WbButton
          v-if="fetchLogs || state5.length"
          variant="ghost"
          size="xs"
          :aria-expanded="ariaExpanded"
          data-testid="workbench-preview-card-logs-toggle"
          @click="handleClick3"
        ><template #icon>
            <ScrollTextIcon :size="13" :stroke-width="1.75" aria-hidden="true" />
          </template> {{ ariaExpanded ? t('workbenchChat.preview.hideLogs') : t('workbenchChat.preview.logs') }} <ChevronRightIcon
            class="wb-preview-card__chev"
            :class="{ 'is-open': ariaExpanded }"
            :size="12"
            :stroke-width="1.75"
            aria-hidden="true"
          /></WbButton>
      </div>
    </div>
    <p
      v-if="computedValue4"
      class="wb-preview-card__error"
      role="alert"
      data-testid="workbench-preview-card-error"
    >{{ computedValue4 }}</p>
    <div v-if="ariaExpanded" class="wb-preview-card__logs-wrap" data-testid="workbench-preview-card-logs">
      <p v-if="state3" class="wb-preview-card__note">{{ t('workbenchChat.transcript.loading') }}</p>
      <p v-else-if="state4" class="wb-preview-card__error" role="alert">{{ state4 }}</p>
      <pre v-else-if="state5.length" class="wb-preview-card__logs">{{ state5.join(`
`) }}</pre>
      <p v-else class="wb-preview-card__note">{{ t('workbenchChat.preview.noLogs') }}</p>
    </div>
  </section>
</template>

<style scoped>
.wb-preview-card {
  animation: wb-preview-in var(--wb-dur-normal,.2s) var(--wb-ease-out,ease-out);
  background: var(--wb-bg-surface);
  background-clip: padding-box;
  border: 1px solid var(--wb-border-control,var(--wb-border));
  border-radius: var(--wb-radius-lg,12px);
  box-shadow: var(--wb-shadow-xs);
  color: var(--wb-fg-1);
  font-size: var(--wb-text-sm,13px);
  max-width: 640px;
  padding: 12px 16px;
  position: relative;
}

.wb-preview-card:before {
  border-radius: inherit;
  box-shadow: var(--wb-rim);
  content: "";
  inset: 0;
  pointer-events: none;
  position: absolute;
}

.wb-preview-card__top {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  justify-content: space-between;
}

.wb-preview-card__main {
  flex: 1 1 220px;
  min-width: 0;
}

.wb-preview-card__title-row {
  align-items: center;
  display: flex;
  gap: 8px;
  min-width: 0;
}

.wb-preview-card__dot {
  background: var(--wb-fg-3);
  border-radius: 50%;
  flex: none;
  height: 7px;
  width: 7px;
}

.wb-preview-card__dot.is-running {
  background: var(--wb-success);
}

.wb-preview-card__dot.is-starting {
  background: var(--wb-warning);
}

.wb-preview-card__dot.is-failed {
  background: var(--wb-danger);
}

.wb-preview-card__name {
  color: var(--wb-fg-0);
  font-weight: 600;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-preview-card__meta {
  align-items: center;
  color: var(--wb-fg-2);
  display: flex;
  font-size: var(--wb-text-xs,12px);
  gap: 6px;
  margin-top: 3px;
  min-width: 0;
}

.wb-preview-card__url {
  font-family: var(--font-mono,ui-monospace,monospace);
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-preview-card__sep {
  color: var(--wb-fg-3);
  flex: none;
}

.wb-preview-card__cmd {
  background: transparent;
  color: var(--wb-fg-3);
  font-family: var(--font-mono,ui-monospace,monospace);
  font-size: var(--wb-text-xs,12px);
  min-width: 0;
  overflow: hidden;
  padding: 0;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-preview-card__actions {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.wb-preview-card__action-wrap {
  display: inline-flex;
}

.wb-preview-card__chev {
  transition: transform var(--wb-dur-fast,.15s) var(--wb-ease-out,ease-out);
}

.wb-preview-card__chev.is-open {
  transform: rotate(90deg);
}

.wb-preview-card__note {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs,12px);
  margin: 4px 0 0;
}

.wb-preview-card__error {
  color: var(--wb-danger-fg);
  font-size: var(--wb-text-xs,12px);
  margin: 6px 0 0;
}

.wb-preview-card__logs-wrap {
  border-top: 1px solid var(--wb-border);
  margin-top: 10px;
  padding-top: 8px;
}

.wb-preview-card__logs {
  background: var(--wb-code-bg,var(--wb-bg-subtle));
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-md,8px);
  color: var(--wb-code-fg,var(--wb-fg-1));
  font: 13px/1.5 var(--font-mono,ui-monospace,monospace);
  margin: 0;
  max-height: 160px;
  overflow: auto;
  overflow-wrap: anywhere;
  padding: 8px 10px;
  white-space: pre-wrap;
}

@keyframes wb-preview-in {
  0% {
    opacity: 0;
    transform: translateY(2px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

:global(html.lite) {
  animation: none;
  box-shadow: none;
}

@media (prefers-reduced-motion:reduce) {
  .wb-preview-card {
    animation: none;
  }
  .wb-preview-card__chev {
    transition: none;
  }
}
</style>
