<script lang="ts">
import { BookmarkPlusIcon, CircleAlertIcon, ClapperboardIcon, CopyIcon, DownloadIcon, EllipsisIcon, FolderOpenIcon, FolderOutputIcon, ImagePlusIcon, ImagesIcon, ListPlusIcon, Maximize2Icon, PencilIcon, RefreshCwIcon, StarIcon, StarOffIcon, Trash2Icon } from "lucide-vue-next";
import { computed, nextTick, onMounted, onUnmounted, provide, reactive, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useRoute, useRouter } from "vue-router";
import { studioDesktop } from "@/shared/lib/theme.js";
import { i18n } from "@/shared/lib/i18n.js";
import { isAbortError, setInterval2 } from "@/shared/lib/assistantStream.js";
import { toast2 } from "@/vendor/reka-ui.js";
import { fn_SS3, useDesktopStatus } from "@/shared/lib/desktopStatus.js";
import { showError } from "@/shared/lib/diagnostics.js";
import { const_Cxe } from "@/shared/lib/modelSettings.js";
import ConfirmDialog from "@/shared/ConfirmDialog.vue";
import { fn_Eoe } from "@/shared/lib/settingsText.js";
import { fn_as } from "@/vendor/codemirror.js";
import { greetingPeriod } from "@/ui/greeting/lib/greeting.js";
import { quickAPI } from "@/quick/api/lib/quickApi.js";
import { const_As, const_Os, fn_Bs, fn_Ls } from "@/quick/composer/lib/composerFlight.js";
import QuickComposer from "@/quick/composer/QuickComposer.vue";
import LiveStatusLine from "@/ui/live-status/LiveStatusLine.vue";
import { fn_Dn, fn_Pn } from "@/quick/media/lib/mediaActions.js";
import ContextMenu from "@/quick/media/ContextMenu.vue";
import { fn_Nn, fn_On, fn_Tn, mediaUrl, promptOfMessage } from "@/quick/media/lib/quickMessages.js";
import QuickMediaGroup from "@/quick/media/QuickMediaGroup.vue";
import { const_Rn, fn_Fn, fn_quickGalleryDownloadStarted } from "@/quick/media/lib/galleryActions.js";
import QuickGalleryPanel from "@/quick/media/QuickGalleryPanel.vue";
import QuickMediaViewer from "@/quick/media/QuickMediaViewer.vue";
import { createTypedSession, fn_quick, studioFocusComposerKey } from "@/projects/session-status/lib/quickSessionStatus.js";
import AddToDirectorDialog from "@/pages/quick-session/AddToDirectorDialog.vue";
import { fn_Kt, fn_ao } from "@/pages/quick-session/lib/quickRuns.js";
import { quickMediaSubmittedKey, useQuickRuns } from "@/pages/quick-session/lib/submitRun.js";
import EcomSession from "@/pages/quick-session/EcomSession.vue";
import OutfitSession from "@/pages/quick-session/OutfitSession.vue";
import SaveAssetDialog from "@/pages/quick-session/SaveAssetDialog.vue";

const const_Oa2 = ['ecom', 'outfit'];
function fn_Pa(arg) {
  return fn_ao(arg) && const_Oa2.includes(arg);
}
const const_at = reactive(new Map());
function isSubmitting(arg) {
  return const_at.has(arg);
}
function getPending(arg) {
  return const_at.get(arg);
}
async function submit(sessionId, arg) {
  if (!sessionId || const_at.has(sessionId)) return null;
  const lines = arg.lines && arg.lines.length >= 2 ? arg.lines : null,
    state = reactive({
      sessionId,
      mode: arg.mode,
      userTexts: lines ?? [arg.text],
      polishing: false,
      polishedText: ''
    });
  const_at.set(sessionId, state);
  try {
    let polishedPrompt = arg.polishedPrompt;
    if (arg.polish && !lines) {
      state.polishing = true;
      try {
        polishedPrompt = ((await quickAPI.streamPolish(arg.mode, arg.text, {
          onTextDelta: polishedText => {
            state.polishedText += polishedText;
          },
          onTextReset: () => {
            state.polishedText = '';
          }
        }))?.polished || state.polishedText).trim() || undefined;
      } catch (error) {
        if (isAbortError(error) || fn_SS3(error)) return null;
        showError(error, {
          fallback: 'quick.media.polishFailed'
        });
      } finally {
        state.polishing = false;
      }
    }
    const messages = (await quickAPI.generateMedia(sessionId, {
      mode: arg.mode,
      text: arg.text,
      model: arg.model,
      config_id: arg.configId,
      count: arg.count,
      ratio: arg.ratio,
      duration: arg.duration,
      resolution: arg.resolution ?? undefined,
      quality: arg.quality ?? undefined,
      generate_audio: arg.generateAudio,
      reference_images: arg.referenceImages,
      ...(arg.stageReferenceUrl ? {
        stage_reference_url: arg.stageReferenceUrl
      } : {}),
      ...(polishedPrompt ? {
        polished_prompt: polishedPrompt
      } : {}),
      ...(lines ? {
        lines,
        polish: arg.polish === true
      } : {})
    })).messages ?? [];
    if (messages.some(message => message.status === 'processing')) {
      fn_quick().trackMedia(sessionId);
    }
    if (messages.some(message => message.params?.refs_withheld === 'reference_needs_first_frame')) {
      toast2.warning(i18n.global.t('stage3d.needsFirstFrame'), {
        duration: 8000
      });
    }
    for (const message of messages) if (message.status === 'failed' && fn_SS3(message.error)) break;
    return typeof window < 'u' && (window.dispatchEvent(new CustomEvent(quickMediaSubmittedKey, {
      detail: {
        sessionId,
        messages
      }
    })), window.dispatchEvent(new Event('studio:recent-changed'))), messages;
  } catch (error) {
    return showError(error, {
      fallback: 'quick.media.submitFailed'
    }), null;
  } finally {
    const_at.delete(sessionId);
  }
}
function fn_Mi() {
  return {
    submit,
    isSubmitting,
    getPending
  };
}
function fn_bd(arg) {
  const referenceImages = [];
  for (const item of arg) {
    if (item.kind !== 'image' || item.status !== 'done' || !item.media_url) continue;
    const value = mediaUrl(item.media_url);
    if (!referenceImages.includes(value)) {
      referenceImages.push(value);
    }
  }
  return referenceImages.length > 0 ? {
    mode: 'video',
    referenceImages,
    notifyTruncation: true
  } : null;
}
const const_Ls = 80;
const const_Ds = 60;
</script>

<script setup lang="ts">
const {
  t
} = useI18n();
const route = useRoute();
const router = useRouter();
const value = fn_quick();
const value2 = fn_Mi();
const {
  loggedIn,
  account
} = useDesktopStatus();
const sessionId = computed(() => Number(route.params.id));
const state = ref(null);
const messages = ref([]);
const sessionLoaded = ref(false);
const state2 = ref(false);
const pendingFromHome = ref(route.query.send === '1');
const hasSentInSession = ref(route.query.send === '1');
const state3 = ref('text');
const composerBoxRef = ref(null);
let value3 = null;
const name = computed(() => fn_Eoe(account.value, ''));
const computedValue = computed(() => {
  const value9 = greetingPeriod();
  return loggedIn.value && name.value ? t(`home.greetingNamed.${value9}`, {
    name: name.value
  }) : t(`home.greeting.${value9}`);
});
const initialMode = computed(() => {
  const kind = state.value?.kind;
  return kind === 'image' || kind === 'video' ? kind : 'text';
});
const computedValue2 = computed(() => fn_Pa(state.value?.kind) ? state.value.kind : null);
const state4 = ref(false);
const title = ref('');
const open = ref(false);
const isActive = ref(false);
const headMoreRef = ref(null);
const computedValue3 = computed(() => value.getRun(sessionId.value));
const isStreaming = computed(() => !!computedValue3.value?.isStreaming);
const computedValue4 = computed(() => computedValue3.value?.isStreaming ? computedValue3.value.streamingText : null);
const computedValue5 = computed(() => value2.getPending(sessionId.value));
const isSubmitting2 = computed(() => value2.isSubmitting(sessionId.value));
const isEmptyStage = computed(() => fn_Ls({
  sessionLoaded: sessionLoaded.value,
  pendingFromHome: pendingFromHome.value,
  hasSentInSession: hasSentInSession.value,
  messageCount: messages.value.length,
  isStreaming: isStreaming.value,
  isSubmitting: isSubmitting2.value
}));
const computedValue6 = computed(() => sessionLoaded.value || pendingFromHome.value || isStreaming.value || state2.value);
const state5 = ref(null);
const messagesRef = ref(null);
const set2 = new Set();
const state6 = ref(false);
let value4 = null;
let value5 = null;
let value6 = null;
let count = 0;
let count2 = 0;
const computedValue7 = computed(() => {
  let value9 = messages.value.length > const_Ls ? messages.value.slice(-const_Ds) : messages.value;
  const value10 = computedValue3.value;
  if (value10?.isStreaming) {
    if (value9.length > 0 && value9[value9.length - 1]?.status === 'streaming') {
      value9 = value9.slice(0, -1);
    } else {
      const value11 = value9[value9.length - 1];
      if (!value11 || value11.role !== 'user' || value11.content !== value10.userText) {
        const value12 = {
          id: -1,
          session_id: sessionId.value,
          role: 'user',
          kind: 'text',
          content: value10.userText,
          status: 'done',
          task_id: null,
          media_url: null,
          poster_url: null,
          model: null,
          config_id: null,
          params: null,
          error: null,
          created_at: '',
          updated_at: ''
        };
        value9 = [...value9, value12];
      }
    }
  } else if (computedValue5.value) {
    const userTexts = computedValue5.value.userTexts,
      value11 = value9.slice(-userTexts.length).filter(item => item.role === 'user').map(item => item.content);
    userTexts.length > 0 && userTexts.every(userText => value11.includes(userText)) || (value9 = [...value9, ...userTexts.map((content, index) => ({
      id: -2 - index,
      session_id: sessionId.value,
      role: 'user',
      kind: 'text',
      content,
      status: 'done',
      task_id: null,
      media_url: null,
      poster_url: null,
      model: null,
      config_id: null,
      params: null,
      error: null,
      created_at: '',
      updated_at: ''
    }))]);
  }
  return value9;
});
const computedValue8 = computed(() => fn_On(computedValue7.value));
const isActive2 = ref(false);
const items = computed(() => fn_Tn(messages.value));
const computedValue9 = computed(() => items.value.length > 0 || state.value?.kind === 'image' || state.value?.kind === 'video' || computedValue2.value !== null);
const state7 = reactive({
  open: false,
  items: [],
  index: 0
});
const state8 = ref(null);
const canShowInFolder = computed(() => !!studioDesktop()?.showItemInFolder);
watch(items, arg => {
  if (!state7.open) return;
  const id = state7.items[state7.index]?.id,
    set3 = new Set(state7.items.map(item => item.id)),
    items3 = arg.filter(item => set3.has(item.id)),
    map = new Map(state7.items.map((item, index2) => [item.id, index2]));
  items3.sort((value9, value10) => (map.get(value9.id) ?? 0) - (map.get(value10.id) ?? 0));
  state7.items = items3;
  const index = items3.findIndex(item => item.id === id);
  state7.index = index >= 0 ? index : Math.min(state7.index, Math.max(0, items3.length - 1));
});
function fn(arg) {
  return arg.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
function fn2(arg) {
  if (!arg) return '';
  const value9 = arg.split(/\n{2,}/);
  return fn_as(value9.map(item => {
    if (item = item.trim(), !item) return '';
    if (item.startsWith('```')) {
      const value13 = item.replace(/^```[^\n]*\n?/, '').replace(/\n?```$/, ''),
        value14 = fn(value13);
      return `<pre class="qs-pre">${`<button class="qs-code-copy" data-code="${value14.replace(/"/g, '&quot;')}">\u590D\u5236</button>`}<code>${value14}</code></pre>`;
    }
    const value10 = item.split(`
`);
    if (value10.every(item2 => /^\d+\. /.test(item2.trim()) || item2.trim() === '')) {
      const value13 = value10.filter(item2 => /^\d+\. /.test(item2.trim())).map(item2 => `<li>${fn3(item2.trim().replace(/^\d+\. /, ''))}</li>`);
      if (value13.length > 0) return `<ol>${value13.join('')}</ol>`;
    }
    const value11 = item.split(`
`);
    if (value11.every(item2 => /^[-*] /.test(item2.trim()) || item2.trim() === '')) {
      const value13 = value11.filter(item2 => /^[-*] /.test(item2.trim())).map(item2 => `<li>${fn3(item2.trim().slice(2))}</li>`);
      if (value13.length > 0) return `<ul>${value13.join('')}</ul>`;
    }
    const value12 = item.match(/^(#{1,3}) (.+)/);
    if (value12) {
      const length = value12[1].length;
      return `<h${length}>${fn3(fn(value12[2]))}</h${length}>`;
    }
    return `<p>${item.split(`
`).map(item2 => fn3(item2)).join('<br>')}</p>`;
  }).join(''));
}
function handleClick(arg) {
  const value9 = arg.target?.closest?.('.qs-code-copy');
  if (value9) {
    arg.preventDefault();
    navigator.clipboard.writeText(value9.getAttribute('data-code') ?? '').catch(() => {});
  }
}
function fn3(arg) {
  return arg = fn(arg), arg = arg.replace(/`([^`]+)`/g, '<code>$1</code>'), arg = arg.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>'), arg = arg.replace(/\*\*([^*]+)$/g, '<strong>$1</strong>'), arg = arg.replace(new RegExp('(?<!\\*)\\*(?!\\*)([^*]+)\\*(?!\\*)', 'g'), '<em>$1</em>'), arg = arg.replace(new RegExp('(?<!\\*)\\*(?!\\*)([^*]+)$', 'g'), '<em>$1</em>'), arg = arg.replace(/~~([^~]+)~~/g, '<del>$1</del>'), arg = arg.replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g, (arg2, arg3, arg4) => `<a href="${fn(arg4)}" target="_blank" rel="noopener noreferrer">${arg3}</a>`), arg;
}
function fn4() {
  if (typeof document > 'u' || typeof window > 'u' || document.documentElement.classList.contains('lite')) return true;
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}
function fn5() {
  if (value3) {
    clearTimeout(value3);
    value3 = null;
  }
  const value9 = composerBoxRef.value;
  if (value9) {
    value9.style.transition = '';
    value9.style.transform = '';
    value9.style.maxWidth = '';
    value9.removeAttribute('data-dock-animating');
  }
}
function fn6(arg) {
  if (fn5(), !arg || fn4()) return;
  const value9 = composerBoxRef.value;
  if (!value9) return;
  const boundingClientRect = value9.getBoundingClientRect(),
    value10 = fn_Bs(arg, boundingClientRect);
  if (!value10) return;
  value9.setAttribute('data-dock-animating', '1');
  value9.style.transition = 'none';
  value9.style.maxWidth = `${value10.originWidth}px`;
  value9.style.transform = `translate3d(${value10.deltaX}px, ${value10.deltaY}px, 0)`;
  value9.offsetHeight;
  const value11 = const_As,
    value12 = 'cubic-bezier(0.22, 1, 0.36, 1)';
  value9.style.transition = `transform ${value11}ms ${value12}, max-width ${value11}ms ${value12}`;
  value9.style.maxWidth = `${const_Os}px`;
  value9.style.transform = 'translate3d(0, 0, 0)';
  value3 = setTimeout(() => {
    fn5();
  }, value11 + 50);
}
function fn7() {
  nextTick(() => {
    composerBoxRef.value?.querySelector('textarea')?.focus();
  });
}
function fn8() {
  if (isEmptyStage.value) {
    fn7();
  }
}
function fn9(arg) {
  const detail = arg.detail;
  if (!detail?.sessionId || detail.sessionId === sessionId.value) {
    fn7();
  }
}
async function fn10(arg = sessionId.value) {
  if (!arg) return;
  const value9 = ++count2;
  state2.value = false;
  try {
    const session = await quickAPI.getSession(arg);
    if (value9 !== count2 || arg !== sessionId.value) return;
    state.value = session;
    messages.value = session.messages ?? [];
    for (const message of messages.value) {
      if (message.status === 'failed') {
        set2.add(message.id);
      }
    }
    sessionLoaded.value = true;
    if (messages.value.some(message => message.status === 'processing')) {
      value.trackMedia(arg);
    }
  } catch {
    if (value9 === count2 && arg === sessionId.value) {
      state2.value = true;
      sessionLoaded.value = true;
    }
  }
}
onMounted(async () => {
  if (count = sessionId.value, value.enterSession(count), value5 = value.onSessionSettled(async arg => {
    if (arg === sessionId.value) {
      await fn10(arg);
      if (!state6.value) {
        fn20();
      }
    }
  }), value6 = value.onSessionDelta(arg => {
    if (arg === sessionId.value && !state6.value) {
      fn20();
    }
  }), fn14(), fn12(), window.addEventListener(studioFocusComposerKey, fn9), window.addEventListener(quickMediaSubmittedKey, fn17), route.query.send === '1') {
    let value9 = null;
    const item = sessionStorage.getItem('quick:composer-origin-rect');
    if (item) {
      sessionStorage.removeItem('quick:composer-origin-rect');
      try {
        value9 = JSON.parse(item);
      } catch {}
    }
    const item2 = sessionStorage.getItem('quick:pending');
    if (sessionStorage.removeItem('quick:pending'), router.replace({
      path: route.path,
      query: {}
    }), fn6(value9), item2) try {
      const value10 = JSON.parse(item2);
      hasSentInSession.value = true;
      handleSubmit(value10, {
        skipDockAnim: true
      });
    } catch {}
    pendingFromHome.value = false;
  } else {
    sessionStorage.removeItem('quick:composer-origin-rect');
  }
  await fn10(count);
  if (isEmptyStage.value) {
    fn8();
  } else {
    fn20(true);
  }
});
onUnmounted(() => {
  fn5();
  if (count) {
    value.leaveSession(count);
  }
  value5?.();
  value5 = null;
  value6?.();
  value6 = null;
  if (value4) {
    clearInterval(value4);
  }
  document.removeEventListener('visibilitychange', fn11);
  document.removeEventListener('click', fn13);
  window.removeEventListener(studioFocusComposerKey, fn9);
  window.removeEventListener(quickMediaSubmittedKey, fn17);
});
watch(sessionId, async (arg, arg2) => {
  fn5();
  if (arg2) {
    value.leaveSession(arg2);
  }
  count = arg;
  if (arg) {
    value.enterSession(arg);
  }
  state4.value = false;
  isActive.value = false;
  state.value = null;
  messages.value = [];
  sessionLoaded.value = false;
  pendingFromHome.value = false;
  hasSentInSession.value = false;
  state2.value = false;
  isActive2.value = false;
  state7.open = false;
  state10.open = false;
  state8.value = null;
  set2.clear();
  state6.value = false;
  await fn10(arg);
  if (isEmptyStage.value) {
    fn8();
  } else {
    fn20(true);
  }
});
function fn11() {
  if (document.hidden) {
    if (value4) {
      clearInterval(value4);
      value4 = null;
    }
  } else {
    fn14();
  }
}
function fn12() {
  document.addEventListener('visibilitychange', fn11);
  document.addEventListener('click', fn13);
}
function fn13(arg) {
  const target = arg.target;
  if (target && !target.closest('.qs-head-more')) {
    isActive.value = false;
  }
}
function fn14() {
  if (value4) {
    clearInterval(value4);
  }
  if (!document.hidden) {
    value4 = setInterval2(fn15, 4000);
  }
}
async function fn15() {
  const value9 = sessionId.value;
  if (!(!value9 || document.hidden || !messages.value.some(message => message.status === 'processing'))) try {
    const progress = await quickAPI.getProgress(value9);
    if (value9 !== sessionId.value || progress.length === 0) return;
    for (const item of progress) {
      const index = messages.value.findIndex(message => message.id === item.id);
      if (index >= 0) {
        messages.value[index] = item;
      }
      fn19(item);
    }
    if (!messages.value.some(message => message.status === 'processing')) {
      value.completeMediaForeground(value9);
    }
    window.dispatchEvent(new Event('studio:recent-changed'));
  } catch {}
}
async function handleSubmit(arg, arg2) {
  const value9 = sessionId.value;
  if (!value9 || value2.isSubmitting(value9) || arg.mode === 'text' && value.getRun(value9)?.isStreaming) return;
  const value10 = isEmptyStage.value && !arg2?.skipDockAnim,
    value11 = value10 ? composerBoxRef.value?.querySelector('[data-testid="quick-composer"]')?.getBoundingClientRect() || composerBoxRef.value?.getBoundingClientRect() : null;
  if (hasSentInSession.value = true, value10 && value11 && (await nextTick(), fn6(value11)), arg.mode === 'text') {
    const reasoningEffort = arg.reasoningEffort ?? (const_Cxe.get(value9) ? 'high' : undefined);
    fn16(value9, arg.text, reasoningEffort);
    return;
  }
  state6.value = false;
  fn20(true);
  value2.submit(value9, {
    mode: arg.mode,
    text: arg.text,
    model: arg.model,
    configId: arg.configId,
    polishedPrompt: arg.polishedPrompt,
    count: arg.count,
    ratio: arg.ratio,
    duration: arg.duration,
    resolution: arg.resolution,
    quality: arg.quality,
    generateAudio: arg.generateAudio,
    polish: arg.polish,
    lines: arg.lines,
    referenceImages: arg.referenceImages,
    stageReferenceUrl: arg.stageReferenceUrl
  });
}
function fn16(arg, arg2, reasoningEffort) {
  if (arg === sessionId.value) {
    state6.value = false;
    fn20(true);
  }
  value.start(arg, arg2, reasoningEffort ? {
    reasoningEffort
  } : undefined);
}
function fn17(arg) {
  const detail = arg.detail;
  if (!(!detail || detail.sessionId !== sessionId.value)) {
    for (const message of detail.messages || []) {
      const index = messages.value.findIndex(message2 => message2.id === message.id);
      if (index >= 0) {
        messages.value[index] = message;
      } else {
        messages.value.push(message);
      }
      if (message.status === 'failed') {
        set2.add(message.id);
      }
    }
    messages.value.sort((value9, value10) => value9.id - value10.id);
    fn20(true);
    fn18(detail.sessionId);
  }
}
async function fn18(arg) {
  try {
    const session = await quickAPI.getSession(arg);
    if (arg !== sessionId.value || !state.value) return;
    state.value = {
      ...state.value,
      title: session.title,
      kind: session.kind,
      updated_at: session.updated_at
    };
  } catch {}
}
function fn19(arg) {
  arg.status !== 'failed' || set2.has(arg.id) || (set2.add(arg.id), fn_SS3(arg.error));
}
function handleClick2() {
  value.stop(sessionId.value);
}
function handleScroll() {
  const value9 = messagesRef.value;
  if (!value9) return;
  const value10 = value9.scrollHeight - value9.scrollTop - value9.clientHeight < 60;
  state6.value = !value10;
}
function fn20(arg = false) {
  !arg && state6.value || nextTick(() => {
    if (messagesRef.value) {
      messagesRef.value.scrollTop = messagesRef.value.scrollHeight;
    }
  });
}
function handleClick3() {
  title.value = state.value?.title ?? '';
  state4.value = true;
  nextTick(() => {
    const element = document.querySelector('.qs-title-input');
    element?.focus();
    element?.select();
  });
}
async function handleBlur() {
  state4.value = false;
  const value9 = title.value.trim();
  if (!(!value9 || value9 === state.value?.title)) try {
    const value10 = await quickAPI.renameSession(sessionId.value, value9);
    state.value = value10;
    window.dispatchEvent(new Event('studio:recent-changed'));
  } catch {}
}
function fn21() {
  open.value = true;
}
async function handleConfirm() {
  open.value = false;
  const value9 = sessionId.value;
  value.stop(value9);
  value.completeMediaForeground(value9);
  value.markRead(value9);
  try {
    await quickAPI.deleteSession(value9);
    window.dispatchEvent(new Event('studio:recent-changed'));
    await router.push('/');
  } catch {}
}
async function fn22(arg, value9) {
  try {
    await navigator.clipboard.writeText(arg);
    state5.value = value9;
    setTimeout(() => {
      state5.value = null;
    }, 2000);
  } catch {}
}
function fn23(arg) {
  const index = messages.value.findIndex(message => message.id === arg.id);
  for (let value9 = index - 1; value9 >= 0; value9--) if (messages.value[value9].role === 'user') {
    handleSubmit({
      mode: 'text',
      text: messages.value[value9].content ?? ''
    });
    return;
  }
}
function fn24(arg) {
  const content = arg.content ?? '';
  if (content) {
    sessionStorage.setItem('quick:prefill', JSON.stringify({
      text: content,
      mode: 'image'
    }));
    window.dispatchEvent(new CustomEvent('quick:prefill'));
  }
}
function fn25(arg) {
  return promptOfMessage(messages.value, arg);
}
function open2(arg) {
  const items3 = [...items.value].reverse(),
    index = items3.findIndex(item => item.id === arg.id);
  if (!(index < 0)) {
    state7.items = items3;
    state7.index = index;
    state7.open = true;
  }
}
function handleOpenItem(index, arg) {
  state7.items = [...arg];
  state7.index = index;
  state7.open = true;
}
function handleFavorite(arg) {
  const value9 = messages.value.find(message => message.id === arg);
  if (value9) {
    fn26(arg, !value9.favorite);
  }
}
async function fn26(arg, favorite) {
  const index = messages.value.findIndex(message => message.id === arg);
  if (index < 0) return;
  const value9 = messages.value[index];
  if (value9.favorite === true !== favorite) {
    messages.value[index] = {
      ...value9,
      favorite
    };
    try {
      const value10 = await quickAPI.setFavorite(arg, favorite),
        index2 = messages.value.findIndex(message => message.id === arg);
      if (index2 >= 0) {
        messages.value[index2] = {
          ...messages.value[index2],
          favorite: value10.favorite === true
        };
      }
    } catch (error) {
      const index2 = messages.value.findIndex(message => message.id === arg);
      if (index2 >= 0) {
        messages.value[index2] = {
          ...messages.value[index2],
          favorite: !favorite
        };
      }
      showError(error);
    }
  }
}
function setFavorite(arg, arg2) {
  for (const item of arg) {
    fn26(item.id, arg2);
  }
}
function regenerate(arg) {
  if (fn_Kt(arg)) {
    useQuickRuns().rerunMessage(sessionId.value, arg.id);
    return;
  }
  const text = fn25(arg);
  if (text) {
    handleSubmit({
      mode: arg.kind === 'video' ? 'video' : 'image',
      text,
      ...fn_Nn(arg)
    });
  }
}
function fn27(arg) {
  sessionStorage.setItem('quick:prefill', JSON.stringify(arg));
  window.dispatchEvent(new CustomEvent('quick:prefill'));
}
function fn28(arg) {
  if (arg.media_url) {
    fn27({
      mode: 'image',
      referenceImages: [mediaUrl(arg.media_url)]
    });
  }
}
async function fn29(arg) {
  const value9 = fn_bd(arg);
  if (value9) {
    if (computedValue2.value === null && arg.length === 1) {
      fn27(value9);
      return;
    }
    try {
      sessionStorage.setItem('quick:prefill', JSON.stringify(value9));
      await createTypedSession('video', router, t('shell.newSession.video'));
    } catch (error) {
      sessionStorage.removeItem('quick:prefill');
      showError(error);
    }
  }
}
function fn30(arg) {
  state8.value = {
    id: arg.id,
    prompt: fn25(arg),
    ratio: typeof arg.params?.ratio == 'string' ? arg.params.ratio : '16:9'
  };
}
const state9 = ref(null);
function fn31(arg) {
  if (!arg.media_url) return;
  const value9 = typeof arg.params?.slot_label == 'string' ? arg.params.slot_label : '';
  state9.value = {
    url: arg.media_url,
    title: value9 || fn25(arg).slice(0, 24),
    kind: 'people'
  };
}
async function fn32(arg) {
  try {
    await navigator.clipboard.writeText(fn25(arg));
    toast2.success(t('mediaTimeline.promptCopied'));
  } catch {}
}
const state10 = reactive({
  open: false,
  x: 0,
  y: 0,
  targets: []
});
const value7 = {
  open: Maximize2Icon,
  favorite: StarIcon,
  unfavorite: StarOffIcon,
  download: DownloadIcon,
  export: FolderOutputIcon,
  regenerate: RefreshCwIcon,
  'use-as-reference': ImagePlusIcon,
  'to-video': ClapperboardIcon,
  'to-director': ListPlusIcon,
  'copy-prompt': CopyIcon,
  'save-asset': BookmarkPlusIcon,
  'show-in-folder': FolderOpenIcon
};
const value8 = {
  open: 'mediaTimeline.action.open',
  favorite: 'quick.media.favorite',
  unfavorite: 'quick.media.unfavorite',
  download: 'quick.media.download',
  export: 'mediaTimeline.action.export',
  regenerate: 'mediaTimeline.action.redo',
  'use-as-reference': 'quick.media.useAsReference',
  'to-video': 'mediaTimeline.action.toVideo',
  'to-director': 'mediaTimeline.action.toDirector',
  'copy-prompt': 'quick.media.copyPrompt',
  'save-asset': 'mediaTimeline.action.saveAsset',
  'show-in-folder': 'quick.media.showInFolder'
};
function fn33() {
  return {
    canShowInFolder: canShowInFolder.value,
    hasComposer: computedValue2.value === null
  };
}
const items2 = computed(() => fn_Dn(state10.targets, fn33()).map(item => ({
  key: item.action,
  label: t(item.action === 'to-video' && state10.targets.length > 1 ? 'mediaTimeline.action.toVideoMany' : value8[item.action]),
  icon: value7[item.action],
  separated: item.separated
})));
function handleMenu(arg, arg2, arg3 = []) {
  const targets = fn_Pn(arg, arg3, arg4 => messages.value.find(message => message.id === arg4));
  if (fn_Dn(targets, fn33()).length === 0) {
    state10.open = false;
    return;
  }
  state10.targets = targets;
  state10.x = arg2.clientX;
  state10.y = arg2.clientY;
  state10.open = true;
}
function handleSelect(arg) {
  const targets = state10.targets,
    value9 = targets[0];
  if (value9) switch (arg) {
    case 'open':
      open2(value9);
      break;
    case 'favorite':
      setFavorite(targets, true);
      break;
    case 'unfavorite':
      setFavorite(targets, false);
      break;
    case 'download':
      fn_Fn(value9);
      break;
    case 'export':
      exportMany(targets);
      break;
    case 'regenerate':
      regenerate(value9);
      break;
    case 'use-as-reference':
      fn28(value9);
      break;
    case 'to-video':
      fn29(targets);
      break;
    case 'to-director':
      fn30(value9);
      break;
    case 'copy-prompt':
      fn32(value9);
      break;
    case 'save-asset':
      fn31(value9);
      break;
    case 'show-in-folder':
      fn34(value9);
      break;
  }
}
function exportMany(arg) {
  return fn_quickGalleryDownloadStarted(sessionId.value, arg, (arg2, arg3) => t(arg2, arg3 ?? {}));
}
provide(const_Rn, {
  open: open2,
  regenerate,
  openMenu: (arg, arg2, arg3) => handleMenu(arg2, arg, arg3),
  exportMany,
  setFavorite,
  toVideo: arg => {
    fn29(arg);
  }
});
async function fn34(arg) {
  const value9 = studioDesktop();
  if (value9?.showItemInFolder) try {
    const {
      path
    } = await quickAPI.getMediaFilePath(arg.id);
    value9.showItemInFolder(path);
  } catch (error) {
    showError(error);
  }
}
function fn35(arg) {
  if (arg.kind !== 'text') {
    regenerate(arg);
    return;
  }
  const index = messages.value.findIndex(message => message.id === arg.id);
  for (let value9 = index - 1; value9 >= 0; value9--) {
    const value10 = messages.value[value9];
    if (value10.role === 'user') {
      handleSubmit({
        mode: 'text',
        text: value10.content ?? ''
      });
      return;
    }
  }
}
</script>

<template>
  <div class="qs-layout" data-testid="quick-session-page">
    <main class="qs-main">
      <header class="qs-head" data-testid="quick-session-head">
        <div class="qs-head-inner" :class="{ 'is-wide': computedValue2 !== null }">
          <div class="qs-head-title-row">
            <input
              v-if="state4"
              v-model="title"
              class="sh-input qs-title-input"
              :placeholder="t('quick.session.renamePlaceholder')"
              data-testid="quick-title-input"
              @blur="handleBlur"
              @keyup.enter="handleBlur"
              v-on:keyup.escape="state4 = false"
            >
            <h1
              v-else
              class="qs-title"
              :title="t('quick.session.rename')"
              data-testid="quick-session-title"
              @click="handleClick3"
            >{{ state?.title || '…' }}</h1>
          </div>
          <button
            v-if="computedValue9"
            type="button"
            class="sh-icon-btn"
            :class="{ 'is-active': isActive2 }"
            :title="t('quick.gallery.title')"
            :aria-label="t('quick.gallery.title')"
            data-testid="quick-gallery-btn"
            @click="isActive2 = !isActive2"
          >
            <ImagesIcon :size="16" :stroke-width="1.75" />
          </button>
          <div ref_key="headMoreRef" ref="headMoreRef" class="qs-head-more">
            <button
              type="button"
              class="sh-icon-btn"
              :class="{ 'is-active': isActive }"
              :title="t('quick.session.moreMenu')"
              :aria-label="t('quick.session.moreMenu')"
              data-testid="quick-head-more-btn"
              @click="isActive = !isActive"
            >
              <EllipsisIcon :size="16" :stroke-width="1.75" />
            </button>
            <div v-if="isActive" class="qs-head-dropdown sh-float" role="menu">
              <div class="sh-list">
                <button
                  type="button"
                  role="menuitem"
                  class="sh-row"
                  data-testid="quick-head-rename"
                  @click="handleClick3(), isActive = false;"
                >
                  <span class="sh-row-icon">
                    <PencilIcon :size="15" :stroke-width="1.75" />
                  </span>
                  <span class="sh-row-title">{{ t('quick.session.rename') }}</span>
                </button>
                <div class="sh-sep" />
                <button
                  type="button"
                  role="menuitem"
                  class="sh-row is-danger"
                  data-testid="quick-head-delete"
                  @click="fn21(), isActive = false;"
                >
                  <span class="sh-row-icon">
                    <Trash2Icon :size="15" :stroke-width="1.75" />
                  </span>
                  <span class="sh-row-title">{{ t('quick.session.delete') }}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>
      <EcomSession
        v-if="computedValue2 === 'ecom' &amp;&amp; state"
        :key="`workflow-${sessionId}`"
        :session-id="sessionId"
        :initial-draft="state.draft ?? null"
        :messages="messages"
      />
      <OutfitSession
        v-else-if="computedValue2 === 'outfit' &amp;&amp; state"
        :key="`workflow-${sessionId}`"
        :session-id="sessionId"
        :initial-draft="state.draft ?? null"
        :messages="messages"
      />
      <div
        ref_key="messagesRef"
        ref="messagesRef"
        class="qs-messages-scroll sh-scroll"
        data-testid="quick-messages"
        @scroll="handleScroll"
        v-show="!isEmptyStage &amp;&amp; computedValue2 === null"
      >
        <div class="qs-messages">
          <div
            v-if="!state &amp;&amp; !state2 &amp;&amp; computedValue7.length === 0 &amp;&amp; computedValue4 === null"
            class="qs-loading"
          >
            <div class="qs-sk-line" style="width:55%;height:13px" />
            <div class="qs-sk-line" style="width:38%;height:13px;margin-top:8px" />
          </div>
          <div v-if="state2" class="qs-load-error">
            <CircleAlertIcon :size="18" :stroke-width="1.75" />
            <span>{{ t('quick.session.loadError') }}</span>
          </div>
          <p v-if="messages.length > const_Ls" class="qs-virt-hint">{{ t('quick.session.olderHidden', { n: messages.length - const_Ds }) }}</p>
          <template v-for="block in computedValue8" :key="block.key">
            <div
              v-if="block.type === 'media'"
              class="qs-msg qs-msg--assistant"
              :data-testid="`quick-msg-${block.kind}`"
            >
              <QuickMediaGroup :block="block" @open="open2" @retry="regenerate" @menu="handleMenu" />
            </div>
            <template v-else>
              <template v-for="item in [block.msg]" :key="item.id">
                <div v-if="item.role === 'user'" class="qs-msg qs-msg--user" data-testid="quick-msg-user">
                  <div class="qs-bubble qs-bubble--user">{{ item.content }}</div>
                </div>
                <div
                  v-else-if="item.kind === 'text'"
                  class="qs-msg qs-msg--assistant"
                  data-testid="quick-msg-assistant"
                >
                  <div class="qs-bubble qs-bubble--assistant" :class="{ 'is-failed': item.status === 'failed' }">
                    <div v-if="item.content" class="qs-md" @click="handleClick" v-html="fn2(item.content)" />
                    <span v-else-if="item.status === 'streaming'" class="qs-cursor">▌</span>
                    <span v-else-if="item.status === 'failed'" class="qs-fail-text">{{ item.error || t('quick.session.failed') }}</span>
                    <div
                      v-if="item.content &amp;&amp; item.status === 'failed'"
                      class="qs-fail-text"
                      data-testid="quick-msg-error"
                    >{{ item.error || t('quick.session.failed') }}</div>
                  </div>
                  <div v-if="item.status === 'done' &amp;&amp; item.content" class="qs-msg-actions">
                    <button class="qs-action-btn" type="button" @click="fn22(item.content, item.id)">{{ state5 === item.id ? t('quick.session.copied') : t('quick.session.copy') }}</button>
                    <button class="qs-action-btn" type="button" @click="fn23(item)">{{ t('quick.session.regenerate') }}</button>
                    <button class="qs-action-btn" type="button" @click="fn24(item)">{{ t('quick.session.useForImage') }}</button>
                  </div>
                  <div v-if="item.status === 'failed'" class="qs-msg-actions">
                    <button class="qs-action-btn" type="button" @click="fn35(item)">{{ t('quick.session.retry') }}</button>
                  </div>
                </div>
              </template>
            </template>
          </template>
          <div
            v-if="computedValue5?.polishing"
            class="qs-msg qs-msg--assistant"
            data-testid="quick-msg-polishing"
          >
            <div class="qs-polish">
              <div class="qs-polish-head">
                <span class="qs-media-spinner" />
                <span>{{ t('quick.media.polishingPrompt') }}</span>
              </div>
              <p v-if="computedValue5.polishedText" class="qs-polish-text">{{ computedValue5.polishedText }}</p>
            </div>
          </div>
          <div v-if="computedValue4 !== null" class="qs-msg qs-msg--assistant" data-testid="quick-msg-streaming">
            <div class="qs-bubble qs-bubble--assistant">
              <div v-if="computedValue4" class="qs-md" @click="handleClick" v-html="fn2(computedValue4)" />
              <LiveStatusLine
                v-else-if="computedValue3?.isThinking"
                step="thinking"
                :started-at="computedValue3.thinkingStartedAt"
              />
              <span v-else class="qs-cursor">▌</span>
            </div>
            <div class="qs-msg-actions">
              <button class="qs-action-btn" type="button" @click="handleClick2">{{ t('quick.composer.stop') }}</button>
            </div>
          </div>
        </div>
      </div>
      <div
        v-if="computedValue2 === null"
        class="qs-composer-bar"
        :class="{ 'is-empty-stage': isEmptyStage, 'is-docked': !isEmptyStage, 'is-concealed': !computedValue6, 'has-params': state3 !== 'text' }"
        data-testid="quick-composer-stage"
      >
        <h2 v-if="isEmptyStage" class="qs-empty-greeting serif" data-testid="quick-empty-greeting">{{ computedValue }}</h2>
        <div ref_key="composerBoxRef" ref="composerBoxRef" class="qs-composer" data-testid="quick-composer-box">
          <QuickComposer
            :key="sessionId"
            variant="session"
            :session-id="sessionId"
            :initial-mode="initialMode"
            :disabled="isStreaming || isSubmitting2"
            :streaming="isStreaming"
            @submit="handleSubmit"
            @stop="handleClick2"
            @mode-change="state3 = $event;"
          />
        </div>
      </div>
    </main>
    <ContextMenu
      :open="state10.open"
      :x="state10.x"
      :y="state10.y"
      :items="items2"
      :label="t('mediaTimeline.menu')"
      @select="handleSelect"
      @close="state10.open = false"
    />
    <QuickGalleryPanel
      :open="isActive2"
      :session-id="sessionId"
      :items="items"
      @close="isActive2 = false"
      @open-item="handleOpenItem"
      @favorite="handleFavorite"
    />
    <QuickMediaViewer
      :open="state7.open"
      :items="state7.items"
      :index="state7.index"
      @update:index="state7.index = $event;"
      @favorite="handleFavorite"
      @close="state7.open = false"
    />
    <AddToDirectorDialog
      v-if="state8"
      :open="true"
      :message-id="state8.id"
      :default-title="state8.prompt"
      :ratio="state8.ratio"
      @update:open="$event || (state8 = null);"
    />
    <SaveAssetDialog
      :open="state9 !== null"
      :url="state9?.url ?? ''"
      :default-title="state9?.title ?? ''"
      :default-kind="state9?.kind"
      @update:open="$event || (state9 = null);"
    />
    <ConfirmDialog
      :open="open"
      :title="t('quick.session.delete')"
      :message="t('quick.session.deleteConfirm', { title: state?.title || '' })"
      @confirm="handleConfirm"
      @cancel="open = false"
    />
  </div>
</template>

<style scoped>
.qs-layout {
  background: var(--sh-bg-page);
  flex-direction: column;
  height: 100%;
}

.qs-layout,
.qs-main {
  display: flex;
  overflow: hidden;
}

.qs-main {
  flex: 1;
  flex-direction: column;
  min-height: 0;
  min-width: 0;
}

.qs-head {
  background: var(--sh-bg-page);
  border-bottom: 1px solid var(--border);
  flex-shrink: 0;
  height: 40px;
  min-height: 40px;
  padding: 0 24px;
}

.qs-head,
.qs-head-inner {
  align-items: center;
  display: flex;
}

.qs-head-inner {
  gap: 8px;
  margin: 0 auto;
  max-width: 760px;
  width: 100%;
}

.qs-head-inner.is-wide {
  max-width: none;
}

.qs-head-title-row {
  align-items: center;
  display: flex;
  flex: 1;
  min-width: 0;
}

.qs-title {
  border-radius: var(--sh-radius-sm);
  color: var(--text-0);
  cursor: pointer;
  font-family: var(--font-content);
  font-size: 15px;
  font-weight: 500;
  margin: 0 0 0 -6px;
  overflow: hidden;
  padding: 2px 6px;
  text-overflow: ellipsis;
  transition: background var(--sh-dur-hover) var(--sh-ease);
  white-space: nowrap;
}

.qs-title:hover {
  background: var(--bg-hover);
}

.qs-title-input {
  font-weight: 600;
  height: 28px;
  max-width: 360px;
}

.qs-head-more {
  flex-shrink: 0;
  position: relative;
}

.qs-head-dropdown {
  min-width: 148px;
  padding: 6px;
  position: absolute;
  right: 0;
  top: calc(100% + 4px);
  z-index: var(--z-menu);
}

.qs-messages-scroll {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  width: 100%;
}

.qs-messages {
  gap: 16px;
  margin: 0 auto;
  max-width: 760px;
  padding: 24px 24px 16px;
  width: 100%;
}

.qs-loading,
.qs-messages {
  display: flex;
  flex-direction: column;
}

.qs-loading {
  align-items: center;
  gap: 6px;
  padding: 32px 0;
}

.qs-sk-line {
  animation: qs-pulse 1.4s ease-in-out infinite;
  background: var(--bg-2);
  border-radius: 6px;
}

@keyframes qs-pulse {
  0%,
  to {
    opacity: 1;
  }
  50% {
    opacity: .4;
  }
}

.qs-load-error {
  align-items: center;
  color: var(--text-3);
  display: flex;
  font-size: var(--sh-font-sub);
  gap: 8px;
  justify-content: center;
  padding: 40px 0;
}

.qs-empty-hint {
  font-family: var(--font-content);
  font-size: 14px;
  font-weight: 400;
  padding: 48px 0;
}

.qs-empty-hint,
.qs-virt-hint {
  color: var(--text-3);
  text-align: center;
}

.qs-virt-hint {
  font-size: var(--sh-font-xs);
  padding: 4px 0;
}

.qs-msg {
  display: flex;
  flex-direction: column;
  max-width: 100%;
}

.qs-msg--user {
  align-items: flex-end;
  align-self: flex-end;
  max-width: 82%;
}

.qs-msg--assistant {
  align-items: flex-start;
  align-self: flex-start;
  width: 100%;
}

.qs-bubble--user {
  background: var(--bg-2);
  border: 1px solid var(--border);
  border-radius: 16px 16px 4px;
  line-height: 1.65;
  padding: 10px 14px;
  white-space: pre-wrap;
}

.qs-bubble--assistant,
.qs-bubble--user {
  color: var(--text-0);
  font-family: var(--font-content);
  font-size: 15px;
  font-weight: 400;
  word-break: break-word;
}

.qs-bubble--assistant {
  line-height: 1.75;
  padding: 4px 2px;
  width: 100%;
}

.qs-bubble--assistant.is-failed {
  background: var(--error-bg);
  border: 1px solid var(--action-danger-bg);
  border-radius: var(--sh-radius-md);
  padding: 10px 14px;
}

.qs-md :deep(p) {
  margin: 0 0 .65em;
}

.qs-md :deep(p:last-child) {
  margin-bottom: 0;
}

.qs-md :deep(h1),
.qs-md :deep(h2),
.qs-md :deep(h3) {
  font-weight: 600;
  line-height: 1.35;
  margin: .8em 0 .35em;
}

.qs-md :deep(h1) {
  font-size: 1.15em;
}

.qs-md :deep(h2) {
  font-size: 1.05em;
}

.qs-md :deep(h3) {
  font-size: .98em;
}

.qs-md :deep(ol),
.qs-md :deep(ul) {
  margin: .4em 0;
  padding-left: 1.4em;
}

.qs-md :deep(li) {
  margin: .15em 0;
}

.qs-md :deep(code) {
  background: var(--bg-2);
  border-radius: 4px;
  font-family: var(--font-mono);
  font-size: .88em;
  padding: 1px 5px;
}

.qs-md :deep(.qs-pre) {
  background: var(--bg-0);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-sm);
  margin: .6em 0;
  overflow-x: auto;
  padding: 12px 14px;
  position: relative;
}

.qs-md :deep(.qs-pre code) {
  background: none;
  padding: 0;
}

.qs-md :deep(.qs-code-copy) {
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background: var(--bg-2);
  border: 1px solid var(--border);
  border-radius: 6px;
  color: var(--text-2);
  cursor: pointer;
  font-size: 11px;
  padding: 2px 8px;
  position: absolute;
  right: 6px;
  top: 6px;
}

.qs-md :deep(.qs-code-copy:hover) {
  background: var(--bg-hover);
  color: var(--text-0);
}

.qs-md :deep(strong) {
  font-weight: 600;
}

.qs-md :deep(em) {
  font-style: italic;
}

.qs-md :deep(del) {
  opacity: .65;
  text-decoration: line-through;
}

.qs-md :deep(a) {
  color: var(--text-0);
  text-decoration: underline;
}

.qs-md :deep(a:hover) {
  opacity: .75;
}

.qs-cursor {
  animation: blink 1s step-end infinite;
  opacity: .5;
}

@keyframes blink {
  0%,
  to {
    opacity: .5;
  }
  50% {
    opacity: 0;
  }
}

.qs-fail-text {
  color: var(--error);
  font-size: var(--sh-font-sub);
}

.qs-msg-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-top: 4px;
}

.qs-action-btn {
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background: transparent;
  border: none;
  border-radius: 6px;
  color: var(--text-3);
  cursor: pointer;
  font-size: 12px;
  padding: 3px 8px;
  transition: background var(--sh-dur-hover) var(--sh-ease),color var(--sh-dur-hover) var(--sh-ease);
  white-space: nowrap;
}

.qs-action-btn:hover {
  background: var(--bg-hover);
  color: var(--text-0);
}

.qs-polish {
  max-width: 600px;
  padding: 2px 2px 4px;
}

.qs-polish-head {
  align-items: center;
  color: var(--text-2);
  display: flex;
  font-size: var(--sh-font-sub);
  gap: 8px;
}

.qs-polish-text {
  color: var(--text-1);
  font: 400 14px/1.7 var(--font-content);
  margin: 8px 0 0;
  white-space: pre-wrap;
  word-break: break-word;
}

.qs-media-spinner {
  animation: spin .8s linear infinite;
  border: 2px solid var(--border-strong);
  border-radius: 50%;
  border-top-color: var(--text-0);
  display: inline-block;
  flex-shrink: 0;
  height: 15px;
  width: 15px;
}

@keyframes spin {
  to {
    transform: rotate(1turn);
  }
}

.qs-composer-bar {
  background: var(--sh-bg-page);
  width: 100%;
}

.qs-composer-bar.is-concealed {
  opacity: 0;
  pointer-events: none;
}

.qs-composer-bar.is-empty-stage {
  align-items: center;
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 48px;
  justify-content: center;
  min-height: 0;
  overflow-y: auto;
  padding: 24px 24px 12vh;
}

.qs-empty-greeting {
  color: var(--text-0);
  font-family: var(--font-content);
  font-size: 30px;
  font-weight: 400;
  letter-spacing: .01em;
  line-height: 1.3;
  margin: 0;
  text-align: center;
  -webkit-user-select: none;
  -moz-user-select: none;
  user-select: none;
}

.qs-composer-bar.is-empty-stage .qs-composer {
  max-width: 720px;
}

.qs-composer-bar.is-docked {
  background: transparent;
  flex-shrink: 0;
  padding: 8px 24px 24px;
  position: relative;
  transition: padding-top .15s var(--sh-ease);
  z-index: 4;
}

.qs-composer-bar.is-docked.has-params {
  padding-top: 42px;
}

.qs-composer {
  margin: 0 auto;
  max-width: 760px;
  width: 100%;
  will-change: transform;
}

@media (max-width:640px) {
  .qs-head {
    padding: 0 16px;
  }
  .qs-messages {
    padding: 16px 16px 12px;
  }
  .qs-composer-bar.is-empty-stage {
    gap: 40px;
    padding: 20px 16px 6vh;
  }
  .qs-empty-greeting {
    font-size: 24px;
  }
  .qs-composer-bar.is-docked {
    padding: 8px 16px 24px;
  }
}
</style>
