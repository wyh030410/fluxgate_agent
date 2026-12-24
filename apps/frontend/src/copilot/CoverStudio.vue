<script lang="ts">
import { CircleAlertIcon, DownloadIcon, FilmIcon, LoaderCircleIcon, Trash2Icon, XIcon } from "lucide-vue-next";
import { computed, nextTick, onUnmounted, reactive, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { fn_MP } from "@/shared/lib/theme.js";
import { request } from "@/shared/lib/api.js";
import { useModelSettings } from "@/shared/lib/providerIcons.js";
import { estimatePrice, fn_h } from "@/quick/capabilities/lib/mediaParams.js";
import { fn_staticThumb } from "@/ui/streaming-text/lib/staticThumb.js";

const const_coversTemplates = {
  listTemplates: () => request('GET', '/covers/templates'),
  getEpisodeCovers: arg => request('GET', `/covers/episodes/${arg}`),
  generate: (arg, arg2) => request('POST', `/covers/episodes/${arg}/generate`, arg2),
  compose: async (arg, arg2, arg3, arg4) => {
    const formData = new FormData();
    formData.append('image', arg2, 'cover.png');
    if (arg3) {
      formData.append('text_config', JSON.stringify(arg3));
    }
    if (arg4) {
      formData.append('layout', arg4);
    }
    const {
        studioToken,
        STUDIO_TOKEN_HEADER
      } = await (async () => {
        const {
          studioToken: studioToken2,
          STUDIO_TOKEN_HEADER: STUDIO_TOKEN_HEADER2
        } = await import('@/shared/lib/api.js');
        return {
          studioToken: studioToken2,
          STUDIO_TOKEN_HEADER: STUDIO_TOKEN_HEADER2
        };
      })(),
      headers = {},
      value = studioToken();
    if (value) {
      headers[STUDIO_TOKEN_HEADER] = value;
    }
    const value2 = await fetch(`/api/v1/covers/${arg}/compose`, {
      method: 'POST',
      headers,
      body: formData
    });
    if (!value2.ok) {
      const value4 = await value2.json().catch(() => ({}));
      throw new Error(value4?.message || `HTTP ${value2.status}`);
    }
    const value3 = await value2.json();
    return value3?.data ?? value3;
  },
  select: arg => request('POST', `/covers/${arg}/select`),
  deleteCover: arg => request('DELETE', `/covers/${arg}`)
};
function fn_va(arg) {
  return arg === 'serif' ? '"Source Han Serif SC","Songti SC","SimSun",serif' : arg === 'kai' ? '"KaiTi","STKaiti",serif' : '"Microsoft YaHei","PingFang SC","Noto Sans SC",sans-serif';
}
function fn_fa(arg) {
  return arg === 'black' ? '#0a0a0a' : arg === 'gold' ? '#d4a84b' : '#ffffff';
}
function fn_ma(arg) {
  const {
    canvasW,
    canvasH,
    textZone,
    layout,
    scale,
    positionOffset
  } = arg;
  if (layout === 'clean') return null;
  const baseFontSize = Math.round(canvasW * 0.072 * scale),
    labelFontSize = Math.round(canvasW * 0.038 * scale),
    subFontSize = Math.round(canvasW * 0.04 * scale);
  let baseY;
  if (textZone === 'top') {
    baseY = canvasH * (0.08 + positionOffset);
  } else {
    if (textZone === 'center') {
      baseY = canvasH * (0.45 + positionOffset);
    } else {
      baseY = canvasH * (0.76 + positionOffset);
    }
  }
  const maxLineW = canvasW * 0.82;
  return {
    baseFontSize,
    labelFontSize,
    subFontSize,
    baseY,
    maxLineW
  };
}
const const_Wn2 = 300;
const const_Gn2 = 533;
</script>

<script setup lang="ts">
const props = defineProps({
  open: {
    type: Boolean
  },
  episodeId: {},
  episodeNumber: {},
  dramaTitle: {}
});
const emit = defineEmits(['close', 'cover-set']);
const {
  t,
  locale
} = useI18n();
const {
  lite
} = fn_MP();
const {
  options,
  effectiveOption
} = useModelSettings();
const computedValue = computed(() => options.value.image || []);
const state = ref('');
const computedValue2 = computed(() => {
  if (state.value) {
    const value2 = computedValue.value.find(item => `${item.config_id}:${item.model}` === state.value);
    if (value2) return value2;
  }
  return effectiveOption('image');
});
const computedValue3 = computed(() => fn_h(computedValue2.value?.image_capabilities));
const default_quality = ref(null);
const default_resolution = ref(null);
watch(computedValue2, () => {
  const value2 = computedValue3.value;
  default_quality.value = value2.default_quality;
  default_resolution.value = value2.default_resolution;
}, {
  immediate: true
});
const state2 = ref([]);
const covers = ref([]);
const defaults = ref({
  title: '',
  episode_label: '',
  subtitle: '',
  ratio: '9:16'
});
const state3 = ref(false);
const state4 = ref(false);
const state5 = ref(false);
const state6 = ref(null);
const template_id = ref('');
const id = ref(null);
const ratio = ref('9:16');
const count = ref(1);
const state7 = ref('');
const use_character_refs = ref(false);
const layout = ref('title_episode');
const computedValue4 = computed(() => {
  const value2 = computedValue2.value;
  if (!value2?.price || !value2.platform) return '';
  const value3 = estimatePrice(value2.price, {
    quality: default_quality.value ?? undefined,
    resolution: default_resolution.value ?? undefined,
    count: count.value
  }, 0);
  if (value3 === null || !Number.isFinite(value3) || value3 <= 0) return '';
  const value4 = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
    useGrouping: false
  });
  return t('cover.studio.priceHint', {
    price: value4.format(value3)
  });
});
const state8 = reactive({
  title: '',
  episodeLabel: '',
  subtitle: '',
  font: 'gothic',
  color: 'white',
  stroke: true,
  vertical: false,
  scale: 1,
  position: 0
});
const list = [{
  value: 'title_episode',
  labelKey: 'cover.studio.layoutTitleEpisode'
}, {
  value: 'title_only',
  labelKey: 'cover.studio.layoutTitleOnly'
}, {
  value: 'clean',
  labelKey: 'cover.studio.layoutClean'
}];
const list2 = [{
  value: 'gothic',
  labelKey: 'cover.studio.fontGothic',
  family: '"Microsoft YaHei","PingFang SC",sans-serif'
}, {
  value: 'serif',
  labelKey: 'cover.studio.fontSerif',
  family: '"Source Han Serif SC","Songti SC",serif'
}, {
  value: 'kai',
  labelKey: 'cover.studio.fontKai',
  family: '"KaiTi","STKaiti",serif'
}];
const list3 = [{
  value: 'white',
  labelKey: 'cover.studio.colorWhite'
}, {
  value: 'black',
  labelKey: 'cover.studio.colorBlack'
}, {
  value: 'gold',
  labelKey: 'cover.studio.colorGold'
}];
const canvasEl = ref(null);
const width = ref(const_Wn2);
const height = ref(const_Gn2);
const computedValue5 = computed(() => {
  const value2 = ratio.value,
    [value3, value4] = value2.split(':').map(Number),
    value5 = value3 / value4,
    count2 = 300,
    count3 = 540;
  if (value5 > 1) {
    const value6 = Math.min(count2, count3 * value5);
    return {
      width: `${value6}px`,
      height: `${Math.round(value6 / value5)}px`
    };
  } else {
    const value6 = Math.min(count3, count2 / value5);
    return {
      width: `${Math.round(value6 * value5)}px`,
      height: `${value6}px`
    };
  }
});
const computedValue6 = computed(() => covers.value.find(cover => cover.id === id.value) ?? null);
function fn() {
  const value2 = computedValue6.value;
  if (!canvasEl.value) return;
  const context = canvasEl.value.getContext('2d');
  if (!context) return;
  const [value3, value4] = ratio.value.split(':').map(Number),
    width2 = parseInt(computedValue5.value.width ?? '300'),
    height2 = parseInt(computedValue5.value.height ?? '533');
  width.value = width2;
  height.value = height2;
  canvasEl.value.width = width2;
  canvasEl.value.height = height2;
  context.clearRect(0, 0, width2, height2);
  const art_url = value2?.art_url || value2?.image_url;
  if (art_url) {
    const image = new Image();
    image.crossOrigin = 'anonymous';
    image.onload = () => {
      context.drawImage(image, 0, 0, width2, height2);
      fn2(context, width2, height2);
    };
    image.onerror = () => fn2(context, width2, height2);
    const src = art_url.startsWith('/') ? art_url : `/${art_url}`;
    image.src = src;
  } else {
    context.fillStyle = '#1a1a2e';
    context.fillRect(0, 0, width2, height2);
    fn2(context, width2, height2);
  }
}
function fn2(arg, canvasW, canvasH) {
  if (layout.value === 'clean') return;
  const text_zone = state2.value.find(item => item.id === template_id.value)?.text_zone ?? 'bottom',
    value2 = fn_ma({
      canvasW,
      canvasH,
      textZone: text_zone,
      layout: layout.value,
      title: state8.title,
      episodeLabel: state8.episodeLabel,
      subtitle: state8.subtitle,
      scale: state8.scale,
      positionOffset: state8.position,
      vertical: state8.vertical
    });
  if (!value2) return;
  const {
      baseFontSize,
      labelFontSize,
      subFontSize,
      baseY,
      maxLineW
    } = value2,
    value3 = fn_va(state8.font),
    fillStyle = fn_fa(state8.color);
  if (state8.stroke) {
    const value5 = canvasH * 0.42,
      value6 = text_zone === 'top' ? 0 : canvasH - value5,
      linearGradient = arg.createLinearGradient(0, value6, 0, value6 + value5);
    if (text_zone === 'top') {
      linearGradient.addColorStop(0, 'rgba(0,0,0,0.65)');
      linearGradient.addColorStop(1, 'rgba(0,0,0,0)');
    } else {
      linearGradient.addColorStop(0, 'rgba(0,0,0,0)');
      linearGradient.addColorStop(1, 'rgba(0,0,0,0.65)');
    }
    arg.fillStyle = linearGradient;
    arg.fillRect(0, value6, canvasW, value5);
  }
  arg.textAlign = 'center';
  arg.textBaseline = 'middle';
  let value4 = baseY;
  if (layout.value === 'title_episode' && state8.episodeLabel) {
    const episodeLabel = state8.episodeLabel;
    arg.font = `400 ${labelFontSize}px ${value3}`;
    arg.fillStyle = fillStyle;
    if (state8.stroke) {
      arg.strokeStyle = 'rgba(0,0,0,0.6)';
      arg.lineWidth = 2;
      arg.strokeText(episodeLabel, canvasW / 2, value4, maxLineW);
    }
    arg.fillText(episodeLabel, canvasW / 2, value4, maxLineW);
    value4 += labelFontSize * 1.6;
  }
  if (state8.title) {
    arg.font = `600 ${baseFontSize}px ${value3}`;
    arg.letterSpacing = `${baseFontSize * 0.08}px`;
    arg.fillStyle = fillStyle;
    if (state8.stroke) {
      arg.strokeStyle = 'rgba(0,0,0,0.5)';
      arg.lineWidth = 3;
      arg.strokeText(state8.title, canvasW / 2, value4, maxLineW);
    }
    arg.fillText(state8.title, canvasW / 2, value4, maxLineW);
    arg.letterSpacing = '0px';
    value4 += baseFontSize * 1.5;
  }
  if (layout.value === 'title_episode' && state8.subtitle) {
    arg.font = `400 ${subFontSize}px ${value3}`;
    arg.fillStyle = fillStyle;
    arg.globalAlpha = 0.82;
    if (state8.stroke) {
      arg.strokeStyle = 'rgba(0,0,0,0.5)';
      arg.lineWidth = 2;
      arg.strokeText(state8.subtitle, canvasW / 2, value4, maxLineW);
    }
    arg.fillText(state8.subtitle, canvasW / 2, value4, maxLineW);
    arg.globalAlpha = 1;
  }
}
let value = null;
async function fn3() {
  try {
    const [value2, value3] = await Promise.all([const_coversTemplates.listTemplates(), const_coversTemplates.getEpisodeCovers(props.episodeId)]);
    if (state2.value = value2, !template_id.value && value2.length && (template_id.value = value2[0].id), covers.value = value3.covers, defaults.value = value3.defaults, state8.title = state8.title || value3.defaults.title, state8.episodeLabel = state8.episodeLabel || value3.defaults.episode_label, state8.subtitle = state8.subtitle || value3.defaults.subtitle, !id.value) {
      const value4 = value3.covers.find(cover => cover.status === 'completed' && cover.art_url);
      if (value4) {
        id.value = value4.id;
        nextTick(fn);
      }
    }
  } catch (error) {
    console.error('[CoverStudio] load error', error);
  }
}
function fn4() {
  fn5();
  !(typeof document < 'u' && document.hidden) && (value = setTimeout(async () => {
    if (props.open && covers.value.some(cover => cover.status === 'processing')) {
      await fn3();
      fn4();
    }
  }, 4000));
}
function fn5() {
  if (value) {
    clearTimeout(value);
    value = null;
  }
}
async function fn6() {
  if (!(!template_id.value || state3.value)) {
    state3.value = true;
    try {
      const value2 = computedValue2.value;
      await const_coversTemplates.generate(props.episodeId, {
        template_id: template_id.value,
        count: count.value,
        ratio: ratio.value,
        extra: state7.value || undefined,
        use_character_refs: use_character_refs.value,
        model: value2?.model || undefined,
        config_id: value2?.config_id || undefined,
        quality: default_quality.value || undefined,
        resolution: default_resolution.value || undefined
      });
      await fn3();
      fn4();
    } catch (error) {
      console.error('[CoverStudio] generate error', error);
    } finally {
      state3.value = false;
    }
  }
}
function fn7(arg) {
  id.value = arg.id;
  nextTick(fn);
}
async function handleClick() {
  if (!(!canvasEl.value || !computedValue6.value)) {
    state4.value = true;
    try {
      const promise = await new Promise((resolve, reject) => canvasEl.value.toBlob(arg => arg ? resolve(arg) : reject(new Error('toBlob failed')), 'image/png')),
        value2 = await const_coversTemplates.compose(computedValue6.value.id, promise, {
          title: state8.title,
          episode_label: state8.episodeLabel,
          subtitle: state8.subtitle,
          font: state8.font,
          color: state8.color,
          stroke: state8.stroke,
          vertical: state8.vertical,
          scale: state8.scale,
          position: state8.position
        }, layout.value),
        index = covers.value.findIndex(cover => cover.id === computedValue6.value.id);
      if (index >= 0) {
        covers.value[index] = {
          ...covers.value[index],
          image_url: value2.image_url
        };
      }
    } catch (error) {
      console.error('[CoverStudio] compose error', error);
    } finally {
      state4.value = false;
    }
  }
}
async function handleClick2() {
  if (computedValue6.value) {
    state5.value = true;
    try {
      if (layout.value !== 'clean' && !computedValue6.value.image_url && canvasEl.value) {
        await handleClick();
      }
      const value2 = await const_coversTemplates.select(computedValue6.value.id);
      covers.value = covers.value.map(cover => ({
        ...cover,
        selected: cover.id === computedValue6.value.id ? 1 : 0
      }));
      if (value2?.thumbnail) {
        emit('cover-set', value2.thumbnail);
      }
    } catch (error) {
      console.error('[CoverStudio] select error', error);
    } finally {
      state5.value = false;
    }
  }
}
function handleClick3() {
  if (canvasEl.value) {
    canvasEl.value.toBlob(arg => {
      if (!arg) return;
      const objectURL = URL.createObjectURL(arg),
        element = document.createElement('a');
      element.href = objectURL;
      element.download = `cover-${props.episodeId}-${Date.now()}.png`;
      element.click();
      setTimeout(() => URL.revokeObjectURL(objectURL), 2000);
    }, 'image/png');
  }
}
async function fn8(value2) {
  state6.value = value2;
  try {
    await const_coversTemplates.deleteCover(value2);
    covers.value = covers.value.filter(cover => cover.id !== value2);
    if (id.value === value2) {
      id.value = covers.value[0]?.id ?? null;
      nextTick(fn);
    }
  } catch (error) {
    console.error('[CoverStudio] delete error', error);
  } finally {
    state6.value = null;
  }
}
watch(() => props.open, arg => {
  if (arg) {
    fn3();
    nextTick(fn);
  } else {
    fn5();
  }
});
watch(() => ratio.value, () => nextTick(fn));
onUnmounted(fn5);
</script>

<template>
  <Teleport to="body">
    <div v-if="open" class="cs-overlay" @click.self="emit('close')">
      <div class="cs-panel mat-float" role="dialog" aria-modal="true" :aria-label="t('cover.studio.title')">
        <div class="cs-header">
          <span class="cs-title">{{ t('cover.studio.title') }}</span>
          <button type="button" class="cs-close" :aria-label="t('common.cancel')" @click="emit('close')">
            <XIcon :size="16" />
          </button>
        </div>
        <div class="cs-body">
          <div class="cs-left">
            <div class="cs-section-label">{{ t('cover.studio.templates') }}</div>
            <div class="cs-template-grid">
              <button
                v-for="item in state2"
                :key="item.id"
                type="button"
                class="cs-tpl-card mat-card is-interactive"
                :class="{ 'is-selected': template_id === item.id }"
                @click="template_id = item.id"
              >
                <div class="cs-tpl-wire" v-html="item.wireframe" />
                <span class="cs-tpl-name">{{ locale === 'en' ? item.name_en : item.name }}</span>
                <span class="cs-tpl-ref">{{ t('cover.studio.ref') }}：{{ item.references.map(reference => `\u300A${reference.title}\u300B(${reference.year})`).join('，') }}</span>
              </button>
            </div>
            <div class="cs-row">
              <label class="cs-label">{{ t('cover.studio.ratio') }}</label>
              <select v-model="ratio" class="cs-select cs-select-sm">
                <option value="9:16">{{ t('cover.studio.ratio9_16') }}</option>
                <option value="16:9">{{ t('cover.studio.ratio16_9') }}</option>
                <option value="3:4">{{ t('cover.studio.ratio3_4') }}</option>
                <option value="1:1">{{ t('cover.studio.ratio1_1') }}</option>
              </select>
            </div>
            <div class="cs-row">
              <label class="cs-label">{{ t('cover.studio.count') }}</label>
              <select v-model="count" class="cs-select cs-select-sm">
                <option :value="1">{{ t('cover.studio.count1') }}</option>
                <option :value="2">{{ t('cover.studio.count2') }}</option>
                <option :value="3">{{ t('cover.studio.count3') }}</option>
                <option :value="4">{{ t('cover.studio.count4') }}</option>
              </select>
            </div>
            <div v-if="computedValue.length > 1" class="cs-row">
              <label class="cs-label">{{ t('cover.studio.model') }}</label>
              <select v-model="state" class="cs-select cs-select-sm">
                <option value="">{{ t('models.default') }}</option>
                <option
                  v-for="item in computedValue"
                  :key="`${item.config_id}:${item.model}`"
                  :value="`${item.config_id}:${item.model}`"
                >{{ item.name || item.model }}</option>
              </select>
            </div>
            <div v-if="computedValue3.qualities.length >= 2" class="cs-row">
              <label class="cs-label">{{ t('cover.studio.quality') }}</label>
              <select v-model="default_quality" class="cs-select cs-select-sm">
                <option v-for="value2 in computedValue3.qualities" :key="value2" :value="value2">{{ value2 }}</option>
              </select>
            </div>
            <div v-if="computedValue3.resolutions.length >= 2" class="cs-row">
              <label class="cs-label">{{ t('cover.studio.resolution') }}</label>
              <select v-model="default_resolution" class="cs-select cs-select-sm">
                <option v-for="value2 in computedValue3.resolutions" :key="value2" :value="value2">{{ value2 }}</option>
              </select>
            </div>
            <div class="cs-row">
              <label class="cs-label">{{ t('cover.studio.useCharRefs') }}</label>
              <input v-model="use_character_refs" type="checkbox" class="cs-checkbox">
            </div>
            <textarea
              v-model="state7"
              class="cs-textarea mat-well"
              rows="3"
              :placeholder="t('cover.studio.extraPlaceholder')"
            ></textarea>
            <span v-if="false" />
          </div>
          <div class="cs-center">
            <div class="cs-canvas-wrap" :style="computedValue5">
              <canvas ref_key="canvasEl" ref="canvasEl" class="cs-canvas" :width="width" :height="height" />
              <div v-if="!computedValue6" class="cs-canvas-placeholder">
                <FilmIcon :size="32" />
                <span>{{ t('cover.studio.noCovers') }}</span>
              </div>
            </div>
            <div class="cs-text-controls">
              <div class="cs-row cs-row-wrap">
                <div class="mat-seg cs-layout-seg" role="radiogroup">
                  <button
                    v-for="value2 in list"
                    :key="value2.value"
                    type="button"
                    class="mat-seg-opt"
                    :class="{ 'is-active': layout === value2.value }"
                    @click="layout = value2.value, fn();"
                  >{{ t(value2.labelKey) }}</button>
                </div>
              </div>
              <template v-if="layout !== 'clean'">
                <div class="cs-row">
                  <label class="cs-label">{{ t('cover.studio.dramaTitle') }}</label>
                  <input v-model="state8.title" class="cs-input mat-well" @input="fn()">
                </div>
                <div v-if="layout === 'title_episode'" class="cs-row">
                  <label class="cs-label">{{ t('cover.studio.episodeLabel') }}</label>
                  <input v-model="state8.episodeLabel" class="cs-input mat-well" @input="fn()">
                </div>
                <div v-if="layout === 'title_episode'" class="cs-row">
                  <label class="cs-label">{{ t('cover.studio.subtitle') }}</label>
                  <input v-model="state8.subtitle" class="cs-input mat-well" @input="fn()">
                </div>
                <div class="cs-row cs-row-wrap">
                  <label class="cs-label">{{ t('cover.studio.font') }}</label>
                  <div class="mat-seg" role="radiogroup">
                    <button
                      v-for="font in list2"
                      :key="font.value"
                      type="button"
                      class="mat-seg-opt"
                      :class="{ 'is-active': state8.font === font.value }"
                      :style="{ fontFamily: font.family }"
                      @click="state8.font = font.value, fn();"
                    >{{ t(font.labelKey) }}</button>
                  </div>
                  <label class="cs-label">{{ t('cover.studio.color') }}</label>
                  <div class="mat-seg" role="radiogroup">
                    <button
                      v-for="color in list3"
                      :key="color.value"
                      type="button"
                      class="mat-seg-opt"
                      :class="{ 'is-active': state8.color === color.value }"
                      @click="state8.color = color.value, fn();"
                    >{{ t(color.labelKey) }}</button>
                  </div>
                </div>
                <div class="cs-row">
                  <label class="cs-label">{{ t('cover.studio.stroke') }}</label>
                  <input v-model="state8.stroke" type="checkbox" class="cs-checkbox" @change="fn()">
                  <label class="cs-label" style="margin-left:12px">{{ t('cover.studio.vertical') }}</label>
                  <input v-model="state8.vertical" type="checkbox" class="cs-checkbox" @change="fn()">
                </div>
                <div class="cs-row">
                  <label class="cs-label">{{ t('cover.studio.size') }}</label>
                  <input
                    v-model.number="state8.scale"
                    type="range"
                    min="0.5"
                    max="2.0"
                    step="0.05"
                    class="cs-range"
                    @input="fn()"
                  >
                  <span class="cs-range-val">{{ Math.round(state8.scale * 100) }}%</span>
                </div>
                <div class="cs-row">
                  <label class="cs-label">{{ t('cover.studio.position') }}</label>
                  <input
                    v-model.number="state8.position"
                    type="range"
                    min="-0.3"
                    max="0.3"
                    step="0.01"
                    class="cs-range"
                    @input="fn()"
                  >
                </div>
              </template>
            </div>
            <div class="cs-actions">
              <button type="button" class="btn" :disabled="!computedValue6 || state4" @click="handleClick"><LoaderCircleIcon v-if="state4" :size="13" class="animate-spin" /> {{ t('cover.studio.saveCompose') }}</button>
              <button
                type="button"
                class="btn"
                :disabled="!canvasEl"
                @click="handleClick3"
                :title="t('cover.studio.saveAs')"
              >
                <DownloadIcon :size="13" />
              </button>
              <button
                type="button"
                class="btn btn-primary"
                :disabled="!computedValue6 || state5"
                @click="handleClick2"
              ><LoaderCircleIcon v-if="state5" :size="13" class="animate-spin" /> {{ layout === 'clean' ? t('cover.studio.setAsCoverClean') : t('cover.studio.setAsCover') }}</button>
            </div>
          </div>
          <div class="cs-right">
            <div class="cs-section-label">{{ t('cover.studio.resultTitle') }}</div>
            <div v-if="!covers.length" class="cs-no-covers">{{ t('cover.studio.noCovers') }}</div>
            <div v-else class="cs-cover-list">
              <div
                v-for="cover in covers"
                :key="cover.id"
                class="cs-cover-item"
                :class="{ 'cs-cover-active': id === cover.id, 'cs-cover-selected': cover.selected === 1 }"
                @click="fn7(cover)"
              >
                <div class="cs-cover-thumb-wrap">
                  <img
                    v-if="cover.art_url || cover.image_url"
                    :src="fn_staticThumb(cover.image_url || cover.art_url || '', 160)"
                    class="cs-cover-thumb"
                    loading="lazy"
                    decoding="async"
                    :alt="t('cover.studio.artOnly')"
                  >
                  <div v-else-if="cover.status === 'processing'" class="cs-cover-thumb cs-cover-loading">
                    <LoaderCircleIcon :size="20" class="animate-spin" />
                    <span>{{ t('cover.studio.processing') }}</span>
                  </div>
                  <div v-else-if="cover.status === 'failed'" class="cs-cover-thumb cs-cover-failed">
                    <CircleAlertIcon :size="18" />
                    <span>{{ t('cover.studio.failed') }}</span>
                  </div>
                  <div v-else class="cs-cover-thumb cs-cover-loading">
                    <LoaderCircleIcon :size="20" class="animate-spin" />
                  </div>
                  <span v-if="cover.selected === 1" class="cs-cover-badge">✓</span>
                </div>
                <div class="cs-cover-actions">
                  <button
                    type="button"
                    class="cs-mini-btn"
                    :disabled="state6 === cover.id"
                    @click.stop="fn8(cover.id)"
                  >
                    <Trash2Icon :size="12" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.cs-overlay {
  align-items: center;
  background: #00000085;
  display: flex;
  inset: 0;
  justify-content: center;
  padding: 16px;
  position: fixed;
  z-index: 1000;
}

.cs-panel {
  display: flex;
  flex-direction: column;
  height: calc(100vh - 24px);
  max-height: 940px;
  max-width: 1300px;
  min-height: 560px;
  overflow: hidden;
  width: calc(100vw - 32px);
}

.cs-header {
  align-items: center;
  border-bottom: 1px solid var(--border);
  display: flex;
  gap: 12px;
  padding: 14px 20px 12px;
}

.cs-title {
  color: var(--text-0);
  flex: 1;
  font-size: 16px;
  font-weight: 600;
}

.cs-close {
  align-items: center;
  background: transparent;
  border: none;
  border-radius: 50%;
  color: var(--text-2);
  cursor: pointer;
  display: flex;
  height: 28px;
  justify-content: center;
  transition: background .18s;
  width: 28px;
}

.cs-close:hover {
  background: var(--bg-hover);
  color: var(--text-0);
}

.cs-body {
  display: flex;
  flex: 1;
  overflow: hidden;
}

.cs-left {
  border-right: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  gap: 10px;
  overflow-y: auto;
  padding: 14px 12px;
  width: 220px;
}

.cs-section-label {
  color: var(--text-3);
  font-size: 12px;
  font-weight: 600;
  letter-spacing: .06em;
  padding-bottom: 4px;
  text-transform: uppercase;
}

.cs-template-grid {
  gap: 6px;
}

.cs-template-grid,
.cs-tpl-card {
  display: flex;
  flex-direction: column;
}

.cs-tpl-card {
  cursor: pointer;
  gap: 4px;
  padding: 8px;
  text-align: left;
  width: 100%;
}

.cs-tpl-wire {
  align-items: center;
  border-radius: 4px;
  display: flex;
  flex-shrink: 0;
  height: 85px;
  justify-content: center;
  overflow: hidden;
  width: 48px;
}

.cs-tpl-wire :deep(svg) {
  height: 85px;
  width: 48px;
}

.cs-tpl-name {
  color: var(--text-0);
  font-size: 13px;
  font-weight: 500;
}

.cs-tpl-ref {
  color: var(--text-3);
  font-size: 11px;
  line-height: 1.4;
}

.cs-row {
  align-items: center;
  display: flex;
  flex-wrap: nowrap;
  gap: 8px;
}

.cs-row-wrap {
  flex-wrap: wrap;
}

.cs-label {
  color: var(--text-2);
  flex-shrink: 0;
  font-size: 12.5px;
}

.cs-select {
  background: var(--bg-input);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  color: var(--text-0);
  font-size: 13px;
  padding: 4px 8px;
}

.cs-select-sm {
  max-width: 120px;
}

.cs-textarea {
  color: var(--text-0);
  font-size: 13px;
  max-height: 100px;
  min-height: 60px;
  resize: vertical;
  width: 100%;
}

.cs-checkbox {
  cursor: pointer;
  height: 15px;
  width: 15px;
}

.cs-generate-btn {
  align-items: center;
  display: flex;
  gap: 6px;
  justify-content: center;
  width: 100%;
}

.cs-price-hint {
  color: var(--text-3);
  font-size: 12px;
  margin-left: 2px;
}

.cs-center {
  align-items: center;
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 14px;
  overflow-y: auto;
  padding: 16px 12px;
}

.cs-canvas-wrap {
  background: #1a1a2e;
  border-radius: var(--radius-sm);
  box-shadow: var(--shadow-card);
  flex-shrink: 0;
  overflow: hidden;
  position: relative;
}

.cs-canvas {
  display: block;
  height: 100%;
  width: 100%;
}

.cs-canvas-placeholder {
  align-items: center;
  color: var(--text-3);
  font-size: 14px;
  inset: 0;
  justify-content: center;
  position: absolute;
}

.cs-canvas-placeholder,
.cs-text-controls {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.cs-text-controls {
  max-width: 400px;
  width: 100%;
}

.cs-input {
  color: var(--text-0);
  flex: 1;
  font-size: 13.5px;
}

.cs-layout-seg {
  align-self: flex-start;
}

.cs-range {
  cursor: pointer;
  flex: 1;
}

.cs-range-val {
  color: var(--text-3);
  font-size: 12px;
  min-width: 36px;
  text-align: right;
}

.cs-actions {
  display: flex;
  gap: 10px;
  max-width: 400px;
  width: 100%;
}

.cs-actions .btn {
  align-items: center;
  display: flex;
  flex: 1;
  gap: 6px;
  justify-content: center;
}

.cs-right {
  border-left: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  gap: 10px;
  overflow-y: auto;
  padding: 14px 10px;
  width: 190px;
}

.cs-no-covers {
  color: var(--text-3);
  font-size: 13px;
  padding: 20px 0;
  text-align: center;
}

.cs-cover-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.cs-cover-item {
  border: 1.5px solid var(--border);
  border-radius: var(--radius-sm);
  cursor: pointer;
  overflow: hidden;
  position: relative;
  transition: border-color .14s;
}

.cs-cover-item:hover {
  border-color: var(--border-hover);
}

.cs-cover-item.cs-cover-active {
  border-color: var(--accent);
}

.cs-cover-item.cs-cover-selected .cs-cover-thumb-wrap {
  opacity: .92;
}

.cs-cover-thumb-wrap {
  position: relative;
}

.cs-cover-thumb {
  aspect-ratio: 9/16;
  background: var(--bg-2);
  display: block;
  -o-object-fit: cover;
  object-fit: cover;
  width: 100%;
}

.cs-cover-loading {
  background: var(--bg-2);
  color: var(--text-3);
}

.cs-cover-failed,
.cs-cover-loading {
  align-items: center;
  aspect-ratio: 9/16;
  display: flex;
  flex-direction: column;
  font-size: 12px;
  gap: 6px;
  justify-content: center;
  width: 100%;
}

.cs-cover-failed {
  background: var(--error-bg);
  color: var(--error);
}

.cs-cover-badge {
  align-items: center;
  background: var(--success);
  border-radius: 50%;
  color: #fff;
  display: flex;
  font-size: 11px;
  height: 18px;
  justify-content: center;
  position: absolute;
  right: 4px;
  top: 4px;
  width: 18px;
}

.cs-cover-actions {
  background: var(--bg-1);
  display: flex;
  justify-content: flex-end;
  padding: 4px;
}

.cs-mini-btn {
  align-items: center;
  background: transparent;
  border: none;
  border-radius: var(--radius-sm);
  color: var(--text-3);
  cursor: pointer;
  display: flex;
  height: 24px;
  justify-content: center;
  transition: background .14s,color .14s;
  width: 24px;
}

.cs-mini-btn:hover {
  background: var(--action-danger-bg);
  color: var(--action-danger);
}
</style>

<style>
.lite {
  transition: none;
}
</style>
