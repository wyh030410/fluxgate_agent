<script setup lang="ts">
import { ref, unref } from "vue";
import { useI18n } from "vue-i18n";
import { api } from "@/shared/lib/api.js";
import { openSettings } from "@/shared/lib/settingsDialogState.js";
import { toast2 } from "@/vendor/reka-ui.js";

const props = defineProps({
  dramaId: {},
  styles: {},
  videoModels: {},
  loading: {
    type: Boolean
  }
});
const emit = defineEmits(['styleAdopted', 'videoModelSet']);
const {
  t
} = useI18n();
const style_value = ref(null);
const state = ref(null);
function fn(arg) {
  const value = `plan.style.heat.${arg}`;
  return t(value);
}
async function fn2(arg) {
  if (!style_value.value) {
    style_value.value = arg.style_value;
    try {
      await api.put(`/dramas/${props.dramaId}`, {
        style: arg.style_value
      });
      emit('styleAdopted', arg.style_value);
      toast2.success(t('common.saved'));
    } catch (error) {
      toast2.error(error?.message || String(error));
    } finally {
      style_value.value = null;
    }
  }
}
async function fn3(arg) {
  if (!arg.config_id || state.value) return;
  const value = `${arg.provider}-${arg.model}`;
  state.value = value;
  try {
    await api.put(`/dramas/${props.dramaId}`, {
      default_video_config_id: arg.config_id
    });
    emit('videoModelSet', arg.config_id);
    toast2.success(t('plan.video.setOk'));
  } catch (error) {
    toast2.error(error?.message || String(error));
  } finally {
    state.value = null;
  }
}
function handleClick() {
  openSettings('models');
}
</script>

<template>
  <div class="style-recs-wrap">
    <div class="style-recs-section">
      <div class="style-recs-head">
        <span class="style-recs-title">{{ t('plan.style.title') }}</span>
      </div>
      <div v-if="loading" class="style-recs-skeleton">
        <div v-for="item in 3" :key="item" class="skeleton-row" />
      </div>
      <div v-else-if="!styles || styles.length === 0" class="style-recs-empty">
        <span>{{ t('plan.style.emptyHint') }}</span>
      </div>
      <div v-else class="style-recs-list">
        <div
          v-for="style in styles"
          :key="style.style_value"
          class="style-rec-item"
          :class="{ 'is-current': style.is_current }"
        >
          <div class="style-rec-row">
            <div class="style-rec-info">
              <span class="style-rec-name">{{ style.name || style.style_value }}</span>
              <span v-if="!style.exists" class="style-rec-removed">{{ t('plan.style.notInLibrary') }}</span>
              <span v-if="style.is_current" class="style-rec-current-badge">{{ t('plan.style.current') }}</span>
              <span
                v-if="style.heat"
                class="style-heat-badge"
                :class="`heat-${style.heat.level}`"
                :title="style.heat.source === 'editorial' ? t('plan.style.heat.editorial') : style.heat.note"
              >{{ fn(style.heat.level) }}</span>
            </div>
            <div class="style-rec-score-col">
              <span class="style-rec-score">{{ style.score }}%</span>
              <button
                v-if="!style.is_current &amp;&amp; style.exists"
                type="button"
                class="btn btn-sm"
                :disabled="style_value === style.style_value"
                @click="fn2(style)"
              ><span v-if="style_value === style.style_value" class="ring-spinner sm" /> {{ t('plan.style.adopt') }}</button>
            </div>
          </div>
          <p v-if="style.reason" class="style-rec-reason">{{ style.reason }}</p>
          <div class="style-rec-bar">
            <div class="style-rec-fill" :style="{ width: style.score + '%' }" />
          </div>
        </div>
      </div>
    </div>
    <div class="video-recs-section">
      <div class="style-recs-head">
        <span class="style-recs-title">{{ t('plan.video.title') }}</span>
      </div>
      <div v-if="loading" class="style-recs-skeleton">
        <div v-for="item in 2" :key="item" class="skeleton-row" />
      </div>
      <div v-else-if="!videoModels || videoModels.length === 0" class="style-recs-empty">
        <span>{{ t('plan.video.emptyHint') }}</span>
      </div>
      <div v-else class="style-recs-list">
        <div
          v-for="videoModel in videoModels"
          :key="`${videoModel.provider}-${videoModel.model}`"
          class="style-rec-item video-rec-item"
        >
          <div class="style-rec-row">
            <div class="style-rec-info">
              <span class="style-rec-name">{{ videoModel.name || videoModel.model }}</span>
              <span v-if="!videoModel.configured" class="video-not-configured">{{ t('plan.video.notConfigured') }}</span>
              <button
                v-if="!videoModel.configured"
                type="button"
                class="btn btn-sm btn-ghost"
                @click="handleClick"
              >{{ t('plan.video.goSettings') }}</button>
            </div>
            <div class="style-rec-score-col">
              <span class="style-rec-score">{{ videoModel.score }}%</span>
              <button
                v-if="videoModel.configured"
                type="button"
                class="btn btn-sm"
                :disabled="state === `${videoModel.provider}-${videoModel.model}`"
                @click="fn3(videoModel)"
              ><span v-if="state === `${videoModel.provider}-${videoModel.model}`" class="ring-spinner sm" /> {{ t('plan.video.useThis') }}</button>
            </div>
          </div>
          <p v-if="videoModel.reason" class="style-rec-reason">{{ videoModel.reason }}</p>
          <div class="style-rec-bar">
            <div class="style-rec-fill" :style="{ width: videoModel.score + '%' }" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.style-recs-wrap {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.style-recs-section,
.video-recs-section {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.style-recs-head {
  align-items: center;
  display: flex;
  gap: 8px;
}

.style-recs-title {
  color: var(--text-1);
  font-size: 13px;
  font-weight: 600;
}

.style-recs-skeleton {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.skeleton-row {
  animation: shimmer 1.4s ease-in-out infinite;
  background: var(--bg-2);
  border-radius: var(--radius);
  height: 52px;
}

@keyframes shimmer {
  0%,
  to {
    opacity: .5;
  }
  50% {
    opacity: 1;
  }
}

@media (prefers-reduced-motion:reduce) {
  .skeleton-row {
    animation: none;
  }
}

.style-recs-empty {
  border: 1px dashed var(--border);
  border-radius: var(--radius);
  color: var(--text-3);
  font-size: 12.5px;
  padding: 16px 12px;
  text-align: center;
}

.style-recs-list {
  gap: 8px;
}

.style-rec-item,
.style-recs-list {
  display: flex;
  flex-direction: column;
}

.style-rec-item {
  background: var(--bg-1);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  gap: 6px;
  padding: 10px 12px;
  transition: border-color .2s var(--ease-out);
}

.style-rec-item.is-current {
  background: var(--brand-bg);
  border-color: var(--brand-border);
}

.style-rec-row {
  gap: 10px;
  justify-content: space-between;
}

.style-rec-info,
.style-rec-row {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
}

.style-rec-info {
  gap: 8px;
  min-width: 0;
}

.style-rec-name {
  color: var(--text-0);
  font-size: 13px;
  font-weight: 600;
}

.style-rec-removed {
  color: var(--text-3);
  font-size: 11px;
}

.style-rec-current-badge {
  background: var(--brand);
  color: #fff;
}

.style-heat-badge,
.style-rec-current-badge {
  border-radius: var(--radius-pill);
  font-size: 10.5px;
  font-weight: 600;
  padding: 1px 7px;
}

.style-heat-badge {
  background: var(--bg-2);
  border: 1px solid var(--border);
  color: var(--text-2);
}

.style-heat-badge.heat-hot {
  background: #dc262614;
  border-color: #dc262633;
  color: var(--error);
}

.style-heat-badge.heat-rising {
  background: #16a34a14;
  border-color: #16a34a33;
  color: var(--success);
}

.style-rec-score-col {
  align-items: center;
  display: flex;
  flex-shrink: 0;
  gap: 8px;
}

.style-rec-score {
  color: var(--text-0);
  font-family: var(--font-mono);
  font-size: 13px;
  font-weight: 700;
  min-width: 36px;
  text-align: right;
}

.style-rec-reason {
  color: var(--text-3);
  font-size: 11.5px;
  line-height: 1.5;
  margin: 0;
}

.style-rec-bar {
  background: var(--bg-3);
  border-radius: 2px;
  height: 2px;
  overflow: hidden;
}

.style-rec-fill {
  background: var(--brand);
  border-radius: 2px;
  height: 100%;
  transition: width .4s var(--ease-out);
}

@media (prefers-reduced-motion:reduce) {
  .style-rec-fill {
    transition: none;
  }
}

.video-rec-item {
  border-style: dashed;
}

.video-not-configured {
  border: 1px solid var(--border);
  border-radius: var(--radius-pill);
  color: var(--text-3);
  font-size: 11px;
  padding: 1px 7px;
}
</style>
