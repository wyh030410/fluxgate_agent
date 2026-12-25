<script setup lang="ts">
import { ExternalLinkIcon } from "lucide-vue-next";
import { computed, inject, onBeforeUnmount, ref, useId, watch } from "vue";
import { useI18n } from "vue-i18n";
import WbBadge from "@/shared/WbBadge.vue";
import WbButton from "@/shared/WbButton.vue";
import WbCheckbox from "@/shared/WbCheckbox.vue";
import WbField from "@/shared/WbField.vue";
import WbInput from "@/shared/WbInput.vue";
import WbSelect from "@/shared/WbSelect.vue";
import { openInBrowser } from "@/shared/lib/mcpSignIn.js";
import { fn_planErrorAlreadyResolved } from "@/shared/lib/planErrors.js";
import { APPROVAL_DOCK } from "@/workbench/lib/approvalDock.js";
import { chosen, fieldProblem, inputType, startAnswers } from "@/workbench/lib/elicitation.js";
import WbActionCard from "@/workbench/WbActionCard.vue";

const props = defineProps({
  item: {},
  sessionId: {},
  submit: {
    type: [Function, null],
    default: null
  }
});
const { t } = useI18n();
const titleId = `wb-ask-${useId()}`;
const dock = inject(APPROVAL_DOCK, null);
const input = computed(() => props.item.input ?? {});
const fields = computed(() => input.value.fields ?? []);
const isUrl = computed(() => input.value.mode === 'url');
const host = computed(() => {
  try {
    return new URL(input.value.url).host;
  } catch {
    return '';
  }
});
const answers = ref(startAnswers(fields.value));
const touched = ref(new Set());
const busy = ref(null);
const error = ref(null);
const settled = ref(null);
const status = computed(() => props.item.status === 'pending' ? settled.value ?? 'pending' : props.item.status);
const needsInput = computed(() => status.value === 'pending');
const problems = computed(() => Object.fromEntries(fields.value.map(field => [field.name, fieldProblem(field, answers.value[field.name] ?? '')])));
const ready = computed(() => fields.value.every(field => !problems.value[field.name]));
const errorOf = field => {
  const problem = touched.value.has(field.name) ? problems.value[field.name] : null;
  return problem ? t(`workbenchMcp.ask.problem.${problem.code}`, { min: problem.min, max: problem.max }) : undefined;
};
const touch = name => { touched.value = new Set([...touched.value, name]); };
function set(field, value) {
  answers.value = { ...answers.value, [field.name]: String(value ?? '') };
}
function pick(field, value, on) {
  const list = chosen(answers.value[field.name]).filter(item => item !== value);
  set(field, JSON.stringify(on ? [...list, value] : list));
  touch(field.name);
}
const given = computed(() => {
  const values = props.item.answers ?? (status.value === 'allowed' ? answers.value : null);
  return values ? fields.value.map(field => {
    const raw = values[field.name] ?? '',
      label = value => field.options.find(option => option.value === value)?.label ?? value;
    return {
      name: field.name,
      title: field.title,
      text: field.type === 'boolean' ? raw && t(`workbenchMcp.ask.${raw === 'true' ? 'yes' : 'no'}`) : field.type === 'choices' ? chosen(raw).map(label).join(', ') : label(raw)
    };
  }).filter(row => row.text) : [];
});

let release = null;
watch(() => !!(dock && needsInput.value), on => {
  if (on && !release) release = dock.claimPager();
  else if (!on) release = (release?.(), null);
}, { immediate: true });
onBeforeUnmount(() => release?.());

async function send(decision, more) {
  if (busy.value || !props.submit) return;
  busy.value = decision;
  error.value = null;
  try {
    const result = await props.submit({ type: 'permission.respond', sessionId: props.sessionId, requestId: props.item.id, decision, ...more });
    if (result.ok) settled.value = decision === 'allow' ? 'allowed' : 'denied';
    else error.value = result.error?.hint === 'elicitation_invalid' ? 'workbenchMcp.ask.invalid' : fn_planErrorAlreadyResolved(result.error?.code ?? 'INTERNAL');
  } catch {
    error.value = fn_planErrorAlreadyResolved('INTERNAL');
  } finally {
    busy.value = null;
  }
}
async function accept() {
  touched.value = new Set(fields.value.map(field => field.name));
  if (!ready.value) return;
  if (isUrl.value) await openInBrowser(input.value.url);
  await send('allow', { scope: 'once', ...(isUrl.value ? {} : { answers: answers.value }) });
}
</script>

<template>
  <WbActionCard
    size="half"
    :icon="isUrl ? 'web' : 'form'"
    :tone="needsInput ? null : status === 'allowed' ? 'done' : 'off'"
    :needs-input="needsInput"
    :pager="needsInput && dock ? dock.pager.value : null"
    prev-test-id="workbench-approval-dock-prev"
    next-test-id="workbench-approval-dock-next"
    counter-test-id="workbench-approval-dock-counter"
    role="group"
    :aria-labelledby="titleId"
    :aria-busy="!!busy"
    :data-request-id="item.id"
    @prev="dock?.prev()"
    @next="dock?.next()"
  >
    <template #header>
      <div class="wb-ask__head">
        <p :id="titleId" class="wb-ask__title">{{ t(isUrl ? 'workbenchMcp.ask.titleUrl' : 'workbenchMcp.ask.title', { name: input.serverName }) }}</p>
        <WbBadge variant="outline" size="sm">MCP</WbBadge>
      </div>
    </template>
    <template #body>
      <div class="wb-ask__body">
        <p v-if="input.message" class="wb-ask__message">{{ input.message }}</p>
        <template v-if="isUrl">
          <p class="wb-ask__note">{{ t('workbenchMcp.ask.urlNote', { host }) }}</p>
          <code class="wb-ask__url">{{ input.url }}</code>
        </template>
        <form v-else-if="needsInput" class="wb-ask__form" @submit.prevent="accept">
          <button type="submit" hidden="" />
          <div v-for="field in fields" :key="field.name" class="wb-ask__field" :data-ask-field="field.name">
            <div v-if="field.type === 'boolean'" class="wb-ask__check">
              <WbCheckbox
                :model-value="answers[field.name] === 'true'"
                :disabled="!!busy"
                :aria-label="field.title"
                @update:model-value="set(field, $event === true)"
              />
              <span>
                <span class="wb-ask__label">{{ field.title }}</span>
                <span v-if="field.description" class="wb-ask__note">{{ field.description }}</span>
              </span>
            </div>
            <WbField
              v-else
              :label="field.title"
              :description="errorOf(field) ? undefined : field.description ?? undefined"
              :error="errorOf(field)"
              :required="field.required"
            >
              <WbSelect
                v-if="field.type === 'choice'"
                :model-value="answers[field.name] || undefined"
                :options="field.options"
                :placeholder="t('workbenchMcp.ask.choose')"
                :disabled="!!busy"
                :aria-label="field.title"
                @update:model-value="set(field, $event)"
              />
              <div v-else-if="field.type === 'choices'" class="wb-ask__choices">
                <div v-for="option in field.options" :key="option.value" class="wb-ask__check">
                  <WbCheckbox
                    :model-value="chosen(answers[field.name]).includes(option.value)"
                    :disabled="!!busy"
                    :aria-label="option.label"
                    @update:model-value="pick(field, option.value, $event === true)"
                  />
                  <span class="wb-ask__label">{{ option.label }}</span>
                </div>
              </div>
              <WbInput
                v-else
                :model-value="answers[field.name]"
                :type="inputType(field)"
                :step="field.type === 'number' ? 'any' : undefined"
                :invalid="!!errorOf(field)"
                :disabled="!!busy"
                autocomplete="off"
                @update:model-value="set(field, $event)"
                @change="touch(field.name)"
              />
            </WbField>
          </div>
        </form>
        <dl v-if="!needsInput && given.length" class="wb-ask__given">
          <template v-for="row in given" :key="row.name">
            <dt>{{ row.title }}</dt>
            <dd>{{ row.text }}</dd>
          </template>
        </dl>
        <p v-if="!needsInput" class="wb-ask__note" role="status">{{ t(`workbenchMcp.ask.${status === 'allowed' ? isUrl ? 'opened' : 'sent' : status === 'denied' ? 'declined' : 'cancelled'}`) }}</p>
        <p v-if="needsInput && error" class="wb-ask__error" role="alert">{{ t(error) }}</p>
      </div>
    </template>
    <template v-if="needsInput" #footer-right>
      <WbButton variant="secondary" size="md" data-action="decline" :loading="busy === 'deny'" :disabled="!!busy" @click="send('deny')">{{ t('workbenchMcp.ask.decline') }}</WbButton>
      <WbButton variant="default" size="md" data-action="submit" :loading="busy === 'allow'" :disabled="!!busy" @click="accept">
        <ExternalLinkIcon v-if="isUrl" :size="14" :stroke-width="1.75" />
        <span>{{ t(isUrl ? 'workbenchMcp.ask.open' : 'workbenchMcp.ask.send') }}</span>
      </WbButton>
    </template>
  </WbActionCard>
</template>

<style scoped>
.wb-ask__head {
  align-items: center;
  display: flex;
  gap: 8px;
  min-width: 0;
}

.wb-ask__title {
  color: var(--wb-fg-0);
  font-size: var(--wb-text-sm);
  line-height: 1.55;
  margin: 0;
  overflow-wrap: anywhere;
}

.wb-ask__body,
.wb-ask__form {
  display: grid;
  gap: 12px;
  min-width: 0;
}

.wb-ask__message {
  color: var(--wb-fg-1);
  font-size: var(--wb-text-sm);
  line-height: 1.55;
  margin: 0;
  overflow-wrap: anywhere;
  white-space: pre-wrap;
}

.wb-ask__note {
  color: var(--wb-fg-3);
  display: block;
  font-size: var(--wb-text-xs);
  line-height: 1.5;
  margin: 0;
}

.wb-ask__url {
  color: var(--wb-fg-1);
  font-family: var(--wb-font-mono);
  font-size: var(--wb-text-xs);
  overflow-wrap: anywhere;
}

.wb-ask__check {
  align-items: center;
  display: flex;
  gap: 8px;
}

.wb-ask__choices {
  display: grid;
  gap: 6px;
}

.wb-ask__label {
  color: var(--wb-fg-1);
  font-size: var(--wb-text-sm);
  line-height: 1.4;
}

.wb-ask__given {
  display: grid;
  font-size: var(--wb-text-sm);
  gap: 4px 12px;
  grid-template-columns: max-content minmax(0, 1fr);
  margin: 0;
}

.wb-ask__given dt {
  color: var(--wb-fg-3);
}

.wb-ask__given dd {
  color: var(--wb-fg-1);
  margin: 0;
  overflow-wrap: anywhere;
}

.wb-ask__error {
  color: var(--wb-danger-fg);
  font-size: var(--wb-text-xs);
  margin: 0;
}
</style>
