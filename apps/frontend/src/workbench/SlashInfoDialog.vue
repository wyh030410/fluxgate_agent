<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import WbButton from "@/shared/WbButton.vue";
import WbDialog from "@/shared/WbDialog.vue";
import WbFrame from "@/shared/WbFrame.vue";
import { commandText } from "@/workbench/lib/commandText.js";

/** /help: the commands that can be used here; /status: what this session runs with. */
const props = defineProps({
  open: { type: Boolean, default: false },
  mode: { default: 'help' },
  commands: { default: () => [] },
  status: { default: () => [] }
});
const emit = defineEmits(['close', 'shortcuts']);
const { t, te } = useI18n();
const rows = computed(() => props.commands.map(item => ({ ...item, text: commandText(item, t, te) })));
</script>

<template>
  <WbDialog
    :open="open"
    size="md"
    :title="t(mode === 'help' ? 'wbCompose.help.title' : 'wbCompose.status.title')"
    :close-label="t('wbCompose.close')"
    :data-testid="`workbench-slash-${mode}`"
    @update:open="$event || emit('close')"
  >
    <div class="wb-slash-info">
      <template v-if="mode === 'help'">
        <p class="wb-slash-info__lead">{{ t('wbCompose.help.lead') }}</p>
        <WbFrame class="wb-slash-info__frame">
          <dl>
            <div v-for="item in rows" :key="item.name" :data-help-command="item.name">
              <dt>/{{ item.name }}</dt>
              <dd>
                {{ item.text }}
                <code v-if="item.argumentHint" :title="item.argumentHint">{{ item.argumentHint }}</code>
              </dd>
            </div>
          </dl>
        </WbFrame>
      </template>
      <WbFrame v-else class="wb-slash-info__frame">
        <dl>
          <div v-for="item in status" :key="item.label">
            <dt class="is-label">{{ item.label }}</dt>
            <dd class="is-value">{{ item.value }}</dd>
          </div>
        </dl>
      </WbFrame>
    </div>
    <template v-if="mode === 'help'" #footer>
      <WbButton variant="outline" size="sm" data-testid="workbench-help-shortcuts" @click="emit('shortcuts')">{{ t('wbCompose.help.shortcuts') }}</WbButton>
    </template>
  </WbDialog>
</template>

<style scoped>
.wb-slash-info {
  display: grid;
  gap: 10px;
  min-width: 0;
}

.wb-slash-info__lead {
  color: var(--wb-fg-2);
  font-size: var(--wb-text-sm);
  line-height: 1.5;
  margin: 0;
}

.wb-slash-info dl {
  margin: 0;
}

.wb-slash-info dl > div {
  align-items: baseline;
  display: grid;
  gap: 12px;
  grid-template-columns: minmax(0,2fr) minmax(0,3fr);
  padding: 7px 12px;
}

.wb-slash-info dl > div + div {
  border-top: 1px solid var(--wb-border);
}

.wb-slash-info dt {
  color: var(--wb-fg-0);
  font-family: var(--font-mono,ui-monospace,monospace);
  font-size: var(--wb-text-xs);
  overflow-wrap: anywhere;
}

.wb-slash-info dd code {
  color: var(--wb-fg-3);
  display: block;
  font-family: var(--font-mono,ui-monospace,monospace);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-slash-info dt.is-label {
  color: var(--wb-fg-2);
  font-family: inherit;
}

.wb-slash-info dd {
  color: var(--wb-fg-2);
  font-size: var(--wb-text-xs);
  line-height: 1.45;
  margin: 0;
  min-width: 0;
}

.wb-slash-info dd.is-value {
  color: var(--wb-fg-0);
  overflow-wrap: anywhere;
  user-select: text;
}
</style>
