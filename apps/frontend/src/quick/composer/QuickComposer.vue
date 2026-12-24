<script lang="ts">
import { ArrowUpIcon, BoxIcon, CheckIcon, ChevronDownIcon, ImageIcon, ImagePlusIcon, LibraryIcon, PlusIcon, SquareIcon, StarsIcon, VideoIcon, XIcon } from "lucide-vue-next";
import { computed, defineAsyncComponent, nextTick, onMounted, onUnmounted, ref, shallowRef, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { fn_bn } from "@/vendor/nuxt.js";
import { uploadFile } from "@/shared/lib/api.js";
import { openSettings } from "@/shared/lib/settingsDialogState.js";
import { toast2 } from "@/vendor/reka-ui.js";
import { useDesktopStatus } from "@/shared/lib/desktopStatus.js";
import { showError } from "@/shared/lib/diagnostics.js";
import { const_Cxe, fn_qS } from "@/shared/lib/modelSettings.js";
import { useModelSettings } from "@/shared/lib/providerIcons.js";
import ModelPickerPopover from "@/shared/ModelPickerPopover.vue";
import { const_assetsLibraries } from "@/shared/lib/presetOptions.js";
import QuickParamSelect from "@/quick/param-select/QuickParamSelect.vue";
import { const_d, estimatePrice, fn_A, fn_B2, fn_M, fn_b, fn_h, fn_m2, fn_q, fn_v, fn_x, fn_y } from "@/quick/capabilities/lib/mediaParams.js";
import { fn_io } from "@/quick/asset-picker/lib/staticAssetsApi.js";
import AssetPicker from "@/quick/asset-picker/AssetPicker.vue";
import { fn_ai, fn_ei, fn_ii, fn_oi, fn_si } from "@/quick/asset-picker/lib/stage3dSource.js";
import { quickAPI } from "@/quick/api/lib/quickApi.js";

const height = 56;
const const_kt = 28;
function fn_Fa(arg) {
  return !!(arg.hasRefImages || arg.text.includes(`
`) || arg.inlineAvailableWidth < 120 || arg.measuredInlineLines >= 2);
}
function fn_Sa(arg) {
  const value = Math.max(height, Math.round(Number(arg.height) || height));
  return !arg.hasRefImages && arg.lineCount <= 1 || !arg.hasRefImages && arg.lineCount === 2 ? Math.round(value / 2) : const_kt;
}
const const_ue = 24;
const const_xs = 216;
</script>

<script setup lang="ts">
const Value = defineAsyncComponent(() => import('@/stage3d/Stage3dPanel.vue'));
const {
  t,
  te
} = useI18n();
const value = fn_bn();
const {
  hasModels,
  activeModelLabel,
  activeModelVendorIcon,
  effectiveOption
} = useModelSettings();
const {
  activeTextSupportsReasoning,
  activeTextMaxReasoningEffort,
  refreshImageCatalog
} = fn_qS();
const {
  loggedIn,
  showLoginRequired
} = useDesktopStatus();
const props = defineProps({
  variant: {
    default: 'home'
  },
  sessionId: {
    default: null
  },
  disabled: {
    type: Boolean,
    default: false
  },
  streaming: {
    type: Boolean,
    default: false
  },
  initialMode: {
    default: 'text'
  }
});
const emit = defineEmits(['submit', 'stop', 'mode-change']);
const serviceType = ref('text');
let value2 = false;
watch(() => props.initialMode, arg => {
  if (!value2 && arg && arg !== serviceType.value) {
    serviceType.value = 'text';
  }
});
const src = computed(() => activeModelVendorIcon(serviceType.value));
watch(src, () => {
  nextTick(handleInput);
});
const text = ref('');
const list = ref([]);
const state = ref(null);
watch(list, arg => {
  state.value = fn_si(arg, state.value);
}, {
  deep: true
});
const computedValue = computed(() => effectiveOption('image'));
const computedValue2 = computed(() => computedValue.value?.model ?? '');
const image = computed(() => fn_h(computedValue.value?.image_capabilities));
const video = computed(() => fn_x(effectiveOption('video')?.video_capabilities));
function fn() {
  try {
    return typeof localStorage < 'u' ? localStorage : null;
  } catch {
    return null;
  }
}
const value3 = fn_y(fn());
const state2 = ref(fn_b(image.value, value3, computedValue2.value));
const state3 = ref(fn_M(video.value, value3.video));
watch([image, computedValue2], ([arg, arg2]) => {
  state2.value = fn_b(arg, fn_y(fn()), arg2);
});
watch(video, arg => {
  state3.value = fn_M(arg, state3.value);
});
const computedValue3 = computed(() => serviceType.value === 'text' ? [] : fn_q(serviceType.value, {
  image: image.value,
  video: video.value
}));
const computedValue4 = computed(() => computedValue3.value.filter(item => item.type === 'select' && !item.overflow));
const computedValue5 = computed(() => computedValue3.value.filter(item => item.overflow));
function fn2(arg) {
  if (serviceType.value === 'image') {
    const value7 = state2.value;
    return arg === 'ratio' ? value7.ratio : arg === 'count' ? value7.count : arg === 'resolution' ? value7.resolution : arg === 'quality' ? value7.quality : null;
  }
  const value6 = state3.value;
  return arg === 'ratio' ? value6.ratio : arg === 'duration' ? value6.duration : arg === 'resolution' ? value6.resolution : null;
}
function fn3(arg, arg2) {
  if (arg === 'count') return t('quick.composer.countOption', {
    n: arg2
  });
  if (arg === 'duration') return `${arg2}${t('quick.composer.durationSuffix')}`;
  if (arg === 'resolution') return /^\d+k$/i.test(String(arg2)) ? String(arg2).toUpperCase() : String(arg2);
  if (arg === 'quality') {
    const value6 = `quick.params.qualityLevel.${arg2}`;
    return te(value6) ? t(value6) : String(arg2);
  }
  return String(arg2);
}
function fn4(arg) {
  return arg.values.map(value6 => ({
    value: value6,
    label: fn3(arg.key, value6)
  }));
}
function fn5(arg) {
  if (serviceType.value === 'image') {
    fn_A(fn(), 'image', state2.value, computedValue2.value, arg);
  } else {
    if (serviceType.value === 'video') {
      fn_A(fn(), 'video', state3.value);
    }
  }
}
function fn6(arg, arg2) {
  if (serviceType.value === 'image') {
    const value6 = {
      ...state2.value
    };
    if (arg === 'ratio') {
      value6.ratio = String(arg2);
    } else {
      if (arg === 'count') {
        value6.count = Number(arg2);
      } else {
        if (arg === 'resolution') {
          value6.resolution = String(arg2);
        } else {
          if (arg === 'quality') {
            value6.quality = String(arg2);
          }
        }
      }
    }
    state2.value = value6;
  } else if (serviceType.value === 'video') {
    const value6 = {
      ...state3.value
    };
    if (arg === 'ratio') {
      value6.ratio = String(arg2);
    } else {
      if (arg === 'duration') {
        value6.duration = Number(arg2);
      } else {
        if (arg === 'resolution') {
          value6.resolution = String(arg2);
        }
      }
    }
    state3.value = value6;
  }
  fn5(arg === 'resolution' || arg === 'quality' ? arg : undefined);
}
const ariaPressed = computed(() => serviceType.value === 'image' ? state2.value.polish : serviceType.value === 'video' ? state3.value.polish : false);
function handleClick() {
  if (serviceType.value === 'image') {
    state2.value = {
      ...state2.value,
      polish: !state2.value.polish
    };
  } else {
    if (serviceType.value === 'video') {
      state3.value = {
        ...state3.value,
        polish: !state3.value.polish
      };
    }
  }
  fn5();
}
const options = computed(() => computedValue5.value.map(item => ({
  value: item.key,
  label: t(`quick.params.${item.key}`),
  checked: item.key === 'audio' ? state3.value.audio : false
})));
function handleToggle(arg) {
  if (arg === 'audio') {
    state3.value = {
      ...state3.value,
      audio: !state3.value.audio
    };
    fn5();
  }
}
const state4 = ref(false);
const computedValue6 = computed(() => serviceType.value !== 'text' && fn_v(text.value));
const computedValue7 = computed(() => fn_m2(text.value).length);
const computedValue8 = computed(() => serviceType.value === 'video' ? video.value.max_refs : image.value.max_refs);
const value4 = new Intl.NumberFormat('en-US', {
  useGrouping: false,
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
});
const computedValue9 = computed(() => {
  if (serviceType.value !== 'image' || !computedValue.value?.platform) return null;
  const value6 = state4.value && computedValue6.value ? Math.min(computedValue7.value, const_d) : 1;
  return estimatePrice(computedValue.value.price, state2.value, list.value.length, value6);
});
watch(computedValue8, arg => {
  if (list2.length > 0 && list.value.length > 0 && list2.slice(0, list.value.length).join(`
`) === list.value.join(`
`)) {
    list.value = list2.slice(0, arg);
  } else {
    if (list.value.length > arg) {
      list.value = list.value.slice(0, arg);
    }
  }
  fn17();
});
const placeholder = computed(() => serviceType.value === 'image' ? t('quick.composer.placeholderImage') : serviceType.value === 'video' ? t('quick.composer.placeholderVideo') : t('quick.composer.placeholder'));
function fn7() {
  if (serviceType.value === 'image' && loggedIn.value && !document.hidden) {
    refreshImageCatalog().catch(error => showError(error));
  }
}
watch(serviceType, arg => {
  if (arg === 'image') {
    fn7();
  }
  emit('mode-change', arg);
  if (arg === 'text') {
    state4.value = false;
  }
  if (!fn8(arg)) {
    fn9(arg === 'video' ? 'stage3d.videoFirstFrameOnly' : 'stage3d.imageModeOnly');
  }
  if (list.value.length > computedValue8.value) {
    list.value = list.value.slice(0, computedValue8.value);
  }
});
const open = ref(false);
const state5 = ref(false);
function handleClick2() {
  ariaExpanded.value = false;
  state5.value = true;
  open.value = true;
}
async function handleConfirm(arg) {
  const value6 = arg[0];
  if (!(!value6 || list.value.length >= computedValue8.value)) try {
    let file = value6.file;
    if (value6.ref.source === 'library') {
      const {
          results
        } = await const_assetsLibraries.resolve([value6.ref]),
        value7 = fn_io(results?.[0]);
      if (value7) {
        toast2.info(t(`outfit.block.${value7}`));
        return;
      }
      file = results[0].url;
    }
    if (!file || list.value.includes(file)) return;
    list.value = [...list.value, file];
    nextTick(handleInput);
  } catch (error) {
    showError(error);
  }
}
const state6 = ref(false);
const stage = shallowRef(null);
const computedValue10 = computed(() => fn8(serviceType.value) && (state.value !== null || list.value.length < computedValue8.value));
function fn8(arg) {
  return arg === 'image' || arg === 'video' && video.value.reference_images;
}
function fn9(arg) {
  const value6 = state.value;
  if (value6) {
    state.value = null;
    if (list.value.includes(value6)) {
      list.value = list.value.filter(item => item !== value6);
      toast2.info(t(arg));
    }
  }
}
watch(() => video.value.reference_images, () => {
  if (serviceType.value === 'video' && !fn8('video')) {
    fn9('stage3d.videoFirstFrameOnly');
  }
});
async function handleClick3() {
  ariaExpanded.value = false;
  if (!window.__fluxgateAccountKey?.('x')) {
    await window.__fluxgateAccountReady?.();
  }
  stage.value = fn_oi(fn());
  state6.value = true;
}
function handleChange(arg) {
  fn_ii(fn(), arg);
}
async function exportHandler(arg) {
  if (!fn_ei(list.value, state.value, '', computedValue8.value).ok) return toast2.info(t('stage3d.refsFull')), false;
  try {
    const value6 = await uploadFile('/upload/image', fn_ai(arg.dataUrl, 'stage3d.png')),
      value7 = typeof value6 == 'string' ? value6 : value6.url ?? value6.path ?? '';
    if (!value7) throw new Error('upload returned no url');
    const value8 = fn_ei(list.value, state.value, value7, computedValue8.value);
    return value8.ok ? (state.value = value7, list.value = value8.list, nextTick(handleInput), true) : (toast2.info(t('stage3d.refsFull')), false);
  } catch (error) {
    return showError(error, {
      fallback: 'stage3d.exportFailed'
    }), false;
  }
}
const wrapRef = ref(null);
const leftBarRef = ref(null);
const rightBarRef = ref(null);
const inlineMirrorRef = ref(null);
const textareaRef = ref(null);
const fileInputRef = ref(null);
const isFocused = ref(false);
const state7 = ref(false);
const isMultiline = ref(false);
const state8 = ref(1);
const offsetHeight = ref(height);
const state9 = ref(const_Cxe.get(props.variant === 'session' ? props.sessionId : 'home'));
const computedValue11 = computed(() => !hasModels('text') || activeTextSupportsReasoning.value);
function fn10(value6) {
  const value7 = props.variant === 'session' ? props.sessionId : 'home';
  state9.value = value6;
  const_Cxe.set(value7, value6);
  nextTick(handleInput);
}
function handleClick4() {
  if (computedValue11.value) {
    fn10(!state9.value);
    ariaExpanded.value = false;
    fn11();
  }
}
watch(() => props.sessionId, arg => {
  if (props.variant === 'session') {
    state9.value = const_Cxe.get(arg);
    nextTick(handleInput);
  }
});
const plusBtnRef = ref(null);
const plusMenuRef = ref(null);
const ariaExpanded = ref(false);
const state10 = ref({});
const modelBtnRef = ref(null);
const isOpen = ref(false);
let resizeObserver = null;
const computedValue12 = computed(() => !props.disabled && !props.streaming && text.value.trim().length > 0);
const computedValue13 = computed(() => ({
  borderRadius: `${fn_Sa({
    height: offsetHeight.value,
    lineCount: isMultiline.value ? Math.max(2, state8.value) : 1,
    hasRefImages: list.value.length > 0
  }) || const_kt}px`
}));
function handleFocusout(arg) {
  const relatedTarget = arg.relatedTarget,
    currentTarget = arg.currentTarget;
  relatedTarget && currentTarget?.contains(relatedTarget) || (isFocused.value = false);
}
function handleCompositionend() {
  state7.value = false;
  handleInput();
}
function handleInput() {
  const value6 = wrapRef.value,
    value7 = textareaRef.value,
    value8 = inlineMirrorRef.value;
  if (!value6 || !value7) return;
  const clientWidth = value6.clientWidth || 720,
    offsetWidth = leftBarRef.value?.offsetWidth || 40,
    offsetWidth2 = rightBarRef.value?.offsetWidth || 160,
    inlineAvailableWidth = Math.max(0, clientWidth - offsetWidth - offsetWidth2 - 36);
  let measuredInlineLines = 1;
  if (value8 && text.value.length > 0) {
    value8.style.width = `${Math.max(80, inlineAvailableWidth)}px`;
    measuredInlineLines = Math.max(1, Math.round(value8.scrollHeight / const_ue));
  }
  const value9 = fn_Fa({
    text: text.value,
    hasRefImages: list.value.length > 0,
    inlineAvailableWidth,
    measuredInlineLines
  });
  isMultiline.value = value9;
  nextTick(() => {
    const value10 = textareaRef.value,
      value11 = wrapRef.value;
    if (!(!value10 || !value11)) {
      if (!isMultiline.value) {
        value10.style.height = `${const_ue}px`;
        state8.value = 1;
      } else {
        value10.style.height = 'auto';
        const value12 = Math.max(value10.scrollHeight, const_ue * 2),
          value13 = Math.min(value12, const_xs);
        value10.style.height = `${value13}px`;
        state8.value = Math.max(2, Math.round(value12 / const_ue));
      }
      offsetHeight.value = value11.offsetHeight || height;
    }
  });
}
watch([serviceType, computedValue9, () => list.value.length, state9, computedValue11], () => {
  nextTick(handleInput);
});
function fn11() {
  nextTick(() => {
    textareaRef.value?.focus();
  });
}
async function handleClick5() {
  if (isOpen.value = false, ariaExpanded.value) {
    ariaExpanded.value = false;
    return;
  }
  ariaExpanded.value = true;
  fn12();
  await nextTick();
  fn12();
}
function fn12() {
  const value6 = plusBtnRef.value;
  if (!value6 || typeof window > 'u') return;
  const boundingClientRect = value6.getBoundingClientRect(),
    offsetHeight2 = plusMenuRef.value?.offsetHeight || 120,
    offsetWidth = plusMenuRef.value?.offsetWidth || 168,
    count = 8,
    value7 = boundingClientRect.bottom + count + offsetHeight2 > window.innerHeight - 12 && boundingClientRect.top > offsetHeight2 + 12 ? Math.max(8, boundingClientRect.top - offsetHeight2 - count) : boundingClientRect.bottom + count,
    value8 = Math.max(8, Math.min(boundingClientRect.left, window.innerWidth - offsetWidth - 8));
  state10.value = {
    position: 'fixed',
    top: `${Math.round(value7)}px`,
    left: `${Math.round(value8)}px`,
    minWidth: '164px',
    zIndex: 'var(--z-menu)'
  };
}
function fn13(arg) {
  value2 = true;
  serviceType.value = 'text';
  ariaExpanded.value = false;
  fn11();
}
function handleClick6() {
  value2 = true;
  serviceType.value = 'text';
  list.value = [];
  fn11();
}
function handleClick7() {
  ariaExpanded.value = false;
  fn15();
}
function handleClick8() {
  if (isOpen.value || fn7(), ariaExpanded.value = false, !hasModels(serviceType.value)) {
    openSettings('models', modelBtnRef.value);
    return;
  }
  isOpen.value = !isOpen.value;
}
function fn14() {
  if (!state7.value) {
    if (computedValue12.value) {
      handleClick9();
    }
  }
}
async function handleClick9() {
  if (!computedValue12.value) return;
  if (!loggedIn.value && !hasModels(serviceType.value)) {
    showLoginRequired();
    return;
  }
  const value6 = {
    mode: serviceType.value,
    text: text.value.trim()
  };
  if (serviceType.value === 'text' && state9.value && computedValue11.value) {
    const value7 = activeTextMaxReasoningEffort.value;
    value6.reasoningEffort = value7 && value7 !== 'off' ? value7 : 'high';
  }
  if (serviceType.value === 'image') {
    const value7 = state2.value;
    value6.model = computedValue.value?.model;
    value6.configId = computedValue.value?.config_id;
    value6.ratio = value7.ratio;
    value6.count = value7.count;
    if (value7.resolution) {
      value6.resolution = value7.resolution;
    }
    if (value7.quality) {
      value6.quality = value7.quality;
    }
    if (value7.polish) {
      value6.polish = true;
    }
  } else if (serviceType.value === 'video') {
    const value7 = state3.value;
    value6.ratio = value7.ratio;
    value6.duration = value7.duration;
    if (value7.resolution) {
      value6.resolution = value7.resolution;
    }
    if (value7.audio) {
      value6.generateAudio = true;
    }
    if (value7.polish) {
      value6.polish = true;
    }
  }
  let text2 = '';
  if (serviceType.value !== 'text') {
    const value7 = fn_B2(text.value, state4.value && computedValue6.value);
    if (value7.prompts.length >= 2) {
      value6.lines = value7.prompts;
      if (value7.truncated > 0) {
        text2 = fn_m2(text.value).slice(value7.prompts.length).join(`
`);
        toast2.info(t('quick.params.batchTruncated', {
          max: value7.prompts.length,
          n: value7.truncated
        }));
      }
    }
  }
  if (list.value.length > 0) {
    value6.referenceImages = [...list.value];
  }
  const stageReferenceUrl = fn8(serviceType.value) ? fn_si(list.value, state.value) : null;
  if (stageReferenceUrl && (value6.stageReferenceUrl = stageReferenceUrl), props.variant === 'home') {
    const value7 = text.value.trim(),
      value8 = [...list.value],
      value9 = wrapRef.value?.getBoundingClientRect();
    text.value = '';
    list.value = [];
    state4.value = false;
    handleInput();
    try {
      const value10 = (value6.lines?.[0] || value7).slice(0, 30) || '新建会话',
        kind = value6.mode === 'image' ? 'image' : value6.mode === 'video' ? 'video' : 'chat',
        session = await quickAPI.createSession(value10, {
          kind
        });
      const_Cxe.transferHomeToSession(session.id);
      state9.value = false;
      window.dispatchEvent(new Event('studio:recent-changed'));
      if (value9) {
        sessionStorage.setItem('quick:composer-origin-rect', JSON.stringify({
          top: value9.top,
          left: value9.left,
          width: value9.width,
          height,
          ts: Date.now()
        }));
      }
      sessionStorage.setItem('quick:pending', JSON.stringify(value6));
      if (text2) {
        sessionStorage.setItem('quick:prefill', JSON.stringify({
          text: text2,
          mode: value6.mode
        }));
      }
      await value.push(`/quick/${session.id}?send=1`);
    } catch (error) {
      text.value = value7;
      state.value = stageReferenceUrl;
      list.value = value8;
      handleInput();
      showError(error);
    }
    return;
  }
  emit('submit', value6);
  text.value = text2;
  list.value = [];
  state4.value = fn_v(text2);
  handleInput();
}
function fn15() {
  fileInputRef.value?.click();
}
function handleChange2(arg) {
  const files = arg.target.files;
  if (files) {
    for (const file of files) {
      if (list.value.length >= computedValue8.value) break;
      const fileReader = new FileReader();
      fileReader.onload = () => {
        if (typeof fileReader.result == 'string' && list.value.length < computedValue8.value) {
          list.value.push(fileReader.result);
        }
      };
      fileReader.readAsDataURL(file);
    }
    if (fileInputRef.value) {
      fileInputRef.value.value = '';
    }
  }
}
function fn16(arg) {
  list.value.splice(arg, 1);
  list2 = [];
}
let list2 = [];
let value5 = false;
function fn17() {
  if (!value5 || list2.length === 0) return;
  const length = list.value.length;
  length === 0 || length >= list2.length || list2.slice(0, length).join(`
`) !== list.value.join(`
`) || (value5 = false, toast2.info(t('mediaTimeline.refsTruncated', {
    n: length
  })));
}
function fn18() {
  const item = sessionStorage.getItem('quick:prefill');
  if (item) {
    sessionStorage.removeItem('quick:prefill');
    try {
      const value6 = JSON.parse(item);
      if (typeof value6.text == 'string') {
        text.value = value6.text;
      }
      if (value6.mode) {
        value2 = true;
        serviceType.value = 'text';
      }
      if (Array.isArray(value6.referenceImages)) {
        list2 = value6.referenceImages.filter(referenceImage => typeof referenceImage == 'string' && referenceImage.length > 0);
        value5 = value6.notifyTruncation === true;
        list.value = list2.slice(0, computedValue8.value);
        fn17();
      }
      nextTick(() => {
        handleInput();
        textareaRef.value?.focus();
      });
    } catch {}
  }
}
function fn19() {
  if (props.variant === 'home') {
    text.value = '';
    serviceType.value = 'text';
    list.value = [];
    fn10(false);
    nextTick(() => {
      handleInput();
      textareaRef.value?.focus();
    });
  }
}
function fn20(arg) {
  if (!ariaExpanded.value) return;
  const target = arg.target;
  if (target) {
    plusMenuRef.value?.contains(target) || plusBtnRef.value?.contains(target) || (ariaExpanded.value = false);
  }
}
function fn21(arg) {
  if (arg.key === 'Escape' && ariaExpanded.value) {
    arg.stopPropagation();
    ariaExpanded.value = false;
    plusBtnRef.value?.focus();
  }
}
onMounted(() => {
  fn7();
  document.addEventListener('visibilitychange', fn7);
  fn18();
  handleInput();
  if (serviceType.value !== 'text') {
    emit('mode-change', serviceType.value);
  }
  if (typeof ResizeObserver < 'u' && wrapRef.value) {
    resizeObserver = new ResizeObserver(() => {
      if (wrapRef.value) {
        offsetHeight.value = wrapRef.value.offsetHeight || height;
      }
      handleInput();
    });
    resizeObserver.observe(wrapRef.value);
  }
  window.addEventListener('quick:prefill', fn18);
  window.addEventListener('studio:new-chat', fn19);
  document.addEventListener('pointerdown', fn20, true);
  document.addEventListener('keydown', fn21);
  if (props.variant === 'home') {
    nextTick(() => textareaRef.value?.focus());
  }
});
onUnmounted(() => {
  document.removeEventListener('visibilitychange', fn7);
  resizeObserver?.disconnect();
  resizeObserver = null;
  window.removeEventListener('quick:prefill', fn18);
  window.removeEventListener('studio:new-chat', fn19);
  document.removeEventListener('pointerdown', fn20, true);
  document.removeEventListener('keydown', fn21);
});
</script>

<template>
  <div
    :class="['qc-shell', `qc-shell--${variant}`, { 'has-params': serviceType !== 'text' }]"
    data-testid="quick-composer-shell"
  >
    <Transition name="qc-params">
      <div
        v-if="serviceType !== 'text'"
        class="qc-params"
        role="group"
        :aria-label="t('quick.params.barLabel')"
        :data-mode="serviceType"
        data-testid="qc-params"
      >
        <span class="qc-params-mode" data-testid="qc-mode-pill">
          <ImageIcon v-if="serviceType === 'image'" :size="14" :stroke-width="1.75" />
          <VideoIcon v-else :size="14" :stroke-width="1.75" />
          <span>{{ serviceType === 'image' ? t('quick.composer.pillImage') : t('quick.composer.pillVideo') }}</span>
          <button
            type="button"
            class="qc-params-exit"
            :title="t('quick.composer.clearMode')"
            :aria-label="t('quick.composer.clearMode')"
            data-testid="qc-mode-clear"
            @click="handleClick6"
          >
            <XIcon :size="12" :stroke-width="2" />
          </button>
        </span>
        <span class="qc-params-div" aria-hidden="true" />
        <QuickParamSelect
          v-for="item in computedValue4"
          :key="`${serviceType}-${item.key}`"
          :model-value="fn2(item.key)"
          :options="fn4(item)"
          :aria-label="t(`quick.params.${item.key}`)"
          :testid="`qc-param-${item.key}`"
          @update:modelValue="fn6(item.key, $event)"
        />
        <button
          type="button"
          class="qc-params-toggle"
          :class="{ 'is-on': ariaPressed }"
          :aria-pressed="ariaPressed"
          :title="t('quick.params.polishHint')"
          data-testid="qc-param-polish"
          @click="handleClick"
        >
          <CheckIcon v-if="ariaPressed" :size="12" :stroke-width="2.4" class="qc-params-toggle-check" />
          <span>{{ t('quick.params.polish') }}</span>
        </button>
        <QuickParamSelect
          v-if="computedValue5.length > 0"
          mode="toggles"
          :label="t('quick.params.more')"
          :options="options"
          :aria-label="t('quick.params.more')"
          testid="qc-param-more"
          @toggle="handleToggle"
        />
        <label v-if="computedValue6" class="qc-params-batch" data-testid="qc-param-batch">
          <input v-model="state4" type="checkbox" class="qc-params-batch-input">
          <span class="qc-params-batch-box" aria-hidden="true">
            <CheckIcon v-if="state4" :size="11" :stroke-width="2.6" />
          </span>
          <span>{{ t('quick.params.batchByLine', { n: computedValue7 }) }}</span>
        </label>
      </div>
    </Transition>
    <div
      ref_key="wrapRef"
      ref="wrapRef"
      :class="['qc-wrap', `qc-wrap--${variant}`, { 'is-focused': isFocused, 'is-multiline': isMultiline, 'is-two-lines': isMultiline &amp;&amp; state8 === 2 &amp;&amp; list.length === 0 }]"
      :style="computedValue13"
      data-testid="quick-composer"
      @focusin="isFocused = true"
      @focusout="handleFocusout"
    >
      <div v-if="list.length > 0" class="qc-refs" data-testid="qc-ref-list">
        <div
          v-for="(src2, index) in list"
          :key="index"
          class="qc-ref-item"
          :data-stage="src2 === state ? 'true' : undefined"
        >
          <img :src="src2" :alt="t('quick.composer.refImageAlt', { n: index + 1 })" class="qc-ref-thumb">
          <span
            v-if="src2 === state"
            class="qc-ref-mark"
            :title="t('stage3d.refBadge')"
            data-testid="qc-ref-stage-mark"
          >
            <BoxIcon :size="10" :stroke-width="2" />
          </span>
          <button type="button" class="qc-ref-remove" :aria-label="t('common.delete')" @click="fn16(index)">
            <XIcon :size="11" :stroke-width="2.2" />
          </button>
        </div>
      </div>
      <input
        ref_key="fileInputRef"
        ref="fileInputRef"
        type="file"
        accept="image/*"
        multiple=""
        class="qc-file-input"
        @change="handleChange2"
      >
      <div ref_key="inlineMirrorRef" ref="inlineMirrorRef" class="qc-inline-mirror" aria-hidden="true">{{ text || ' ' }}</div>
      <div class="qc-main">
        <div ref_key="leftBarRef" ref="leftBarRef" class="qc-left">
          <button
            ref_key="plusBtnRef"
            ref="plusBtnRef"
            type="button"
            class="qc-plus-btn"
            :class="{ 'is-active': ariaExpanded }"
            :title="t('quick.composer.menuAdd')"
            :aria-label="t('quick.composer.menuAdd')"
            :aria-expanded="ariaExpanded"
            data-testid="qc-plus-btn"
            @click="handleClick5"
          >
            <PlusIcon :size="18" :stroke-width="1.8" />
          </button>
          <div
            v-if="serviceType === 'text' &amp;&amp; state9 &amp;&amp; computedValue11"
            class="qc-mode-pill"
            data-testid="qc-deep-think-pill"
          >
            <StarsIcon :size="12" :stroke-width="1.8" />
            <span>{{ t('quick.composer.deepThink') }}</span>
            <button
              type="button"
              class="qc-mode-pill-clear"
              :title="t('quick.composer.clearDeepThink')"
              :aria-label="t('quick.composer.clearDeepThink')"
              data-testid="qc-deep-think-clear"
              @click="fn10(false)"
            >
              <XIcon :size="12" :stroke-width="2" />
            </button>
          </div>
        </div>
        <textarea
          ref_key="textareaRef"
          ref="textareaRef"
          v-model="text"
          class="qc-textarea sh-scroll"
          :placeholder="placeholder"
          rows="1"
          :disabled="disabled"
          data-testid="qc-textarea"
          @keydown.enter.exact.prevent="fn14"
          @compositionstart="state7 = true"
          @compositionend="handleCompositionend"
          @input="handleInput"
        ></textarea>
        <div ref_key="rightBarRef" ref="rightBarRef" class="qc-right">
          <span v-if="computedValue9 !== null" class="qc-cost" data-testid="qc-image-cost">{{ t('quick.params.estimatedCost', { amount: value4.format(computedValue9) }) }}</span>
          <button
            ref_key="modelBtnRef"
            ref="modelBtnRef"
            type="button"
            class="qc-model-btn"
            :class="{ 'is-unconfigured': !hasModels(serviceType), 'is-open': isOpen }"
            :title="t('models.switcherTitle')"
            data-testid="qc-model-btn"
            @click="handleClick8"
          >
            <img
              v-if="src"
              :src="src"
              alt=""
              width="16"
              height="16"
              class="qc-model-vendor-icon"
              data-testid="qc-model-vendor-icon"
            >
            <span class="qc-model-text">{{ activeModelLabel(serviceType, t('models.notSet'), 22) }}</span>
            <ChevronDownIcon
              v-if="hasModels(serviceType)"
              :size="13"
              :stroke-width="1.75"
              class="qc-model-caret"
            />
          </button>
          <button
            v-if="streaming"
            type="button"
            class="qc-circle-btn is-stop"
            :title="t('quick.composer.stop')"
            :aria-label="t('quick.composer.stop')"
            data-testid="qc-stop-btn"
            @click="$emit('stop')"
          >
            <SquareIcon :size="12" :stroke-width="0" fill="currentColor" />
          </button>
          <button
            v-else
            type="button"
            class="qc-circle-btn is-send"
            :disabled="!computedValue12"
            :title="t('quick.composer.send')"
            :aria-label="t('quick.composer.send')"
            data-testid="qc-send-btn"
            @click="handleClick9"
          >
            <ArrowUpIcon :size="18" :stroke-width="2.2" />
          </button>
        </div>
      </div>
      <Teleport to="body">
        <div
          v-if="ariaExpanded"
          ref_key="plusMenuRef"
          ref="plusMenuRef"
          class="qc-plus-menu sh-float"
          :style="state10"
          role="menu"
          data-testid="qc-plus-menu"
          @click.stop
        >
          <div class="sh-list">
            <button
              type="button"
              role="menuitem"
              class="sh-row"
              :class="{ 'is-active': serviceType === 'image' }"
              data-testid="qc-menu-image"
              @click="fn13('image')"
            >
              <span class="sh-row-icon">
                <ImageIcon :size="16" :stroke-width="1.75" />
              </span>
              <span class="sh-row-title">{{ t('quick.composer.genImage') }}</span>
            </button>
            <button
              type="button"
              role="menuitem"
              class="sh-row"
              :class="{ 'is-active': serviceType === 'video' }"
              data-testid="qc-menu-video"
              @click="fn13('video')"
            >
              <span class="sh-row-icon">
                <VideoIcon :size="16" :stroke-width="1.75" />
              </span>
              <span class="sh-row-title">{{ t('quick.composer.genVideo') }}</span>
            </button>
            <template v-if="serviceType === 'text'">
              <div class="sh-sep" />
              <button
                type="button"
                role="menuitemcheckbox"
                :aria-checked="state9 &amp;&amp; computedValue11"
                class="sh-row"
                :class="{ 'is-active': state9 &amp;&amp; computedValue11, 'is-disabled': !computedValue11 }"
                :disabled="!computedValue11"
                data-testid="qc-menu-deep-think"
                @click="handleClick4"
              >
                <span class="sh-row-icon">
                  <StarsIcon :size="16" :stroke-width="1.75" />
                </span>
                <span class="sh-row-title">{{ t('quick.composer.deepThink') }}</span>
                <span v-if="!computedValue11 &amp;&amp; hasModels('text')" class="qc-menu-unsupported">{{ t('models.reasoning.unsupportedModel') }}</span>
                <CheckIcon v-else-if="state9" :size="14" :stroke-width="2.2" class="qc-menu-check" />
              </button>
            </template>
            <template v-if="serviceType !== 'text' &amp;&amp; (list.length < computedValue8 || computedValue10)">
              <div class="sh-sep" />
              <button
                v-if="list.length < computedValue8"
                type="button"
                role="menuitem"
                class="sh-row"
                data-testid="qc-menu-ref"
                @click="handleClick7"
              >
                <span class="sh-row-icon">
                  <ImagePlusIcon :size="16" :stroke-width="1.75" />
                </span>
                <span class="sh-row-title">{{ t('quick.composer.addRefImage') }}</span>
              </button>
              <button
                v-if="serviceType === 'image' &amp;&amp; list.length < computedValue8"
                type="button"
                role="menuitem"
                class="sh-row"
                data-testid="qc-menu-assets"
                @click="handleClick2"
              >
                <span class="sh-row-icon">
                  <LibraryIcon :size="16" :stroke-width="1.75" />
                </span>
                <span class="sh-row-title">{{ t('assets.library') }}</span>
              </button>
              <button
                v-if="computedValue10"
                type="button"
                role="menuitem"
                class="sh-row"
                data-testid="qc-menu-stage3d"
                @click="handleClick3"
              >
                <span class="sh-row-icon">
                  <BoxIcon :size="16" :stroke-width="1.75" />
                </span>
                <span class="sh-row-title">{{ t('stage3d.title') }}</span>
              </button>
            </template>
          </div>
        </div>
      </Teleport>
      <Value
        v-if="state6"
        :stage="stage"
        :aspect="serviceType === 'video' ? state3.ratio : state2.ratio"
        resettable=""
        :export-handler="exportHandler"
        @change="handleChange"
        @close="state6 = false"
      />
      <AssetPicker
        v-if="state5"
        v-model:open="open"
        :kinds="['people', 'clothing', 'pose']"
        @confirm="handleConfirm"
      />
      <ModelPickerPopover
        v-model:open="isOpen"
        :service-type="serviceType"
        :anchor-el="modelBtnRef"
        prefer-placement="auto"
      />
    </div>
  </div>
</template>

<style scoped>
.qc-shell {
  position: relative;
  width: 100%;
}

.qc-params {
  align-items: center;
  bottom: calc(100% + 8px);
  color: var(--text-2);
  -moz-column-gap: 2px;
  column-gap: 2px;
  display: flex;
  flex-wrap: wrap;
  font: 400 13px/1 var(--font-body);
  left: 0;
  max-height: 54px;
  min-height: 26px;
  overflow: hidden;
  padding: 0 12px 0 57px;
  position: absolute;
  right: 0;
  row-gap: 2px;
  -webkit-user-select: none;
  -moz-user-select: none;
  user-select: none;
  z-index: 1;
}

.qc-params-mode {
  color: var(--text-1);
  font-weight: 500;
  gap: 5px;
  height: 26px;
  white-space: nowrap;
}

.qc-params-exit,
.qc-params-mode {
  align-items: center;
  display: inline-flex;
}

.qc-params-exit {
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background: transparent;
  border: none;
  border-radius: 50%;
  color: var(--text-3);
  cursor: pointer;
  height: 18px;
  justify-content: center;
  margin-left: -1px;
  padding: 0;
  transition: background var(--sh-dur-hover) var(--sh-ease),color var(--sh-dur-hover) var(--sh-ease);
  width: 18px;
}

.qc-params-exit:hover {
  background: var(--bg-hover);
  color: var(--text-0);
}

.qc-params-exit:focus-visible {
  box-shadow: 0 0 0 2px var(--button-focus);
  outline: none;
}

.qc-params-div {
  background: var(--border-strong,var(--border));
  flex: 0 0 1px;
  height: 12px;
  margin: 0 6px 0 5px;
  width: 1px;
}

.qc-params-toggle {
  align-items: center;
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background: transparent;
  border: none;
  border-radius: 6px;
  color: var(--text-2);
  cursor: pointer;
  display: inline-flex;
  font: 400 13px/1 var(--font-body);
  gap: 3px;
  height: 26px;
  padding: 0 6px;
  transition: background var(--sh-dur-hover) var(--sh-ease),color var(--sh-dur-hover) var(--sh-ease);
  white-space: nowrap;
}

.qc-params-toggle:hover {
  background: var(--bg-hover);
  color: var(--text-0);
}

.qc-params-toggle.is-on {
  color: var(--text-0);
  font-weight: 500;
}

.qc-params-toggle:focus-visible {
  box-shadow: 0 0 0 2px var(--button-focus);
  outline: none;
}

.qc-params-toggle-check {
  flex-shrink: 0;
}

.qc-params-batch {
  align-items: center;
  border-radius: 6px;
  color: var(--text-1);
  cursor: pointer;
  display: inline-flex;
  gap: 6px;
  height: 26px;
  margin-left: auto;
  padding: 0 6px;
  transition: background var(--sh-dur-hover) var(--sh-ease);
  white-space: nowrap;
}

.qc-params-batch:hover {
  background: var(--bg-hover);
}

.qc-params-batch-input {
  height: 0;
  opacity: 0;
  pointer-events: none;
  position: absolute;
  width: 0;
}

.qc-params-batch-box {
  align-items: center;
  background: transparent;
  border: 1px solid var(--border-strong,var(--border));
  border-radius: 4px;
  color: var(--sh-composer-send-fg,#fff);
  display: inline-flex;
  flex-shrink: 0;
  height: 14px;
  justify-content: center;
  width: 14px;
}

.qc-params-batch-input:checked+.qc-params-batch-box {
  background: var(--sh-composer-send-bg,#0a0a0a);
  border-color: var(--sh-composer-send-bg,#0a0a0a);
}

.qc-params-batch-input:focus-visible+.qc-params-batch-box {
  box-shadow: 0 0 0 2px var(--button-focus);
}

.qc-params-enter-active,
.qc-params-leave-active {
  transition: opacity .15s var(--sh-ease),transform .15s var(--sh-ease);
}

.qc-params-enter-from,
.qc-params-leave-to {
  opacity: 0;
  transform: translateY(4px);
}

.qc-wrap {
  background: var(--sh-composer-bg,#fff);
  border: 1px solid var(--sh-composer-border,rgba(0,0,0,.3));
  border-radius: 28px;
  box-shadow: var(--sh-composer-shadow);
  display: flex;
  flex-direction: column;
  min-height: 56px;
  position: relative;
  transition: border-color var(--sh-dur-hover) var(--sh-ease),box-shadow var(--sh-dur-hover) var(--sh-ease);
  width: 100%;
}

.qc-wrap:hover:not(.is-focused):not(:focus-within) {
  border-color: var(--sh-composer-border-hover,rgba(0,0,0,.42));
}

.qc-wrap.is-focused,
.qc-wrap:focus-within {
  border-color: var(--sh-composer-border-focus,rgba(0,0,0,.62));
  box-shadow: var(--sh-composer-shadow-focus);
}

.qc-inline-mirror {
  font: 400 15px/24px var(--font-content);
  left: 0;
  margin: 0;
  padding: 0;
  pointer-events: none;
  position: absolute;
  top: 0;
  visibility: hidden;
  white-space: pre-wrap;
  word-break: break-word;
  z-index: -1;
}

.qc-main {
  align-items: center;
  -moz-column-gap: 6px;
  column-gap: 6px;
  display: grid;
  grid-template-areas: "left input right";
  grid-template-columns: auto minmax(0,1fr) auto;
  grid-template-rows: auto;
  min-height: 54px;
  padding: 7px 7px 7px 8px;
}

.qc-wrap.is-multiline .qc-main {
  grid-template-areas: "input input" "left  right";
  grid-template-columns: minmax(0,1fr) auto;
  grid-template-rows: auto auto;
  padding: 13px 7px 7px 14px;
  row-gap: 6px;
}

.qc-wrap.is-two-lines .qc-main {
  padding: 14px 12px 10px 18px;
}

.qc-left {
  flex-wrap: wrap;
  grid-area: left;
  justify-self: start;
  min-width: 0;
}

.qc-left,
.qc-right {
  align-items: center;
  display: flex;
  gap: 6px;
}

.qc-right {
  flex-shrink: 0;
  grid-area: right;
  justify-self: end;
}

.qc-plus-btn {
  align-items: center;
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background: transparent;
  border: none;
  border-radius: 50%;
  color: var(--text-2);
  cursor: pointer;
  display: inline-flex;
  flex-shrink: 0;
  height: 36px;
  justify-content: center;
  min-height: 36px;
  min-width: 36px;
  padding: 0;
  transition: background var(--sh-dur-hover) var(--sh-ease),color var(--sh-dur-hover) var(--sh-ease);
  width: 36px;
}

.qc-plus-btn.is-active,
.qc-plus-btn:hover {
  background: var(--bg-hover);
  color: var(--text-0);
}

.qc-plus-btn:focus-visible {
  box-shadow: 0 0 0 2px var(--button-focus);
  outline: none;
}

.qc-refs {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 14px 18px 0;
}

.qc-ref-item {
  height: 48px;
  position: relative;
  width: 48px;
}

.qc-ref-thumb {
  border: 1px solid var(--border);
  border-radius: 10px;
  display: block;
  height: 48px;
  -o-object-fit: cover;
  object-fit: cover;
  width: 48px;
}

.qc-ref-mark {
  bottom: 3px;
  height: 16px;
  left: 3px;
  pointer-events: none;
  width: 16px;
}

.qc-ref-mark,
.qc-ref-remove {
  align-items: center;
  background: var(--sh-bg-float);
  border: 1px solid var(--border);
  border-radius: 50%;
  color: var(--text-1);
  display: inline-flex;
  justify-content: center;
  position: absolute;
}

.qc-ref-remove {
  cursor: pointer;
  height: 18px;
  padding: 0;
  right: -5px;
  top: -5px;
  width: 18px;
}

.qc-ref-remove:hover {
  background: var(--bg-hover);
  color: var(--text-0);
}

.qc-file-input {
  display: none;
}

.qc-textarea {
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background: transparent;
  border: none;
  color: var(--text-0);
  font: 400 15px/24px var(--font-content);
  grid-area: input;
  height: 24px;
  max-height: 216px;
  min-height: 24px;
  outline: none;
  overflow-y: hidden;
  padding: 0 6px;
  resize: none;
  width: 100%;
}

.qc-wrap.is-multiline .qc-textarea {
  min-height: 48px;
  overflow-y: auto;
  padding: 2px 10px 2px 6px;
}

.qc-textarea::-moz-placeholder {
  color: var(--text-3);
  font-family: var(--font-body);
  font-size: 14.5px;
}

.qc-textarea::placeholder {
  color: var(--text-3);
  font-family: var(--font-body);
  font-size: 14.5px;
}

.qc-textarea:disabled {
  cursor: not-allowed;
  opacity: .55;
}

.qc-mode-pill {
  background: var(--bg-2);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-pill);
  color: var(--text-0);
  font-size: var(--sh-font-xs);
  font-weight: 500;
  gap: 5px;
  height: 30px;
  padding: 0 5px 0 10px;
  -webkit-user-select: none;
  -moz-user-select: none;
  user-select: none;
}

.qc-mode-pill,
.qc-mode-pill-clear {
  align-items: center;
  display: inline-flex;
}

.qc-mode-pill-clear {
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background: transparent;
  border: none;
  border-radius: 50%;
  color: var(--text-2);
  cursor: pointer;
  height: 20px;
  justify-content: center;
  padding: 0;
  width: 20px;
}

.qc-mode-pill-clear:hover {
  background: var(--bg-hover);
  color: var(--text-0);
}

.qc-cost {
  color: var(--text-2);
  font-size: 12px;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.qc-model-btn {
  align-items: center;
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background: transparent;
  border: none;
  border-radius: var(--sh-radius-pill);
  color: var(--text-2);
  cursor: pointer;
  display: inline-flex;
  font: 400 13px/1 var(--font-body);
  gap: 6px;
  height: 32px;
  max-width: 216px;
  padding: 0 10px;
  transition: background var(--sh-dur-hover) var(--sh-ease),color var(--sh-dur-hover) var(--sh-ease);
}

.qc-model-btn.is-open,
.qc-model-btn:hover {
  background: var(--bg-hover);
  color: var(--text-0);
}

.qc-model-btn:focus-visible {
  box-shadow: 0 0 0 2px var(--button-focus);
  outline: none;
}

.qc-model-btn.is-unconfigured {
  color: var(--text-3);
}

.qc-model-vendor-icon {
  display: block;
  flex-shrink: 0;
  height: 16px;
  -o-object-fit: contain;
  object-fit: contain;
  transform: translateY(-.5px);
  width: 16px;
}

.qc-model-text {
  line-height: 16px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.qc-model-caret {
  flex-shrink: 0;
  opacity: .72;
}

.qc-circle-btn {
  align-items: center;
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  border: none;
  border-radius: 50%;
  cursor: pointer;
  display: inline-flex;
  flex-shrink: 0;
  height: 40px;
  justify-content: center;
  min-height: 40px;
  min-width: 40px;
  padding: 0;
  transition: background var(--sh-dur-hover) var(--sh-ease),color var(--sh-dur-hover) var(--sh-ease),transform var(--sh-dur-hover) var(--sh-ease);
  width: 40px;
}

.qc-circle-btn:focus-visible {
  box-shadow: 0 0 0 2px var(--button-focus);
  outline: none;
}

.qc-circle-btn.is-send,
.qc-circle-btn.is-stop {
  background: var(--sh-composer-send-bg,#0a0a0a);
  color: var(--sh-composer-send-fg,#fff);
}

.qc-circle-btn.is-send:hover:not(:disabled),
.qc-circle-btn.is-stop:hover {
  background: var(--sh-composer-send-hover,#262626);
}

.qc-circle-btn.is-send:disabled {
  background: var(--sh-composer-send-disabled-bg,#ededed);
  color: var(--sh-composer-send-disabled-fg,#a3a3a3);
  cursor: not-allowed;
}

.qc-plus-menu {
  padding: 6px;
}

.qc-menu-check {
  color: var(--text-0);
  flex-shrink: 0;
  margin-left: auto;
}

.qc-menu-unsupported {
  color: var(--text-3);
  font-size: 11px;
  margin-left: auto;
  white-space: nowrap;
}

.sh-row.is-disabled {
  cursor: not-allowed;
  opacity: .55;
}
</style>

<style>
html.lite .qc-circle-btn,
html.lite .qc-model-btn,
html.lite .qc-params-exit,
html.lite .qc-params-toggle,
html.lite .qc-plus-btn,
html.lite .qc-wrap {
  box-shadow: none !important;
  transition: none !important;
}

html.lite .qc-params-enter-active,
html.lite .qc-params-leave-active {
  transition: none !important;
}

html.lite .qc-wrap.is-focused,
html.lite .qc-wrap:focus-within {
  box-shadow: inset 0 0 0 .5px var(--sh-composer-border-focus,rgba(0,0,0,.62)) !important;
}
</style>
