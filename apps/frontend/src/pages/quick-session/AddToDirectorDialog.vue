<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { fn_bn } from "@/vendor/nuxt.js";
import { toast2 } from "@/vendor/reka-ui.js";
import { showError } from "@/shared/lib/diagnostics.js";
import { directorAPI } from "@/director-api/lib/directorApi.js";
import ProjectTypeIcon from "@/projects/icon/ProjectTypeIcon.vue";

const props = defineProps({
  open: {
    type: Boolean
  },
  messageId: {},
  defaultTitle: {},
  ratio: {}
});
const emit = defineEmits(['update:open']);
const {
  t
} = useI18n();
const value = fn_bn();
const state = ref([]);
const state2 = ref(false);
const disabled = ref(false);
const id = ref('new');
const state3 = ref('');
const nameInputRef = ref(null);
const computedValue = computed(() => disabled.value || state2.value || !props.messageId ? false : id.value === 'new' ? state3.value.trim().length > 0 : true);
function handleClick() {
  if (!disabled.value) {
    emit('update:open', false);
  }
}
async function fn() {
  state2.value = true;
  try {
    const projects = await directorAPI.listProjects();
    state.value = (projects || []).map(item => ({
      id: item.id,
      title: item.title || '',
      aspect_ratio: item.aspect_ratio ?? null
    }));
  } catch {
    state.value = [];
  } finally {
    state2.value = false;
  }
  id.value = state.value[0]?.id ?? 'new';
  if (id.value === 'new') {
    nextTick(() => nameInputRef.value?.focus());
  }
}
async function fn2() {
  if (!(!computedValue.value || !props.messageId)) {
    disabled.value = true;
    try {
      let id2;
      if (id.value === 'new') {
        const aspect_ratio = props.ratio && ['16:9', '9:16', '1:1'].includes(props.ratio) ? props.ratio : '16:9';
        id2 = (await directorAPI.createProject({
          title: state3.value.trim(),
          aspect_ratio
        })).id;
      } else {
        id2 = id.value;
      }
      const value2 = await directorAPI.importQuickVideo(id2, props.messageId);
      window.dispatchEvent(new Event('studio:recent-changed'));
      emit('update:open', false);
      toast2.success(t('quick.toDirector.added', {
        title: value2.project_title
      }), {
        action: {
          label: t('quick.toDirector.open'),
          onClick: () => {
            value.push(`/director/${id2}`);
          }
        }
      });
    } catch (error) {
      showError(error, {
        fallback: 'quick.toDirector.failed'
      });
    } finally {
      disabled.value = false;
    }
  }
}
function fn3(arg) {
  if (props.open && arg.key === 'Escape') {
    arg.stopPropagation();
    handleClick();
  }
}
watch(() => props.open, arg => {
  if (arg) {
    state3.value = (props.defaultTitle || '').slice(0, 30);
    fn();
  }
}, {
  immediate: true
});
watch(id, arg => {
  if (arg === 'new') {
    nextTick(() => nameInputRef.value?.focus());
  }
});
onMounted(() => document.addEventListener('keydown', fn3));
onBeforeUnmount(() => document.removeEventListener('keydown', fn3));
</script>

<template>
  <div v-if="open" class="overlay" data-testid="add-to-director-dialog" @click.self="handleClick">
    <div
      class="dialog dialog-sm atd-dialog sh-float"
      role="dialog"
      aria-modal="true"
      :aria-label="t('quick.toDirector.title')"
    >
      <div class="dialog-head">
        <ProjectTypeIcon type="director" :size="36" active="" />
        <div class="atd-head-copy">
          <h2 class="dialog-title">{{ t('quick.toDirector.title') }}</h2>
          <p class="atd-desc">{{ t('quick.toDirector.desc') }}</p>
        </div>
      </div>
      <form class="atd-form" @submit.prevent="fn2">
        <div class="dialog-body atd-body">
          <p v-if="state2" class="atd-hint">{{ t('quick.toDirector.loading') }}</p>
          <div v-else class="atd-list sh-scroll" role="radiogroup" :aria-label="t('quick.toDirector.title')">
            <label
              v-for="item in state"
              :key="item.id"
              class="atd-option"
              :class="{ 'is-active': id === item.id }"
              :data-testid="`add-to-director-project-${item.id}`"
            >
              <input v-model="id" type="radio" class="atd-radio" name="atd-project" :value="item.id">
              <span class="atd-radio-dot" aria-hidden="true" />
              <span class="atd-option-title">{{ item.title || t('shell.sidebar.untitled') }}</span>
              <span v-if="item.aspect_ratio" class="atd-option-meta">{{ item.aspect_ratio }}</span>
            </label>
            <label class="atd-option" :class="{ 'is-active': id === 'new' }" data-testid="add-to-director-new">
              <input v-model="id" type="radio" class="atd-radio" name="atd-project" value="new">
              <span class="atd-radio-dot" aria-hidden="true" />
              <span class="atd-option-title">{{ t('quick.toDirector.newProject') }}</span>
            </label>
          </div>
          <label v-if="id === 'new' &amp;&amp; !state2" class="atd-field">
            <span class="atd-field-label">{{ t('quick.toDirector.newName') }}</span>
            <input
              ref_key="nameInputRef"
              ref="nameInputRef"
              v-model="state3"
              class="input"
              :placeholder="t('quick.toDirector.newNamePlaceholder')"
              maxlength="60"
              data-testid="add-to-director-name"
            >
          </label>
        </div>
        <div class="dialog-foot">
          <button type="button" class="sh-btn sh-btn-secondary" :disabled="disabled" @click="handleClick">{{ t('common.cancel') }}</button>
          <button
            type="submit"
            class="sh-btn sh-btn-primary"
            :disabled="!computedValue"
            data-testid="add-to-director-submit"
          >{{ disabled ? t('quick.toDirector.adding') : t('quick.toDirector.submit') }}</button>
        </div>
      </form>
    </div>
  </div>
</template>

<style scoped>
.atd-dialog {
  border-radius: var(--sh-radius-lg);
}

.atd-head-copy {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.atd-desc {
  color: var(--text-3);
  font-size: 13.5px;
  margin: 0;
}

.atd-form {
  min-height: 0;
}

.atd-body,
.atd-form {
  display: flex;
  flex-direction: column;
}

.atd-body {
  gap: 12px;
}

.atd-hint {
  color: var(--text-3);
  font-size: var(--sh-font-sub,13px);
  margin: 8px 0;
}

.atd-list {
  display: flex;
  flex-direction: column;
  gap: 2px;
  margin: 0 -8px;
  max-height: 240px;
  overflow-y: auto;
}

.atd-option {
  align-items: center;
  border-radius: var(--sh-radius-sm,8px);
  color: var(--text-1);
  cursor: pointer;
  display: flex;
  font: 400 15px/1.4 var(--font-body);
  gap: 10px;
  min-height: 36px;
  padding: 0 10px;
  position: relative;
  transition: background var(--sh-dur-hover) var(--sh-ease);
}

.atd-option:hover {
  background: var(--bg-hover);
}

.atd-option.is-active {
  background: var(--bg-active,var(--bg-hover));
  color: var(--text-0);
}

.atd-radio {
  height: 0;
  opacity: 0;
  position: absolute;
  width: 0;
}

.atd-radio-dot {
  background: transparent;
  border: 1.5px solid var(--border-strong,var(--border));
  border-radius: 50%;
  flex: 0 0 14px;
  height: 14px;
  width: 14px;
}

.atd-option.is-active .atd-radio-dot {
  background: var(--text-0);
  border-color: var(--text-0);
  box-shadow: inset 0 0 0 3px var(--sh-bg-float,#fff);
}

.atd-radio:focus-visible+.atd-radio-dot {
  box-shadow: 0 0 0 2px var(--button-focus);
}

.atd-option-title {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.atd-option-meta {
  color: var(--text-3);
  flex-shrink: 0;
  font-size: 13px;
}

.atd-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.atd-field-label {
  color: var(--text-1);
  font-size: 13px;
  font-weight: 600;
}
</style>

<style>
html.lite .atd-option {
  transition: none !important;
}
</style>
