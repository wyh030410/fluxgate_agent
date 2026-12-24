<script setup lang="ts">
import { PencilIcon, Trash2Icon } from "lucide-vue-next";
import { computed, nextTick, ref, unref } from "vue";
import { useI18n } from "vue-i18n";

const value = {
  project: {
    items: 30,
    chars: 2000,
    itemChars: 100
  },
  thread: {
    items: 25,
    chars: 1500,
    itemChars: 120
  }
};
const props = defineProps({
  scope: {},
  title: {},
  hint: {},
  placeholder: {},
  items: {},
  readonly: {
    type: Boolean
  },
  save: {
    type: Function
  }
});
const {
  t
} = useI18n();
const computedValue = computed(() => value[props.scope]);
const computedValue2 = computed(() => props.items.reduce((total, item) => total + [...item.text].length, 0));
const isOver = computed(() => props.items.length >= computedValue.value.items || computedValue2.value >= computedValue.value.chars);
const disabled = ref(false);
const state = ref('');
const id = ref('');
const text = ref('');
const editInput = ref(null);
async function fn(arg) {
  disabled.value = true;
  try {
    return await props.save(arg), true;
  } catch {
    return false;
  } finally {
    disabled.value = false;
  }
}
async function fn2() {
  const text2 = state.value.trim();
  if (text2 && (await fn([...props.items, {
    id: '',
    text: text2
  }]))) {
    state.value = '';
  }
}
function fn3(arg) {
  fn(props.items.filter((item, index) => index !== arg));
}
async function fn4(arg) {
  id.value = arg.id;
  text.value = arg.text;
  await nextTick();
  editInput.value?.[0]?.focus();
}
function fn5() {
  id.value = '';
}
async function fn6(arg) {
  if (!id.value) return;
  const text2 = text.value.trim(),
    value2 = props.items[arg];
  id.value = '';
  !(!value2 || !text2 || text2 === value2.text) && (await fn(props.items.map((item, index) => index === arg ? {
    ...item,
    text: text2
  } : item)));
}
</script>

<template>
  <section class="cp-memo" :data-testid="`copilot-memo-${scope}`">
    <header class="cp-memo-head">
      <span class="cp-memo-title">{{ title }}</span>
      <span class="cp-memo-count" :class="{ 'is-over': isOver }">{{ items.length }} / {{ computedValue.items }} · {{ computedValue2 }} / {{ computedValue.chars }}</span>
    </header>
    <p v-if="hint" class="cp-memo-hint">{{ hint }}</p>
    <ul v-if="items.length" class="cp-memo-list">
      <li v-for="(item, index) in items" :key="item.id" class="cp-memo-item">
        <input
          v-if="id === item.id"
          ref_key="editInput"
          ref="editInput"
          v-model="text"
          class="sh-input cp-memo-input"
          :maxlength="computedValue.itemChars"
          @keydown.enter.prevent="fn6(index)"
          v-on:keydown.esc.prevent="fn5"
          @blur="fn6(index)"
        >
        <template v-else>
          <span class="cp-memo-text">{{ item.text }}</span>
          <template v-if="!readonly">
            <button
              type="button"
              class="sh-icon-btn cp-memo-act"
              :title="t('common.edit')"
              :aria-label="t('common.edit')"
              :disabled="disabled"
              @click="fn4(item)"
            >
              <PencilIcon :size="14" :stroke-width="1.75" />
            </button>
            <button
              type="button"
              class="sh-icon-btn cp-memo-act"
              :title="t('common.delete')"
              :aria-label="t('common.delete')"
              :disabled="disabled"
              @click="fn3(index)"
            >
              <Trash2Icon :size="14" :stroke-width="1.75" />
            </button>
          </template>
        </template>
      </li>
    </ul>
    <p v-else class="cp-memo-empty">{{ t('copilot.memo.empty') }}</p>
    <form v-if="!readonly" class="cp-memo-add" @submit.prevent="fn2">
      <input
        v-model="state"
        class="sh-input cp-memo-input"
        :placeholder="placeholder"
        :maxlength="computedValue.itemChars"
        :disabled="disabled || items.length >= computedValue.items"
        :data-testid="`copilot-memo-${scope}-input`"
      >
      <button
        type="submit"
        class="sh-btn sh-btn-sm sh-btn-secondary"
        :disabled="disabled || !state.trim() || items.length >= computedValue.items"
      >{{ t('copilot.memo.add') }}</button>
    </form>
    <p v-if="isOver" class="cp-memo-warn">{{ t('copilot.memo.overLimit') }}</p>
  </section>
</template>

<style scoped>
.cp-memo {
  display: grid;
  gap: 8px;
}

.cp-memo-head {
  align-items: baseline;
  display: flex;
  gap: 8px;
  justify-content: space-between;
}

.cp-memo-title {
  color: var(--text-1);
  font-size: var(--sh-font-sub);
  font-weight: 600;
}

.cp-memo-count {
  color: var(--text-3);
  font-size: 12px;
  font-variant-numeric: tabular-nums;
}

.cp-memo-count.is-over {
  color: var(--warning);
}

.cp-memo-empty,
.cp-memo-hint,
.cp-memo-warn {
  color: var(--text-3);
  font-size: var(--sh-font-xs);
  line-height: 1.5;
  margin: 0;
}

.cp-memo-warn {
  color: var(--warning);
}

.cp-memo-list {
  display: grid;
  gap: 2px;
  list-style: none;
  margin: 0;
  padding: 0;
}

.cp-memo-item {
  align-items: center;
  border-radius: var(--sh-radius-sm);
  display: flex;
  gap: 4px;
  min-height: var(--sh-row-h);
  padding: 2px 4px 2px 8px;
}

.cp-memo-item:hover {
  background: var(--accent-bg);
}

.cp-memo-text {
  color: var(--text-1);
  flex: 1;
  font-family: var(--font-content);
  font-size: var(--sh-font-sub);
  line-height: 1.5;
  min-width: 0;
  overflow-wrap: anywhere;
}

.cp-memo-act {
  opacity: 0;
}

.cp-memo-act:focus-visible,
.cp-memo-item:hover .cp-memo-act {
  opacity: 1;
}

.cp-memo-add {
  display: flex;
  gap: 6px;
}

.cp-memo-input {
  flex: 1;
  font-size: var(--sh-font-sub);
  height: var(--sh-btn-h-sm);
  min-width: 0;
}
</style>
