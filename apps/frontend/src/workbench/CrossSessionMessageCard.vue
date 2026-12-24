<script setup lang="ts">
import { ChevronRightIcon } from "lucide-vue-next";
import { computed, ref, unref } from "vue";
import { Translation, useI18n } from "vue-i18n";
import WbButton from "@/shared/WbButton.vue";
import WbTooltip from "@/shared/WbTooltip.vue";
import WbBadge from "@/shared/WbBadge.vue";
import WbCollapsible from "@/shared/WbCollapsible.vue";

const props = defineProps({
  message: {},
  busy: {}
});
const emit = defineEmits(['release', 'discard', 'open']);
const {
  t
} = useI18n();
const open = ref(false);
const computedValue = computed(() => props.message.direction === 'outbound');
const text = computed(() => t(props.message.label.key, props.message.label.params ?? {}));
function fn(arg) {
  const value = arg.params?.n;
  return typeof value == 'number' ? t(arg.key, arg.params ?? {}, value) : t(arg.key, arg.params ?? {});
}
</script>

<template>
  <article
    class="orch-msg"
    :class="[`orch-msg--${message.direction}`, `orch-msg--${message.kind}`, { 'is-open': computedValue &amp;&amp; open }]"
    :data-kind="message.kind"
    :data-direction="message.direction"
    data-testid="workbench-cross-session-card"
  >
    <WbCollapsible v-if="computedValue" v-model:open="open" class="orch-msg__collapse">
      <template #trigger="{ open: open2, toggle, panelId }">
        <div class="orch-msg__bar">
          <button
            type="button"
            class="orch-msg__toggle"
            :aria-label="text"
            :aria-expanded="open2"
            :aria-controls="open2 ? panelId : undefined"
            data-testid="workbench-cross-session-toggle"
            @click="toggle"
          >
            <ChevronRightIcon class="orch-msg__chevron" :size="14" :stroke-width="1.75" aria-hidden="true" />
            <span class="orch-dot" :class="`orch-dot--${message.dot}`" aria-hidden="true" />
          </button>
          <WbTooltip :text="text">
            <Translation :keypath="message.label.key" tag="span" class="orch-msg__summary" scope="global">
              <template #title>
                <a
                  class="orch-msg__peer"
                  :href="message.peer.href"
                  data-testid="workbench-cross-session-open"
                  @click.prevent="emit('open', message.peer.id)"
                >{{ message.peer.title }}</a>
              </template>
            </Translation>
          </WbTooltip>
          <span class="orch-msg__meta">· {{ message.duration || t(message.status.key) }}</span>
        </div>
      </template>
      <div v-if="open" class="orch-msg__details" data-testid="workbench-cross-session-details">
        <template v-if="message.reportDetail">
          <div class="orch-msg__facts" data-testid="workbench-cross-session-facts">
            <WbBadge
              v-for="fact in message.reportDetail.facts"
              :key="fact.kind"
              variant="secondary"
              class="orch-msg__fact"
              :data-fact="fact.kind"
            >
              <span class="orch-msg__fact-label">{{ t(fact.label.key, fact.label.params ?? {}) }}:</span>
              <span>{{ fn(fact.value) }}</span>
              <span v-if="fact.detail" class="orch-msg__fact-detail">· {{ fact.detail }}</span>
            </WbBadge>
          </div>
          <div v-if="message.reportDetail.excerpt" class="orch-msg__excerpt-wrap">
            <p class="orch-msg__excerpt-label">{{ t('workbench.orch.report.label.excerpt') }}</p>
            <blockquote class="orch-msg__excerpt" data-testid="workbench-cross-session-excerpt">{{ message.reportDetail.excerpt }}</blockquote>
          </div>
          <p
            v-else-if="message.reportDetail.excerptOmitted"
            class="orch-msg__muted"
            data-testid="workbench-cross-session-excerpt-omitted"
          >{{ t('workbench.orch.report.excerptOmitted') }}</p>
        </template>
        <template v-else>
          <blockquote v-if="message.body" class="orch-msg__body">{{ message.body }}</blockquote>
          <p v-else-if="message.kind === 'report'" class="orch-msg__muted">{{ t('workbench.orch.report.noExcerpt') }}</p>
          <p v-else class="orch-msg__muted">{{ t('workbench.orch.msg.refusedBody') }}</p>
        </template>
        <p v-if="message.reason" class="orch-msg__reason">{{ t(message.reason.key) }}</p>
      </div>
    </WbCollapsible>
    <template v-else>
      <div class="orch-msg__bar">
        <div class="orch-msg__row" data-testid="workbench-cross-session-row">
          <span class="orch-dot" :class="`orch-dot--${message.dot}`" aria-hidden="true" />
          <WbTooltip :text="text">
            <Translation :keypath="message.label.key" tag="span" class="orch-msg__summary" scope="global">
              <template #title>
                <a
                  class="orch-msg__peer"
                  :href="message.peer.href"
                  data-testid="workbench-cross-session-open"
                  @click.prevent="emit('open', message.peer.id)"
                >{{ message.peer.title }}</a>
              </template>
            </Translation>
          </WbTooltip>
          <span v-if="message.duration" class="orch-msg__meta" data-testid="workbench-cross-session-duration">· {{ message.duration }}</span>
          <span v-else-if="message.status.key !== 'workbench.orch.msg.status.delivered'" class="orch-msg__meta">· {{ t(message.status.key) }}</span>
        </div>
      </div>
      <p v-if="message.reason" class="orch-msg__reason orch-msg__reason--inline">{{ t(message.reason.key) }}</p>
    </template>
    <div v-if="message.actions.release || message.actions.discard" class="orch-msg__actions">
      <WbButton
        v-if="message.actions.release"
        variant="default"
        size="sm"
        :disabled="busy?.has(`release:${message.id}`)"
        :loading="busy?.has(`release:${message.id}`)"
        @click="emit('release', message.id)"
      >{{ t('workbench.orch.msg.actions.release') }}</WbButton>
      <WbButton
        v-if="message.actions.discard"
        variant="secondary"
        size="sm"
        :disabled="busy?.has(`discard:${message.id}`)"
        @click="emit('discard', message.id)"
      >{{ t('workbench.orch.msg.actions.discard') }}</WbButton>
    </div>
  </article>
</template>

<style scoped>
.orch-msg {
  animation: orch-in var(--wb-dur-normal,.2s) var(--wb-ease-out);
  background: var(--wb-bg-surface);
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-md,10px);
  color: var(--wb-fg-1);
  font-size: var(--wb-text-sm,13px);
  min-width: 0;
  padding: 6px 10px;
}

.orch-msg__collapse {
  width: 100%;
}

.orch-msg__bar,
.orch-msg__row {
  align-items: center;
  display: flex;
  gap: 8px;
  min-width: 0;
}

.orch-msg__row {
  flex: 1 1 auto;
  min-height: 26px;
}

.orch-msg__toggle {
  align-items: center;
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-sm,6px);
  color: var(--wb-fg-1);
  cursor: pointer;
  display: flex;
  flex: none;
  font: inherit;
  gap: 6px;
  margin-left: -4px;
  min-height: 26px;
  min-width: 0;
  padding: 2px 4px;
  text-align: left;
  transition: background-color var(--wb-dur-fast,.15s) var(--wb-ease-out),color var(--wb-dur-fast,.15s) var(--wb-ease-out);
}

.orch-msg__toggle:hover {
  background: var(--wb-bg-hover);
  color: var(--wb-fg-0);
}

.orch-msg__peer:focus-visible,
.orch-msg__toggle:focus-visible {
  box-shadow: var(--wb-ring);
  outline: none;
}

.orch-msg__chevron {
  color: var(--wb-fg-3);
  flex: none;
  transition: transform var(--wb-dur-fast,.15s) var(--wb-ease-out);
}

.orch-msg.is-open .orch-msg__chevron {
  transform: rotate(90deg);
}

.orch-msg__summary {
  color: var(--wb-fg-0);
  font-weight: 500;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.orch-msg__meta {
  color: var(--wb-fg-2);
  flex: none;
  font-size: var(--wb-text-xs,12px);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.orch-msg__peer {
  border-radius: var(--wb-radius-sm,6px);
  color: var(--wb-info-fg);
  cursor: pointer;
  font: inherit;
  padding: 0;
  text-decoration: underline;
  transition: background-color var(--wb-dur-fast,.15s) var(--wb-ease-out),color var(--wb-dur-fast,.15s) var(--wb-ease-out);
  white-space: nowrap;
}

.orch-msg__peer:hover {
  background: var(--wb-bg-hover);
  color: var(--wb-info);
  text-decoration: underline;
  text-underline-offset: 2px;
}

.orch-msg__details {
  border-top: 1px solid var(--wb-border);
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 6px;
  padding-top: 8px;
}

.orch-msg__facts {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.orch-msg__fact {
  font-weight: 500;
  gap: 4px;
}

.orch-msg__fact-label {
  color: var(--wb-fg-3);
  font-weight: 400;
}

.orch-msg__fact-detail {
  color: var(--wb-fg-2);
  font-weight: 400;
}

.orch-msg__excerpt-wrap {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.orch-msg__excerpt-label {
  color: var(--wb-fg-2);
  font-size: var(--wb-text-xs,12px);
  margin: 0;
}

.orch-msg__body,
.orch-msg__excerpt {
  background: var(--wb-bg-subtle);
  border-left: 2px solid var(--wb-border-control);
  border-radius: 0 var(--wb-radius-sm,6px) var(--wb-radius-sm,6px) 0;
  color: var(--wb-fg-1);
  font-size: var(--wb-text-sm,13px);
  line-height: 1.55;
  margin: 0;
  max-height: 18em;
  overflow: auto;
  overflow-wrap: anywhere;
  padding: 8px 12px;
  white-space: pre-wrap;
}

.orch-msg__muted {
  color: var(--wb-fg-2);
  font-size: 12.5px;
  margin: 0;
}

.orch-msg__reason {
  color: var(--wb-fg-2);
  font-size: var(--wb-text-xs,12px);
  margin: 6px 0 0;
}

.orch-msg__reason--inline {
  padding-left: 20px;
}

.orch-msg__actions {
  display: flex;
  gap: 6px;
  margin-top: 8px;
  padding-left: 20px;
}

.orch-dot {
  background: var(--wb-fg-3);
  border-radius: 50%;
  flex: none;
  height: 7px;
  width: 7px;
}

.orch-dot--running {
  background: var(--wb-info);
}

.orch-dot--waiting {
  background: var(--wb-warning);
}

.orch-dot--error {
  background: var(--wb-danger);
}

.orch-dot--done {
  background: var(--wb-success);
}

@keyframes orch-in {
  0% {
    opacity: 0;
    transform: translateY(3px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

@media (prefers-reduced-motion:reduce) {
  .orch-msg {
    animation: none;
  }
  .orch-msg__chevron,
  .orch-msg__peer,
  .orch-msg__toggle {
    transition: none;
  }
}
</style>
