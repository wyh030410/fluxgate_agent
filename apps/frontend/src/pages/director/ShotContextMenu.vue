<script setup lang="ts">
import { CheckIcon, CopyIcon, DownloadIcon, FilmIcon, GitBranchIcon, PlayIcon, Trash2Icon, TrashIcon, UnlinkIcon } from "lucide-vue-next";
import { computed, nextTick, onBeforeUnmount, onMounted, ref, unref } from "vue";
import { useI18n } from "vue-i18n";

const {
  t
} = useI18n();
const props = defineProps({
  shot: {},
  x: {},
  y: {},
  visible: {
    type: Boolean
  },
  inCutPath: {
    type: Boolean
  },
  descendantCount: {},
  generateCount: {},
  canPlayCut: {
    type: Boolean
  }
});
const emit = defineEmits(['close', 'play', 'viewCutFrom', 'continue', 'generate', 'activate', 'duplicate', 'detach', 'download', 'delete']);
const menuEl = ref(null);
const list = [];
const state5 = ref(-1);
function fn(arg, arg2) {
  list[arg2] = arg || null;
}
const computedValue = computed(() => {
  const selected_take = props.shot?.selected_take;
  return !!(selected_take && selected_take.status === 'completed' && selected_take.video_url);
});
const computedValue2 = computed(() => (props.shot?.takes?.length ?? 0) > 0);
const computedValue3 = computed(() => {
  const shot2 = props.shot;
  if (!shot2) return [];
  if (shot2.media === 'image') return [{
    key: 'duplicate',
    icon: CopyIcon,
    label: t('director.ctx.duplicate'),
    action: () => emit('duplicate', shot2)
  }, {
    key: 'sep2',
    separator: true
  }, {
    key: 'delete',
    icon: Trash2Icon,
    label: t('director.ctx.delete'),
    danger: true,
    action: () => emit('delete', shot2, false)
  }];
  const list2 = [{
    key: 'play',
    icon: PlayIcon,
    label: t('director.ctx.play'),
    disabled: !computedValue.value,
    action: () => emit('play', shot2)
  }, {
    key: 'viewCutFrom',
    icon: FilmIcon,
    label: t('director.ctx.viewCutFrom'),
    disabled: props.canPlayCut === false,
    action: () => emit('viewCutFrom', shot2)
  }, {
    key: 'sep1',
    separator: true
  }, {
    key: 'activate',
    icon: GitBranchIcon,
    label: t('director.ctx.activate'),
    checked: !!props.inCutPath,
    disabled: !!props.inCutPath,
    action: () => emit('activate', shot2)
  }, {
    key: 'duplicate',
    icon: CopyIcon,
    label: t('director.ctx.duplicate'),
    action: () => emit('duplicate', shot2)
  }];
  return shot2.parent_shot_id && list2.push({
    key: 'detach',
    icon: UnlinkIcon,
    label: t('director.ctx.detach'),
    action: () => emit('detach', shot2)
  }), computedValue.value && list2.push({
    key: 'download',
    icon: DownloadIcon,
    label: t('director.ctx.download'),
    action: () => emit('download', shot2)
  }), list2.push({
    key: 'sep2',
    separator: true
  }), list2.push({
    key: 'delete',
    icon: Trash2Icon,
    label: t('director.ctx.delete'),
    danger: true,
    action: () => emit('delete', shot2, false)
  }), (props.descendantCount ?? 0) > 0 && list2.push({
    key: 'deleteCascade',
    icon: TrashIcon,
    label: t('director.ctx.deleteCascade', {
      n: props.descendantCount
    }),
    danger: true,
    action: () => emit('delete', shot2, true)
  }), list2;
});
const computedValue4 = computed(() => {
  const length = computedValue3.value.filter(item => !item.separator).length,
    value = computedValue3.value.length - length,
    value2 = length * 34 + value * 9 + 12;
  let value3 = props.x,
    value4 = props.y;
  return typeof window < 'u' && (value3 + 216 > window.innerWidth - 8 && (value3 = Math.max(8, window.innerWidth - 216 - 8)), value4 + value2 > window.innerHeight - 8 && (value4 = Math.max(8, value4 - value2))), {
    left: `${value3}px`,
    top: `${value4}px`,
    width: '216px'
  };
});
function fn2(arg) {
  arg.disabled || !arg.action || (arg.action(), emit('close'));
}
function fn3() {
  return computedValue3.value.map((item, index) => !item.separator && !item.disabled ? index : -1).filter(item => item >= 0);
}
function fn4(arg) {
  const value = fn3();
  if (!value.length) return;
  const value2 = value.indexOf(state5.value),
    value3 = value[(value2 + arg + value.length) % value.length];
  state5.value = value3;
  list[value3]?.focus();
}
function handleKeydown(arg) {
  if (arg.key === 'Escape') {
    arg.preventDefault();
    emit('close');
    return;
  }
  if (arg.key === 'ArrowDown') {
    arg.preventDefault();
    fn4(1);
  } else if (arg.key === 'ArrowUp') {
    arg.preventDefault();
    fn4(-1);
  } else if (arg.key === 'Enter' || arg.key === ' ') {
    arg.preventDefault();
    const value = computedValue3.value[state5.value];
    if (value) {
      fn2(value);
    }
  }
}
function fn5(arg) {
  const value = menuEl.value;
  value && arg.target instanceof Node && value.contains(arg.target) || emit('close');
}
function fn6(arg) {
  if (arg.key === 'Escape') {
    emit('close');
  }
}
function fn7() {
  emit('close');
}
onMounted(async () => {
  document.addEventListener('pointerdown', fn5, true);
  document.addEventListener('mousedown', fn5, true);
  document.addEventListener('wheel', fn7, {
    capture: true,
    passive: true
  });
  document.addEventListener('keydown', fn6, true);
  window.addEventListener('resize', fn7);
  window.addEventListener('blur', fn7);
  await nextTick();
  menuEl.value?.focus({
    preventScroll: true
  });
});
onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', fn5, true);
  document.removeEventListener('mousedown', fn5, true);
  document.removeEventListener('wheel', fn7, true);
  document.removeEventListener('keydown', fn6, true);
  window.removeEventListener('resize', fn7);
  window.removeEventListener('blur', fn7);
});
</script>

<template>
  <Teleport to="body">
    <div
      ref_key="menuEl"
      ref="menuEl"
      class="ctx-menu mat-float"
      :style="computedValue4"
      role="menu"
      :aria-label="t('director.ctx.menuTitle')"
      tabindex="-1"
      @keydown="handleKeydown"
      @contextmenu.prevent
    >
      <template v-for="(item, value) in computedValue3" :key="item.key">
        <div v-if="item.separator" class="ctx-sep" role="separator" />
        <button
          v-else
          :ref="arg => fn(arg, value)"
          class="ctx-item"
          :class="{ 'ctx-item--danger': item.danger, 'ctx-item--focused': state5 === value, 'ctx-item--checked': item.checked }"
          role="menuitem"
          type="button"
          tabindex="-1"
          :disabled="item.disabled"
          @click="fn2(item)"
          @mouseenter="$event => !item.disabled &amp;&amp; (state5 = value)"
        >
          <component :is="item.icon" class="ctx-item__icon" :size="15" :stroke-width="1.8" />
          <span class="ctx-item__label">{{ item.label }}</span>
          <CheckIcon v-if="item.checked" class="ctx-item__check" :size="14" :stroke-width="2.2" />
        </button>
      </template>
    </div>
  </Teleport>
</template>

<style scoped>
.ctx-menu {
  animation: ctx-in .14s var(--mat-ease,ease-out) both;
  outline: none;
  padding: 6px;
  position: fixed;
  transform-origin: top left;
  z-index: 9999;
}

@keyframes ctx-in {
  0% {
    opacity: 0;
    transform: scale(.96) translateY(-3px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

html.lite .ctx-menu {
  animation: none;
}

.ctx-item {
  align-items: center;
  background: transparent;
  border: none;
  border-radius: 8px;
  color: var(--text-1);
  cursor: pointer;
  display: flex;
  font: 500 14px var(--font-body);
  gap: 10px;
  height: 34px;
  padding: 0 10px;
  text-align: left;
  transition: background .1s;
  width: 100%;
}

.ctx-item--focused:not(:disabled),
.ctx-item:hover:not(:disabled) {
  background: var(--bg-hover);
}

.ctx-item:disabled {
  color: var(--text-3);
  cursor: default;
  opacity: .55;
}

.ctx-item--checked:disabled {
  color: var(--text-1);
  opacity: 1;
}

.ctx-item--danger {
  color: var(--action-danger);
}

.ctx-item--danger.ctx-item--focused:not(:disabled),
.ctx-item--danger:hover:not(:disabled) {
  background: var(--action-danger-bg);
}

.ctx-item__icon {
  flex-shrink: 0;
  opacity: .8;
}

.ctx-item__label {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.ctx-item__check {
  color: var(--brand);
  flex-shrink: 0;
}

.ctx-sep {
  background: var(--border);
  height: 1px;
  margin: 4px 8px;
}
</style>
