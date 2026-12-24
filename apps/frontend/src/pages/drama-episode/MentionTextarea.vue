<script setup>
import { AudioLinesIcon, MapPinIcon, PackageIcon, UserIcon } from "lucide-vue-next";
import { computed, nextTick, onBeforeUnmount, onMounted, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { fn_Cr, fn_Qo, fn_Yo, fn_ht, fn_wr } from "@/copilot/lib/copilotBridge.js";

const const_na = 240;
const const_ia = 220;

const {
  t
} = useI18n();
const fn = arg => arg === 'voice' ? AudioLinesIcon : arg === 'scene' ? MapPinIcon : arg === 'prop' ? PackageIcon : UserIcon;
const props = defineProps({
  modelValue: {
    type: String,
    default: ''
  },
  options: {
    type: Array,
    default: () => []
  },
  rows: {
    type: [Number, String],
    default: 4
  },
  placeholder: {
    type: String,
    default: ''
  },
  inputClass: {
    type: String,
    default: ''
  }
});
const emit = defineEmits(['update:modelValue', 'commit']);
const wrapEl = ref(null);
const taEl = ref(null);
const backdropEl = ref(null);
const target = ref(props.modelValue);
const state = ref({
  open: false,
  start: 0,
  trigger: '@',
  query: '',
  top: 0,
  left: 0
});
const state2 = ref(0);
const dropdownEl = ref(null);
watch(state2, () => {
  nextTick(() => {
    dropdownEl.value?.querySelector('.mention-option.highlighted')?.scrollIntoView({
      block: 'nearest'
    });
  });
});
function fn2(arg) {
  if (state.value.open && arg?.target !== taEl.value && !dropdownEl.value?.contains(arg?.target)) {
    handleClick();
  }
}
onMounted(() => {
  window.addEventListener('scroll', fn2, true);
  window.addEventListener('resize', fn2);
});
onBeforeUnmount(() => {
  window.removeEventListener('scroll', fn2, true);
  window.removeEventListener('resize', fn2);
});
watch(() => props.modelValue, value => {
  if (value !== target.value) {
    target.value = value;
    state.value.open = false;
  }
});
const computedValue = computed(() => fn_ht(props.options));
const innerHTML = computed(() => fn_Qo(target.value, props.options));
function fn3() {
  const value = taEl.value;
  return value ? fn_wr(value.value, value.selectionStart, props.options) : null;
}
function fn4() {
  const value = taEl.value;
  return fn_Cr(value.value, value.selectionStart, props.options, true);
}
function fn5() {
  const value = taEl.value;
  return fn_Cr(value.value, value.selectionStart, props.options, false);
}
const computedValue2 = computed(() => {
  const lowerCase = state.value.query.trim().toLowerCase(),
    value = props.options.filter(option => (option.trigger || '@') === state.value.trigger);
  return lowerCase ? value.filter(item => String(item.value).toLowerCase().includes(lowerCase) || String(item.label || '').toLowerCase().includes(lowerCase)) : value;
});
const computedValue3 = computed(() => {
  const list = [];
  for (const item of computedValue2.value) {
    const group = item.group || t('components.mention.fallbackGroup'),
      value = list.find(item2 => item2.group === group);
    if (value) {
      value.options.push(item);
    } else {
      list.push({
        group,
        options: [item]
      });
    }
  }
  return list;
});
const computedValue4 = computed(() => computedValue3.value.flatMap(item => item.options));
function fn6(arg, arg2) {
  let length = 0;
  for (let count = 0; count < arg; count++) {
    length += computedValue3.value[count].options.length;
  }
  return length + arg2;
}
const computedValue5 = computed(() => state.value.above ? {
  left: `${state.value.left}px`,
  bottom: `${window.innerHeight - state.value.top}px`
} : {
  left: `${state.value.left}px`,
  top: `${state.value.top}px`
});
function fn7(arg, arg2) {
  const element = document.createElement('div'),
    value = getComputedStyle(arg),
    list = ['boxSizing', 'width', 'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft', 'borderTopWidth', 'borderRightWidth', 'borderBottomWidth', 'borderLeftWidth', 'fontFamily', 'fontSize', 'fontWeight', 'lineHeight', 'letterSpacing', 'textIndent'];
  element.style.position = 'absolute';
  element.style.visibility = 'hidden';
  element.style.whiteSpace = 'pre-wrap';
  element.style.wordWrap = 'break-word';
  element.style.top = '0';
  element.style.left = '-9999px';
  for (const item of list) {
    element.style[item] = value[item];
  }
  element.textContent = arg.value.substring(0, arg2);
  const element2 = document.createElement('span');
  element2.textContent = arg.value.substring(arg2) || '.';
  element.appendChild(element2);
  document.body.appendChild(element);
  const value2 = {
    top: element2.offsetTop,
    left: element2.offsetLeft
  };
  document.body.removeChild(element);
  const lineHeight = parseFloat(value.lineHeight) || parseFloat(value.fontSize) * 1.7 || 20;
  return {
    ...value2,
    lineHeight
  };
}
function fn8() {
  const value = fn3();
  if (!value) {
    state.value.open = false;
    return;
  }
  if (computedValue.value.some(([arg]) => arg === value.trigger + value.query)) {
    state.value.open = false;
    return;
  }
  const value2 = taEl.value,
    value3 = fn7(value2, value2.selectionStart),
    boundingClientRect = value2.getBoundingClientRect(),
    value4 = Math.max(0, (wrapEl.value?.clientWidth || const_na) - const_na),
    value5 = boundingClientRect.top + value3.top + value3.lineHeight - value2.scrollTop + 4,
    above = value5 + const_ia > window.innerHeight - 8 && value3.top > const_ia;
  state.value = {
    open: true,
    start: value.start,
    trigger: value.trigger,
    query: value.query,
    top: above ? boundingClientRect.top + value3.top - value2.scrollTop - 4 : value5,
    left: boundingClientRect.left + Math.min(value3.left, value4),
    above
  };
  state2.value = 0;
}
function handleClick() {
  state.value.open = false;
}
function fn9(value, arg) {
  const value2 = taEl.value;
  if (value2) {
    value2.value = value;
    value2.focus();
    if (arg != null) {
      value2.setSelectionRange(arg, arg);
    }
  }
  target.value = value;
  handleClick();
  emit('update:modelValue', value);
  emit('commit', value);
}
function handleInput(arg) {
  target.value = arg.target.value;
  emit('update:modelValue', arg.target.value);
  fn8();
}
function handleScroll() {
  if (backdropEl.value && taEl.value) {
    backdropEl.value.scrollTop = taEl.value.scrollTop;
    backdropEl.value.scrollLeft = taEl.value.scrollLeft;
  }
  handleClick();
}
function handleKeydown(arg) {
  if (arg.isComposing) return;
  const value = taEl.value;
  if (value && (arg.key === 'Backspace' || arg.key === 'Delete') && value.selectionStart === value.selectionEnd) {
    const value2 = arg.key === 'Backspace' ? fn4() : fn5();
    if (value2) {
      arg.preventDefault();
      const value3 = value.value.slice(0, value2.start) + value.value.slice(value2.end);
      fn9(value3, value2.start);
      return;
    }
  }
  if (!state.value.open) return;
  const length = computedValue4.value.length;
  if (arg.key === 'ArrowDown') {
    arg.preventDefault();
    if (length) {
      state2.value = (state2.value + 1) % length;
    }
  } else {
    if (arg.key === 'ArrowUp') {
      arg.preventDefault();
      if (length) {
        state2.value = (state2.value - 1 + length) % length;
      }
    } else {
      if (arg.key === 'Enter' || arg.key === 'Tab') {
        if (length) {
          arg.preventDefault();
          fn10(computedValue4.value[state2.value] || computedValue4.value[0]);
        }
      } else {
        if (arg.key === 'Escape') {
          arg.preventDefault();
          handleClick();
        }
      }
    }
  }
}
function fn10(arg) {
  const value = taEl.value;
  if (!value) return;
  const selectionStart = value.selectionStart,
    value2 = value.value.slice(0, state.value.start),
    value3 = value.value.slice(selectionStart),
    value4 = `${fn_Yo(arg)}${arg.trigger === '#' ? '' : ' '}`,
    value5 = value2 + value4 + value3;
  fn9(value5, value2.length + value4.length);
}
function handleBlur(arg) {
  handleClick();
  emit('commit', arg.target.value);
}
</script>

<template>
  <div class="mention-textarea" ref_key="wrapEl" ref="wrapEl">
    <div ref_key="backdropEl" ref="backdropEl" :class="inputClass" class="mention-backdrop" aria-hidden="true">
      <div class="mention-backdrop-content" v-html="innerHTML" />
    </div>
    <textarea
      ref_key="taEl"
      ref="taEl"
      :class="inputClass"
      class="mention-input"
      :rows="rows"
      :placeholder="placeholder"
      :value="target"
      @input="handleInput"
      @keydown="handleKeydown"
      @blur="handleBlur"
      @click="handleClick"
      @scroll="handleScroll"
    ></textarea>
    <Teleport to="body">
      <div
        v-if="state.open"
        ref_key="dropdownEl"
        ref="dropdownEl"
        class="mention-dropdown"
        :style="computedValue5"
      >
        <template v-if="computedValue3.length">
          <template v-for="(item, index) in computedValue3" :key="item.group">
            <div class="mention-group-label">{{ item.group }}</div>
            <button
              v-for="(option, index2) in item.options"
              :key="item.group + '-' + option.value"
              type="button"
              class="mention-option"
              :class="{ highlighted: fn6(index, index2) === state2 }"
              @mousedown.prevent="fn10(option)"
              @mousemove="state2 = fn6(index, index2)"
            >
              <span
                class="mention-avatar"
                :class="`mention-avatar-${option.kind === 'scene' ? 'scene' : option.kind === 'prop' ? 'prop' : 'role'}`"
              >
                <img
                  v-if="option.image"
                  :src="option.image"
                  alt=""
                  @error="$event.target.style.display = 'none'"
                >
                <component v-else :is="fn(option.kind)" :size="12" :stroke-width="2" />
              </span>
              <span class="mention-name">{{ option.trigger || '@' }}{{ option.label }}</span>
              <span class="mention-type">{{ option.group }}</span>
            </button>
          </template>
        </template>
        <div v-else class="mention-empty">{{ t(state.trigger === '#' ? 'characterVoice.noMatch' : 'components.mention.noMatch') }}</div>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
.mention-textarea {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
  min-width: 0;
  position: relative;
}

.mention-backdrop {
  background: transparent;
  border-color: transparent;
  box-shadow: none;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
  position: absolute;
  z-index: 0;
}

.mention-backdrop-content {
  white-space: pre-wrap;
  word-wrap: break-word;
  overflow-wrap: break-word;
}

.mention-input {
  background: transparent !important;
  caret-color: var(--text-0);
  color: transparent;
  flex: 1;
  min-height: 0;
  position: relative;
  resize: none;
  width: 100%;
  z-index: 1;
}

.mention-input::-moz-placeholder {
  color: var(--text-3);
}

.mention-input::placeholder {
  color: var(--text-3);
}

.mention-backdrop :deep(.mention-token) {
  border-radius: 4px;
  font-weight: 600;
}

.mention-backdrop :deep(.mention-token-role) {
  background: var(--accent-bg);
  color: var(--accent-text);
}

.mention-backdrop :deep(.mention-token-scene),
.mention-backdrop :deep(.mention-token-voice) {
  background: var(--success-bg);
  color: var(--tag-success-text);
}

.mention-dropdown {
  background: var(--surface-raised);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-lg);
  max-height: 220px;
  overflow-y: auto;
  padding: 5px;
  position: fixed;
  width: 240px;
  z-index: var(--z-menu);
}

.mention-group-label {
  color: var(--text-3);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: .02em;
  padding: 6px 8px 3px;
}

.mention-option {
  align-items: center;
  background: transparent;
  border: none;
  border-radius: var(--radius-sm);
  cursor: pointer;
  display: flex;
  gap: 8px;
  padding: 5px 8px;
  text-align: left;
  width: 100%;
}

.mention-option.highlighted {
  background: var(--accent-bg);
}

.mention-avatar {
  align-items: center;
  background: var(--bg-2);
  border-radius: 50%;
  color: var(--text-2);
  display: inline-flex;
  flex-shrink: 0;
  font-size: 11px;
  font-weight: 700;
  height: 20px;
  justify-content: center;
  overflow: hidden;
  width: 20px;
}

.mention-avatar img {
  display: block;
  height: 100%;
  -o-object-fit: cover;
  object-fit: cover;
  width: 100%;
}

.mention-avatar-role {
  background: var(--accent-bg);
  color: var(--accent-text);
}

.mention-avatar-scene {
  background: var(--success-bg);
  color: var(--tag-success-text);
}

.mention-avatar-prop {
  background: var(--bg-2);
  color: var(--text-2);
}

.mention-name {
  color: var(--text-0);
  flex: 1;
  font-size: 13px;
  font-weight: 550;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.mention-type {
  color: var(--text-3);
  flex-shrink: 0;
  font-size: 11px;
}

.mention-empty {
  color: var(--text-3);
  font-size: 13px;
  padding: 10px;
  text-align: center;
}
</style>
