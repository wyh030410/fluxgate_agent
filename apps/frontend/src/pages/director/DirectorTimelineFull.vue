<script setup lang="ts">
import { FilmIcon, PlayIcon } from "lucide-vue-next";
import { unref } from "vue";
import { toast2 } from "@/vendor/reka-ui.js";
import { useDirectorCtx } from "@/pages/director/lib/directorDefaults.js";

const {
  canPlayCut,
  doneShots,
  onTimelineClick,
  onTlDragOver,
  onTlDragStart,
  onTlDrop,
  openCutPreview,
  selectedShot,
  t,
  timelineShots,
  tlDraggingId,
  totalDuration,
  viewMode,
  videoShots
} = useDirectorCtx();
</script>

<template>
  <main class="dir-timeline-full" v-show="viewMode === 'timeline'">
    <div class="dir-tl-full-head">
      <span class="dir-timeline-label">{{ t('director.timeline.title') }}</span>
      <span v-if="videoShots.length" class="dir-timeline-dur">{{ videoShots.length }} {{ t('director.timeline.shotsLabel') }} · {{ doneShots.length }} {{ t('director.timeline.doneLabel') }} · {{ t('director.timeline.totalDuration', { dur: totalDuration }) }}</span>
      <div class="dir-tl-full-actions">
        <span
          class="dir-cut-btn-wrap"
          :title="canPlayCut ? '' : t('director.cut.noVideoHint')"
          @click="canPlayCut ? undefined : toast2.info(t('director.cut.noVideoHint'))"
        >
          <button
            type="button"
            class="btn btn-ghost btn-sm"
            :disabled="!canPlayCut"
            @click.stop="openCutPreview()"
          ><PlayIcon :size="13" />{{ t('director.timeline.play') }}</button>
        </span>
      </div>
    </div>
    <div class="dir-tl-full-track">
      <div v-if="videoShots.length === 0" class="dir-timeline-empty">{{ t('director.timeline.empty') }}</div>
      <div v-else class="dir-tl-full-shots">
        <div
          v-for="timelineShot in timelineShots"
          :key="timelineShot.id"
          class="dir-tl-full-shot"
          :class="{ active: selectedShot?.id === timelineShot.id, done: timelineShot.selected_take?.status === 'completed', processing: timelineShot.selected_take?.status === 'processing' || timelineShot.takes?.some(arg => arg.status === 'processing') }"
          draggable="true"
          @click="onTimelineClick(timelineShot)"
          @dragstart="onTlDragStart(timelineShot, $event)"
          @dragover.prevent="onTlDragOver($event)"
          @drop.prevent="onTlDrop(timelineShot)"
          @dragend="tlDraggingId = null"
        >
          <div class="dir-tl-full-thumb">
            <img
              v-if="timelineShot.selected_take?.poster_url"
              :src="`/${timelineShot.selected_take.poster_url}`"
              class="dir-tl-img"
              alt=""
            >
            <div v-else class="dir-tl-full-placeholder">
              <span v-if="timelineShot.takes?.some(arg => arg.status === 'processing')" class="spin-sm" />
              <FilmIcon v-else :size="20" />
            </div>
          </div>
          <div class="dir-tl-full-info">
            <span class="dir-tl-full-code">{{ timelineShot.code }}</span>
            <span class="dir-tl-full-dur">{{ timelineShot.duration }}s</span>
          </div>
        </div>
      </div>
    </div>
  </main>
</template>

<style scoped>
.dir-canvas-empty .btn {
  align-items: center;
  display: flex;
  gap: var(--sp-2);
  pointer-events: all;
}

.dir-timeline-label {
  color: var(--text-3);
  flex-shrink: 0;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: .04em;
  text-transform: uppercase;
}

.dir-timeline-dur {
  color: var(--text-3);
  flex: 1;
  font-size: 12px;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.dir-timeline-empty {
  color: var(--text-3);
  font-size: 13px;
  padding: var(--sp-2) 0;
  text-align: center;
}

.dir-tl-img {
  display: block;
  height: 100%;
  -o-object-fit: cover;
  object-fit: cover;
  width: 100%;
}

.btn {
  align-items: center;
  border: none;
  border-radius: var(--button-radius);
  cursor: pointer;
  display: inline-flex;
  font-family: var(--font-body);
  font-size: 14px;
  font-weight: 500;
  gap: var(--sp-2);
  height: var(--button-height);
  justify-content: center;
  padding: 0 var(--button-padding-x);
  text-decoration: none;
  transition: background .12s,opacity .12s;
  white-space: nowrap;
}

.btn:disabled {
  cursor: default;
  opacity: .5;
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

.dir-cut-btn-wrap {
  display: inline-flex;
}

.spin-sm {
  animation: spin .8s linear infinite;
  border: 1.5px solid var(--brand);
  border-radius: 50%;
  border-top: 1.5px solid transparent;
  display: block;
  height: 10px;
  width: 10px;
}

.dir-timeline-full {
  background: var(--bg-0);
  display: flex;
  flex: 1;
  flex-direction: column;
  overflow: hidden;
}

.dir-tl-full-head {
  align-items: center;
  background: var(--bg-1);
  border-bottom: 1px solid var(--border);
  display: flex;
  flex-shrink: 0;
  gap: var(--sp-3);
  padding: var(--sp-3) var(--sp-4);
}

.dir-tl-full-actions {
  margin-left: auto;
}

.dir-tl-full-track {
  flex: 1;
  overflow-y: auto;
  padding: var(--sp-4);
}

.dir-tl-full-shots {
  display: grid;
  gap: var(--sp-3);
  grid-template-columns: repeat(auto-fill,minmax(140px,1fr));
}

.dir-tl-full-shot {
  border: 1.5px solid var(--border);
  border-radius: var(--radius);
  cursor: pointer;
  overflow: hidden;
  transition: border-color .12s,box-shadow .12s;
  -webkit-user-select: none;
  -moz-user-select: none;
  user-select: none;
}

.dir-tl-full-shot:hover {
  border-color: var(--border-hover);
}

.dir-tl-full-shot.active {
  border-color: var(--brand);
  box-shadow: 0 0 0 2px var(--brand-bg);
}

.dir-tl-full-shot.done {
  border-color: var(--state-done);
}

.dir-tl-full-shot.processing {
  border-color: var(--brand);
}

.dir-tl-full-thumb {
  aspect-ratio: 16/9;
  background: var(--bg-2);
  overflow: hidden;
  width: 100%;
}

.dir-tl-full-placeholder {
  align-items: center;
  color: var(--text-3);
  display: flex;
  height: 100%;
  justify-content: center;
  width: 100%;
}

.dir-tl-full-info {
  align-items: center;
  border-top: 1px solid var(--border);
  display: flex;
  justify-content: space-between;
  padding: 4px 8px;
}

.dir-tl-full-code {
  color: var(--text-1);
  font-size: 12px;
  font-weight: 600;
}

.dir-tl-full-dur {
  color: var(--text-3);
  font-size: 11px;
}

@keyframes spin {
  to {
    transform: rotate(1turn);
  }
}
</style>
