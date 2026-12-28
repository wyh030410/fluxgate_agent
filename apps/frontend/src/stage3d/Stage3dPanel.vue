<script lang="ts">
import { Redo2Icon, Undo2Icon, XIcon } from "lucide-vue-next";
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, unref } from "vue";
import { useI18n } from "vue-i18n";
import { lite } from "@/shared/lib/theme.js";
import { toast2 } from "@/vendor/reka-ui.js";
import { orbitOfCamera } from "@/quick/asset-picker/lib/stage3dDocument.js";
import { activeCamera, const_Kn, fn_Bn, fn_Mo2, fn_ko, fn_xo, fn_ye } from "@/quick/asset-picker/lib/stage3dDraft.js";
import { fn_Ao, fn_Co2, fn_Po2, fn_Qo, fn_So2, fn_Uo2, fn_Vn2, fn_zo } from "@/quick/asset-picker/lib/stage3dCamera.js";
import Stage3dLists from "@/stage3d/Stage3dLists.vue";
import { fn_Nl, fn_ah, fn_ch, fn_dh, fn_el, fn_lh, fn_oh, fn_rh, fn_uh } from "@/stage3d/lib/stageRenderer.js";
import Stage3dViewport from "@/stage3d/Stage3dViewport.vue";
import Stage3dInspector from "@/stage3d/Stage3dInspector.vue";

function fn_lS(stage, arg, arg2 = {}) {
  const width = Math.max(2, Math.round(arg.width)),
    height = Math.max(2, Math.round(arg.height)),
    renderStage = fn_Mo2(stage, {
      labels: false
    }),
    value = {
      visible: fn_xo(stage),
      color: fn_Nl(const_Kn[fn_Bn(stage)].ground)
    };
  let value2 = null;
  const value3 = fn_ah();
  try {
    const element2 = document.createElement('canvas');
    element2.width = width;
    element2.height = height;
    value2 = fn_rh(element2);
    const value5 = fn_el(value2);
    if (value5 === null) throw new Error('stage scene internals are not available');
    return value2.setMode('camera'), value2.setSize({
      width,
      height
    }), value2.render(renderStage), fn_ch(value5, arg2.lite !== true), fn_oh(value5, value3, stage), fn_lh(value5, value.visible, value.color), value5.renderer.render(value5.scene, value5.camera), {
      dataUrl: element2.toDataURL('image/png'),
      width,
      height,
      renderer: '3d'
    };
  } catch (error) {
    error instanceof Error && /WebGL/i.test(error.message) || console.warn('[stage3d] 3D 导出失败，改用 2D：', error);
  } finally {
    fn_uh(value3);
    value2?.dispose();
  }
  const element = document.createElement('canvas');
  element.width = width;
  element.height = height;
  const context = element.getContext('2d');
  if (context === null) throw new Error('无法创建导出画布');
  const value4 = activeCamera(stage),
    view = {
      eye: [value4.x, value4.y, value4.z],
      target: [value4.targetX, value4.targetY, value4.targetZ],
      focal: fn_Uo2(height, value4.fov),
      width,
      height
    };
  return fn_dh({
    ctx: context,
    width,
    height,
    ratio: 1,
    stage,
    renderStage,
    view,
    poseCamera: orbitOfCamera(value4),
    grid: value.visible,
    cameras: false,
    marker: null,
    accent: '#000000'
  }), {
    dataUrl: element.toDataURL('image/png'),
    width,
    height,
    renderer: '2d'
  };
}
</script>

<script setup lang="ts">
const props = defineProps({
  stage: {},
  aspect: {},
  resettable: {
    type: Boolean,
    default: false
  },
  exportHandler: {}
});
const emit = defineEmits(['change', 'close']);
const {
  t
} = useI18n();
const rootRef = ref(null);
const stage2 = shallowRef(fn_ko(props.stage));
const selection = ref({
  kind: 'actor',
  id: stage2.value.actors[0].id
});
const mode = ref('free');
const state = ref(null);
const disabled = ref(false);
const aspect2 = computed(() => fn_Po2(props.aspect));
const value = fn_Qo(stage2.value);
const state2 = ref(false);
const state3 = ref(false);
function fn() {
  state2.value = value.canUndo();
  state3.value = value.canRedo();
}
function fn2(arg, arg2) {
  return arg2 === null ? true : arg2.kind === 'actor' ? arg.actors.some(actor => actor.id === arg2.id) : arg2.kind === 'prop' ? (arg.props ?? []).some(prop => prop.id === arg2.id) : arg.cameras.some(camera => camera.id === arg2.id);
}
function fn3(value2) {
  stage2.value = value2;
  if (!fn2(value2, selection.value)) {
    selection.value = null;
  }
  fn();
  emit('change', value2);
}
function handleEdit(arg, arg2) {
  if (arg !== stage2.value) {
    value.commit(arg, arg2);
    fn3(arg);
  }
}
function handleSettle() {
  value.seal();
}
function handleClick() {
  const value2 = value.undo();
  if (value2) {
    fn3(value2);
  }
}
function handleClick2() {
  const value2 = value.redo();
  if (value2) {
    fn3(value2);
  }
}
function handleSelect(value2) {
  selection.value = value2;
}
function handleAdd(arg) {
  const value2 = fn_So2(stage2.value, arg);
  if (value2.selection !== null) {
    handleEdit(value2.stage);
    selection.value = value2.selection;
  }
}
function handleRemove(arg) {
  if (fn_Vn2(stage2.value, arg)) {
    handleEdit(fn_Ao(stage2.value, arg));
  }
}
function handleSetCurrent(arg) {
  handleEdit(fn_Co2(stage2.value, arg));
}
function handleClick3() {
  const value2 = fn_ye();
  handleEdit(value2);
  selection.value = {
    kind: 'actor',
    id: value2.actors[0].id
  };
  mode.value = 'free';
}
async function handleClick4() {
  if (!disabled.value) {
    disabled.value = true;
    try {
      const value2 = fn_lS(stage2.value, fn_zo(aspect2.value), {
        lite: lite.value
      });
      if (await props.exportHandler(value2)) {
        emit('close');
      }
    } catch (error) {
      console.warn('[stage3d] export failed', error);
      toast2.error(t('stage3d.exportFailed'));
    } finally {
      disabled.value = false;
    }
  }
}
function handleClick5() {
  emit('close');
}
function fn4(arg) {
  const value2 = arg;
  if (!value2 || !value2.tagName) return false;
  if (value2.tagName === 'TEXTAREA' || value2.tagName === 'SELECT' || value2.isContentEditable) return true;
  if (value2.tagName !== 'INPUT') return false;
  const type2 = value2.type;
  return type2 !== 'range' && type2 !== 'checkbox' && type2 !== 'radio' && type2 !== 'button';
}
function fn5(arg) {
  if (!rootRef.value || document.querySelector('.sh-overlay')) return;
  const ctrlKey = arg.ctrlKey || arg.metaKey;
  if (arg.key === 'Escape') {
    arg.preventDefault();
    arg.stopPropagation();
    handleClick5();
    return;
  }
  if (ctrlKey && !arg.altKey && arg.key.toLowerCase() === 'z') {
    if (fn4(arg.target)) return;
    arg.preventDefault();
    arg.stopPropagation();
    if (arg.shiftKey) {
      handleClick2();
    } else {
      handleClick();
    }
    return;
  }
  if (ctrlKey && !arg.altKey && !arg.shiftKey && arg.key.toLowerCase() === 'y') {
    if (fn4(arg.target)) return;
    arg.preventDefault();
    arg.stopPropagation();
    handleClick2();
    return;
  }
  if ((arg.key === 'Delete' || arg.key === 'Backspace') && !ctrlKey && !fn4(arg.target) && selection.value && fn_Vn2(stage2.value, selection.value)) {
    arg.preventDefault();
    arg.stopPropagation();
    handleRemove(selection.value);
  }
}
let activeElement = null;
onMounted(() => {
  activeElement = document.activeElement;
  window.addEventListener('keydown', fn5, true);
  rootRef.value?.focus({
    preventScroll: true
  });
});
onBeforeUnmount(() => {
  window.removeEventListener('keydown', fn5, true);
  try {
    activeElement?.focus?.({
      preventScroll: true
    });
  } catch {}
});
</script>

<template>
  <Teleport to="body">
    <div
      ref_key="rootRef"
      ref="rootRef"
      class="s3d"
      role="dialog"
      aria-modal="true"
      :aria-label="t('stage3d.title')"
      tabindex="-1"
      :data-renderer="state ?? ''"
      data-testid="stage3d-panel"
    >
      <header class="s3d-head app-drag">
        <h2 class="s3d-title">{{ t('stage3d.title') }}</h2>
        <div class="s3d-head-actions">
          <button
            type="button"
            class="sh-icon-btn"
            :disabled="!state2"
            :title="t('stage3d.undo')"
            :aria-label="t('stage3d.undo')"
            data-testid="stage3d-undo"
            @click="handleClick"
          >
            <Undo2Icon :size="16" :stroke-width="1.75" />
          </button>
          <button
            type="button"
            class="sh-icon-btn"
            :disabled="!state3"
            :title="t('stage3d.redo')"
            :aria-label="t('stage3d.redo')"
            data-testid="stage3d-redo"
            @click="handleClick2"
          >
            <Redo2Icon :size="16" :stroke-width="1.75" />
          </button>
          <button
            v-if="resettable"
            type="button"
            class="sh-btn sh-btn-ghost sh-btn-sm"
            data-testid="stage3d-reset"
            @click="handleClick3"
          >{{ t('stage3d.reset') }}</button>
          <button
            type="button"
            class="sh-icon-btn"
            :title="t('common.close')"
            :aria-label="t('common.close')"
            data-testid="stage3d-close"
            @click="handleClick5"
          >
            <XIcon :size="16" :stroke-width="1.75" />
          </button>
        </div>
      </header>
      <div class="s3d-body">
        <aside class="s3d-left sh-scroll">
          <Stage3dLists
            :stage="stage2"
            :selection="selection"
            @select="handleSelect"
            @add="handleAdd"
            @remove="handleRemove"
            @set-current="handleSetCurrent"
          />
        </aside>
        <section class="s3d-center">
          <Stage3dViewport
            v-model:mode="mode"
            :stage="stage2"
            :selection="selection"
            :aspect="aspect2"
            @select="handleSelect"
            @edit="handleEdit"
            @settle="handleSettle"
            @renderer="state = $event"
          />
        </section>
        <aside class="s3d-right sh-scroll">
          <Stage3dInspector
            :stage="stage2"
            :selection="selection"
            :aspect="aspect2"
            @edit="handleEdit"
            @settle="handleSettle"
          />
        </aside>
      </div>
      <footer class="s3d-foot">
        <button type="button" class="sh-btn sh-btn-secondary" data-testid="stage3d-cancel" @click="handleClick5">{{ t('common.cancel') }}</button>
        <button
          type="button"
          class="sh-btn sh-btn-primary"
          :disabled="disabled"
          :aria-busy="disabled"
          data-testid="stage3d-export"
          @click="handleClick4"
        ><span v-if="disabled" class="s3d-spin" />{{ t('stage3d.export') }}</button>
      </footer>
    </div>
  </Teleport>
</template>

<style>
.s3d {
  background: var(--sh-bg-page);
  color: var(--text-0);
  display: flex;
  flex-direction: column;
  font: 400 var(--sh-font-body)/var(--sh-leading) var(--font-body);
  inset: 0;
  outline: none;
  position: fixed;
  z-index: 110;
}

.s3d-head {
  align-items: center;
  border-bottom: 1px solid var(--border);
  display: flex;
  flex-shrink: 0;
  gap: var(--sp-3);
  height: var(--titlebar-h,48px);
  justify-content: space-between;
  min-height: var(--titlebar-h,48px);
  padding: 0 calc(var(--titlebar-controls-w, 0px) + var(--sp-3)) 0 calc(var(--titlebar-controls-left, 0px) + var(--sp-4));
}

.s3d-title {
  color: var(--text-0);
  font: 600 var(--sh-font-body)/1.4 var(--font-body);
  margin: 0;
}

.s3d-head-actions {
  align-items: center;
  display: flex;
  gap: var(--sp-1);
}

.s3d-body {
  display: flex;
  flex: 1;
  min-height: 0;
}

.s3d-left,
.s3d-right {
  background: var(--sh-bg-panel);
  flex-shrink: 0;
  overflow-y: auto;
}

.s3d-left {
  border-right: 1px solid var(--border);
  padding: var(--sp-3) var(--sp-2);
  width: 240px;
}

.s3d-right {
  border-left: 1px solid var(--border);
  padding: var(--sp-4);
  width: 280px;
}

.s3d-center {
  display: flex;
  flex: 1;
  min-height: 0;
  min-width: 0;
}

.s3d-foot {
  align-items: center;
  border-top: 1px solid var(--border);
  display: flex;
  flex-shrink: 0;
  gap: var(--sp-2);
  justify-content: flex-end;
  padding: var(--sp-3) var(--sp-4);
}

.s3d-spin {
  animation: s3d-spin .7s linear infinite;
  border: 1.5px solid;
  border-radius: 50%;
  border-right: 1.5px solid transparent;
  height: 12px;
  width: 12px;
}

@keyframes s3d-spin {
  to {
    transform: rotate(1turn);
  }
}

html.lite .s3d *,
html.lite .s3d :after,
html.lite .s3d :before {
  transition: none !important;
}

@media (prefers-reduced-motion:reduce) {
  .s3d * {
    transition: none !important;
  }
  .s3d-spin {
    animation: none;
  }
}
</style>
