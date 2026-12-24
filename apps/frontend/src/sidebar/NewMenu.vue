<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { fn_bn } from "@/vendor/nuxt.js";
import { showError } from "@/shared/lib/diagnostics.js";
import { fn_UK } from "@/shared/lib/dramasStore.js";
import ProjectTypeIcon from "@/projects/icon/ProjectTypeIcon.vue";
import { createTypedSession } from "@/projects/session-status/lib/quickSessionStatus.js";
import ProjectCreateDialog from "@/sidebar/ProjectCreateDialog.vue";

const props = defineProps({
  open: {
    type: Boolean
  },
  anchorEl: {},
  railCollapsed: {
    type: Boolean
  }
});
const emit = defineEmits(['update:open', 'navigated']);
const {
  t
} = useI18n();
const value = fn_bn();
const {
  isVisible
} = fn_UK();
const list = [{
  kind: 'chat',
  icon: 'quick',
  labelKey: 'shell.newMenu.chat',
  moduleId: 'chat'
}, {
  kind: 'image',
  icon: 'imagegen',
  labelKey: 'shell.newMenu.image',
  moduleId: 'image'
}, {
  kind: 'video',
  icon: 'video',
  labelKey: 'shell.newMenu.video',
  moduleId: 'video'
}, {
  kind: 'ecom',
  icon: 'ecom',
  labelKey: 'shell.newMenu.ecom',
  moduleId: 'ecom'
}, {
  kind: 'outfit',
  icon: 'outfit',
  labelKey: 'shell.newMenu.outfit',
  moduleId: 'outfit'
}];
const list2 = [{
  type: 'director',
  labelKey: 'shell.newMenu.director',
  moduleId: 'director'
}];
const computedValue = computed(() => list.filter(item => isVisible.value(item.moduleId)));
const computedValue2 = computed(() => list2.filter(item => isVisible.value(item.moduleId)));
const initialType = ref(null);
let value2 = false;
const panelEl = ref(null);
const state2 = ref({});
function fn() {
  emit('update:open', false);
}
function fn2() {
  const anchorEl2 = props.anchorEl;
  if (!anchorEl2 || typeof window > 'u') return;
  const boundingClientRect = anchorEl2.getBoundingClientRect(),
    offsetWidth = panelEl.value?.offsetWidth || 196,
    offsetHeight = panelEl.value?.offsetHeight || 277;
  let top = boundingClientRect.bottom + 4,
    left = boundingClientRect.left;
  if (props.railCollapsed) {
    top = boundingClientRect.top;
    left = boundingClientRect.right + 6;
  }
  if (top + offsetHeight > window.innerHeight - 8) {
    top = Math.max(8, window.innerHeight - offsetHeight - 8);
  }
  left = Math.max(8, Math.min(left, window.innerWidth - offsetWidth - 8));
  state2.value = {
    position: 'fixed',
    top: `${Math.round(top)}px`,
    left: `${Math.round(left)}px`,
    minWidth: props.railCollapsed ? '188px' : `${Math.max(188, Math.round(boundingClientRect.width))}px`,
    zIndex: 'var(--z-menu)'
  };
}
watch(() => props.open, async arg => {
  if (arg) {
    fn2();
    await nextTick();
    fn2();
  }
});
async function handleNewSession(arg) {
  if (fn(), arg === 'chat' && !value2) {
    value2 = true;
    try {
      emit('navigated');
      await createTypedSession(arg, value, t(`shell.newSession.${arg}`));
    } catch (error) {
      showError(error);
    } finally {
      value2 = false;
    }
  }
}
function openProjectDialog(arg = 'director') {
  fn();
}
async function handleCreated(arg) {
  initialType.value = null;
  emit('navigated');
  await value.push(arg);
}
defineExpose({
  handleNewSession,
  openProjectDialog
});
function fn3(arg) {
  if (!props.open) return;
  const target = arg.target;
  if (target) {
    panelEl.value?.contains(target) || props.anchorEl?.contains(target) || fn();
  }
}
function fn4(arg) {
  if (arg.key === 'Escape' && props.open) {
    arg.stopPropagation();
    fn();
    props.anchorEl?.focus();
  }
}
onMounted(() => {
  document.addEventListener('pointerdown', fn3, true);
  document.addEventListener('keydown', fn4);
  window.addEventListener('resize', fn2);
});
onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', fn3, true);
  document.removeEventListener('keydown', fn4);
  window.removeEventListener('resize', fn2);
});
</script>

<template>
  <Teleport to="body">
    <div
      v-if="open"
      ref_key="panelEl"
      ref="panelEl"
      class="nm-panel sh-float"
      :style="state2"
      role="menu"
      data-testid="new-menu"
      @click.stop
    >
      <div class="sh-list">
        <button
          v-for="item in computedValue"
          :key="item.kind"
          type="button"
          role="menuitem"
          class="sh-row nm-row"
          :data-testid="`new-menu-${item.kind}`"
          @click="handleNewSession(item.kind)"
        >
          <ProjectTypeIcon :type="item.icon" :size="22" />
          <span class="sh-row-title">{{ t(item.labelKey) }}</span>
        </button>
        <div v-if="computedValue2.length" class="sh-sep" data-testid="new-menu-sep" />
        <button
          v-for="item in computedValue2"
          :key="item.type"
          type="button"
          role="menuitem"
          class="sh-row nm-row"
          :data-testid="`new-menu-${item.type}`"
          @click="openProjectDialog(item.type)"
        >
          <ProjectTypeIcon :type="item.type" :size="22" />
          <span class="sh-row-title">{{ t(item.labelKey) }}</span>
        </button>
      </div>
    </div>
    <ProjectCreateDialog
      v-if="initialType"
      :open="true"
      :initial-type="initialType"
      @update:open="$event || (initialType = null);"
      @created="handleCreated"
    />
  </Teleport>
</template>

<style scoped>
.nm-panel {
  padding: 6px;
}

.nm-row {
  gap: 9px;
  height: 36px;
  min-height: 36px;
  padding: 0 10px 0 8px;
}
</style>
