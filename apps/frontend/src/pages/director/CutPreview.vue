<script lang="ts">
import { FilmIcon, PauseIcon, PlayIcon, RotateCcwIcon, SkipBackIcon, SkipForwardIcon, XIcon } from "lucide-vue-next";
import { computed, nextTick, onBeforeUnmount, onMounted, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { fn_Oo } from "@/pages/director/lib/taskProgress.js";

function fn_Ns(arg) {
  if (!Number.isFinite(arg) || arg < 0) return '00:00';
  const value = Math.floor(arg + 0.0001),
    value2 = Math.floor(value / 60),
    value3 = value % 60;
  return `${String(value2).padStart(2, '0')}:${String(value3).padStart(2, '0')}`;
}
function fn_Ai(arg, arg2) {
  if (!arg.length) return {
    playIndex: -1,
    skippedShotNumbers: []
  };
  let count = 0;
  if (arg2 != null) {
    const index = arg.findIndex(item => item.shotId === arg2);
    if (index >= 0) {
      count = index;
    }
  }
  const skippedShotNumbers = [];
  for (let playIndex = count; playIndex < arg.length; playIndex++) {
    if (arg[playIndex].hasVideo) return {
      playIndex,
      skippedShotNumbers
    };
    skippedShotNumbers.push(arg[playIndex].shotNumber);
  }
  for (let playIndex = count - 1; playIndex >= 0; playIndex--) if (arg[playIndex].hasVideo) return {
    playIndex,
    skippedShotNumbers
  };
  return {
    playIndex: -1,
    skippedShotNumbers
  };
}
function fn_wo(arg, arg2) {
  const skippedShotNumbers = [];
  for (let nextIndex = arg2 + 1; nextIndex < arg.length; nextIndex++) {
    if (arg[nextIndex].hasVideo) return {
      nextIndex,
      skippedShotNumbers,
      ended: false
    };
    skippedShotNumbers.push(arg[nextIndex].shotNumber);
  }
  return {
    nextIndex: -1,
    skippedShotNumbers,
    ended: true
  };
}
function fn_Is(arg, arg2) {
  const skippedShotNumbers = [];
  for (let prevIndex = arg2 - 1; prevIndex >= 0; prevIndex--) {
    if (arg[prevIndex].hasVideo) return {
      prevIndex,
      skippedShotNumbers,
      atStart: false
    };
    skippedShotNumbers.push(arg[prevIndex].shotNumber);
  }
  return {
    prevIndex: arg2 >= 0 ? arg2 : 0,
    skippedShotNumbers: [],
    atStart: true
  };
}
function fn_wd(arg, arg2) {
  if (!arg.length) return {
    targetIndex: -1,
    skippedShotNumbers: []
  };
  const targetIndex = Math.min(Math.max(0, arg2), arg.length - 1);
  if (arg[targetIndex].hasVideo) return {
    targetIndex,
    skippedShotNumbers: []
  };
  const skippedShotNumbers = [];
  for (let targetIndex2 = targetIndex; targetIndex2 < arg.length; targetIndex2++) {
    if (arg[targetIndex2].hasVideo) return {
      targetIndex: targetIndex2,
      skippedShotNumbers
    };
    skippedShotNumbers.push(arg[targetIndex2].shotNumber);
  }
  for (let targetIndex2 = targetIndex - 1; targetIndex2 >= 0; targetIndex2--) if (arg[targetIndex2].hasVideo) return {
    targetIndex: targetIndex2,
    skippedShotNumbers
  };
  return {
    targetIndex: -1,
    skippedShotNumbers
  };
}
function fn_bd(arg, arg2, arg3, arg4 = false) {
  if (!arg.hasVideo) return 0;
  if (arg4 && arg.index <= arg2 || arg.index < arg2) return 100;
  if (arg.index > arg2) return 0;
  const value = Math.max(0.05, arg.duration);
  return Math.min(100, Math.max(0, arg3 / value * 100));
}
function fn_Sd(arg, arg2, arg3, arg4 = false) {
  if (!arg.length || arg2 < 0 || arg2 >= arg.length) return 0;
  const value = arg[arg2];
  if (!value.hasVideo) return value.playableStartTime;
  if (arg4) return value.playableEndTime;
  const value2 = Math.min(Math.max(0, arg3), value.duration);
  return value.playableStartTime + value2;
}
</script>

<script setup lang="ts">
const {
  t
} = useI18n();
const props = defineProps({
  shots: {},
  scenes: {},
  throughShotId: {},
  startShotId: {}
});
const emit = defineEmits(['close', 'playingShotChange', 'selectVariant', 'adopt', 'exportCombination']);
const videoEl0 = ref(null);
const videoEl1 = ref(null);
const state5 = ref(0);
const list = [null, null];
const list2 = [null, null];
const through = ref(props.throughShotId);
const actualDurations = ref({});
const state6 = ref(0);
const currentTime = ref(0);
const state7 = ref(false);
const state8 = ref(false);
const state9 = ref('');
let value = null;
let value2 = null;
let count = 0;
function fn(arg) {
  return arg === 0 ? videoEl0.value : videoEl1.value;
}
const computedValue = computed(() => fn_Oo(props.shots, props.scenes, {
  through: through.value,
  actualDurations: actualDurations.value
}));
const computedValue2 = computed(() => computedValue.value.segments[state6.value] ?? null);
const current = computed(() => computedValue.value.segments.length ? computedValue2.value?.shotNumber ?? 1 : 0);
const computedValue3 = computed(() => fn_Sd(computedValue.value.segments, state6.value, currentTime.value, state8.value));
const computedValue4 = computed(() => computedValue.value.playableCount === 0 ? false : !fn_Is(computedValue.value.segments, state6.value).atStart || currentTime.value > 0.3);
const computedValue5 = computed(() => computedValue.value.playableCount === 0 ? false : !fn_wo(computedValue.value.segments, state6.value).ended);
const computedValue6 = computed(() => {
  const value3 = computedValue2.value;
  if (!value3) return [];
  const value4 = props.shots.find(shot => shot.id === value3.shotId);
  if (!value4) return [];
  const variant_of = value4.variant_of ?? value4.id;
  return props.shots.filter(shot => !shot.deleted_at && (shot.variant_of ?? shot.id) === variant_of && shot.parent_shot_id === value4.parent_shot_id && shot.scene_id === value4.scene_id).sort((value5, value6) => (value5.variant_index ?? 0) - (value6.variant_index ?? 0));
});
function fn2(arg) {
  return String.fromCharCode(65 + Math.max(0, arg));
}
function fn3(arg) {
  return fn_bd(arg, state6.value, currentTime.value, state8.value);
}
function fn4(arg) {
  const value3 = `${Math.round(arg.duration * 10) / 10}s`;
  return arg.hasVideo ? `${t('director.cut.shotPrefix', {
    n: arg.shotNumber
  })} \xB7 ${arg.code} (${value3})` : `${t('director.cut.shotPrefix', {
    n: arg.shotNumber
  })} \xB7 ${arg.code} (${value3}) \xB7 ${t('director.cut.unreadyTag')}`;
}
function fn5(arg) {
  if (!arg.length) return;
  if (value) {
    clearTimeout(value);
  }
  const value3 = arg.join('、');
  state9.value = t('director.cut.skippedNotice', {
    n: value3
  });
  value = setTimeout(() => {
    state9.value = '';
    value = null;
  }, 2400);
}
function fn6() {
  if (value2 != null || typeof window > 'u') return;
  const fn20 = () => {
    if (value2 = null, !state7.value) return;
    const value3 = fn(state5.value);
    if (value3 && !value3.paused) {
      currentTime.value = value3.currentTime;
    }
    value2 = window.requestAnimationFrame(fn20);
  };
  value2 = window.requestAnimationFrame(fn20);
}
function fn7() {
  if (value2 != null && typeof window < 'u') {
    window.cancelAnimationFrame(value2);
    value2 = null;
  }
}
function fn8() {
  const value3 = state5.value === 0 ? 1 : 0,
    value4 = fn(value3);
  if (!value4) return;
  const value5 = fn_wo(computedValue.value.segments, state6.value);
  if (value5.ended || value5.nextIndex < 0) {
    value4.pause();
    return;
  }
  const value6 = computedValue.value.segments[value5.nextIndex];
  if (value6?.videoUrl) if (value4.pause(), value4.muted = true, list2[value3] = value6.shotId, list[value3] !== value6.videoUrl) {
    list[value3] = value6.videoUrl;
    value4.src = value6.videoUrl;
    value4.preload = 'auto';
    value4.load();
  } else try {
    if (value4.currentTime > 0.02) {
      value4.currentTime = 0;
    }
  } catch {}
}
async function fn9(arg, arg2) {
  arg.muted = false;
  try {
    await arg.play();
    if (arg2 === count) {
      state7.value = true;
      fn6();
    }
  } catch (error) {
    if (error?.name === 'NotAllowedError') try {
      arg.muted = true;
      await arg.play();
      if (arg2 === count) {
        state7.value = true;
        fn6();
      }
      return;
    } catch {}
    if (arg2 === count) {
      state7.value = false;
      fn7();
    }
  }
}
function fn10(value3, arg = true) {
  const value4 = computedValue.value.segments[value3];
  if (!value4 || !value4.hasVideo || !value4.videoUrl) return;
  const value5 = ++count;
  state8.value = false;
  state6.value = value3;
  currentTime.value = 0;
  emit('playingShotChange', value4.shotId);
  const value6 = state5.value,
    value7 = value6 === 0 ? 1 : 0,
    value8 = fn(value6),
    value9 = fn(value7);
  if (list[value6] === null && value8) {
    list[value6] = value4.videoUrl;
    list2[value6] = value4.shotId;
    value8.src = value4.videoUrl;
    value8.preload = 'auto';
    value8.load();
    if (arg) {
      fn9(value8, value5);
    } else {
      state7.value = false;
      fn7();
    }
    fn8();
    return;
  }
  if (list[value6] === value4.videoUrl && value8) {
    list2[value6] = value4.shotId;
    try {
      value8.currentTime = 0;
    } catch {}
    if (arg) {
      fn9(value8, value5);
    } else {
      value8.pause();
      state7.value = false;
      fn7();
    }
    fn8();
    return;
  }
  if (value9 && list[value7] === value4.videoUrl && value9.readyState >= 2) {
    list2[value7] = value4.shotId;
    try {
      if (value9.currentTime > 0.05) {
        value9.currentTime = 0;
      }
    } catch {}
    state5.value = value7;
    value8?.pause();
    if (arg) {
      fn9(value9, value5);
    } else {
      value9.pause();
      state7.value = false;
      fn7();
    }
    fn8();
    return;
  }
  if (value9) {
    if (list2[value7] = value4.shotId, list[value7] !== value4.videoUrl) {
      list[value7] = value4.videoUrl;
      value9.src = value4.videoUrl;
      value9.preload = 'auto';
      value9.load();
    } else try {
      value9.currentTime = 0;
    } catch {}
    let value10 = false;
    const fn20 = () => {
      value10 || value5 !== count || (value10 = true, value9.removeEventListener('loadeddata', fn20), state5.value = value7, value8?.pause(), arg ? fn9(value9, value5) : (value9.pause(), state7.value = false, fn7()), fn8());
    };
    if (value9.readyState >= 2) {
      fn20();
    } else {
      value8?.pause();
      value9.addEventListener('loadeddata', fn20, {
        once: true
      });
      setTimeout(fn20, 220);
    }
  }
}
function fn11(arg) {
  const value3 = fn(arg),
    value4 = list2[arg];
  !value3 || value4 == null || Number.isFinite(value3.duration) && value3.duration > 0 && actualDurations.value[value4] !== value3.duration && (actualDurations.value = {
    ...actualDurations.value,
    [value4]: value3.duration
  });
}
function fn12(arg) {
  if (arg !== state5.value) return;
  const value3 = fn(arg);
  if (value3) {
    currentTime.value = value3.currentTime;
  }
}
function fn13(arg) {
  if (arg === state5.value) {
    state7.value = true;
    state8.value = false;
    fn6();
  }
}
function fn14(arg) {
  arg !== state5.value || fn(arg)?.ended || (state7.value = false, fn7());
}
function fn15(arg) {
  if (arg !== state5.value) return;
  const value3 = fn_wo(computedValue.value.segments, state6.value);
  if (value3.skippedShotNumbers.length > 0 && fn5(value3.skippedShotNumbers), value3.ended || value3.nextIndex < 0) {
    state7.value = false;
    state8.value = true;
    fn7();
    if (computedValue2.value) {
      currentTime.value = computedValue2.value.duration;
    }
    return;
  }
  fn10(value3.nextIndex, true);
}
function fn16(arg) {
  if (arg === state5.value) {
    fn15(arg);
  }
}
function handleClick() {
  if (computedValue.value.playableCount === 0) return;
  const value3 = fn(state5.value);
  if (!value3) return;
  if (state7.value) {
    value3.pause();
    state7.value = false;
    fn7();
    return;
  }
  if (state8.value) {
    const value5 = fn_Ai(computedValue.value.segments);
    if (value5.skippedShotNumbers.length > 0) {
      fn5(value5.skippedShotNumbers);
    }
    if (value5.playIndex >= 0) {
      fn10(value5.playIndex, true);
    }
    return;
  }
  const value4 = ++count;
  fn9(value3, value4);
}
function handleClick2() {
  if (computedValue.value.playableCount === 0) return;
  const value3 = fn_Is(computedValue.value.segments, state6.value);
  if (value3.skippedShotNumbers.length > 0) {
    fn5(value3.skippedShotNumbers);
  }
  fn10(value3.prevIndex, true);
}
function handleClick3() {
  if (computedValue.value.playableCount === 0) return;
  const value3 = fn_wo(computedValue.value.segments, state6.value);
  if (value3.skippedShotNumbers.length > 0) {
    fn5(value3.skippedShotNumbers);
  }
  if (!value3.ended && value3.nextIndex >= 0) {
    fn10(value3.nextIndex, true);
  }
}
function fn17(arg) {
  const value3 = fn_wd(computedValue.value.segments, arg);
  if (value3.skippedShotNumbers.length > 0) {
    fn5(value3.skippedShotNumbers);
  }
  if (value3.targetIndex >= 0) {
    fn10(value3.targetIndex, true);
  }
}
function fn18(arg) {
  through.value = arg.id;
  emit('selectVariant', arg.id);
  nextTick(() => {
    const value3 = fn_Ai(computedValue.value.segments, arg.id);
    if (value3.skippedShotNumbers.length > 0) {
      fn5(value3.skippedShotNumbers);
    }
    if (value3.playIndex >= 0) {
      fn10(value3.playIndex, true);
    }
  });
}
function handleClick4() {
  const value3 = computedValue.value.cutShotIds[computedValue.value.cutShotIds.length - 1],
    value4 = through.value ?? value3;
  if (value4 != null) {
    emit('adopt', value4);
  }
}
function fn19(arg) {
  const target = arg.target;
  target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT' || target.isContentEditable) || (arg.key === 'Escape' ? (arg.preventDefault(), arg.stopPropagation(), emit('close')) : arg.code === 'Space' || arg.key === ' ' ? (arg.preventDefault(), arg.stopPropagation(), handleClick()) : arg.key === 'ArrowLeft' ? (arg.preventDefault(), arg.stopPropagation(), handleClick2()) : arg.key === 'ArrowRight' && (arg.preventDefault(), arg.stopPropagation(), handleClick3()));
}
watch(() => props.throughShotId, value3 => {
  through.value = value3;
});
onMounted(async () => {
  window.addEventListener('keydown', fn19, true);
  await nextTick();
  const value3 = fn_Ai(computedValue.value.segments, props.startShotId);
  if (value3.skippedShotNumbers.length > 0) {
    fn5(value3.skippedShotNumbers);
  }
  if (value3.playIndex >= 0) {
    fn10(value3.playIndex, true);
  }
});
onBeforeUnmount(() => {
  count++;
  window.removeEventListener('keydown', fn19, true);
  fn7();
  if (value) {
    clearTimeout(value);
  }
  for (const item of [0, 1]) {
    const value3 = fn(item);
    if (value3) {
      value3.pause();
      value3.removeAttribute('src');
      value3.load();
    }
  }
  emit('playingShotChange', null);
});
</script>

<template>
  <div class="cut-player" data-testid="cut-preview-player" @click.stop>
    <header class="cut-player__head">
      <div class="cut-player__title-group">
        <FilmIcon :size="15" class="cut-player__title-icon" />
        <span class="cut-player__title">{{ t('director.cut.title') }}</span>
        <span v-if="computedValue2" class="cut-player__code-badge">{{ computedValue2.code }}</span>
      </div>
      <div v-if="computedValue6.length > 1" class="cut-player__fork-group">
        <span class="cut-player__fork-label">{{ t('director.cut.forkLabel') }}</span>
        <button
          v-for="item in computedValue6"
          :key="item.id"
          type="button"
          class="sh-btn sh-btn-sm"
          :class="item.id === computedValue2?.shotId ? 'sh-btn-primary' : 'sh-btn-ghost'"
          @click="fn18(item)"
        >{{ fn2(item.variant_index ?? 0) }}</button>
        <button
          v-if="through != null"
          type="button"
          class="sh-btn sh-btn-secondary sh-btn-sm"
          @click="handleClick4"
        >{{ t('director.cut.adopt') }}</button>
      </div>
      <button
        type="button"
        class="sh-icon-btn cut-player__close"
        :title="t('director.cut.closeEsc')"
        :aria-label="t('director.cut.closeEsc')"
        @click="emit('close')"
      >
        <XIcon :size="16" />
      </button>
    </header>
    <div class="cut-player__stage" @click="handleClick">
      <video
        ref_key="videoEl0"
        ref="videoEl0"
        class="cut-player__video"
        :class="{ 'is-front': state5 === 0 }"
        data-slot="0"
        playsinline=""
        preload="auto"
        @loadedmetadata="fn11(0)"
        @timeupdate="fn12(0)"
        @ended="fn15(0)"
        @play="fn13(0)"
        @pause="fn14(0)"
        @error="fn16(0)"
      />
      <video
        ref_key="videoEl1"
        ref="videoEl1"
        class="cut-player__video"
        :class="{ 'is-front': state5 === 1 }"
        data-slot="1"
        playsinline=""
        preload="auto"
        @loadedmetadata="fn11(1)"
        @timeupdate="fn12(1)"
        @ended="fn15(1)"
        @play="fn13(1)"
        @pause="fn14(1)"
        @error="fn16(1)"
      />
      <div v-if="computedValue.playableCount === 0" class="cut-player__empty">
        <FilmIcon :size="28" />
        <span>{{ t('director.cut.noVideoHint') }}</span>
      </div>
      <Transition name="cut-toast">
        <div v-if="state9" class="cut-player__skip-toast" data-testid="cut-skip-toast" role="status">{{ state9 }}</div>
      </Transition>
    </div>
    <div class="cut-player__footer">
      <div
        v-if="computedValue.segments.length > 0"
        class="cut-player__segbar"
        role="group"
        :aria-label="t('director.cut.progressAria')"
      >
        <button
          v-for="segment in computedValue.segments"
          :key="segment.shotId"
          type="button"
          class="cut-seg"
          :class="{ 'is-active': segment.index === state6, 'is-passed': segment.hasVideo &amp;&amp; segment.index < state6, 'is-missing': !segment.hasVideo, 'has-branch': segment.hasBranch }"
          :style="{ flex: `${segment.barWeight} 1 0%` }"
          :title="fn4(segment)"
          :data-shot-id="segment.shotId"
          :data-has-video="segment.hasVideo ? '1' : '0'"
          @click="fn17(segment.index)"
        >
          <span class="cut-seg__track">
            <span v-if="segment.hasVideo" class="cut-seg__fill" :style="{ width: `${fn3(segment)}%` }" />
            <span
              v-if="segment.hasVideo &amp;&amp; segment.index === state6"
              class="cut-seg__playhead"
              :style="{ left: `${fn3(segment)}%` }"
            />
          </span>
          <span class="cut-seg__meta">
            <span class="cut-seg__num">{{ segment.shotNumber }}</span>
            <span v-if="!segment.hasVideo" class="cut-seg__tag">{{ t('director.cut.unreadyShort') }}</span>
            <span v-else-if="segment.hasBranch" class="cut-seg__branch">{{ fn2(segment.variantIndex) }}</span>
          </span>
        </button>
      </div>
      <div class="cut-player__controls">
        <div class="cut-player__controls-left">
          <button
            type="button"
            class="sh-icon-btn"
            :disabled="!computedValue4"
            :title="t('director.cut.prevShot')"
            :aria-label="t('director.cut.prevShot')"
            data-testid="cut-prev-btn"
            @click="handleClick2"
          >
            <SkipBackIcon :size="15" />
          </button>
          <button
            type="button"
            class="sh-btn sh-btn-primary sh-btn-sm cut-player__play-btn"
            :disabled="computedValue.playableCount === 0"
            data-testid="cut-play-btn"
            @click="handleClick"
          >
            <PauseIcon v-if="state7" :size="14" />
            <RotateCcwIcon v-else-if="state8" :size="14" />
            <PlayIcon v-else :size="14" />
            <span>{{ state7 ? t('director.cut.pause') : state8 ? t('director.cut.replay') : t('director.cut.play') }}</span>
          </button>
          <button
            type="button"
            class="sh-icon-btn"
            :disabled="!computedValue5"
            :title="t('director.cut.nextShot')"
            :aria-label="t('director.cut.nextShot')"
            data-testid="cut-next-btn"
            @click="handleClick3"
          >
            <SkipForwardIcon :size="15" />
          </button>
          <span class="cut-player__time" data-testid="cut-time-display">{{ fn_Ns(computedValue3) }} / {{ fn_Ns(computedValue.totalPlayableDuration) }}</span>
        </div>
        <div class="cut-player__controls-right">
          <span class="cut-player__counter" data-testid="cut-shot-counter">{{ t('director.cut.shotCounter', { current: current, total: computedValue.segments.length }) }}</span>
          <span class="cut-player__keys-hint">{{ t('director.cut.keysHint') }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.cut-player {
  --bg-hover: hsla(0,0%,100%,.08);
  --bg-active: hsla(0,0%,100%,.14);
  --text-0: #fafafa;
  --text-1: #f5f5f5;
  --text-2: #a3a3a3;
  --text-3: #737373;
  --border: hsla(0,0%,100%,.1);
  --border-strong: hsla(0,0%,100%,.2);
  --border-hover: hsla(0,0%,100%,.3);
  --action-primary: #fafafa;
  --action-primary-hover: #e5e5e5;
  --action-primary-press: #d4d4d4;
  --action-primary-text: #171717;
  --button-focus: hsla(0,0%,100%,.22);
  background: #111113;
  border: 1px solid var(--border);
  border-radius: 16px;
  box-shadow: var(--shadow-elevated);
  color: var(--text-1);
  display: flex;
  flex-direction: column;
  max-height: 90vh;
  overflow: hidden;
  -webkit-user-select: none;
  -moz-user-select: none;
  user-select: none;
  width: min(880px,92vw);
}

.cut-player__head {
  align-items: center;
  background: #161618;
  border-bottom: 1px solid var(--border);
  display: flex;
  gap: 10px;
  height: 46px;
  min-height: 46px;
  padding: 0 12px 0 16px;
}

.cut-player__title-group {
  align-items: center;
  display: flex;
  gap: 8px;
  min-width: 0;
}

.cut-player__title-icon {
  color: var(--text-2);
  flex-shrink: 0;
}

.cut-player__title {
  color: var(--text-0);
  font-size: 14.5px;
  font-weight: 600;
  white-space: nowrap;
}

.cut-player__code-badge {
  background: #e3b25724;
  border-radius: 6px;
  color: var(--brand,#e3b257);
  font-size: 12.5px;
  font-variant-numeric: tabular-nums;
  font-weight: 600;
  padding: 2px 8px;
}

.cut-player__fork-group {
  align-items: center;
  display: flex;
  gap: 4px;
  margin-left: auto;
}

.cut-player__fork-label {
  color: var(--text-2);
  font-size: 13px;
  margin-right: 2px;
}

.cut-player__close {
  margin-left: auto;
}

.cut-player__fork-group+.cut-player__close {
  margin-left: 4px;
}

.cut-player__stage {
  aspect-ratio: 16/9;
  background: #000;
  cursor: pointer;
  max-height: min(62vh,520px);
  overflow: hidden;
  position: relative;
  width: 100%;
}

.cut-player__video {
  height: 100%;
  inset: 0;
  -o-object-fit: contain;
  object-fit: contain;
  opacity: 0;
  pointer-events: none;
  position: absolute;
  width: 100%;
  z-index: 1;
}

.cut-player__video.is-front {
  opacity: 1;
  pointer-events: auto;
  z-index: 2;
}

.cut-player__empty {
  align-items: center;
  color: var(--text-2);
  display: flex;
  flex-direction: column;
  font-size: 14px;
  gap: 10px;
  inset: 0;
  justify-content: center;
  position: absolute;
  z-index: 3;
}

.cut-player__skip-toast {
  background: #141416e0;
  border: 1px solid hsla(0,0%,100%,.16);
  border-radius: 8px;
  color: #f5f5f5;
  font-size: 13px;
  line-height: 1.4;
  padding: 6px 12px;
  pointer-events: none;
  position: absolute;
  right: 12px;
  top: 12px;
  z-index: 5;
}

.cut-toast-enter-active,
.cut-toast-leave-active {
  transition: opacity .15s ease,transform .15s ease;
}

.cut-toast-enter-from,
.cut-toast-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}

.cut-player__footer {
  background: #161618;
  border-top: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 12px 16px 14px;
}

.cut-player__segbar {
  align-items: stretch;
  display: flex;
  gap: 4px;
  width: 100%;
}

.cut-seg {
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background: transparent;
  border: none;
  color: var(--text-3);
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 22px;
  outline: none;
  padding: 2px 0 0;
  text-align: left;
  transition: color .12s ease;
}

.cut-seg:focus-visible .cut-seg__track {
  box-shadow: 0 0 0 2px #ffffff8c;
}

.cut-seg:hover {
  color: var(--text-0);
}

.cut-seg__track {
  background: #ffffff29;
  border-radius: 4px;
  height: 8px;
  overflow: hidden;
  position: relative;
  transition: background .12s ease;
  width: 100%;
}

.cut-seg:hover .cut-seg__track {
  background: #ffffff3d;
}

.cut-seg.is-active .cut-seg__track {
  box-shadow: 0 0 0 1px #ffffff59;
}

.cut-seg.is-missing .cut-seg__track {
  background: #ffffff0a;
  border: 1px dashed hsla(0,0%,100%,.34);
}

.cut-seg__fill {
  background: var(--brand,#e3b257);
  border-radius: 3px;
  display: block;
  height: 100%;
}

.cut-seg.is-passed .cut-seg__fill {
  background: #e3b257c7;
}

.cut-seg__playhead {
  background: #fff;
  bottom: 0;
  position: absolute;
  top: 0;
  transform: translate(-1px);
  width: 2px;
}

.cut-seg__meta {
  align-items: center;
  display: flex;
  font-size: 11.5px;
  font-variant-numeric: tabular-nums;
  gap: 4px;
  line-height: 1.2;
  overflow: hidden;
}

.cut-seg.is-active .cut-seg__meta {
  color: var(--text-0);
  font-weight: 600;
}

.cut-seg.is-missing .cut-seg__meta {
  color: #ffffff6b;
}

.cut-seg__tag {
  font-size: 10.5px;
  opacity: .85;
  white-space: nowrap;
}

.cut-seg__branch {
  color: var(--brand,#e3b257);
  font-size: 10.5px;
  font-weight: 700;
}

.cut-player__controls {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  justify-content: space-between;
}

.cut-player__controls-left {
  align-items: center;
  display: flex;
  gap: 6px;
}

.cut-player__play-btn {
  min-width: 78px;
}

.cut-player__time {
  color: var(--text-1);
  font-size: 13.5px;
  font-variant-numeric: tabular-nums;
  margin-left: 8px;
}

.cut-player__controls-right {
  align-items: center;
  display: flex;
  gap: 12px;
}

.cut-player__counter {
  color: var(--text-0);
  font-size: 13.5px;
  font-variant-numeric: tabular-nums;
  font-weight: 500;
}

.cut-player__keys-hint {
  color: var(--text-3);
  font-size: 12px;
}

@media (max-width:640px) {
  .cut-player__keys-hint {
    display: none;
  }
}
</style>
