<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import VideoCreateDialog from "@/create/video-dialog/VideoCreateDialog.vue";
import DramaCreateDialog from "@/sidebar/DramaCreateDialog.vue";

const props = defineProps({
  open: {
    type: Boolean
  },
  initialType: {
    default: 'director'
  }
});
const emit = defineEmits(['update:open', 'created']);
const {
  t
} = useI18n();
const list = [{
  id: 'director',
  labelKey: 'shell.newMenu.director'
}, {
  id: 'drama',
  labelKey: 'shell.newMenu.drama'
}];
const initialType2 = ref(props.initialType);
const state2 = ref('');
const computedValue = computed(() => initialType2.value === 'drama' ? DramaCreateDialog : VideoCreateDialog);
function fn(value) {
  initialType2.value = value;
}
function fn2(arg) {
  if (!arg) {
    emit('update:open', false);
  }
}
watch(() => props.open, arg => {
  if (arg) {
    initialType2.value = props.initialType;
    state2.value = '';
  }
});
</script>

<template>
  <span v-if="false" />
</template>

<style scoped>
.pcd-switch {
  align-self: flex-start;
  background: var(--bg-2);
  border-radius: 10px;
  display: inline-flex;
  gap: 2px;
  padding: 2px;
}

.pcd-switch-item {
  align-items: center;
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background: transparent;
  border: none;
  border-radius: 8px;
  color: var(--text-2);
  cursor: pointer;
  display: inline-flex;
  font: 500 13px/1 var(--font-body);
  gap: 7px;
  height: 30px;
  padding: 0 12px 0 8px;
  transition: background var(--sh-dur-hover) var(--sh-ease),color var(--sh-dur-hover) var(--sh-ease);
}

.pcd-switch-item:hover {
  color: var(--text-0);
}

.pcd-switch-item.is-active {
  background: var(--sh-bg-float);
  box-shadow: 0 0 0 1px var(--border);
  color: var(--text-0);
}

.pcd-switch-item:focus-visible {
  box-shadow: 0 0 0 2px var(--button-focus);
  outline: none;
}
</style>

<style>
html.lite .pcd-switch-item {
  transition: none !important;
}
</style>
