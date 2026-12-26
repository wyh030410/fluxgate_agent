<script setup lang="ts">
import { PlusIcon, SettingsIcon } from "lucide-vue-next";
import { computed, onMounted, ref, unref, useId } from "vue";
import { useI18n } from "vue-i18n";
import { SelectGroup, SelectItem, SelectItemIndicator, SelectItemText, SelectLabel, SelectSeparator } from "@/vendor/reka-ui.js";
import WbBlocked from "@/shared/WbBlocked.vue";
import WbButton from "@/shared/WbButton.vue";
import WbTooltip from "@/shared/WbTooltip.vue";
import WbInput from "@/shared/WbInput.vue";
import WbTextarea from "@/shared/WbTextarea.vue";
import WbSelect from "@/shared/WbSelect.vue";
import WbCollapsible from "@/shared/WbCollapsible.vue";
import WbCheckbox from "@/shared/WbCheckbox.vue";
import { const_sessionAddDirectory } from "@/workbench-api/lib/workbenchApi.js";

const props = defineProps({
  modelValue: {
    default: null
  },
  client: {
    default: () => const_sessionAddDirectory
  },
  runners: {
    default: () => []
  },
  runner: {
    default: null
  }
});
const emit = defineEmits(['update:modelValue', 'select', 'update:runner']);
const {
  t,
  te
} = useI18n();
const fn = arg => t(`workbench.env.${arg}`);
const saved = ref([]);
const localKeys = ref([]);
const localRevision = ref(0);
const state2 = ref(null);
const state3 = ref(null);
const state4 = ref('');
const disabled = ref(false);
const state5 = ref(false);
const state6 = ref(null);
const open = ref(false);
const open2 = ref(false);
const ariaLabelledby = useId();
const id = useId();
const id2 = useId();
// What an environment still needs before it can be saved.
const blocked = computed(() => state2.value !== 'local' && state3.value && (!state3.value.name.trim() || !state3.value.folders.length) ? fn('blocked') : '');
const computedValue = computed(() => saved.value.find(item => item.id === props.modelValue) ?? null);
const computedValue2 = computed(() => computedValue.value?.name ?? (props.runners.length ? props.runners.find(runner2 => runner2.value === props.runner)?.label ?? props.runners[0]?.label ?? fn('machine') : fn('machine')));
const modelValue2 = computed(() => computedValue.value ? `saved:${computedValue.value.id}` : props.runners.length ? `runner:${props.runner ?? props.runners[0]?.value ?? 'local'}` : 'machine');
function select(arg) {
  state6.value = null;
  open.value = false;
  emit('update:modelValue', arg);
  emit('select', saved.value.find(item => item.id === arg) ?? null);
}
function fn2(arg) {
  open2.value = false;
  if (arg !== (props.modelValue ?? null)) {
    select(arg);
  }
}
function fn3(arg) {
  open2.value = false;
  if (computedValue.value || arg !== props.runner) {
    emit('update:runner', arg);
  }
}
let count = 0;
function handlePointerup() {
  count = Date.now();
}
function handleUpdateModelValue(arg) {
  if (arg === 'machine') {
    fn2(null);
    return;
  }
  if (arg.startsWith('runner:')) {
    fn3(arg.slice(7));
    return;
  }
  if (arg.startsWith('saved:')) {
    fn2(arg.slice(6));
  }
}
function fn4(arg) {
  if (!(Date.now() - count < 1000)) {
    handleUpdateModelValue(arg);
  }
}
async function fn5(arg) {
  if (!disabled.value) {
    disabled.value = true;
    state4.value = '';
    try {
      await arg();
    } catch (error) {
      const value = error,
        value2 = 'workbench.env.' + (value?.hint || 'environment_failed');
      state4.value = (te(value2) ? t(value2) : fn('environment_failed')) + (value?.line ? ' (' + value.line + ')' : '');
    } finally {
      disabled.value = false;
    }
  }
}
async function fn6() {
  const value = await props.client.list();
  saved.value = value.saved;
  localKeys.value = value.localKeys;
  localRevision.value = value.localRevision ?? 0;
  state5.value = true;
  if (props.modelValue && !computedValue.value) {
    select(null);
  }
}
onMounted(() => {
  fn5(fn6);
});
function fn7(value, arg) {
  open2.value = false;
  state6.value = null;
  open.value = false;
  state4.value = '';
  state2.value = value;
  state3.value = {
    id: arg?.id,
    name: arg?.name ?? '',
    worktree: arg?.worktree ?? false,
    revision: arg?.revision,
    creationId: value === 'new' ? crypto.randomUUID() : undefined,
    folders: (arg?.projectIds ?? []).map((id3, index) => ({
      id: id3,
      path: arg?.directories[index] ?? ''
    })),
    keys: value === 'local' ? localKeys.value : arg?.keys ?? [],
    variables: '',
    replace: false
  };
}
function handleClick() {
  state2.value = null;
  state3.value = null;
}
async function fn8() {
  if (!state3.value) return;
  const value = await props.client.pick();
  if (value) {
    if (state3.value.folders.some(folder => folder.path === value.displayPath)) throw {
      hint: 'duplicate_folder'
    };
    state3.value.folders.push({
      path: value.displayPath,
      handle: value.folderHandle
    });
  }
}
async function fn9() {
  const value = state3.value;
  if (value) {
    if (state2.value === 'local') {
      if (value.replace || !value.keys.length) {
        await props.client.local(value.variables, localRevision.value);
      }
      await fn6();
    } else {
      const folders = value.folders.map(folder => folder.id ? {
          projectId: folder.id
        } : {
          folderHandle: folder.handle
        }),
        value2 = await props.client.save(value.id, {
          name: value.name.trim(),
          folders,
          creationId: value.creationId,
          worktree: value.worktree,
          revision: value.revision,
          variables: value.replace || !value.keys.length ? value.variables : undefined
        });
      if (value.id) {
        saved.value = saved.value.map(item => item.id === value2.id ? value2 : item);
      } else {
        saved.value.push(value2);
      }
      select(value2.id);
    }
    handleClick();
  }
}
async function fn10() {
  const id3 = state3.value?.id;
  if (id3) {
    await props.client.remove(id3);
    saved.value = saved.value.filter(item => item.id !== id3);
    if (props.modelValue === id3) {
      select(null);
    }
    handleClick();
  }
}
function handleUpdateOpen(value) {
  open.value = value;
  if (value) {
    fn5(async () => {
      state6.value = await props.client.sources(props.modelValue ?? null);
    });
  }
}
defineExpose({
  newEnvironment: () => {
    if (!disabled.value && state5.value) {
      fn7('new');
    }
  },
  select
});
</script>

<template>
  <section class="env-picker" :aria-label="fn('title')">
    <fieldset :disabled="disabled">
      <template v-if="!state2">
        <div class="env-field" data-env-field="">
          <span :id="ariaLabelledby" class="env-label">{{ fn('label') }}</span>
          <div class="env-select">
            <WbSelect
              v-model:open="open2"
              :model-value="modelValue2"
              trigger-variant="ghost"
              size="sm"
              side="bottom"
              align="end"
              :disabled="disabled"
              :aria-labelledby="ariaLabelledby"
              data-env-trigger=""
              :content-attrs="{ 'data-env-menu': '' }"
              @update:modelValue="handleUpdateModelValue"
            >
              <SelectGroup data-slot="select-group">
                <template v-if="runners.length">
                  <SelectItem
                    v-for="dataRunnerOption in runners"
                    :key="dataRunnerOption.value"
                    class="wb-select-item"
                    :value="`runner:${dataRunnerOption.value}`"
                    :text-value="dataRunnerOption.label"
                    :data-runner-option="dataRunnerOption.value"
                    data-slot="select-item"
                    @pointerup="handlePointerup"
                    @click="fn4(`runner:${dataRunnerOption.value}`)"
                  >
                    <SelectItemIndicator class="wb-select-indicator">
                      <svg
                        aria-hidden="true"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        stroke-width="2"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                      >
                        <path d="M5.252 12.7 10.2 18.63 18.748 5.37" />
                      </svg>
                    </SelectItemIndicator>
                    <SelectItemText class="wb-select-item-text">{{ dataRunnerOption.label }}</SelectItemText>
                  </SelectItem>
                </template>
                <SelectItem
                  v-else
                  class="wb-select-item"
                  value="machine"
                  :text-value="fn('machine')"
                  data-slot="select-item"
                  @pointerup="handlePointerup"
                  @click="fn4('machine')"
                >
                  <SelectItemIndicator class="wb-select-indicator">
                    <svg
                      aria-hidden="true"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      stroke-width="2"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    >
                      <path d="M5.252 12.7 10.2 18.63 18.748 5.37" />
                    </svg>
                  </SelectItemIndicator>
                  <SelectItemText class="wb-select-item-text">{{ fn('machine') }}</SelectItemText>
                </SelectItem>
              </SelectGroup>
              <template v-if="saved.length">
                <SelectSeparator class="wb-select-separator" data-slot="select-separator" />
                <SelectGroup data-slot="select-group">
                  <SelectLabel class="wb-select-group-label" data-slot="select-group-label">{{ fn('saved') }}</SelectLabel>
                  <div v-for="item in saved" :key="item.id" class="env-option">
                    <SelectItem
                      class="wb-select-item env-option__item"
                      :value="`saved:${item.id}`"
                      :text-value="item.name"
                      data-slot="select-item"
                      @pointerup="handlePointerup"
                      @click="fn4(`saved:${item.id}`)"
                    >
                      <SelectItemIndicator class="wb-select-indicator">
                        <svg
                          aria-hidden="true"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          stroke-width="2"
                          stroke-linecap="round"
                          stroke-linejoin="round"
                        >
                          <path d="M5.252 12.7 10.2 18.63 18.748 5.37" />
                        </svg>
                      </SelectItemIndicator>
                      <SelectItemText class="wb-select-item-text">{{ item.name }}</SelectItemText>
                    </SelectItem>
                    <WbTooltip :text="fn('edit')" side="top">
                      <button
                        type="button"
                        class="env-icon"
                        :aria-label="`${fn('edit')} ${item.name}`"
                        @click.stop="fn7('saved', item)"
                      >
                        <SettingsIcon :size="14" :stroke-width="1.7" aria-hidden="true" />
                      </button>
                    </WbTooltip>
                  </div>
                </SelectGroup>
              </template>
              <template #value>
                <span class="env-current">{{ computedValue2 }}</span>
              </template>
              <template v-if="state5" #footer>
                <button type="button" class="env-footer-btn" data-env-new="" @click="fn7('new')">
                  <PlusIcon :size="14" :stroke-width="1.75" aria-hidden="true" />
                  <span>{{ fn('create_new') }}</span>
                </button>
              </template>
            </WbSelect>
          </div>
          <WbTooltip :text="computedValue ? fn('edit') : fn('edit_local')" side="top">
            <button
              type="button"
              class="env-icon"
              :disabled="!state5"
              :aria-label="computedValue ? `${fn('edit')} ${computedValue.name}` : fn('edit_local')"
              data-env-edit=""
              @click="computedValue ? fn7('saved', computedValue) : fn7('local')"
            >
              <SettingsIcon :size="15" :stroke-width="1.7" aria-hidden="true" />
            </button>
          </WbTooltip>
        </div>
        <WbButton v-if="!state5" variant="link" size="xs" class="env-link" @click="fn5(fn6)">{{ disabled ? fn('loading') : fn('retry') }}</WbButton>
        <p v-if="computedValue" class="paths">{{ computedValue.directories.join(`
`) }}</p>
        <slot v-else name="folder" />
        <WbCollapsible
          :key="modelValue ?? 'default'"
          class="env-diagnose"
          :open="open"
          :title="fn('diagnose')"
          @update:open="handleUpdateOpen"
        >
          <div class="env-diagnose__body">
            <p>{{ fn('steps') }}</p>
            <ul v-if="state6">
              <li v-for="(item, index) in state6" :key="index">{{ index }} · {{ fn(`${item}_source`) }}</li>
            </ul>
          </div>
        </WbCollapsible>
      </template>
      <form
        v-else-if="state3"
        class="env-form"
        @submit.prevent="fn5(fn9)"
        @keydown.esc.stop.prevent="$event => !disabled &amp;&amp; handleClick()"
      >
        <strong>{{ fn(state2 === 'new' ? 'create_new' : state2 === 'local' ? 'edit_local' : 'edit') }}</strong>
        <template v-if="state2 !== 'local'">
          <label class="env-form__field">
            <span>{{ fn('name') }}</span>
            <WbInput
              :model-value="state3.name"
              size="sm"
              required=""
              maxlength="120"
              @update:modelValue="state3.name = $event"
            />
          </label>
          <ol v-if="state3.folders.length" class="env-form__folders">
            <li v-for="(folder, index) in state3.folders" :key="folder.path">
              <span class="env-form__folder-path">{{ folder.path }}</span>
              <WbButton variant="ghost" size="xs" @click="state3.folders.splice(index, 1)">{{ fn('remove_folder') }}</WbButton>
            </li>
          </ol>
          <WbButton variant="outline" size="sm" class="env-form__add" @click="fn5(fn8)">{{ fn('folder') }}</WbButton>
          <div class="env-check">
            <WbCheckbox :id="id" :model-value="state3.worktree" @update:modelValue="state3.worktree = $event" />
            <label :for="id" @click.prevent="state3.worktree = !state3.worktree">{{ fn('worktree') }}</label>
          </div>
        </template>
        <template v-if="state3.keys.length">
          <p class="env-note">{{ fn('existing') }} {{ state3.keys.join(', ') }}</p>
          <div class="env-check">
            <WbCheckbox :id="id2" :model-value="state3.replace" @update:modelValue="state3.replace = $event" />
            <label :for="id2" @click.prevent="state3.replace = !state3.replace">{{ fn('replace') }}</label>
          </div>
        </template>
        <label v-if="state3.replace || !state3.keys.length" class="env-form__field">
          <span>{{ fn('variables') }}</span>
          <WbTextarea
            :model-value="state3.variables"
            size="sm"
            :rows="4"
            spellcheck="false"
            autocomplete="off"
            placeholder="KEY=value"
            @update:modelValue="state3.variables = $event"
          />
        </label>
        <p class="env-note">{{ fn('protected') }}</p>
        <p class="env-note">{{ fn('mcp') }}</p>
        <p v-if="state2 === 'local'" class="env-note">{{ fn('restart') }}</p>
        <div class="actions">
          <WbBlocked :reason="blocked">
            <WbButton
              type="submit"
              variant="default"
              size="sm"
              :loading="disabled"
              :disabled="!!blocked"
            >{{ fn(state2 === 'new' ? 'create' : 'save') }}</WbButton>
          </WbBlocked>
          <WbButton variant="outline" size="sm" @click="handleClick">{{ fn('cancel') }}</WbButton>
          <WbButton v-if="state3.id" variant="destructive-outline" size="sm" @click="fn5(fn10)">{{ fn('delete') }}</WbButton>
        </div>
      </form>
    </fieldset>
    <p v-if="state4" class="env-error" role="alert">{{ state4 }}</p>
    <WbButton
      v-if="state4 &amp;&amp; state5"
      variant="link"
      size="xs"
      class="env-link"
      :disabled="disabled"
      @click="fn5(async () => { await fn6(); handleClick(); });"
    >{{ fn('reload') }}</WbButton>
  </section>
</template>

<style scoped>
.env-picker {
  color: inherit;
  font-size: var(--wb-text-sm);
  min-width: 0;
}

.env-form,
fieldset {
  border: 0;
  display: grid;
  gap: 10px;
  margin: 0;
  min-width: 0;
  padding: 0;
}

.env-field {
  align-items: center;
  background: var(--wb-bg-surface);
  border: 1px solid var(--wb-border-control);
  border-radius: var(--wb-radius-md);
  display: flex;
  gap: 6px;
  min-width: 0;
  padding: 4px 4px 4px 10px;
  transition: border-color var(--wb-dur-fast) var(--wb-ease-out),box-shadow var(--wb-dur-fast) var(--wb-ease-out);
}

.env-field:focus-within {
  border-color: var(--wb-ring-border);
  box-shadow: var(--wb-ring-soft);
}

.env-label {
  color: var(--wb-fg-2);
  flex-shrink: 0;
  font-size: var(--wb-text-xs);
}

.env-select {
  display: flex;
  flex: 1;
  justify-content: flex-end;
  min-width: 0;
}

.env-current {
  color: var(--wb-fg-0);
  font-weight: 500;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.env-option {
  align-items: center;
  display: flex;
  gap: 2px;
}

.env-option__item {
  flex: 1;
  min-width: 0;
}

.env-icon {
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-sm);
  color: var(--wb-fg-3);
  cursor: pointer;
  display: inline-grid;
  flex-shrink: 0;
  height: var(--wb-h-sm);
  outline: none;
  padding: 0;
  place-items: center;
  transition: background-color var(--wb-dur-fast) var(--wb-ease-out),color var(--wb-dur-fast) var(--wb-ease-out);
  width: var(--wb-h-sm);
}

.env-icon:hover:not(:disabled) {
  background: var(--wb-bg-hover);
  color: var(--wb-fg-0);
}

.env-icon:focus-visible {
  box-shadow: var(--wb-ring);
}

.env-icon:disabled {
  cursor: not-allowed;
  opacity: var(--wb-disabled-opacity);
}

.env-footer-btn {
  align-items: center;
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-sm);
  color: var(--wb-fg-1);
  cursor: pointer;
  display: flex;
  font-family: inherit;
  font-size: var(--wb-text-sm);
  gap: 8px;
  min-height: var(--wb-h-sm);
  outline: none;
  padding: 4px 10px 4px 8px;
  text-align: left;
  transition: background-color var(--wb-dur-fast) var(--wb-ease-out),color var(--wb-dur-fast) var(--wb-ease-out);
  width: 100%;
}

.env-footer-btn:hover {
  background: var(--wb-bg-hover);
  color: var(--wb-fg-0);
}

.env-footer-btn:focus-visible {
  box-shadow: var(--wb-ring);
}

.env-link {
  justify-self: start;
}

.env-diagnose,
.env-diagnose__body {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
}

.env-diagnose__body {
  display: grid;
  gap: 6px;
  line-height: 1.5;
  padding: 4px 0 2px 18px;
}

.env-diagnose__body ul {
  margin: 0;
  padding-left: 14px;
}

.env-form {
  background: var(--wb-bg-subtle);
  border: 1px solid var(--wb-border-control);
  border-radius: var(--wb-radius-md);
  padding: 12px;
}

.env-form strong {
  color: var(--wb-fg-0);
  font-weight: 500;
}

.env-form__field {
  color: var(--wb-fg-2);
  display: grid;
  font-size: var(--wb-text-xs);
  gap: 5px;
}

.env-form__folders {
  color: var(--wb-fg-1);
  display: grid;
  gap: 4px;
  margin: 0;
  padding-left: 18px;
}

.env-form__folders li {
  align-items: center;
  display: flex;
  gap: 8px;
  justify-content: space-between;
}

.env-form__folder-path {
  font-family: var(--font-mono,ui-monospace,monospace);
  font-size: var(--wb-text-xs);
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
}

.env-form__add {
  justify-self: start;
}

.env-check {
  align-items: center;
  color: var(--wb-fg-1);
  display: inline-flex;
  font-size: var(--wb-text-sm);
  gap: 8px;
}

.env-check label {
  align-items: center;
  cursor: pointer;
  display: flex;
  min-height: 24px;
}

.env-note {
  color: var(--wb-fg-3);
  line-height: 1.45;
}

.env-error,
.env-note {
  font-size: var(--wb-text-xs);
}

.env-error {
  color: var(--wb-danger-fg);
}

.actions {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

ol,
p,
ul {
  margin: 0;
  overflow-wrap: anywhere;
}

.paths {
  color: var(--wb-fg-2);
  font: var(--wb-text-xs)/1.5 var(--font-mono,ui-monospace,monospace);
  padding: 0 2px;
  white-space: pre-line;
}

html.lite .env-field,
html.lite .env-footer-btn,
html.lite .env-icon {
  transition: none !important;
}

@media (prefers-reduced-motion:reduce) {
  .env-field,
  .env-footer-btn,
  .env-icon {
    transition: none !important;
  }
}
</style>
