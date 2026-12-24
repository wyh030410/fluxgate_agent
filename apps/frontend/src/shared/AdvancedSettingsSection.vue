<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { useI18n } from "vue-i18n";
import { request } from "@/shared/lib/api.js";
import WbAlert from "@/shared/WbAlert.vue";
import WbButton from "@/shared/WbButton.vue";
import WbFrame from "@/shared/WbFrame.vue";
import WbTextarea from "@/shared/WbTextarea.vue";

/** Keys of Claude Code's settings.json, as text. The backend says which are allowed and why another one is not. */
const { t } = useI18n();
const path = '/workbench/settings-behaviors/advanced';
const text = ref('');
const stored = ref(null);
const keys = ref([]);
const problems = ref([]);
const note = ref(null);
const busy = ref(false);
const changed = computed(() => stored.value !== null && text.value !== stored.value);
const example = '{\n  "language": "chinese"\n}';
function take(data) {
  text.value = stored.value = data.text;
  keys.value = data.keys;
}
async function load() {
  note.value = null;
  try {
    take(await request('GET', path));
  } catch {
    note.value = { error: t('workbenchAdvanced.loadFailed'), retry: true };
  }
}
async function save() {
  busy.value = true;
  note.value = null;
  problems.value = [];
  try {
    const result = await request('POST', path, { text: text.value });
    if (result.saved) {
      take(result);
      note.value = { text: t('workbenchAdvanced.saved') };
    } else if (result.syntax) note.value = { error: result.line ? t('workbenchAdvanced.syntaxLine', { n: result.line }) : t('workbenchAdvanced.syntax') };
    else problems.value = result.problems;
  } catch {
    note.value = { error: t('workbenchAdvanced.failed') };
  } finally {
    busy.value = false;
  }
}
function edited() {
  note.value = null;
  problems.value = [];
}
onMounted(load);
</script>

<template>
  <WbFrame :title="t('workbenchAdvanced.title')" panel-padding="none">
    <div class="wb-advanced" data-testid="wb-advanced">
      <p class="wb-advanced-text">{{ t('workbenchAdvanced.desc') }}</p>
      <WbTextarea
        v-model="text"
        class="wb-advanced-input"
        rows="6"
        spellcheck="false"
        data-testid="wb-advanced-input"
        :disabled="stored === null"
        :placeholder="example"
        :aria-label="t('workbenchAdvanced.title')"
        @update:modelValue="edited"
      />
      <WbAlert v-if="problems.length" variant="danger" data-testid="wb-advanced-problems" :title="t('workbenchAdvanced.refused')">
        <ul class="wb-advanced-list">
          <li v-for="problem in problems" :key="problem.key"><code>{{ problem.key }}</code> {{ t(`workbenchAdvanced.reason.${problem.reason}`, { form: problem.form ?? '' }) }}</li>
        </ul>
      </WbAlert>
      <WbAlert v-if="note?.error" variant="danger" data-testid="wb-advanced-error" :description="note.error">
        <template v-if="note.retry" #action>
          <WbButton variant="outline" size="sm" @click="load">{{ t('workbench.ext.mcp.retry') }}</WbButton>
        </template>
      </WbAlert>
      <div class="wb-advanced-foot">
        <WbButton variant="default" size="sm" data-testid="wb-advanced-save" :loading="busy" :disabled="busy || !changed" @click="save">{{ t('workbenchAdvanced.save') }}</WbButton>
        <WbButton v-if="changed" variant="ghost" size="sm" :disabled="busy" @click="text = stored; edited()">{{ t('workbenchAdvanced.undo') }}</WbButton>
        <span v-if="note?.text" class="wb-advanced-text" role="status" data-testid="wb-advanced-saved">{{ note.text }}</span>
      </div>
      <details v-if="keys.length" class="wb-advanced-keys" data-testid="wb-advanced-keys">
        <summary>{{ t('workbenchAdvanced.keys') }}</summary>
        <dl>
          <template v-for="item in keys" :key="item.key">
            <dt><code>{{ item.key }}</code></dt>
            <dd>{{ t(`workbenchAdvanced.about.${item.key}`) }} <code class="wb-advanced-form">{{ item.form }}</code></dd>
          </template>
        </dl>
      </details>
    </div>
  </WbFrame>
</template>

<style scoped>
.wb-advanced {
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 0;
  padding: 14px 16px;
}

.wb-advanced-text {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-sm);
  line-height: 1.5;
  margin: 0;
}

.wb-advanced code,
.wb-advanced-input {
  font-family: var(--wb-font-mono, monospace);
}

.wb-advanced code {
  color: var(--wb-fg-1);
  font-size: var(--wb-text-xs);
  overflow-wrap: anywhere;
}

.wb-advanced-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
  list-style: none;
  margin: 0;
  padding: 0;
}

.wb-advanced-foot {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.wb-advanced-keys {
  color: var(--wb-fg-2);
  font-size: var(--wb-text-sm);
}

.wb-advanced-keys summary {
  cursor: pointer;
}

.wb-advanced-keys dl {
  display: grid;
  gap: 6px 16px;
  grid-template-columns: minmax(0, max-content) minmax(0, 1fr);
  margin: 10px 0 0;
}

.wb-advanced-keys dd {
  color: var(--wb-fg-3);
  margin: 0;
}

.wb-advanced code.wb-advanced-form {
  color: var(--wb-fg-3);
}

@media (max-width: 720px) {
  .wb-advanced-keys dl {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
