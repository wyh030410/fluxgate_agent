<script setup lang="ts">
import { computed } from "vue";
import { useDirectorCtx } from "@/pages/director/lib/directorDefaults.js";

const {
  generateCount,
  generateShot,
  hasVideoConfig,
  panelCollapsed,
  recordShotDefaults,
  selectedShot,
  submittingForShot,
  t,
  hasImageConfig,
  imageShotMaxCount,
  selectedIsImageShot
} = useDirectorCtx();
const computedValue = computed(() => selectedIsImageShot.value ? hasImageConfig.value : hasVideoConfig.value);
</script>

<template>
  <span v-if="false" />
</template>

<style scoped>
.dir-canvas-empty .btn {
  align-items: center;
  display: flex;
  gap: var(--sp-2);
  pointer-events: all;
}

.dir-panel-footer {
  background: var(--bg-1);
  border-top: 1px solid var(--border);
  flex-shrink: 0;
  gap: 8px;
  padding: 10px var(--sp-4) 12px 24px;
}

.dir-field,
.dir-panel-footer {
  display: flex;
  flex-direction: column;
}

.dir-field {
  gap: var(--sp-2);
}

.dir-field.dir-field-row {
  align-items: center;
  flex-direction: row;
  gap: var(--sp-3);
  justify-content: space-between;
}

.dir-field-label {
  color: var(--text-3);
  flex-shrink: 0;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: .04em;
  text-transform: uppercase;
}

.dir-count-seg {
  display: flex;
  gap: 2px;
}

.dir-count-btn {
  background: none;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  color: var(--text-2);
  cursor: pointer;
  font-size: 13px;
  font-weight: 600;
  height: 24px;
  transition: background .12s,border-color .12s;
  width: 28px;
}

.dir-count-btn.active {
  background: var(--brand);
  border-color: var(--brand);
  color: #fff;
}

.dir-count-btn:hover:not(.active) {
  background: var(--bg-hover);
}

.dir-no-model-tip {
  align-items: center;
  background: var(--bg-2);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  color: var(--text-2);
  display: flex;
  flex-wrap: wrap;
  font-size: 13px;
  gap: var(--sp-2);
  padding: var(--sp-3);
}

.dir-gen-btn {
  display: flex;
  min-height: 36px;
  width: 100%;
}

.btn,
.dir-gen-btn {
  align-items: center;
  font-size: 14px;
  gap: var(--sp-2);
  justify-content: center;
}

.btn {
  border: none;
  border-radius: var(--button-radius);
  cursor: pointer;
  display: inline-flex;
  font-family: var(--font-body);
  font-weight: 500;
  height: var(--button-height);
  padding: 0 var(--button-padding-x);
  text-decoration: none;
  transition: background .12s,opacity .12s;
  white-space: nowrap;
}

.btn:disabled {
  cursor: default;
  opacity: .5;
}

.btn-primary {
  background: var(--action-primary);
  color: var(--action-primary-text);
}

.btn-primary:hover:not(:disabled) {
  background: var(--action-primary-hover);
}

.btn-ghost {
  background: none;
  color: var(--text-1);
}

.btn-ghost:hover:not(:disabled) {
  background: var(--bg-hover);
}

.btn-sm {
  font-size: 13px;
  height: var(--button-height-sm);
  padding: 0 12px;
}

.btn-spin {
  animation: spin .7s linear infinite;
  border: 1.5px solid;
  border-radius: 50%;
  border-top: 1.5px solid transparent;
  display: block;
  flex-shrink: 0;
  height: 12px;
  width: 12px;
}

@media (prefers-reduced-motion:reduce) {
  .btn-spin {
    animation: none;
  }
}

@keyframes spin {
  to {
    transform: rotate(1turn);
  }
}
</style>
