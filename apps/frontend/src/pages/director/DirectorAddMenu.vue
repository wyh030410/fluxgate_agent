<script setup lang="ts">
import { BoxIcon, ClapperboardIcon, ImageIcon, LibraryIcon, TypeIcon, UploadIcon } from "lucide-vue-next";
import { computed, onUnmounted, ref, unref, watch } from "vue";
import { useDirectorCtx } from "@/pages/director/lib/directorDefaults.js";

const const_Oa = 216;
const const_sb = 216;

const {
  t,
  addMenu,
  onAddMenuPick
} = useDirectorCtx();
const list = [{
  key: 'videoShot',
  label: 'director.flow.add.videoShot',
  icon: ClapperboardIcon
}, {
  key: 'imageShot',
  label: 'director.flow.add.imageShot',
  icon: ImageIcon
}, {
  key: 'text',
  label: 'director.flow.add.text',
  icon: TypeIcon
}, {
  key: 'upload',
  label: 'director.flow.add.upload',
  icon: UploadIcon,
  group: 'director.flow.add.image'
}, {
  key: 'library',
  label: 'director.flow.add.library',
  icon: LibraryIcon,
  group: 'director.flow.add.image'
}, {
  key: 'stage',
  label: 'director.flow.add.stage',
  icon: BoxIcon,
  group: 'director.flow.add.image'
}];
const menuEl = ref(null);
const computedValue = computed(() => {
  const value = addMenu.value;
  if (!value) return {};
  const value2 = Math.max(8, Math.min(value.x, window.innerWidth - const_Oa - 8)),
    value3 = Math.max(8, Math.min(value.y, window.innerHeight - const_sb - 8));
  return {
    left: `${value2}px`,
    top: `${value3}px`,
    width: `${const_Oa}px`
  };
});
function fn() {
  addMenu.value = null;
}
function fn2(arg) {
  if (menuEl.value && !menuEl.value.contains(arg.target)) {
    fn();
  }
}
function fn3(arg) {
  if (arg.key === 'Escape') {
    fn();
  }
}
function fn4(arg) {
  const value = arg ? window.addEventListener : window.removeEventListener;
  value.call(window, 'pointerdown', fn2, true);
  value.call(window, 'keydown', fn3);
  value.call(window, 'blur', fn);
  value.call(window, 'wheel', fn, {
    passive: true
  });
}
watch(() => !!addMenu.value, arg => fn4(arg));
onUnmounted(() => fn4(false));
</script>

<template>
  <Teleport to="body">
    <div
      v-if="addMenu"
      ref_key="menuEl"
      ref="menuEl"
      class="flow-add-menu mat-float"
      :style="computedValue"
      role="menu"
      :aria-label="t('director.flow.add.title')"
      data-testid="flow-add-menu"
      @contextmenu.prevent
    >
      <button
        v-for="item in list"
        :key="item.key"
        type="button"
        class="flow-add-item"
        role="menuitem"
        :data-testid="`flow-add-${item.key}`"
        @click="onAddMenuPick(item.key)"
      >
        <component :is="item.icon" class="flow-add-icon" :size="15" :stroke-width="1.8" />
        <span class="flow-add-label">{{ t(item.label) }}</span>
        <span v-if="item.group" class="flow-add-group">{{ t(item.group) }}</span>
      </button>
    </div>
  </Teleport>
</template>

<style scoped>
.flow-add-menu {
  outline: none;
  padding: 6px;
  position: fixed;
  z-index: 9999;
}

.flow-add-item {
  align-items: center;
  background: transparent;
  border: none;
  border-radius: 8px;
  color: var(--text-1);
  cursor: pointer;
  display: flex;
  font-size: 14px;
  gap: 10px;
  height: 34px;
  padding: 0 10px;
  text-align: left;
  width: 100%;
}

.flow-add-item:hover {
  background: var(--bg-hover);
}

.flow-add-icon {
  flex-shrink: 0;
  opacity: .8;
}

.flow-add-label {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.flow-add-group {
  color: var(--text-3);
  flex-shrink: 0;
  font-size: 12px;
}
</style>
