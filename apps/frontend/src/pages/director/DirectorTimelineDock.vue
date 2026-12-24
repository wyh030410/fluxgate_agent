<script setup lang="ts">
import { ChevronDownIcon, ChevronRightIcon, FilmIcon, PlayIcon } from "lucide-vue-next";
import { unref } from "vue";
import { toast2 } from "@/vendor/reka-ui.js";
import { useDirectorCtx } from "@/pages/director/lib/directorDefaults.js";

const {
  canPlayCut,
  doneShots,
  onTimelineClick,
  onTlDragStart,
  onTlDrop,
  openCutPreview,
  selectedShot,
  videoShots,
  t,
  timelineCollapsed,
  timelineShots,
  tlDragOverId,
  tlDraggingId,
  totalDuration,
  viewMode
} = useDirectorCtx();
</script>

<template>
  <footer class="dir-timeline" :class="{ collapsed: timelineCollapsed }" v-show="viewMode === 'canvas'">
    <div class="dir-timeline-head" style="cursor:pointer" @click="timelineCollapsed = !timelineCollapsed">
      <span class="dir-timeline-label">{{ t('director.timeline.title') }}</span>
      <span v-if="videoShots.length" class="dir-timeline-dur">{{ videoShots.length }} {{ t('director.timeline.shotsLabel') }} · {{ doneShots.length }} {{ t('director.timeline.doneLabel') }} <template v-if="totalDuration > 0"> · {{ t('director.timeline.totalDuration', { dur: totalDuration }) }}</template></span>
      <div class="dir-tl-head-actions" @click.stop>
        <span
          v-if="videoShots.length > 0"
          class="dir-cut-btn-wrap"
          :title="canPlayCut ? '' : t('director.cut.noVideoHint')"
          @click="canPlayCut ? undefined : toast2.info(t('director.cut.noVideoHint'))"
        >
          <button
            type="button"
            class="btn btn-ghost btn-sm dir-tl-play-btn"
            data-testid="timeline-preview-cut-btn"
            :disabled="!canPlayCut"
            @click.stop="openCutPreview()"
          ><PlayIcon :size="11" />{{ t('director.timeline.play') }}</button>
        </span>
      </div>
      <ChevronDownIcon v-if="!timelineCollapsed" :size="13" class="dir-tl-chevron" />
      <ChevronRightIcon v-else :size="13" class="dir-tl-chevron" />
    </div>
    <div v-if="!timelineCollapsed" class="dir-timeline-track">
      <div v-if="!videoShots.length" class="dir-timeline-empty">{{ t('director.timeline.empty') }}</div>
      <div v-else class="dir-timeline-shots">
        <div
          v-for="timelineShot in timelineShots"
          :key="timelineShot.id"
          class="dir-tl-shot"
          :class="{ active: selectedShot?.id === timelineShot.id, 'tl-done': timelineShot.selected_take?.status === 'completed', 'tl-processing': timelineShot.takes?.some(arg => arg.status === 'processing'), 'tl-dragging-over': tlDragOverId === timelineShot.id }"
          draggable="true"
          @click="onTimelineClick(timelineShot)"
          @dragstart="onTlDragStart(timelineShot, $event)"
          @dragover.prevent="tlDragOverId = timelineShot.id;"
          @dragleave="tlDragOverId = null"
          @drop.prevent="onTlDrop(timelineShot)"
          @dragend="tlDraggingId = null, tlDragOverId = null;"
        >
          <div class="dir-tl-thumb">
            <img
              v-if="timelineShot.selected_take?.poster_url"
              :src="`/${timelineShot.selected_take.poster_url}`"
              class="dir-tl-img"
              alt=""
            >
            <div v-else class="dir-tl-placeholder">
              <span v-if="timelineShot.takes?.some(arg => arg.status === 'processing')" class="spin-sm" />
              <FilmIcon v-else :size="12" />
            </div>
          </div>
          <div class="dir-tl-code">{{ timelineShot.code }}</div>
        </div>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.dir-canvas-empty .btn {
  align-items: center;
  display: flex;
  gap: var(--sp-2);
  pointer-events: all;
}

.dir-timeline {
  background: var(--bg-1);
  border-top: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  max-height: 118px;
  overflow: hidden;
}

.dir-timeline-head {
  align-items: center;
  display: flex;
  flex-shrink: 0;
  gap: var(--sp-3);
  height: 36px;
  min-height: 36px;
  padding: 0 14px;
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

.dir-tl-head-actions {
  align-items: center;
  display: flex;
  flex-shrink: 0;
}

.dir-tl-play-btn {
  align-items: center;
  display: inline-flex;
  font-size: 12px;
  gap: 4px;
  height: 24px;
  padding: 0 9px;
}

.dir-tl-chevron {
  color: var(--text-3);
  flex-shrink: 0;
  margin-left: 2px;
}

.dir-timeline-track {
  flex: 1;
  overflow: hidden;
  padding: 2px 14px 10px;
}

.dir-timeline-empty {
  color: var(--text-3);
  font-size: 13px;
  padding: var(--sp-2) 0;
  text-align: center;
}

.dir-timeline-shots {
  display: flex;
  gap: var(--sp-2);
  overflow-x: auto;
  padding-bottom: 2px;
  scrollbar-color: var(--scrollbar-thumb) transparent;
  scrollbar-width: thin;
}

.dir-tl-shot {
  border: 1.5px solid var(--border);
  border-radius: var(--radius-sm);
  cursor: pointer;
  flex-shrink: 0;
  overflow: hidden;
  transition: border-color .12s;
  width: 72px;
}

.dir-tl-shot:hover {
  border-color: var(--border-hover);
}

.dir-tl-shot.active {
  border-color: var(--brand);
}

.dir-tl-shot.tl-dragging-over {
  background: var(--brand-bg);
  border-color: var(--brand);
  border-style: dashed;
}

.dir-tl-thumb {
  aspect-ratio: 16/9;
  background: var(--bg-2);
  overflow: hidden;
  width: 100%;
}

.dir-tl-img {
  display: block;
  height: 100%;
  -o-object-fit: cover;
  object-fit: cover;
  width: 100%;
}

.dir-tl-code {
  color: var(--text-2);
  font-size: 10px;
  font-weight: 600;
  overflow: hidden;
  padding: 2px 4px;
  text-align: center;
  text-overflow: ellipsis;
}

.btn,
.dir-tl-code {
  white-space: nowrap;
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

.dir-timeline.collapsed {
  height: 36px;
  max-height: 36px;
}

.dir-tl-shot.tl-done {
  border-color: var(--state-done);
}

.dir-tl-shot.tl-processing {
  border-color: var(--brand);
}

.dir-tl-placeholder {
  align-items: center;
  background: var(--bg-2);
  color: var(--text-3);
  display: flex;
  height: 100%;
  justify-content: center;
  width: 100%;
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

@keyframes spin {
  to {
    transform: rotate(1turn);
  }
}
</style>
