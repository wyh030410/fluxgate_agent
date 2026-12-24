<script setup lang="ts">
import { unref } from "vue";
import { fn_Uu2, fn_Yu2, fn_kr2, useDirectorCtx } from "@/pages/director/lib/directorDefaults.js";

const {
  composeBadge,
  composeEligibleShots,
  composeOrderedShots,
  isMultiSelect,
  selectedShotIds,
  t,
  viewMode
} = useDirectorCtx();
</script>

<template>
  <aside v-if="isMultiSelect &amp;&amp; viewMode !== 'timeline'" class="dir-panel" data-testid="dir-multi-panel">
    <div class="dir-panel-scroll">
      <div class="dir-panel-head">
        <span class="dir-panel-code">{{ t('director.compose.multiPanel', { n: selectedShotIds.size }) }}</span>
      </div>
      <div class="dir-compose-panel-body">
        <p class="dir-compose-dur-line">{{ t('director.compose.totalDuration', { dur: fn_kr2(fn_Uu2(composeEligibleShots)) }) }}</p>
        <p class="dir-compose-order-label">{{ t('director.compose.orderLabel') }}</p>
        <div
          v-for="(composeOrderedShot, index) in composeOrderedShots"
          :key="composeOrderedShot.id"
          class="dir-compose-shot-row"
        >
          <span v-if="composeBadge(composeOrderedShot.id) !== undefined" class="dir-compose-badge eligible">{{ composeBadge(composeOrderedShot.id) }}</span>
          <span class="dir-compose-shot-code">{{ composeOrderedShot.code || `#${composeOrderedShot.id}` }}</span>
          <span
            v-if="composeBadge(composeOrderedShot.id) !== undefined"
            class="dir-compose-shot-dur"
            data-testid="dir-compose-shot-dur"
          >{{ fn_kr2(fn_Yu2(composeOrderedShot)) }}s</span>
          <span v-if="composeBadge(composeOrderedShot.id) === undefined" class="dir-compose-no-video">{{ t('director.compose.noVideo') }}</span>
        </div>
        <p v-if="composeEligibleShots.length < 2" class="dir-compose-warn">{{ t('director.compose.disabled') }}</p>
      </div>
    </div>
  </aside>
</template>

<style scoped>
.dir-compose-shot-dur {
  color: var(--text-3);
  font-size: 12px;
  font-variant-numeric: tabular-nums;
  margin-left: auto;
}

.dir-panel {
  background: var(--bg-1);
  border-left: 1px solid var(--border);
  border-radius: 0;
  box-shadow: none;
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  min-width: 300px;
  overflow: hidden;
  position: relative;
  transition: width .2s;
  width: 360px;
}

.dir-panel-scroll {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: var(--sp-3);
  min-height: 0;
  overflow-y: auto;
  padding: 10px var(--sp-4) var(--sp-4) 24px;
}

.dir-panel-head {
  align-items: center;
  display: flex;
  justify-content: space-between;
  min-height: var(--button-height-sm);
}

.dir-panel-code {
  color: var(--brand);
  font-size: 14px;
  font-variant-numeric: tabular-nums;
  font-weight: 700;
}

.timeline-view .dir-panel {
  display: none;
}

.dir-compose-panel-body {
  padding: var(--sp-2) var(--sp-3);
}

.dir-compose-dur-line {
  color: var(--text-2);
  font-size: 13px;
  margin-bottom: var(--sp-1);
}

.dir-compose-order-label {
  color: var(--text-3);
  font-size: 12px;
  letter-spacing: .04em;
  margin-bottom: var(--sp-1);
  text-transform: uppercase;
}

.dir-compose-shot-row {
  align-items: center;
  display: flex;
  font-size: 13px;
  gap: var(--sp-2);
  padding: 3px 0;
}

.dir-compose-badge {
  align-items: center;
  background: var(--brand);
  border-radius: 50%;
  color: #fff;
  display: inline-flex;
  flex-shrink: 0;
  font-size: 11px;
  font-weight: 600;
  height: 16px;
  justify-content: center;
  line-height: 1;
  min-width: 16px;
}

.dir-compose-badge:not(.eligible) {
  background: var(--bg-3);
  color: var(--text-3);
}

.dir-compose-shot-code {
  color: var(--text-1);
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.dir-compose-no-video {
  color: var(--text-3);
  flex-shrink: 0;
  font-size: 12px;
}

.dir-compose-warn {
  color: var(--warning);
  font-size: 12px;
  margin-top: var(--sp-2);
}
</style>
