<script setup lang="ts">
import { CheckIcon, ChevronDownIcon, FileTextIcon, LoaderCircleIcon, PlusIcon, Trash2Icon } from "lucide-vue-next";
import { computed, onBeforeUnmount, onMounted, reactive, ref, unref } from "vue";
import { useI18n } from "vue-i18n";
import { promptAPI, settingsAPI, skillsAPI } from "@/shared/lib/api.js";
import { toast2 } from "@/vendor/reka-ui.js";
import { showError } from "@/shared/lib/diagnostics.js";
import ConfirmDialog from "@/shared/ConfirmDialog.vue";

const {
  t
} = useI18n();
const state4 = ref('zh');
const list = [{
  value: 'zh',
  label: '中文'
}, {
  value: 'en',
  label: 'English'
}];
const state5 = ref([]);
const state6 = ref('prompt');
const disabled = ref(false);
const state7 = ref(null);
const state8 = reactive({
  system_prompt: ''
});
const computedValue = computed(() => [{
  type: 'script_rewriter',
  label: t('settings.agents.scriptRewriter'),
  icon: '📝'
}, {
  type: 'extractor',
  label: t('settings.agents.extractor'),
  icon: '🔍'
}, {
  type: 'storyboard_breaker',
  label: t('settings.agents.storyboardBreaker'),
  icon: '🎬'
}, {
  type: 'prompt_generator',
  label: t('settings.agents.promptGenerator'),
  icon: '🖼'
}, {
  type: 'episode_planner',
  label: t('settings.agents.episodePlanner'),
  icon: '🗂'
}, {
  type: 'storyboard_advisor',
  label: t('settings.agents.storyboardAdvisor'),
  icon: '🧭'
}, {
  type: 'story_reviewer',
  label: t('settings.agents.storyReviewer'),
  icon: '🩺'
}]);
function fn(arg) {
  return state5.value.find(item => item.agent_type === arg);
}
const set25 = new Set(['episode_planner', 'storyboard_advisor', 'story_reviewer']);
function fn2(arg) {
  return set25.has(arg);
}
const state9 = ref('script_rewriter');
const state10 = ref([]);
const state11 = ref(null);
const content = ref('');
const disabled2 = ref(false);
const state12 = ref(null);
const state13 = ref(false);
const state14 = reactive({
  id: '',
  name: '',
  description: ''
});
const computedValue2 = computed(() => state9.value);
const agent = computed(() => computedValue.value.find(item => item.type === state9.value)?.label || '');
const computedValue3 = computed(() => computedValue.value.find(item => item.type === state9.value)?.icon || '');
const state15 = ref(false);
const state16 = ref(false);
const computedValue4 = computed(() => state4.value);
const lang = computed(() => list.find(item => item.value === state4.value)?.label || state4.value);
const file = computed(() => `workspace/prompts/${state9.value}${computedValue4.value !== 'zh' ? `.${computedValue4.value}` : ''}.md`);
const computedValue5 = computed(() => `SKILL${computedValue4.value !== 'zh' ? `.${computedValue4.value}` : ''}.md`);
const fn3 = arg => arg.replace(/_/g, '-');
const fn4 = (arg, arg2) => {
  const value = fn3(arg2);
  return arg === value || arg.startsWith(value + '/');
};
function fn5(arg) {
  return state10.value.filter(item => fn4(item.id, arg)).length;
}
const computedValue6 = computed(() => state10.value.filter(item => fn4(item.id, state9.value)));
async function fn6() {
  try {
    state5.value = await promptAPI.list();
  } catch (error2) {
    showError(error2);
  }
}
async function fn7(arg) {
  try {
    const value = await promptAPI.get(arg, computedValue4.value);
    if (state9.value === arg) {
      state8.system_prompt = value.system_prompt || '';
      state15.value = computedValue4.value !== 'zh' && !!value.is_default;
    }
    state7.value = null;
  } catch (error2) {
    showError(error2);
  }
}
async function fn8(arg) {
  try {
    await promptAPI.reset(arg, computedValue4.value);
    await fn6();
    const value = await promptAPI.get(arg, computedValue4.value);
    state8.system_prompt = value.system_prompt || '';
    state15.value = computedValue4.value !== 'zh' && !!value.is_default;
    toast2.success(t('settings.agents.promptReset'));
  } catch (error2) {
    showError(error2);
  }
}
async function fn9(value) {
  disabled.value = true;
  state7.value = null;
  try {
    await promptAPI.update(value, {
      name: computedValue.value.find(item => item.type === value)?.label || value,
      system_prompt: state8.system_prompt
    }, computedValue4.value);
    await fn6();
    state15.value = false;
    state7.value = value;
    toast2.success(t('settings.agents.saved', {
      agent: computedValue.value.find(item => item.type === value)?.label
    }));
    setTimeout(() => {
      if (state7.value === value) {
        state7.value = null;
      }
    }, 3000);
  } catch (error2) {
    showError(error2);
  } finally {
    disabled.value = false;
  }
}
async function fn10() {
  try {
    state10.value = await skillsAPI.list(computedValue4.value);
  } catch (error2) {
    showError(error2);
  }
}
async function fn11(value) {
  if (state9.value !== value) {
    state9.value = value;
    state11.value = null;
  }
  await fn7(value);
}
function handleClick() {
  state14.id = '';
  state14.name = '';
  state14.description = '';
  state13.value = true;
}
async function fn12() {
  if (!state14.id) return;
  const id2 = `${fn3(state9.value)}/${state14.id}`;
  try {
    await skillsAPI.create({
      id: id2,
      name: state14.name,
      description: state14.description
    });
    state13.value = false;
    await fn10();
    toast2.success(t('settings.skills.created'));
  } catch (error2) {
    showError(error2);
  }
}
const id = ref(null);
const loading = ref(false);
async function handleConfirm() {
  const value = id.value;
  if (value) try {
    loading.value = true;
    await skillsAPI.del(value);
    if (state11.value === value) {
      state11.value = null;
    }
    await fn10();
    id.value = null;
    toast2.success(t('index.deleted'));
  } catch (error2) {
    showError(error2);
  } finally {
    loading.value = false;
  }
}
async function fn13(value) {
  if (state11.value === value) {
    state11.value = null;
    return;
  }
  try {
    const value2 = await skillsAPI.get(value, computedValue4.value);
    content.value = value2.content;
    state16.value = computedValue4.value !== 'zh' && !!value2.is_default;
    state12.value = null;
    state11.value = value;
  } catch (error2) {
    showError(error2);
  }
}
async function fn14(value) {
  disabled2.value = true;
  state12.value = null;
  try {
    await skillsAPI.update(value, content.value, computedValue4.value);
    await fn10();
    state16.value = false;
    state12.value = value;
    toast2.success(t('common.saved'));
    setTimeout(() => {
      if (state12.value === value) {
        state12.value = null;
      }
    }, 3000);
  } catch (error2) {
    showError(error2);
  } finally {
    disabled2.value = false;
  }
}
function fn15(arg) {
  if (arg.key === 'Escape' && state13.value) {
    arg.stopPropagation();
    state13.value = false;
  }
}
onMounted(async () => {
  window.addEventListener('keydown', fn15);
  try {
    const language = (await settingsAPI.contentLanguage())?.language || 'zh';
    state4.value = language;
  } catch {}
  await Promise.all([fn6(), fn10(), fn7(state9.value)]);
});
onBeforeUnmount(() => {
  window.removeEventListener('keydown', fn15);
});
</script>

<template>
  <div class="skills-layout" data-testid="settings-pane-agents">
    <aside class="skills-agent-list">
      <div class="skills-agent-title">{{ t('settings.skills.agentList') }}</div>
      <button
        v-for="item in computedValue"
        :key="item.type"
        type="button"
        :data-testid="`settings-agent-${item.type}`"
        class="skills-agent-item"
        :class="{ active: state9 === item.type }"
        @click="fn11(item.type)"
      >
        <span class="agent-type-badge">{{ item.icon }}</span>
        <span class="skills-agent-label">{{ item.label }}</span>
        <span v-if="fn5(item.type) > 0" class="skill-count-badge">{{ fn5(item.type) }}</span>
      </button>
    </aside>
    <div class="skills-main sh-scroll">
      <div class="settings-head skills-head">
        <span class="agent-type-badge skills-head-badge">{{ computedValue3 }}</span>
        <div class="skills-head-copy">
          <h2 class="settings-title">{{ agent }}</h2>
          <div class="dim" style="font-size:12px;margin-top:2px;display:flex;align-items:center;gap:6px">{{ computedValue2 }} <span v-if="fn(state9) &amp;&amp; !fn(state9).is_default" class="tag tag-success">{{ t('settings.common.custom') }}</span><span v-else class="tag">{{ t('common.default') }}</span></div>
        </div>
        <button
          v-if="state6 === 'skills' &amp;&amp; !fn2(state9)"
          type="button"
          class="btn btn-primary btn-sm ml-auto"
          @click="handleClick"
        ><PlusIcon :size="13" /> {{ t('settings.skills.add') }}</button>
      </div>
      <div v-if="state6 === 'prompt'" class="card agent-card">
        <div class="agent-pane-tabs">
          <div class="agent-pane-tabs-nav">
            <button
              type="button"
              class="agent-pane-tab"
              :class="{ active: state6 === 'prompt' }"
              @click="state6 = 'prompt'"
            >System Prompt</button>
            <button
              type="button"
              class="agent-pane-tab"
              :class="{ active: state6 === 'skills' }"
              @click="state6 = 'skills'"
            > Skills<template v-if="fn5(state9) > 0"> ({{ fn5(state9) }})</template></button>
          </div>
          <span class="agent-lang-follow dim">{{ t('settings.agents.followContentLang', { lang: lang }) }}</span>
        </div>
        <div class="agent-card-body">
          <label class="field">
            <span class="field-label"> System Prompt <span class="dim">({{ t('settings.agents.promptHint', { file: file }) }})</span><span v-if="state15" class="tag agent-fallback-tag">{{ t('settings.agents.langFallback') }}</span></span>
            <textarea
              v-model="state8.system_prompt"
              class="textarea agent-prompt-input"
              rows="14"
              data-testid="settings-agent-prompt-textarea"
              :placeholder="t('settings.agents.promptPlaceholder')"
            ></textarea>
          </label>
          <div class="agent-card-foot">
            <button
              type="button"
              class="btn btn-ghost btn-sm"
              data-testid="settings-agent-prompt-reset"
              @click="fn8(state9)"
            >{{ t('settings.agents.reset') }}</button>
            <span
              v-if="state7 === state9"
              class="tag tag-success"
              style="margin-left:8px"
              data-testid="settings-agent-saved-badge"
            ><CheckIcon :size="10" /> {{ t('common.saved') }}</span>
            <button
              type="button"
              class="btn btn-primary btn-sm ml-auto"
              :disabled="disabled"
              data-testid="settings-agent-prompt-save"
              @click="fn9(state9)"
            ><LoaderCircleIcon v-if="disabled" :size="12" class="animate-spin" /> {{ t('common.save') }}</button>
          </div>
        </div>
      </div>
      <template v-else>
        <div class="agent-pane-tabs-wrap card">
          <div class="agent-pane-tabs">
            <div class="agent-pane-tabs-nav">
              <button
                type="button"
                class="agent-pane-tab"
                :class="{ active: state6 === 'prompt' }"
                @click="state6 = 'prompt'"
              >System Prompt</button>
              <button
                type="button"
                class="agent-pane-tab"
                :class="{ active: state6 === 'skills' }"
                @click="state6 = 'skills'"
              > Skills<template v-if="fn5(state9) > 0"> ({{ fn5(state9) }})</template></button>
            </div>
            <span class="agent-lang-follow dim">{{ t('settings.agents.followContentLang', { lang: lang }) }}</span>
          </div>
        </div>
        <p class="settings-desc" style="margin-top:0;margin-bottom:12px">{{ t('settings.skills.desc') }}</p>
        <div v-if="fn2(state9)" class="card skills-empty">
          <div class="skills-empty-icon">
            <FileTextIcon :size="24" />
          </div>
          <div class="skills-empty-title">{{ t('settings.skills.builtinDesc') }}</div>
        </div>
        <div v-else-if="!computedValue6.length" class="card skills-empty">
          <div class="skills-empty-icon">
            <FileTextIcon :size="24" />
          </div>
          <div class="skills-empty-title">{{ t('settings.skills.emptyTitle') }}</div>
          <div class="skills-empty-desc">{{ t('settings.skills.emptyDesc') }}</div>
        </div>
        <div v-else class="skill-list">
          <div v-for="item in computedValue6" :key="item.id" class="card skill-card">
            <div class="skill-card-head" @click="fn13(item.id)">
              <FileTextIcon :size="14" style="color:var(--accent);flex-shrink:0" />
              <div style="flex:1;min-width:0">
                <div style="font-weight:600;font-size:13px">{{ item.name }}</div>
                <div class="dim" style="font-size:11px">{{ item.description }}</div>
              </div>
              <button
                type="button"
                class="btn btn-danger btn-icon btn-sm"
                style="margin-right:4px"
                @click.stop="id = item.id"
              >
                <Trash2Icon :size="13" />
              </button>
              <ChevronDownIcon
                :size="14"
                :style="{ transform: state11 === item.id ? 'rotate(180deg)' : '', transition: '0.2s' }"
              />
            </div>
            <div v-if="state11 === item.id" class="skill-card-body">
              <textarea
                v-model="content"
                class="textarea mono skill-content-input"
                rows="16"
                style="font-size:12px;line-height:1.6"
                :placeholder="t('settings.skills.contentPlaceholder')"
              ></textarea>
              <div class="skill-card-foot">
                <span class="dim" style="font-size:11px">skills/{{ item.id }}/{{ computedValue5 }}</span>
                <span v-if="state16" class="tag agent-fallback-tag">{{ t('settings.agents.langFallback') }}</span>
                <span v-if="state12 === item.id" class="tag tag-success" style="margin-left:8px"><CheckIcon :size="10" /> {{ t('common.saved') }}</span>
                <button
                  type="button"
                  class="btn btn-primary btn-sm ml-auto"
                  :disabled="disabled2"
                  @click="fn14(item.id)"
                ><LoaderCircleIcon v-if="disabled2" :size="12" class="animate-spin" /> {{ t('common.save') }}</button>
              </div>
            </div>
          </div>
        </div>
      </template>
    </div>
    <Teleport to="body">
      <div v-if="state13" class="overlay" @click.self="state13 = false">
        <form class="dialog skill-dialog" role="dialog" aria-modal="true" :aria-label="t('settings.skills.addTitle', { agent: agent })" @submit.prevent="fn12">
          <div class="dialog-head">
            <div class="dialog-title">{{ t('settings.skills.addTitle', { agent: agent }) }}</div>
          </div>
          <div class="dialog-body skill-dialog-body">
            <label class="field">
              <span class="field-label">{{ t('settings.skills.dirName') }} <span class="dim">({{ t('settings.skills.dirNameHint') }})</span></span>
              <input v-model="state14.id" class="input" :placeholder="t('settings.skills.dirNamePlaceholder')">
            </label>
            <label class="field">
              <span class="field-label">{{ t('settings.skills.name') }}</span>
              <input v-model="state14.name" class="input" :placeholder="t('settings.skills.namePlaceholder')">
            </label>
            <label class="field">
              <span class="field-label">{{ t('settings.skills.description') }}</span>
              <input
                v-model="state14.description"
                class="input"
                :placeholder="t('settings.skills.descPlaceholder')"
              >
            </label>
          </div>
          <div class="dialog-foot">
            <button type="button" class="btn" @click="state13 = false">{{ t('common.cancel') }}</button>
            <button type="submit" class="btn btn-primary" :disabled="!state14.id">{{ t('settings.skills.create') }}</button>
          </div>
        </form>
      </div>
    </Teleport>
    <ConfirmDialog
      :open="!!id"
      :title="t('settings.skillDelete.title')"
      :message="t('settings.skillDelete.message', { id: id })"
      :loading="loading"
      @confirm="handleConfirm"
      @cancel="id = null"
    />
  </div>
</template>

<style scoped>
.settings-pane {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin: 0 auto;
  max-width: 760px;
  width: 100%;
}

.settings-head {
  margin-bottom: 4px;
}

.settings-title {
  color: var(--text-0);
  font-family: var(--font-content);
  font-size: 23px;
  font-weight: 500;
  letter-spacing: -.01em;
  margin: 0;
}

.settings-desc {
  color: var(--text-2);
  font-size: 14px;
  line-height: 1.5;
  margin-top: 4px;
}

.card {
  background: var(--sh-bg-page,var(--bg-base));
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-md,12px);
  box-shadow: none;
}

.sections {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.svc-group {
  overflow: hidden;
}

.svc-group-head {
  align-items: center;
  border-bottom: 1px solid var(--border);
  display: flex;
  gap: 10px;
  padding: 14px 20px;
}

.svc-group-heading {
  min-width: 0;
}

.svc-group-title {
  color: var(--text-0);
  font-size: 15px;
  font-weight: 600;
}

.svc-group-sub {
  color: var(--text-3);
  font-size: 13px;
  margin-top: 2px;
}

.config-row {
  align-items: center;
  display: flex;
  gap: 12px;
  padding: 12px 20px;
  transition: background .12s var(--ease-out);
}

.config-row+.config-row {
  border-top: 1px solid var(--border);
}

.provider-badge {
  align-items: center;
  background: var(--accent);
  border-radius: 8px;
  box-shadow: none;
  color: var(--on-accent);
  display: flex;
  flex-shrink: 0;
  font-size: 14px;
  font-weight: 600;
  height: 34px;
  justify-content: center;
  width: 34px;
}

.provider-badge.style-badge {
  background: var(--bg-1);
  border: 1px solid var(--border);
  color: var(--text-1);
}

.provider-badge[data-provider=openai] {
  background: #10a37f;
}

.provider-badge[data-provider=gemini] {
  background: #4285f4;
}

.provider-badge[data-provider=volcengine] {
  background: #ff5c39;
}

.provider-badge.has-icon {
  background: var(--bg-2);
}

.provider-badge-icon {
  height: 20px;
  -o-object-fit: contain;
  object-fit: contain;
  width: 20px;
}

.config-main {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}

.config-line {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  min-width: 0;
}

.config-name {
  color: var(--text-0);
  font-size: 14.5px;
  font-weight: 600;
}

.config-sub {
  color: var(--text-3);
  font-size: 12.5px;
}

.config-empty {
  color: var(--text-3);
  font-size: 13px;
  padding: 14px 20px;
}

.config-switch {
  cursor: pointer;
  display: inline-flex;
  flex-shrink: 0;
}

.config-switch input:focus-visible+.switch {
  box-shadow: 0 0 0 3.5px var(--button-focus);
}

.btn-icon.btn-sm {
  height: 30px;
  min-height: 30px;
  min-width: 30px;
  width: 30px;
}

.config-tip {
  color: var(--text-3);
  cursor: help;
  display: inline-flex;
  margin-left: 4px;
  vertical-align: middle;
}

.lang-picker {
  background: var(--bg-2);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-sm,8px);
  display: inline-flex;
  flex-shrink: 0;
  gap: 2px;
  padding: 2px;
}

.lang-option {
  background: transparent;
  border: none;
  border-radius: 6px;
  color: var(--text-2);
  cursor: pointer;
  font-size: 13px;
  font-variant-numeric: tabular-nums;
  font-weight: 500;
  line-height: 1;
  min-height: 26px;
  padding: 0 12px;
  transition: background .12s var(--ease-out),color .12s var(--ease-out);
  white-space: nowrap;
}

.lang-option.on,
.lang-option:hover {
  color: var(--text-0);
}

.lang-option.on {
  background: var(--bg-base);
  box-shadow: 0 0 0 1px var(--border);
  font-weight: 600;
}

.lang-option:focus-visible {
  box-shadow: 0 0 0 2px var(--button-focus);
  outline: none;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.field-label {
  color: var(--text-1);
  font-size: 13px;
  font-weight: 550;
}

.field-hint {
  color: var(--text-3);
  font-size: 12px;
  margin-top: 2px;
}

.required {
  color: var(--error);
}

.config-dialog {
  width: min(720px,calc(100vw - 40px));
}

.config-dialog-body {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.dialog-sub {
  color: var(--text-2);
  font-size: 13px;
  margin-top: 4px;
}

.skills-layout {
  display: flex;
  height: 100%;
  min-height: 0;
  overflow: hidden;
  width: 100%;
}

.skills-agent-list {
  border-right: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  gap: 4px;
  overflow-y: auto;
  padding: 18px 10px 16px;
  width: 206px;
}

.skills-agent-title {
  color: var(--text-3);
  font-size: 12px;
  font-weight: 600;
  letter-spacing: .04em;
  padding: 6px 10px 4px;
}

.skills-agent-item {
  align-items: center;
  background: transparent;
  border: none;
  border-radius: var(--sh-radius-sm,8px);
  color: var(--text-1);
  cursor: pointer;
  display: flex;
  font-size: 14px;
  font-weight: 500;
  gap: 8px;
  padding: 7px 10px;
  text-align: left;
  transition: background .12s var(--ease-out),color .12s var(--ease-out);
  width: 100%;
}

.skills-agent-item:hover {
  background: var(--bg-hover);
  color: var(--text-0);
}

.skills-agent-item.active {
  background: var(--bg-active);
  color: var(--text-0);
  font-weight: 600;
}

.skills-agent-item .agent-type-badge {
  border-radius: 8px;
  font-size: 14px;
  height: 26px;
  width: 26px;
}

.skills-agent-label {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.skill-count-badge {
  background: var(--bg-active);
  border-radius: 99px;
  color: var(--text-2);
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 700;
  padding: 1px 6px;
}

.skills-main {
  flex: 1;
  height: 100%;
  min-width: 0;
  overflow-y: auto;
  padding: 20px 28px 40px;
}

.skills-head {
  align-items: flex-start;
  display: flex;
  gap: 12px;
  margin-bottom: 16px;
}

.agent-type-badge {
  align-items: center;
  background: var(--accent-bg);
  border-radius: 10px;
  color: var(--accent-text);
  display: flex;
  flex-shrink: 0;
  font-size: 17px;
  height: 34px;
  justify-content: center;
  width: 34px;
}

.skills-head-badge {
  font-size: 17px;
  height: 32px;
  width: 32px;
}

.skills-head-copy {
  min-width: 0;
}

.agent-card {
  overflow: hidden;
}

.agent-card-body {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px 18px 18px;
}

.agent-card-foot {
  align-items: center;
  display: flex;
  gap: 8px;
  padding-top: 4px;
}

.agent-pane-tabs {
  align-items: center;
  border-bottom: 1px solid var(--border);
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  justify-content: space-between;
  padding: 10px 16px;
}

.agent-pane-tabs-wrap {
  margin-bottom: 14px;
  overflow: hidden;
  padding: 0;
}

.agent-pane-tabs-nav {
  background: var(--bg-1);
  border: 1px solid var(--border);
  border-radius: 10px;
  display: grid;
  grid-auto-columns: 1fr;
  grid-auto-flow: column;
  padding: 3px;
}

.agent-pane-tab {
  background: transparent;
  border: none;
  border-radius: 7px;
  color: var(--text-2);
  cursor: pointer;
  font: 600 13px var(--font-body);
  padding: 5px 18px;
  text-align: center;
  white-space: nowrap;
}

.agent-pane-tab:hover {
  color: var(--text-0);
}

.agent-pane-tab.active {
  background: var(--accent-bg);
  color: var(--accent-text);
}

.agent-lang-follow {
  font-size: 12px;
}

.agent-fallback-tag {
  background: var(--bg-2);
  color: var(--text-3);
  font-size: 11px;
  font-weight: 500;
  margin-left: 6px;
}

.agent-prompt-input {
  font-family: var(--font-content);
  font-size: 15px;
  line-height: 1.7;
  min-height: 300px;
  resize: vertical;
}

.agent-prompt-input::-moz-placeholder {
  font-family: var(--font-body);
}

.agent-prompt-input::placeholder {
  font-family: var(--font-body);
}

.skill-content-input {
  min-height: 280px;
  resize: vertical;
}

.skills-empty {
  padding: 40px 24px;
  text-align: center;
}

.skills-empty-icon {
  align-items: center;
  background: var(--accent-bg);
  border-radius: 14px;
  color: var(--accent-text);
  display: flex;
  height: 52px;
  justify-content: center;
  margin: 0 auto 12px;
  width: 52px;
}

.skills-empty-title {
  color: var(--text-0);
  font-family: var(--font-content);
  font-size: 15px;
  font-weight: 500;
}

.skills-empty-desc {
  color: var(--text-3);
  font-size: 13px;
  margin-top: 4px;
}

.skill-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.skill-card {
  overflow: hidden;
}

.skill-card-head {
  align-items: center;
  cursor: pointer;
  display: flex;
  gap: 10px;
  padding: 12px 16px;
}

.skill-card-head:hover {
  background: var(--bg-hover);
}

.skill-card-body {
  border-top: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 14px 16px 16px;
}

.skill-card-foot {
  align-items: center;
  display: flex;
  gap: 8px;
}

.skill-dialog {
  width: min(620px,calc(100vw - 48px));
}

.skill-dialog-body {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

@media (max-width:720px) {
  .skills-layout {
    flex-direction: column;
    overflow-y: auto;
  }
  .skills-agent-list {
    border-bottom: 1px solid var(--border);
    border-right: none;
    flex-direction: row;
    overflow-x: auto;
    padding: 8px 12px;
    width: 100%;
  }
  .skills-agent-title {
    display: none;
  }
  .skills-agent-item {
    flex-shrink: 0;
    width: auto;
  }
  .skills-main {
    height: auto;
    overflow-y: visible;
    padding: 16px;
  }
}
</style>
