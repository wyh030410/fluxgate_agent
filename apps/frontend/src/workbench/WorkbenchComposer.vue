<script lang="ts">
import { AlignLeftIcon, ArrowUpIcon, BotIcon, CheckIcon, ChevronLeftIcon, CircleAlertIcon, CircleDotIcon, CornerDownRightIcon, FolderIcon, FolderPlusIcon, GripVerticalIcon, PaperclipIcon, PencilIcon, PlusIcon, PuzzleIcon, RotateCwIcon, SearchIcon, SlashIcon, XIcon } from "lucide-vue-next";
import { requestPlugins } from "@/settings/plugins/lib/pluginBrowser.js";
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, unref, useId, watch } from "vue";
import { useI18n } from "vue-i18n";
import WbSpinner from "@/shared/WbSpinner.vue";
import WbButton from "@/shared/WbButton.vue";
import WbTooltip from "@/shared/WbTooltip.vue";
import WbInput from "@/shared/WbInput.vue";
import WbInputGroup from "@/shared/WbInputGroup.vue";
import WbMenuSeparator from "@/shared/WbMenuSeparator.vue";
import WbMenuSub from "@/shared/WbMenuSub.vue";
import WbMenuItem from "@/shared/WbMenuItem.vue";
import WbMenuCheckboxItem from "@/shared/WbMenuCheckboxItem.vue";
import WbMenu from "@/shared/WbMenu.vue";
import WbSkeleton from "@/shared/WbSkeleton.vue";
import WorkbenchModelPicker from "@/shared/WorkbenchModelPicker.vue";
import PermissionModeMenu from "@/shared/PermissionModeMenu.vue";
import WbEmpty from "@/shared/WbEmpty.vue";
import WbPopover from "@/shared/WbPopover.vue";
import { fn_ld, fn_rd } from "@/ssh/lib/workbenchUiState.js";
import { buildSlashCommands, commandRank, isAppCommand } from "@/workbench/lib/slashCommands.js";
import { hasFiles } from "@/workbench/lib/fileDrop.js";
import { PASTE_AS_FILE_OVER, forgetPastedText, pastedFile, pastedText } from "@/workbench/lib/pastedText.js";
import { caretOnEdge, createPromptHistory } from "@/workbench/lib/promptHistory.js";
import { loadResources, matchingResources } from "@/workbench/lib/mcpResources.js";
import WorkbenchSlashMenu from "@/workbench/WorkbenchSlashMenu.vue";
import WorkbenchSuggestion from "@/workbench/WorkbenchSuggestion.vue";
import WorkbenchElementRefChips from "@/workbench/WorkbenchElementRefChips.vue";
import WbContextRing from "@/workbench/WbContextRing.vue";
import ComposerPet from "@/workbench/ComposerPet.vue";
import { useModeLimits } from "@/workbench/lib/modeLimits.js";
import { petEnabled } from "@/workbench/lib/composerPet.js";
import { errorCode, fn_Js, fn_jr, isImageFile } from "@/workbench/lib/attachments.js";

function fn_zh(arg) {
  return isImageFile({
    name: arg.name,
    mimeType: arg.type
  });
}
function fn_Oh(arg) {
  if (typeof URL > 'u' || typeof URL.createObjectURL != 'function') return null;
  try {
    return URL.createObjectURL(arg);
  } catch {
    return null;
  }
}
function fn_Bh2(arg) {
  return arg.filter(item => item.status === 'ready' && item.attachmentId).map(item => item.attachmentId);
}
function fn_jh(arg) {
  return arg.some(item => item.status === 'uploading' || item.status === 'staged');
}
</script>

<script setup lang="ts">
const props = defineProps({
  modelValue: {},
  placeholder: {},
  attachments: {
    default: () => []
  },
  running: {
    type: Boolean,
    default: false
  },
  sending: {
    type: Boolean,
    default: false
  },
  disabled: {
    type: Boolean,
    default: false
  },
  archived: {
    type: Boolean,
    default: false
  },
  queue: {
    default: () => []
  },
  mentionCandidates: {
    default: () => []
  },
  mentionLoading: {
    type: Boolean,
    default: false
  },
  slashCommands: {
    default: () => []
  },
  models: {
    default: () => []
  },
  channels: {
    default: () => []
  },
  model: {
    default: null
  },
  ultracode: {
    type: [Boolean, null],
    default: null
  },
  effort: {
    default: null
  },
  modelLoading: {
    type: Boolean,
    default: false
  },
  refreshCatalog: {
    type: [Function, null],
    default: null
  },
  fallbackEfforts: {
    default: () => []
  },
  pendingModel: {
    type: Boolean,
    default: false
  },
  pendingEffort: {
    type: Boolean,
    default: false
  },
  modelError: {
    default: null
  },
  permissionMode: {
    default: 'default'
  },
  availableModes: {
    default: undefined
  },
  allowBypass: {
    type: Boolean,
    default: false
  },
  pendingPermission: {
    type: Boolean,
    default: false
  },
  context: {
    default: null
  },
  contextDetailsAvailable: {
    type: Boolean,
    default: false
  },
  showContextRing: {
    type: Boolean,
    default: true
  },
  extensions: {
    default: () => []
  },
  additionalFolders: {
    default: () => []
  },
  canAddFolder: {
    type: Boolean,
    default: true
  },
  nativeFolderPicker: {
    type: Boolean,
    default: true
  },
  pickFolderFn: {
    type: [Function, null],
    default: null
  },
  githubIssuesStatus: {
    default: null
  },
  loadGithubIssues: {
    type: [Function, null],
    default: null
  },
  pluginMenuItems: {
    default: () => []
  },
  error: {
    default: null
  },
  slashItems: {
    default: null
  },
  suggestion: {
    default: null
  },
  elementRefs: {
    default: () => []
  },
  staleElementRefs: {
    default: () => new Map()
  },
  attentionRequired: {
    type: Boolean,
    default: false
  },
  waitingApproval: {
    type: Boolean,
    default: false
  },
  approvalHint: {
    default: null
  },
  // Matches of the file search for the current `@` text; null: filter mentionCandidates here.
  // Whose MCP resources the `@` menu offers: a project, null (the user's own servers only), or undefined for none.
  resourceProject: {
    default: undefined
  },
  mentionResults: {
    default: null
  },
  // Subagents that can be asked with `@`.
  agents: {
    default: () => []
  },
  // The subagent that runs the whole session. A new session takes the one chosen with `@` (agentForSession).
  sessionAgent: {
    default: null
  },
  agentForSession: {
    type: Boolean,
    default: false
  },
  // Earlier messages of the session, newest first, for Up / Down.
  history: {
    default: () => []
  },
  compactControls: {
    type: Boolean,
    default: false
  },
  // { sessionKey, status, turnId, endedAt } shows the pixel pet beside the box; null: no pet here.
  pet: {
    default: null
  }
});
const emit = defineEmits(['update:modelValue', 'send', 'steer', 'queueAdd', 'queueUpdate', 'queueRemove', 'queueSend', 'queueReorder', 'queueTakeBack', 'interrupt', 'setModel', 'setEffort', 'setUltracode', 'setPermissionMode', 'openBypassSettings', 'contextDetails', 'filesSelected', 'removeAttachment', 'retryAttachment', 'addFolder', 'removeAdditionalFolder', 'openPluginsSettings', 'issueImported', 'mentionQuery', 'extensionSelected', 'slashSelected', 'removeElementRef', 'setAgent']);
const {
  t,
  te
} = useI18n();
const {
  policyDisabledModes,
  unavailableReasons
} = useModeLimits(() => props.models, () => props.model);
const ariaControls = `wb-issue-list-${useId()}`;
const root = ref(null);
const textarea = ref(null);
const fileInput = ref(null);
const addTriggerEl = ref(null);
const folderInputEl = ref(null);
const issueSearchEl = ref(null);
const hasFadeTop = ref(false);
const hasFadeBottom = ref(false);
const modelPicker = ref(null);
const permissionMenu = ref(null);
const completionMenu = ref(null);
const disabled2 = ref(false);
const open = ref(false);
const modelValue2 = ref('');
const open2 = ref(false);
const modelValue3 = ref('');
const state2 = ref(false);
const state3 = ref(false);
const issues = ref([]);
const state4 = ref(0);
const map2 = new Map();
const state5 = ref(false);
const state6 = ref(null);
// What was chosen from the `@` menu for the text in the box: such a mention is finished, what follows it is text.
const chosenMentions = new Set();
const state7 = ref(false);
const state8 = ref(false);
let value = -1 / 0;
let value2 = null;
const value3 = typeof navigator < 'u' && /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent);
const shortcut = value3 ? '⌘U' : 'Ctrl+U';
function handleCompositionend() {
  state8.value = false;
  value = performance.now();
}
const itemId = ref(null);
const target = ref('');
const state9 = ref(0);
const isDragging = computed(() => state9.value > 0 && !disabled3.value);
const disabled3 = computed(() => props.disabled || props.archived);
const computedValue = computed(() => fn_Bh2(props.attachments));
const computedValue2 = computed(() => fn_jh(props.attachments));
const computedValue3 = computed(() => props.modelValue.trim().length > 0 || computedValue.value.length > 0 || props.elementRefs.length > 0);
const isReady = computed(() => !disabled3.value && !props.sending && !computedValue2.value && computedValue3.value);
const resources = ref([]);
watch(() => state6.value !== null, async open => {
  if (open) resources.value = await loadResources(props.resourceProject);
});
const mentions = computed(() => {
  if (state7.value || state6.value === null) return [];
  const localeLowerCase = state6.value.toLocaleLowerCase();
  if (props.mentionResults) {
    const wanted = localeLowerCase.trim().replace(/^agent-/, ''),
      agents = props.agents.filter(name => name.toLowerCase().includes(wanted)).slice(0, 8).map(name => ({
        path: `agent-${name}`,
        type: 'agent'
      }));
    // Until the search has answered, the results belong to an earlier text: only what still fits can be chosen.
    const results = props.mentionLoading ? props.mentionResults.filter(item => item.path.toLocaleLowerCase().includes(localeLowerCase.trim())) : props.mentionResults;
    return [...results, ...matchingResources(resources.value, state6.value), ...agents];
  }
  return props.mentionCandidates.filter(mentionCandidate => mentionCandidate.toLocaleLowerCase().includes(localeLowerCase)).slice(0, 12);
});
const computedValue4 = computed(() => {
  const value4 = props.modelValue.trimStart();
  if (state7.value || disabled3.value || !value4.startsWith('/')) return null;
  const value5 = value4.slice(1);
  return /^[\s]/.test(value5) || /\n/.test(value5) ? null : value5;
});
const commands = computed(() => props.slashItems ?? buildSlashCommands({
  names: props.slashCommands,
  app: false
}));
// A `/` word later in the text: only what the engine understands inside a message (skills and commands).
const slashWord = ref(null);
const wordCommands = computed(() => {
  const word = slashWord.value;
  if (!word || state7.value || disabled3.value || computedValue4.value !== null) return [];
  return commands.value.filter(item => !isAppCommand(item.name) && commandRank({
    ...item,
    description: ''
  }, word.query) !== null);
});
const computedValue5 = computed(() => state6.value !== null && !state7.value && (mentions.value.length > 0 || props.mentionLoading && state6.value.trim().length > 0));
const computedValue6 = computed(() => !computedValue5.value && (state5.value || computedValue4.value !== null || wordCommands.value.length > 0));
const mode = computed(() => computedValue5.value ? 'mention' : 'slash');
const open3 = computed(() => computedValue5.value || computedValue6.value);
const computedValue7 = computed(() => (completionMenu.value?.count() ?? 0) > 0);
const ariaActivedescendant = computed(() => computedValue7.value ? completionMenu.value?.activeOptionId : undefined);
const ariaControls2 = computed(() => computedValue7.value ? completionMenu.value?.listboxId : undefined);
const computedValue8 = computed(() => props.githubIssuesStatus?.available === true && !!props.loadGithubIssues);
const visible = computed(() => !!props.suggestion && !props.running && !disabled3.value && props.modelValue === '' && props.attachments.length === 0 && props.elementRefs.length === 0);
const percent = computed(() => {
  const percent2 = props.context?.percent;
  return typeof percent2 == 'number' && Number.isFinite(percent2) ? Math.max(0, Math.min(100, percent2)) : null;
});
const label = computed(() => percent.value === null ? t('workbenchComposer.contextUnknown') : t('workbenchComposer.contextPercent', {
  percent: Math.round(percent.value)
}));
const text = computed(() => props.sending ? t('workbenchComposer.sending') : computedValue2.value ? t('workbenchComposer.waitUploads') : t('workbenchComposer.send'));
function fn(arg) {
  const errorCode2 = arg.errorCode ?? 'NETWORK_ERROR',
    value4 = `workbenchComposer.attachmentErrors.${errorCode2}`;
  return te(value4) ? t(value4) : t('workbenchComposer.attachmentErrors.generic', {
    code: errorCode2
  });
}
const state10 = reactive({});
const list = [];
const map3 = new Map();
function fn2(arg) {
  for (const item of arg) {
    if (!fn_zh(item)) continue;
    const url = fn_Oh(item);
    if (url) {
      list.push({
        name: item.name || 'attachment',
        size: item.size,
        url
      });
    }
  }
}
function fn3(arg) {
  return !!state10[arg.localId] || isImageFile({
    name: arg.name
  });
}
function fn4(arg) {
  map3.get(arg)?.abort();
  map3.delete(arg);
  if (state10[arg]) {
    fn_Js(state10[arg]);
    delete state10[arg];
  }
}
watch(() => props.attachments.map(attachment => `${attachment.localId}:${attachment.status}:${attachment.attachmentId ?? ''}:${attachment.name}:${attachment.size}`).join('|'), () => {
  const set21 = new Set();
  for (const attachment of props.attachments) {
    if (set21.add(attachment.localId), state10[attachment.localId]) continue;
    const index = list.findIndex(item => item.name === attachment.name && item.size === attachment.size);
    if (index >= 0) {
      const [value4] = list.splice(index, 1);
      if (value4) {
        state10[attachment.localId] = value4.url;
      }
      continue;
    }
    if (attachment.status === 'ready' && attachment.attachmentId && isImageFile({
      name: attachment.name
    }) && !map3.has(attachment.localId)) {
      const value4 = typeof AbortController == 'function' ? new AbortController() : undefined;
      if (value4) {
        map3.set(attachment.localId, value4);
      }
      fn_jr(attachment.attachmentId, value4?.signal).then(result => {
        map3.delete(attachment.localId);
        if (result) {
          if (props.attachments.some(attachment2 => attachment2.localId === attachment.localId)) {
            state10[attachment.localId] = result;
          } else {
            fn_Js(result);
          }
        }
      });
    }
  }
  for (const item of Object.keys(state10)) {
    if (!set21.has(item)) {
      fn4(item);
    }
  }
  for (const item of [...map3.keys()]) {
    if (!set21.has(item)) {
      fn4(item);
    }
  }
}, {
  immediate: true
});
watch(() => props.modelValue, text2 => nextTick(() => {
  if (!text2) chosenMentions.clear();
  fn5();
  handleClick();
}));
watch(disabled3, arg => {
  if (arg) {
    disabled2.value = false;
    open.value = false;
    open2.value = false;
    state6.value = null;
    state9.value = 0;
  }
});
watch(state6, arg => {
  if (arg !== null && (props.mentionResults || arg.trim().length > 0)) {
    emit('mentionQuery', arg.trim());
  }
});
function handleScroll() {
  const value4 = textarea.value;
  if (!value4) {
    hasFadeTop.value = false;
    hasFadeBottom.value = false;
    return;
  }
  const value5 = Math.max(0, (value4.scrollHeight ?? 0) - (value4.clientHeight ?? 0)),
    value6 = value5 > 1;
  hasFadeTop.value = value6 && (value4.scrollTop ?? 0) > 1;
  hasFadeBottom.value = value6 && (value4.scrollTop ?? 0) < value5 - 1;
}
function fn5() {
  const value4 = textarea.value;
  if (!value4 || typeof getComputedStyle != 'function') return;
  const float = Number.parseFloat(getComputedStyle(value4).getPropertyValue('--wb-composer-max-h')),
    value5 = typeof window < 'u' && Number.isFinite(window.innerHeight) && window.innerHeight > 0 ? Math.floor(window.innerHeight * 0.5) : 320,
    value6 = Math.min(Number.isFinite(float) && float > 0 ? float : value5, value5);
  value4.style.height = 'auto';
  const value7 = Math.min(value4.scrollHeight, value6);
  value4.style.height = `${value7}px`;
  value4.style.overflowY = value4.scrollHeight > value6 ? 'auto' : 'hidden';
  handleScroll();
}
function handleClick() {
  const value4 = textarea.value;
  if (!value4) {
    state6.value = null;
    slashWord.value = null;
    return;
  }
  const value5 = props.modelValue.slice(0, value4.selectionStart ?? props.modelValue.length),
    word = /\s\/([^\s/]+)$/.exec(value5);
  slashWord.value = word && value5.trim() !== `/${word[1]}` ? {
    start: value5.length - word[1].length - 1,
    query: word[1]
  } : null;
  const value6 = /(?:^|\s)@([^@\n]*)$/.exec(value5);
  if (!value6) {
    state6.value = null;
    return;
  }
  const value7 = value6[1];
  if (/^\s/.test(value7) || [...chosenMentions].some(mention => value7.startsWith(mention))) {
    state6.value = null;
    return;
  }
  state6.value = value7;
}
function handleSelectMention(path, type) {
  if (type === 'agent' && props.agentForSession) {
    const end = textarea.value?.selectionStart ?? props.modelValue.length,
      at = props.modelValue.slice(0, end).lastIndexOf('@');
    emit('setAgent', path.replace(/^agent-/, ''));
    emit('update:modelValue', props.modelValue.slice(0, at) + props.modelValue.slice(end).trimStart());
    state6.value = null;
    nextTick(() => {
      textarea.value?.focus();
      textarea.value?.setSelectionRange(at, at);
    });
    return;
  }
  // A path with spaces has to be quoted, or the engine reads only its first word.
  const arg = type !== 'agent' && /\s/.test(path) ? `"${path}"` : path;
  const selectionStart = textarea.value?.selectionStart ?? props.modelValue.length,
    value4 = props.modelValue.slice(0, selectionStart).lastIndexOf('@'),
    value5 = `${props.modelValue.slice(0, value4)}@${arg} ${props.modelValue.slice(selectionStart)}`;
  chosenMentions.add(`${arg} `);
  emit('update:modelValue', value5);
  state6.value = null;
  nextTick(() => {
    textarea.value?.focus();
    textarea.value?.setSelectionRange(value4 + arg.length + 2, value4 + arg.length + 2);
  });
}
function fn6(arg) {
  state5.value = false;
  const modelValue4 = props.modelValue,
    value4 = modelValue4.length - modelValue4.trimStart().length,
    value5 = modelValue4.slice(value4).replace(/^\S*/, '').trimStart();
  emit('update:modelValue', `${modelValue4.slice(0, value4)}${arg} ${value5}`);
  state7.value = true;
  nextTick(() => {
    const value6 = value4 + arg.length + 1;
    textarea.value?.focus();
    textarea.value?.setSelectionRange(value6, value6);
  });
}
function handleSelect(arg) {
  const word = computedValue4.value === null && !state5.value ? slashWord.value : null;
  if (word) {
    const text2 = props.modelValue,
      end = word.start + 1 + word.query.length,
      caret = word.start + arg.name.length + 2;
    emit('update:modelValue', `${text2.slice(0, word.start)}/${arg.name} ${text2.slice(end).replace(/^ /, '')}`);
    slashWord.value = null;
    nextTick(() => {
      textarea.value?.focus();
      textarea.value?.setSelectionRange(caret, caret);
    });
    return;
  }
  fn6(`/${arg.name}`);
  emit('slashSelected', arg);
}
function fn7() {
  const modelValue4 = props.modelValue,
    attachmentIds = computedValue.value;
  return !modelValue4.trim() && attachmentIds.length === 0 && props.elementRefs.length === 0 ? null : {
    text: modelValue4,
    attachmentIds,
    mentions: fn_ld(modelValue4, props.mentionCandidates).map(path => ({
      path
    }))
  };
}
function fn8(arg) {
  if (disabled3.value || state8.value || props.sending || computedValue2.value) return;
  const value4 = fn7();
  if (value4) {
    if (arg === 'steer') {
      emit('steer', {
        ...value4,
        priority: 'next'
      });
    } else {
      emit(arg === 'queue' ? 'queueAdd' : 'send', value4);
    }
    state6.value = null;
    promptHistory.reset();
  }
}
const promptHistory = createPromptHistory();
/** Lines on screen. The box is taller than a short text, so its height is measured without the minimum. */
function visibleLines(input) {
  const style = getComputedStyle(input),
    lineHeight = Number.parseFloat(style.lineHeight) || Number.parseFloat(style.fontSize) * 1.5,
    padding = Number.parseFloat(style.paddingTop) + Number.parseFloat(style.paddingBottom),
    {
      height,
      minHeight
    } = input.style;
  input.style.height = '0';
  input.style.minHeight = '0';
  const lines = Math.round((input.scrollHeight - padding) / lineHeight);
  input.style.height = height;
  input.style.minHeight = minHeight;
  return lines;
}
/** Up / Down: queued message back into the empty box first, then the earlier messages of the session. */
function recall(direction) {
  const input = textarea.value,
    text2 = props.modelValue;
  if (!input || !caretOnEdge(text2, input.selectionStart, input.selectionEnd, direction)) return false;
  // In a line that wraps, the arrow first walks through the visible lines.
  const wrapped = visibleLines(input) > text2.split('\n').length;
  if (wrapped && (direction < 0 ? input.selectionStart > 0 : input.selectionEnd < text2.length)) return false;
  const last = props.queue[props.queue.length - 1];
  if (direction < 0 && !text2 && !promptHistory.active && last && !last.attachments?.length && !props.attachments.length) {
    emit('queueTakeBack', last);
    return true;
  }
  const next = promptHistory.move(direction, props.history, text2);
  if (next === null) return false;
  state7.value = true;
  emit('update:modelValue', next);
  nextTick(() => {
    const caret = direction < 0 && next.includes('\n') ? 0 : next.length;
    input.setSelectionRange(caret, caret);
    input.scrollTop = direction < 0 ? 0 : input.scrollHeight;
  });
  return true;
}
function handleInput(arg) {
  promptHistory.reset();
  state7.value = false;
  state5.value = false;
  emit('update:modelValue', arg.target.value);
  handleClick();
}
function handleKeydown(arg) {
  if (disabled3.value || state8.value || arg.isComposing) return;
  if (arg.key === 'Enter' && performance.now() - value < 64) {
    value = -1 / 0;
    if (arg.keyCode !== 229) {
      arg.preventDefault();
    }
    return;
  }
  if (arg.keyCode === 229) return;
  if (open3.value && (completionMenu.value?.count() ?? 0) > 0) {
    if (arg.key === 'ArrowDown' || arg.key === 'ArrowUp') {
      arg.preventDefault();
      completionMenu.value?.move(arg.key === 'ArrowDown' ? 1 : -1);
      return;
    }
    if (!(mode.value === 'slash' && arg.key === 'Enter' && (computedValue4.value === null && !state5.value || fn21((computedValue4.value ?? '').toLowerCase()))) && (arg.key === 'Tab' || arg.key === 'Enter' && !arg.shiftKey && !arg.ctrlKey && !arg.metaKey)) {
      arg.preventDefault();
      completionMenu.value?.confirm();
      return;
    }
  }
  if (visible.value && !arg.shiftKey && !arg.ctrlKey && !arg.metaKey && !arg.altKey && (arg.key === 'Tab' || arg.key === 'ArrowRight')) {
    arg.preventDefault();
    emit('update:modelValue', props.suggestion ?? '');
    nextTick(() => {
      const length = (props.suggestion ?? '').length;
      textarea.value?.setSelectionRange(length, length);
    });
    return;
  }
  if ((arg.key === 'ArrowUp' || arg.key === 'ArrowDown') && !arg.shiftKey && !arg.ctrlKey && !arg.metaKey && !arg.altKey && recall(arg.key === 'ArrowUp' ? -1 : 1)) {
    arg.preventDefault();
    return;
  }
  const value4 = fn_rd({
    key: arg.key,
    shiftKey: arg.shiftKey,
    ctrlKey: arg.ctrlKey,
    metaKey: arg.metaKey,
    isComposing: arg.isComposing,
    keyCode: arg.keyCode,
    running: props.running,
    text: props.modelValue,
    hasAttachments: computedValue.value.length > 0
  });
  value4 === 'ignore' || value4 === 'newline' || (arg.preventDefault(), fn8(value4));
}
/** The whole name of a command stands in the box: Enter sends it instead of completing it. */
function fn21(name) {
  const known = name.split(/\s/)[0];
  return !!known && (isAppCommand(known) || commands.value.some(command => command.name.toLowerCase() === known || command.aliases?.some(alias => alias.toLowerCase() === known)));
}
function fn9(arg = false) {
  disabled2.value = false;
  open.value = false;
  open2.value = false;
  if (arg) {
    nextTick(() => addTriggerEl.value?.focus());
  }
}
function handleKeydown2(arg) {
  if (!arg.isComposing && arg.keyCode !== 229 && !state8.value && !disabled3.value && (value3 ? arg.metaKey && !arg.ctrlKey : arg.ctrlKey && !arg.metaKey) && !arg.altKey && !arg.shiftKey && arg.key.toLowerCase() === 'u') {
    arg.preventDefault();
    fn9(false);
    fileInput.value?.click();
    return;
  }
  if (!(arg.key !== 'Escape' || state8.value || arg.isComposing || arg.keyCode === 229 || arg.defaultPrevented)) {
    if (open3.value && (completionMenu.value?.count() ?? 0) > 0) {
      arg.preventDefault();
      state6.value = null;
      state5.value = false;
      state7.value = true;
      return;
    }
    if (!props.running && arg.target === textarea.value) {
      textarea.value?.blur();
    }
  }
}
function handleSelect2() {
  disabled2.value = false;
  fileInput.value?.click();
}
async function handleSelect3() {
  if (!props.canAddFolder) return;
  const pickFolderFn2 = props.pickFolderFn ?? (props.nativeFolderPicker && typeof window < 'u' ? window.studioDesktop?.workbench?.pickFolder ?? null : null);
  if (disabled2.value = false, pickFolderFn2) {
    try {
      const value4 = await pickFolderFn2();
      if (value4?.ok && value4.displayPath) {
        emit('addFolder', {
          displayPath: value4.displayPath,
          ...(value4.folderHandle ? {
            folderHandle: value4.folderHandle
          } : {})
        });
      }
    } catch {}
    return;
  }
  open2.value = false;
  modelValue2.value = '';
  open.value = true;
  nextTick(() => folderInputEl.value?.focus());
}
function handleClick2() {
  const displayPath = modelValue2.value.trim();
  if (displayPath) {
    emit('addFolder', {
      displayPath,
      rootPath: displayPath
    });
    open.value = false;
    nextTick(() => addTriggerEl.value?.focus());
  }
}
function fn10(arg) {
  const value4 = arg.replace(/[\\/]+$/, '').split(/[\\/]/);
  return value4[value4.length - 1] || arg;
}
function fn11(arg, arg2) {
  if (arg2) {
    map2.set(arg, arg2);
  } else {
    map2.delete(arg);
  }
}
function fn12() {
  nextTick(() => {
    const value4 = map2.get(state4.value);
    if (value4 && typeof value4.scrollIntoView == 'function') {
      value4.scrollIntoView({
        block: 'nearest'
      });
    }
  });
}
async function fn13(arg = '') {
  if (props.loadGithubIssues) {
    state2.value = true;
    state3.value = false;
    try {
      const githubIssues = await props.loadGithubIssues(arg);
      issues.value = githubIssues.issues;
      state4.value = 0;
    } catch {
      state3.value = true;
      issues.value = [];
      state4.value = 0;
    } finally {
      state2.value = false;
    }
  }
}
function handleSelect4() {
  if (computedValue8.value) {
    disabled2.value = false;
    open.value = false;
    open2.value = true;
    modelValue3.value = '';
    state4.value = 0;
    nextTick(() => issueSearchEl.value?.focus());
    fn13('');
  }
}
function handleInput2(arg) {
  modelValue3.value = arg.target.value;
  if (value2) {
    clearTimeout(value2);
  }
  value2 = setTimeout(() => {
    fn13(modelValue3.value);
  }, 120);
}
function handleKeydown3(arg) {
  if (arg.isComposing || arg.keyCode === 229) return;
  if (arg.key === 'Escape') {
    arg.preventDefault();
    arg.stopPropagation();
    open2.value = false;
    nextTick(() => addTriggerEl.value?.focus());
    return;
  }
  const length = issues.value.length;
  if (length) {
    if (arg.key === 'ArrowDown' || arg.key === 'ArrowUp') {
      arg.preventDefault();
      state4.value = (state4.value + (arg.key === 'ArrowDown' ? 1 : length - 1)) % length;
      fn12();
    } else if (arg.key === 'Enter') {
      const value4 = issues.value[state4.value];
      if (value4) {
        arg.preventDefault();
        fn15(value4);
      }
    }
  }
}
function fn14(arg) {
  const value4 = t('workbenchComposer.githubIssueQuoteHeader', {
      number: arg.number,
      title: arg.title
    }),
    value5 = arg.body.slice(0, 8000).trim(),
    value6 = value5 ? `
>
` + value5.split(/\r?\n/).map(item => `> ${item}`).join(`
`) : '';
  return `> **${value4}**
> URL: ${arg.url}${value6}`;
}
function fn15(arg) {
  const value4 = fn14(arg),
    modelValue4 = props.modelValue,
    value5 = modelValue4.trim() ? `${modelValue4.replace(/\s+$/, '')}

${value4}
` : `${value4}
`;
  emit('update:modelValue', value5);
  emit('issueImported', arg);
  open2.value = false;
  nextTick(() => {
    textarea.value?.focus();
    const length = value5.length;
    textarea.value?.setSelectionRange(length, length);
  });
}
function handleSelect5() {
  disabled2.value = false;
  state7.value = false;
  state5.value = true;
  if (!props.modelValue.trim()) {
    emit('update:modelValue', '/');
  }
  nextTick(() => {
    const value4 = textarea.value;
    if (value4) {
      value4.focus();
      const length = value4.value.length;
      value4.setSelectionRange(length, length);
    }
  });
}
function fn16(arg) {
  emit('extensionSelected', {
    id: arg.id,
    label: arg.label,
    kind: arg.kind
  });
}
function handleSelect6(browse) {
  disabled2.value = false;
  requestPlugins(browse);
  emit('openPluginsSettings');
}
function fn17(arg) {
  disabled2.value = false;
  if (arg) {
    emit('extensionSelected', arg);
  } else {
    fileInput.value?.click();
  }
}
function handleChange(arg) {
  const target2 = arg.target;
  if (!disabled3.value && target2.files?.length) {
    const value4 = Array.from(target2.files);
    fn2(value4);
    emit('filesSelected', value4);
  }
  target2.value = '';
}
function handleDragenter(arg) {
  if (!disabled3.value && hasFiles(arg)) {
    arg.preventDefault();
    state9.value += 1;
  }
}
function handleDragover(arg) {
  if (!disabled3.value && hasFiles(arg)) {
    arg.preventDefault();
    if (state9.value === 0) {
      state9.value = 1;
    }
  }
}
function handleDragleave() {
  state9.value = Math.max(0, state9.value - 1);
}
function handleDrop(arg) {
  if (state9.value = 0, disabled3.value || !arg.dataTransfer?.files?.length) return;
  arg.preventDefault();
  const value4 = Array.from(arg.dataTransfer.files);
  fn2(value4);
  emit('filesSelected', value4);
}
function handlePaste(arg) {
  let value4 = Array.from(arg.clipboardData?.files ?? []);
  if (!value4.length && arg.clipboardData?.items) {
    value4 = Array.from(arg.clipboardData.items).filter(item => item.kind === 'file').map(item => item.getAsFile()).filter(item => item !== null);
  }
  if (!value4.length) {
    const pasted = arg.clipboardData?.getData('text/plain') ?? '';
    if (pasted.length > PASTE_AS_FILE_OVER) value4 = [pastedFile(pasted)];
  }
  !(disabled3.value || !value4.length) && (arg.preventDefault(), fn2(value4), emit('filesSelected', value4));
}
/** A long paste that became a file goes into the message after all. */
function insertPasted(attachment) {
  const pasted = pastedText(attachment.name);
  if (pasted === null) return;
  const input = textarea.value,
    at = input?.selectionStart ?? props.modelValue.length,
    end = input?.selectionEnd ?? at;
  emit('removeAttachment', attachment.localId);
  emit('update:modelValue', `${props.modelValue.slice(0, at)}${pasted}${props.modelValue.slice(end)}`);
  forgetPastedText(attachment.name);
  nextTick(() => {
    input?.focus();
    input?.setSelectionRange(at + pasted.length, at + pasted.length);
  });
}
// Queued messages that wait for the user (after Stop or a failed send). A queue that the end of a turn
// is just about to send on is not reported.
const held = ref(false);
let heldTimer = null;
watch(() => props.queue.length > 0 && !props.running && !props.sending && !props.archived, waits => {
  clearTimeout(heldTimer);
  if (waits) heldTimer = setTimeout(() => {
    held.value = true;
  }, 900);else held.value = false;
}, {
  immediate: true
});
// Order of the queue: drag a row by its handle, or move it with the arrow keys on the handle.
const dragOrder = ref(null);
const dragId = ref(null);
const queueRows = computed(() => dragOrder.value ? dragOrder.value.map(id => props.queue.find(item => item.itemId === id)).filter(Boolean) : props.queue);
function moved(ids, id, to) {
  const rest = ids.filter(item => item !== id);
  rest.splice(Math.max(0, Math.min(rest.length, to)), 0, id);
  return rest;
}
function handleGripKeydown(event, id) {
  const step = event.key === 'ArrowUp' ? -1 : event.key === 'ArrowDown' ? 1 : 0;
  if (!step) return;
  event.preventDefault();
  event.stopPropagation();
  const ids = props.queue.map(item => item.itemId),
    to = ids.indexOf(id) + step;
  if (to < 0 || to >= ids.length) return;
  emit('queueReorder', moved(ids, id, to));
  // The row element moves with its key and loses the focus on the way.
  const grip = event.currentTarget;
  setTimeout(() => grip?.focus?.(), 150);
}
function handleGripDown(event, id) {
  if (event.button !== 0 || disabled3.value) return;
  event.preventDefault();
  event.currentTarget.setPointerCapture?.(event.pointerId);
  dragId.value = id;
  dragOrder.value = props.queue.map(item => item.itemId);
}
function handleGripMove(event) {
  if (!dragId.value) return;
  const rows = [...(root.value?.querySelectorAll('[data-queue-row]') ?? [])],
    others = rows.filter(row => row.dataset.queueRow !== dragId.value),
    to = others.filter(row => {
      const box = row.getBoundingClientRect();
      return event.clientY > box.top + box.height / 2;
    }).length,
    next = moved(dragOrder.value, dragId.value, to);
  if (next.join() !== dragOrder.value.join()) dragOrder.value = next;
}
function handleGripUp() {
  if (!dragId.value) return;
  const next = dragOrder.value;
  dragId.value = null;
  if (next.join() === props.queue.map(item => item.itemId).join()) dragOrder.value = null;else emit('queueReorder', next);
}
// The new order is shown until the session reports it.
watch(() => props.queue, () => {
  if (!dragId.value) dragOrder.value = null;
});
function fn18(arg) {
  itemId.value = arg.itemId;
  target.value = arg.text;
  nextTick(() => {
    const value4 = root.value?.querySelector('[data-queue-editor]');
    value4?.focus();
    value4?.select();
  });
}
function fn19(itemId2) {
  const text2 = target.value;
  itemId.value = null;
  if (text2.trim()) {
    emit('queueUpdate', {
      itemId: itemId2,
      text: text2
    });
  }
}
function fn20(arg, arg2) {
  arg.isComposing || arg.keyCode === 229 || (arg.key === 'Enter' && !arg.shiftKey && (arg.preventDefault(), fn19(arg2)), arg.key === 'Escape' && (arg.preventDefault(), arg.stopPropagation(), itemId.value = null));
}
defineExpose({
  focus() {
    textarea.value?.focus();
  },
  openMenu(arg) {
    nextTick(() => {
      if (arg === 'permission') {
        permissionMenu.value?.open();
      } else {
        modelPicker.value?.open(arg);
      }
    });
  }
});
onMounted(() => {
  fn5();
});
// The pet takes width from the text, which may then wrap differently.
watch(petEnabled, () => nextTick(fn5));
onBeforeUnmount(() => {
  clearTimeout(heldTimer);
  if (value2) {
    clearTimeout(value2);
  }
  for (const item of [...map3.keys(), ...Object.keys(state10)]) {
    fn4(item);
  }
  for (const item of list.splice(0)) {
    fn_Js(item.url);
  }
});
</script>

<template>
  <section
    ref_key="root"
    ref="root"
    class="wb-composer"
    :class="{ 'is-locked': disabled3, 'is-running': running, 'is-dragging': isDragging, 'has-pet': pet && petEnabled }"
    data-wb-area="composer"
    data-testid="workbench-composer"
    @keydown="handleKeydown2"
    @dragenter="handleDragenter"
    @dragover="handleDragover"
    @dragleave="handleDragleave"
    @drop="handleDrop"
  >
    <ComposerPet v-if="pet &amp;&amp; petEnabled" v-bind="pet" :text="modelValue" />
    <p
      v-if="approvalHint"
      class="wb-composer__hint"
      role="alert"
      data-testid="workbench-approval-ambiguous-hint"
    >
      <CircleAlertIcon :size="14" :stroke-width="1.85" aria-hidden="true" />
      <span>{{ approvalHint }}</span>
    </p>
    <TransitionGroup
      v-if="queue.length"
      tag="div"
      name="wb-chip"
      class="wb-composer__queue"
      :aria-label="t('workbenchComposer.queueTitle')"
      data-testid="workbench-queue"
    >
      <p v-if="held" key="held" class="wb-composer__queue-held" role="status" data-testid="workbench-queue-held">{{ t('wbCompose.queue.held') }}</p>
      <div
        v-for="item in queueRows"
        :key="item.itemId"
        class="wb-composer__queue-row"
        :class="{ 'is-dragged': dragId === item.itemId }"
        :data-queue-row="item.itemId"
      >
        <button
          v-if="queue.length > 1"
          type="button"
          class="wb-composer__queue-grip"
          :disabled="disabled3"
          :aria-label="t('wbCompose.queue.move')"
          :title="t('wbCompose.queue.move')"
          data-testid="workbench-queue-grip"
          @keydown="handleGripKeydown($event, item.itemId)"
          @pointerdown="handleGripDown($event, item.itemId)"
          @pointermove="handleGripMove"
          @pointerup="handleGripUp"
          @pointercancel="handleGripUp"
        >
          <GripVerticalIcon :size="13" :stroke-width="1.75" aria-hidden="true" />
        </button>
        <CornerDownRightIcon v-else :size="14" :stroke-width="1.75" class="wb-composer__queue-mark" aria-hidden="true" />
        <span
          v-if="waitingApproval"
          class="wb-composer__queue-badge"
          data-testid="workbench-queue-approval-badge"
        >{{ t('workbenchComposer.queuedAfterApproval') }}</span>
        <textarea
          v-if="itemId === item.itemId"
          :value="target"
          data-queue-editor=""
          rows="1"
          :disabled="disabled3"
          :aria-label="t('workbenchComposer.editQueued')"
          @input="target = $event.target.value"
          @keydown="fn20($event, item.itemId)"
        ></textarea>
        <span v-else class="wb-composer__queue-text">{{ item.text }}</span>
        <span
          v-if="item.attachments?.length"
          class="wb-composer__queue-att"
          data-testid="workbench-queue-attachments"
        ><PaperclipIcon :size="12" :stroke-width="1.75" aria-hidden="true" />{{ item.attachments.length }}</span>
        <WbTooltip v-if="itemId === item.itemId" :text="t('workbenchComposer.saveQueued')" side="top">
          <button
            type="button"
            class="wb-composer__mini"
            :disabled="disabled3"
            :aria-label="t('workbenchComposer.saveQueued')"
            @click="fn19(item.itemId)"
          >
            <CheckIcon :size="14" :stroke-width="1.75" />
          </button>
        </WbTooltip>
        <template v-else>
          <WbTooltip :text="t('workbenchComposer.sendQueued')" side="top">
            <button
              type="button"
              class="wb-composer__mini"
              :disabled="disabled3 || sending"
              :aria-label="t('workbenchComposer.sendQueued')"
              data-testid="workbench-queue-send"
              @click="emit('queueSend', item)"
            >
              <ArrowUpIcon :size="14" :stroke-width="1.75" />
            </button>
          </WbTooltip>
          <WbTooltip :text="t('workbenchComposer.editQueued')" side="top">
            <button
              type="button"
              class="wb-composer__mini"
              :disabled="disabled3"
              :aria-label="t('workbenchComposer.editQueued')"
              data-testid="workbench-queue-edit"
              @click="fn18(item)"
            >
              <PencilIcon :size="14" :stroke-width="1.75" />
            </button>
          </WbTooltip>
        </template>
        <WbTooltip :text="t('workbenchComposer.removeQueued')" side="top">
          <button
            type="button"
            class="wb-composer__mini"
            :disabled="disabled3"
            :aria-label="t('workbenchComposer.removeQueued')"
            data-testid="workbench-queue-remove"
            @click="emit('queueRemove', { itemId: item.itemId })"
          >
            <XIcon :size="14" :stroke-width="1.75" />
          </button>
        </WbTooltip>
      </div>
    </TransitionGroup>
    <div v-if="$slots['collab-bar']" class="wb-composer__collab-bar">
      <slot name="collab-bar" />
    </div>
    <div class="wb-composer__box" @mousedown.self.prevent="textarea?.focus()">
      <input
        ref_key="fileInput"
        ref="fileInput"
        class="wb-composer__file"
        type="file"
        multiple=""
        tabindex="-1"
        aria-hidden="true"
        @change="handleChange"
      >
      <div class="wb-composer__left">
        <WbMenu
          v-model:open="disabled2"
          side="top"
          align="start"
          :side-offset="10"
          :aria-label="t('workbenchComposer.add')"
          content-class="wb-composer__add-menu"
          data-testid="workbench-composer-add-menu"
        >
          <WbMenuItem
            data-add-item=""
            :shortcut="shortcut"
            data-testid="workbench-add-files"
            @select="handleSelect2"
          ><template #icon>
              <PaperclipIcon :size="15" :stroke-width="1.75" aria-hidden="true" />
            </template> {{ t('workbenchComposer.addFilesOrPhotos') }}</WbMenuItem>
          <WbMenuItem
            data-add-item=""
            :disabled="!canAddFolder"
            data-testid="workbench-add-folder"
            @select="handleSelect3"
          ><template #icon>
              <FolderPlusIcon :size="15" :stroke-width="1.75" aria-hidden="true" />
            </template> {{ t('workbenchComposer.addFolder') }}</WbMenuItem>
          <WbMenuItem
            data-add-item=""
            :disabled="!computedValue8"
            :aria-disabled="computedValue8 ? undefined : 'true'"
            class="wb-composer__github-item"
            :class="{ 'is-disabled': !computedValue8 }"
            data-testid="workbench-add-github-issue"
            @select="handleSelect4"
          >
            <span class="wb-composer__menu-copy">
              <span>{{ t('workbenchComposer.importGithubIssue') }}</span>
              <small
                v-if="!computedValue8"
                class="wb-composer__menu-sub"
                data-testid="workbench-github-issue-unavailable"
              >{{ t('workbenchComposer.githubIssueUnavailable') }}</small>
            </span>
            <template #icon>
              <CircleDotIcon :size="15" :stroke-width="1.75" aria-hidden="true" />
            </template>
          </WbMenuItem>
          <WbMenuItem data-add-item="" data-testid="workbench-add-slash" @select="handleSelect5"><template #icon>
              <SlashIcon :size="15" :stroke-width="1.75" aria-hidden="true" />
            </template> {{ t('workbenchComposer.slashCommands') }}</WbMenuItem>
          <WbMenuSub
            data-add-item=""
            :label="t('workbenchComposer.plugins')"
            data-testid="workbench-add-plugins"
            content-test-id="workbench-composer-plugins-submenu"
          >
            <WbMenuCheckboxItem
              v-for="pluginMenuItem in pluginMenuItems"
              :key="`${pluginMenuItem.kind}:${pluginMenuItem.id}`"
              :model-value="pluginMenuItem.status === 'connected'"
              variant="switch"
              keep-open=""
              data-plugin-item=""
              :data-testid="`workbench-plugin-item-${pluginMenuItem.id}`"
              @update:modelValue="fn16(pluginMenuItem)"
            >
              <span class="wb-composer__plugin-row">
                <span class="wb-composer__status-dot" :class="`is-${pluginMenuItem.status}`" aria-hidden="true" />
                <span class="wb-composer__plugin-name">{{ pluginMenuItem.label }}</span>
              </span>
            </WbMenuCheckboxItem>
            <WbMenuSeparator v-if="pluginMenuItems.length" />
            <WbMenuItem data-plugin-item="" data-testid="workbench-browse-plugins" @select="handleSelect6(true)">{{ t('workbenchPlugins.addPlugins') }}</WbMenuItem>
            <WbMenuItem data-plugin-item="" data-testid="workbench-manage-plugins" @select="handleSelect6(false)">{{ t('workbenchComposer.managePlugins') }}</WbMenuItem>
            <template #icon>
              <PuzzleIcon :size="15" :stroke-width="1.75" aria-hidden="true" />
            </template>
          </WbMenuSub>
          <template v-if="extensions.length">
            <WbMenuSeparator />
            <WbMenuItem
              v-for="extension in extensions"
              :key="extension.id"
              data-add-item=""
              @select="fn17(extension)"
            >{{ extension.label }}</WbMenuItem>
          </template>
          <template #trigger>
            <WbTooltip :text="t('workbenchComposer.add')" :disabled="disabled2" side="top">
              <button
                ref_key="addTriggerEl"
                ref="addTriggerEl"
                type="button"
                class="wb-composer__icon"
                :aria-label="t('workbenchComposer.add')"
                aria-haspopup="menu"
                :aria-expanded="disabled2 ? 'true' : 'false'"
                :disabled="disabled3"
                data-testid="workbench-composer-add"
              >
                <PlusIcon :size="18" :stroke-width="1.75" />
              </button>
            </WbTooltip>
          </template>
        </WbMenu>
        <WbPopover
          v-model:open="open"
          side="top"
          align="start"
          :side-offset="10"
          :aria-label="t('workbenchComposer.addFolder')"
          content-class="wb-composer__subpopover"
          data-testid="workbench-composer-folder-popover"
        >
          <div class="wb-composer__subhead">
            <WbTooltip :text="t('workbenchComposer.githubIssueBack')" side="top">
              <button
                type="button"
                class="wb-composer__mini"
                :aria-label="t('workbenchComposer.githubIssueBack')"
                @click="open = false"
              >
                <ChevronLeftIcon :size="14" :stroke-width="1.75" />
              </button>
            </WbTooltip>
            <span class="wb-composer__subtitle">{{ t('workbenchComposer.addFolder') }}</span>
          </div>
          <div class="wb-composer__subrow">
            <WbInput
              ref_key="folderInputEl"
              ref="folderInputEl"
              v-model="modelValue2"
              size="sm"
              :placeholder="t('workbenchComposer.addFolderPathPlaceholder')"
              data-testid="workbench-composer-folder-input"
              @keydown.enter.prevent="handleClick2"
            />
            <WbButton
              size="sm"
              variant="default"
              :disabled="!modelValue2.trim()"
              data-testid="workbench-composer-folder-confirm"
              @click="handleClick2"
            >{{ t('workbenchComposer.addFolderConfirm') }}</WbButton>
          </div>
          <template #trigger>
            <span class="wb-composer__pop-anchor" aria-hidden="true" />
          </template>
        </WbPopover>
        <WbPopover
          v-model:open="open2"
          side="top"
          align="start"
          :side-offset="10"
          :aria-label="t('workbenchComposer.githubIssueLabel')"
          content-class="wb-composer__subpopover wb-composer__issues"
          data-testid="workbench-github-issues-picker"
          @keydown="handleKeydown3"
        >
          <div class="wb-composer__subhead">
            <WbTooltip :text="t('workbenchComposer.githubIssueBack')" side="top">
              <button
                type="button"
                class="wb-composer__mini"
                :aria-label="t('workbenchComposer.githubIssueBack')"
                @click="open2 = false"
              >
                <ChevronLeftIcon :size="14" :stroke-width="1.75" />
              </button>
            </WbTooltip>
            <span class="wb-composer__subtitle">{{ t('workbenchComposer.githubIssueLabel') }}</span>
          </div>
          <WbInputGroup size="sm" class="wb-composer__issue-search">
            <WbInput
              ref_key="issueSearchEl"
              ref="issueSearchEl"
              type="search"
              role="combobox"
              aria-autocomplete="list"
              :aria-expanded="issues.length > 0 ? 'true' : 'false'"
              :aria-controls="ariaControls"
              :aria-activedescendant="issues.length ? `${ariaControls}-${state4}` : undefined"
              :model-value="modelValue3"
              :placeholder="t('workbenchComposer.githubIssueSearchPlaceholder')"
              data-testid="workbench-github-issues-search"
              @input="handleInput2"
            />
            <template #prefix>
              <SearchIcon :size="14" :stroke-width="1.75" aria-hidden="true" />
            </template>
          </WbInputGroup>
          <p
            v-if="state2"
            class="wb-composer__menu-note is-loading"
            data-testid="workbench-github-issues-loading"
          >
            <WbSpinner :size="13" />
            <span>{{ t('workbenchComposer.githubIssueLoading') }}</span>
          </p>
          <p v-else-if="state3" class="wb-composer__menu-note is-error" role="alert">{{ t('workbenchComposer.githubIssueError') }}</p>
          <WbEmpty
            v-else-if="!issues.length"
            variant="compact"
            :title="t('workbenchComposer.githubIssueEmpty')"
            data-testid="workbench-github-issues-empty"
          />
          <div v-else :id="ariaControls" class="wb-composer__issue-list" role="listbox">
            <button
              v-for="(issue, value4) in issues"
              :id="`${ariaControls}-${value4}`"
              :key="issue.number"
              :ref="arg => fn11(value4, arg)"
              type="button"
              role="option"
              :aria-selected="value4 === state4 ? 'true' : 'false'"
              class="wb-composer__issue-item"
              :class="{ 'is-active': value4 === state4 }"
              :data-testid="`workbench-github-issue-${issue.number}`"
              @mouseenter="state4 = value4"
              @click="fn15(issue)"
            >
              <span class="wb-composer__issue-num">#{{ issue.number }}</span>
              <span class="wb-composer__issue-title">{{ issue.title }}</span>
            </button>
          </div>
          <template #trigger>
            <span class="wb-composer__pop-anchor" aria-hidden="true" />
          </template>
        </WbPopover>
      </div>
      <div class="wb-composer__edit">
        <WorkbenchElementRefChips
          v-if="elementRefs.length"
          class="wb-composer__erefs"
          :refs="elementRefs"
          :stale="staleElementRefs"
          data-testid="workbench-element-refs"
          @remove="emit('removeElementRef', $event)"
        />
        <div v-if="sessionAgent" class="wb-composer__folders" data-testid="workbench-session-agent">
          <WbTooltip :text="t('workbenchAgentSession.hint', { name: sessionAgent })" side="top">
            <span class="wb-composer__folder-chip" :class="{ 'is-fixed': !agentForSession }" tabindex="0">
              <BotIcon :size="13" :stroke-width="1.75" aria-hidden="true" />
              <span class="wb-composer__chip-name">{{ t('workbenchAgentSession.chip', { name: sessionAgent }) }}</span>
              <button
                v-if="agentForSession"
                type="button"
                class="wb-composer__mini"
                :disabled="disabled3"
                :aria-label="t('workbenchAgentSession.remove')"
                data-testid="workbench-session-agent-remove"
                @click="emit('setAgent', null)"
              >
                <XIcon :size="12" :stroke-width="1.75" />
              </button>
            </span>
          </WbTooltip>
        </div>
        <TransitionGroup
          v-if="additionalFolders.length"
          tag="div"
          name="wb-chip"
          class="wb-composer__folders"
          data-testid="workbench-additional-folders"
        >
          <span
            v-for="additionalFolder in additionalFolders"
            :key="additionalFolder.id"
            class="wb-composer__folder-chip"
            :title="additionalFolder.displayPath"
            data-testid="workbench-additional-folder"
          >
            <FolderIcon :size="13" :stroke-width="1.75" aria-hidden="true" />
            <span class="wb-composer__chip-name">{{ fn10(additionalFolder.displayPath) }}</span>
            <WbTooltip
              v-if="additionalFolder.removable !== false"
              :text="t('workbenchComposer.removeFolder', { name: additionalFolder.displayPath })"
              side="top"
            >
              <button
                type="button"
                class="wb-composer__mini"
                :disabled="disabled3"
                :aria-label="t('workbenchComposer.removeFolder', { name: additionalFolder.displayPath })"
                data-testid="workbench-additional-folder-remove"
                @click="emit('removeAdditionalFolder', additionalFolder.id)"
              >
                <XIcon :size="12" :stroke-width="1.75" />
              </button>
            </WbTooltip>
          </span>
        </TransitionGroup>
        <TransitionGroup
          v-if="attachments.length"
          tag="div"
          name="wb-chip"
          class="wb-composer__chips"
          :aria-label="t('workbenchComposer.attachments')"
          data-testid="workbench-attachments"
        >
          <template v-for="attachment in attachments" :key="attachment.localId">
            <div
              v-if="fn3(attachment)"
              class="wb-composer__thumb"
              :class="`is-${attachment.status}`"
              :data-testid="`workbench-attachment-${attachment.status}`"
              data-attachment-thumb=""
            >
              <img
                v-if="state10[attachment.localId]"
                class="wb-composer__thumb-img"
                :src="state10[attachment.localId]"
                :alt="attachment.name"
              >
              <WbSkeleton
                v-else-if="attachment.status === 'uploading' || attachment.status === 'staged'"
                width="100%"
                height="100%"
                rounded="md"
              />
              <span v-else class="wb-composer__thumb-placeholder" aria-hidden="true">{{ attachment.name }}</span>
              <span
                v-if="attachment.status === 'uploading' || attachment.status === 'staged'"
                class="wb-composer__thumb-overlay"
              >
                <WbSpinner :size="16" />
                <span class="sr-only">{{ attachment.status === 'staged' ? t('workbenchComposer.staged') : t('workbenchComposer.uploading') }}</span>
              </span>
              <span
                v-else-if="attachment.status === 'error'"
                class="wb-composer__thumb-overlay is-error"
                role="alert"
              >
                <span class="wb-composer__thumb-err-badge" aria-hidden="true">
                  <CircleAlertIcon :size="14" :stroke-width="2" />
                </span>
                <WbTooltip
                  v-if="attachment.errorCode === 'NETWORK_ERROR' || attachment.errorCode === errorCode"
                  :text="fn(attachment)"
                  side="top"
                >
                  <button
                    type="button"
                    class="wb-composer__thumb-retry"
                    :aria-label="t('workbenchComposer.retryAttachment', { name: attachment.name })"
                    @click="emit('retryAttachment', attachment.localId)"
                  >
                    <RotateCwIcon :size="13" :stroke-width="2" />
                  </button>
                </WbTooltip>
                <span class="sr-only">{{ fn(attachment) }}</span>
              </span>
              <WbTooltip :text="t('workbenchComposer.removeAttachment', { name: attachment.name })" side="top">
                <button
                  type="button"
                  class="wb-composer__thumb-remove"
                  :disabled="disabled3"
                  :aria-label="t('workbenchComposer.removeAttachment', { name: attachment.name })"
                  @click="emit('removeAttachment', attachment.localId)"
                >
                  <XIcon :size="12" :stroke-width="2" />
                </button>
              </WbTooltip>
            </div>
            <span
              v-else
              class="wb-composer__chip"
              :class="`is-${attachment.status}`"
              :data-testid="`workbench-attachment-${attachment.status}`"
            >
              <WbSpinner v-if="attachment.status === 'uploading'" :size="13" />
              <span class="wb-composer__chip-name">{{ attachment.name }}</span>
              <span v-if="attachment.status === 'staged'" class="wb-composer__chip-state">{{ t('workbenchComposer.staged') }}</span>
              <span v-if="attachment.status === 'uploading'" class="sr-only">{{ t('workbenchComposer.uploading') }}</span>
              <span v-if="attachment.status === 'error'" class="wb-composer__chip-error" role="alert">{{ fn(attachment) }}</span>
              <WbTooltip
                v-if="attachment.status === 'error' &amp;&amp; (attachment.errorCode === 'NETWORK_ERROR' || attachment.errorCode === errorCode)"
                :text="t('workbenchComposer.retryAttachment', { name: attachment.name })"
                side="top"
              >
                <button
                  type="button"
                  class="wb-composer__mini"
                  :aria-label="t('workbenchComposer.retryAttachment', { name: attachment.name })"
                  @click="emit('retryAttachment', attachment.localId)"
                >
                  <RotateCwIcon :size="12" :stroke-width="1.75" />
                </button>
              </WbTooltip>
              <WbTooltip v-if="pastedText(attachment.name) !== null" :text="t('wbCompose.paste.insert')" side="top">
                <button
                  type="button"
                  class="wb-composer__mini"
                  :disabled="disabled3"
                  :aria-label="t('wbCompose.paste.insert')"
                  data-testid="workbench-paste-insert"
                  @click="insertPasted(attachment)"
                >
                  <AlignLeftIcon :size="12" :stroke-width="1.75" />
                </button>
              </WbTooltip>
              <WbTooltip :text="t('workbenchComposer.removeAttachment', { name: attachment.name })" side="top">
                <button
                  type="button"
                  class="wb-composer__mini"
                  :disabled="disabled3"
                  :aria-label="t('workbenchComposer.removeAttachment', { name: attachment.name })"
                  @click="emit('removeAttachment', attachment.localId)"
                >
                  <XIcon :size="12" :stroke-width="1.75" />
                </button>
              </WbTooltip>
            </span>
          </template>
        </TransitionGroup>
        <textarea
          ref_key="textarea"
          ref="textarea"
          :value="modelValue"
          :class="{ 'has-fade-top': hasFadeTop, 'has-fade-bottom': hasFadeBottom }"
          rows="1"
          role="combobox"
          aria-autocomplete="list"
          :aria-expanded="computedValue7 ? 'true' : 'false'"
          :aria-controls="ariaControls2"
          :aria-activedescendant="ariaActivedescendant"
          :placeholder="visible ? '' : placeholder ?? t(running ? 'workbenchComposer.runningPlaceholder' : 'workbenchComposer.placeholder')"
          :disabled="disabled3"
          :aria-label="t('workbenchComposer.inputLabel')"
          data-testid="workbench-composer-input"
          @input="handleInput"
          @scroll="handleScroll"
          @keydown="handleKeydown"
          @click="handleClick"
          @paste="handlePaste"
          @compositionstart="state8 = true"
          @compositionend="handleCompositionend"
        ></textarea>
        <WorkbenchSuggestion
          class="wb-composer__ghost"
          :text="suggestion"
          :visible="visible"
          data-testid="workbench-suggestion"
        />
        <WorkbenchSlashMenu
          ref_key="completionMenu"
          ref="completionMenu"
          :open="open3"
          :mode="mode"
          :commands="wordCommands.length ? wordCommands : commands"
          :mentions="mentions"
          :query="mode === 'mention' ? state6 ?? '' : computedValue4 ?? slashWord?.query ?? ''"
          :loading="mode === 'mention' &amp;&amp; mentionLoading"
          @select="handleSelect"
          @select-mention="handleSelectMention"
          @close="state7 = true"
        />
      </div>
      <div class="wb-composer__right">
        <div v-if="$slots.voice" class="wb-composer__voice-slot">
          <slot name="voice" :input="textarea" :disabled="disabled3" />
        </div>
        <WbTooltip v-if="running && computedValue3" :text="t('wbCompose.steer')" shortcut="Enter" side="top">
          <button
            type="button"
            class="wb-composer__send"
            :class="{ 'is-ready': isReady, 'is-sending': sending }"
            :aria-label="t('wbCompose.steer')"
            :disabled="!isReady"
            data-testid="workbench-composer-steer"
            @click="fn8('steer')"
          >
            <WbSpinner v-if="sending" :size="15" />
            <ArrowUpIcon v-else :size="17" :stroke-width="2" />
          </button>
        </WbTooltip>
        <div class="wb-composer__action-slot">
          <Transition name="wb-send-swap" mode="out-in">
            <span v-if="running" key="stop" class="wb-composer__swap-wrap">
              <WbTooltip :text="t('workbenchComposer.stop')" shortcut="Esc" side="top">
                <button
                  type="button"
                  class="wb-composer__stop"
                  :aria-label="t('workbenchComposer.stop')"
                  :disabled="disabled3"
                  data-testid="workbench-composer-stop"
                  @click="emit('interrupt')"
                >
                  <span aria-hidden="true" />
                </button>
              </WbTooltip>
            </span>
            <span v-else key="send" class="wb-composer__swap-wrap">
              <WbTooltip :text="text" side="top">
                <button
                  type="button"
                  class="wb-composer__send"
                  :class="{ 'is-ready': isReady, 'is-sending': sending }"
                  :aria-label="t('workbenchComposer.send')"
                  :aria-busy="sending ? 'true' : undefined"
                  :disabled="!isReady"
                  data-testid="workbench-composer-send"
                  @click="fn8('send')"
                >
                  <WbSpinner v-if="sending" :size="15" />
                  <ArrowUpIcon v-else :size="17" :stroke-width="2" />
                </button>
              </WbTooltip>
            </span>
          </Transition>
        </div>
      </div>
    </div>
    <p v-if="error" class="wb-composer__error" role="alert">{{ error }}</p>
    <div class="wb-composer__row" :class="{ 'is-compact': compactControls }">
      <div v-if="$slots['bottom-left']" class="wb-composer__bottom-left">
        <slot name="bottom-left" />
      </div>
      <div class="wb-composer__pickers">
        <WorkbenchModelPicker
          ref_key="modelPicker"
          ref="modelPicker"
          :models="models"
          :channels="channels"
          :model-value="model"
          :effort-value="effort"
          :model-loading="modelLoading"
          :refresh-catalog="refreshCatalog"
          :unresolved-model-label="models.length ? t('workbenchSession.chooseModel') : t('workbenchPerm.noModelsShort')"
          :fallback-efforts="fallbackEfforts"
          :pending-model="pendingModel"
          :pending-effort="pendingEffort"
          :disabled="disabled3"
          :error="modelError"
          :compact="compactControls"
          @set-model="emit('setModel', $event)"
          :ultracode="ultracode"
          @set-effort="emit('setEffort', $event)"
          @set-ultracode="emit('setUltracode', $event)"
        />
        <PermissionModeMenu
          ref_key="permissionMenu"
          ref="permissionMenu"
          :model-value="permissionMode"
          :available-modes="availableModes"
          :allow-bypass="allowBypass"
          :policy-disabled-modes="policyDisabledModes"
          :unavailable-reasons="unavailableReasons"
          :pending="pendingPermission"
          :disabled="disabled3"
          :attention-required="attentionRequired"
          @set-permission-mode="emit('setPermissionMode', $event)"
          @open-bypass-settings="emit('openBypassSettings')"
        />
      </div>
      <slot v-if="$slots.context" name="context" :running="running" />
      <WbContextRing
        v-else-if="showContextRing"
        class="wb-composer__ring"
        :percent="percent"
        :running="running"
        compact=""
        :label="label"
        :aria-disabled="percent === null || archived || !contextDetailsAvailable"
        data-testid="workbench-context-ring"
        @click="$event => percent !== null &amp;&amp; !archived &amp;&amp; contextDetailsAvailable &amp;&amp; emit('contextDetails')"
      />
    </div>
  </section>
</template>

<style>
.wb-composer__hint {
  align-items: center;
  border: 1px solid var(--wb-warning-border);
  border-radius: var(--wb-radius-md);
  display: flex;
  gap: 6px;
  line-height: 1.4;
  margin: 0 6px;
  padding: 6px 10px;
}

.wb-composer__hint,
.wb-composer__queue-badge {
  background: var(--wb-warning-bg);
  color: var(--wb-warning-fg);
  font-size: var(--wb-text-xs);
}

.wb-composer__queue-badge {
  border-radius: var(--wb-radius-pill);
  flex-shrink: 0;
  font-weight: 500;
  padding: 1px 6px;
  white-space: nowrap;
}

.wb-composer__queue-att {
  align-items: center;
  color: var(--wb-fg-3);
  display: inline-flex;
  flex-shrink: 0;
  font-size: var(--wb-text-xs);
  font-variant-numeric: tabular-nums;
  gap: 3px;
}

.wb-composer__queue {
  display: grid;
  gap: 4px;
  padding: 0 6px;
}

.wb-composer__collab-bar {
  align-items: center;
  display: flex;
  min-width: 0;
  padding: 0 2px;
}

.wb-composer__queue-row {
  align-items: center;
  background: var(--wb-bg-subtle);
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-md);
  color: var(--wb-fg-2);
  display: flex;
  font-size: var(--wb-text-xs);
  gap: 6px;
  min-height: var(--wb-h-sm);
  min-width: 0;
  padding: 3px 8px;
}

.wb-composer__queue-mark {
  color: var(--wb-fg-3);
  flex-shrink: 0;
}

.wb-composer__queue-held {
  color: var(--wb-fg-2);
  font-size: var(--wb-text-xs);
  line-height: 1.4;
  margin: 0;
  padding: 0 2px;
}

.wb-composer__queue-grip {
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-sm);
  color: var(--wb-fg-3);
  cursor: grab;
  display: grid;
  flex-shrink: 0;
  height: var(--wb-h-xs);
  margin: 0 -2px 0 -4px;
  outline: none;
  padding: 0;
  place-items: center;
  touch-action: none;
  width: 18px;
}

.wb-composer__queue-grip:hover:not(:disabled) {
  color: var(--wb-fg-0);
}

.wb-composer__queue-grip:focus-visible {
  box-shadow: var(--wb-ring);
}

.wb-composer__queue-row.is-dragged {
  border-color: var(--wb-border-hover);
  color: var(--wb-fg-0);
}

.wb-composer__queue-row.is-dragged .wb-composer__queue-grip {
  cursor: grabbing;
}

.wb-composer__queue-text {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-composer__queue-row textarea {
  background: var(--wb-bg-surface);
  border: 1px solid var(--wb-border-control);
  border-radius: var(--wb-radius-sm);
  color: var(--wb-fg-0);
  flex: 1;
  font: inherit;
  min-width: 0;
  outline: none;
  padding: 3px 6px;
  resize: vertical;
}

.wb-composer__queue-row textarea:focus-visible {
  border-color: var(--wb-ring-border);
  box-shadow: var(--wb-ring-soft);
}

.wb-composer__mini {
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-sm);
  color: var(--wb-fg-2);
  cursor: pointer;
  display: grid;
  flex-shrink: 0;
  height: var(--wb-h-xs);
  outline: none;
  padding: 0;
  place-items: center;
  transition: background-color var(--wb-dur-fast) var(--wb-ease-out),color var(--wb-dur-fast) var(--wb-ease-out);
  width: var(--wb-h-xs);
}

.wb-composer__mini:hover:not(:disabled) {
  background: var(--wb-bg-hover);
  color: var(--wb-fg-0);
}

.wb-composer__mini:focus-visible {
  box-shadow: var(--wb-ring);
}

.wb-composer__mini:disabled {
  cursor: not-allowed;
  opacity: var(--wb-disabled-opacity);
}

/* The pet stands in a column of its own, beside the box and the row below it. */
.wb-composer.has-pet {
  column-gap: 0;
  grid-template-columns: minmax(0,1fr) auto;
}

.wb-composer.has-pet > * {
  grid-column: 1;
}

.wb-composer.has-pet > .wb-pet {
  grid-column: 2;
  grid-row: 1;
}

/* On the start page nothing is above the box: the pet stands on its upper edge. */
.wb-draft__composer > .wb-composer.has-pet:first-child {
  grid-template-columns: minmax(0,1fr);
}

.wb-draft__composer > .wb-composer.has-pet:first-child > .wb-pet {
  grid-column: 1;
  justify-self: end;
  margin-right: 14px;
  position: relative;
  /* the gap between the rows */
  top: 6px;
}

.wb-composer__box {
  align-items: end;
  background: var(--wb-bg-surface);
  background-clip: padding-box;
  border: 1px solid var(--wb-border-control);
  border-radius: var(--wb-radius-xl);
  box-shadow: var(--wb-shadow-sm);
  display: grid;
  cursor: text;
  gap: 6px 4px;
  grid-template-areas: "edit edit edit" "left . right";
  grid-template-columns: auto minmax(0,1fr) auto;
  padding: 10px 10px 8px;
  position: relative;
  transition: border-color var(--wb-dur-fast) var(--wb-ease-out),box-shadow var(--wb-dur-fast) var(--wb-ease-out);
}

.wb-composer__box:before {
  border-radius: calc(var(--wb-radius-xl) - 1px);
  box-shadow: var(--wb-rim);
  content: "";
  inset: 0;
  pointer-events: none;
  position: absolute;
}

:root[data-theme=dark] .wb-composer__box,
[data-theme=dark] .wb-composer__box {
  background-clip: border-box;
}

.wb-composer__box:hover {
  border-color: var(--wb-border-hover);
}

.wb-composer__box:focus-within {
  border-color: var(--wb-border-hover);
  box-shadow: 0 0 0 2px color-mix(in srgb,var(--wb-fg-0) 6%,transparent),var(--wb-shadow-sm);
}

:root[data-theme=dark] .wb-composer__box:focus-within,
[data-theme=dark] .wb-composer__box:focus-within {
  box-shadow: 0 0 0 2px color-mix(in srgb,var(--wb-fg-0) 10%,transparent),var(--wb-shadow-sm);
}

.wb-composer__box:has(textarea:focus-visible) {
  border-color: var(--wb-ring-border);
  box-shadow: var(--wb-ring-soft);
}

.wb-composer__box:has(textarea:focus-visible):before {
  box-shadow: none;
}

.wb-composer__right {
  grid-area: right;
}

.wb-composer__left {
  grid-area: left;
}

.wb-composer__left,
.wb-composer__right {
  align-items: center;
  cursor: default;
  display: flex;
  gap: 4px;
  justify-content: center;
  min-height: 36px;
  position: relative;
}

.wb-composer__pop-anchor {
  inset: 0;
  pointer-events: none;
  position: absolute;
}

.wb-composer__icon {
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-pill);
  color: var(--wb-fg-1);
  cursor: pointer;
  display: grid;
  height: var(--wb-h-md);
  outline: none;
  padding: 0;
  place-items: center;
  transition: background-color var(--wb-dur-fast) var(--wb-ease-out),color var(--wb-dur-fast) var(--wb-ease-out);
  width: var(--wb-h-md);
}

.wb-composer__icon:hover:not(:disabled),
.wb-composer__icon[aria-expanded=true] {
  background: var(--wb-bg-hover);
  color: var(--wb-fg-0);
}

.wb-composer__icon:focus-visible {
  box-shadow: var(--wb-ring);
}

.wb-composer__icon:disabled {
  cursor: not-allowed;
  opacity: var(--wb-disabled-opacity);
}

.wb-composer__file {
  display: none;
}

.wb-composer__edit {
  display: grid;
  gap: 6px;
  grid-area: edit;
  min-width: 0;
  padding: 0 6px;
  position: relative;
}

.wb-composer__edit textarea {
  background: transparent;
  border: 0;
  color: var(--wb-fg-0);
  display: block;
  font-family: var(--wb-font-message,var(--font-body,system-ui,sans-serif));
  font-size: var(--wb-font-message-size,var(--wb-text-chat));
  font-weight: var(--wb-font-message-weight,400);
  line-height: 1.55;
  max-height: min(var(--wb-composer-max-h,320px),50vh);
  min-height: 62px;
  outline: 0;
  overflow-y: hidden;
  padding: 6px 2px;
  resize: none;
  transition: height .18s var(--wb-ease-out);
  width: 100%;
}

.wb-composer__edit textarea::-moz-placeholder {
  color: var(--wb-fg-placeholder);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-composer__edit textarea::placeholder {
  color: var(--wb-fg-placeholder);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-composer__edit textarea:disabled {
  cursor: not-allowed;
}

.wb-composer__chips {
  align-items: flex-end;
  display: flex;
  gap: 8px;
  max-width: 100%;
  overflow-x: auto;
  padding-top: 2px;
}

.wb-composer__erefs {
  padding-top: 2px;
}

.wb-composer__ghost {
  left: 8px;
  position: absolute;
  right: 6px;
  top: 6px;
}

.wb-composer__thumb {
  background: var(--wb-bg-subtle);
  border: 1px solid var(--wb-border-control);
  border-radius: var(--wb-radius-md);
  flex-shrink: 0;
  height: 64px;
  overflow: hidden;
  position: relative;
  width: 64px;
}

.wb-composer__thumb.is-error {
  border-color: var(--wb-danger);
}

.wb-composer__thumb-img {
  display: block;
  height: 100%;
  -o-object-fit: cover;
  object-fit: cover;
  width: 100%;
}

.wb-composer__thumb-placeholder {
  align-items: center;
  color: var(--wb-fg-2);
  display: flex;
  font-size: var(--wb-text-xs);
  height: 100%;
  justify-content: center;
  overflow: hidden;
  padding: 6px;
  text-align: center;
  text-overflow: ellipsis;
  width: 100%;
  word-break: break-all;
}

.wb-composer__thumb-overlay {
  align-items: center;
  background: var(--wb-scrim);
  color: var(--wb-primary-fg);
  display: flex;
  gap: 4px;
  inset: 0;
  justify-content: center;
  padding: 4px;
  position: absolute;
}

.wb-composer__thumb-overlay.is-error {
  background: color-mix(in srgb,var(--wb-danger-solid) 32%,var(--wb-scrim));
}

.wb-composer__thumb-err-badge {
  background: var(--wb-danger-solid);
  border-radius: var(--wb-radius-pill);
  color: #fff;
  display: grid;
  height: 20px;
  left: 3px;
  place-items: center;
  position: absolute;
  top: 3px;
  width: 20px;
}

.wb-composer__thumb-retry {
  background: var(--wb-bg-tooltip);
  border: 0;
  border-radius: var(--wb-radius-pill);
  color: var(--wb-fg-tooltip);
  cursor: pointer;
  display: grid;
  height: 24px;
  outline: none;
  padding: 0;
  place-items: center;
  width: 24px;
}

.wb-composer__thumb-remove:focus-visible,
.wb-composer__thumb-retry:focus-visible {
  box-shadow: var(--wb-ring);
}

.wb-composer__thumb-remove {
  background: var(--wb-bg-tooltip);
  border: 0;
  border-radius: var(--wb-radius-pill);
  color: var(--wb-fg-tooltip);
  cursor: pointer;
  display: grid;
  height: 20px;
  outline: none;
  padding: 0;
  place-items: center;
  position: absolute;
  right: 3px;
  top: 3px;
  transition: opacity var(--wb-dur-fast) var(--wb-ease-out);
  width: 20px;
  z-index: 1;
}

.wb-composer__thumb-remove:disabled {
  cursor: not-allowed;
  opacity: var(--wb-disabled-opacity);
}

.wb-composer__chip {
  align-items: center;
  background: var(--wb-bg-subtle);
  border: 1px solid var(--wb-border-control);
  border-radius: var(--wb-radius-sm);
  color: var(--wb-fg-1);
  display: inline-flex;
  flex-shrink: 0;
  font-size: var(--wb-text-xs);
  gap: 5px;
  max-width: 280px;
  padding: 3px 4px 3px 8px;
  white-space: nowrap;
}

.wb-composer__chip-state,
.wb-composer__chip.is-uploading {
  color: var(--wb-fg-3);
}

.wb-composer__chip.is-error {
  border-color: var(--wb-danger);
}

.wb-composer__chip-name {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
}

.wb-composer__chip-error {
  color: var(--wb-danger-fg);
}

.wb-composer__voice-slot {
  align-items: center;
  display: inline-flex;
}

.wb-composer__action-slot {
  display: grid;
  flex-shrink: 0;
  height: var(--wb-h-md);
  place-items: center;
  width: var(--wb-h-md);
}

.wb-composer__swap-wrap {
  align-items: center;
  display: inline-flex;
  justify-content: center;
}

.wb-composer__send,
.wb-composer__stop {
  border: 0;
  border-radius: var(--wb-radius-pill);
  cursor: pointer;
  display: grid;
  height: var(--wb-h-md);
  outline: none;
  padding: 0;
  place-items: center;
  width: var(--wb-h-md);
}

.wb-composer__send {
  background: var(--wb-bg-subtle);
  border: 1px solid var(--wb-border);
  color: var(--wb-fg-3);
  transition: background-color var(--wb-dur-fast) var(--wb-ease-out),border-color var(--wb-dur-fast) var(--wb-ease-out),color var(--wb-dur-fast) var(--wb-ease-out),transform 80ms var(--wb-ease-out),box-shadow var(--wb-dur-fast) var(--wb-ease-out);
}

.wb-composer__send.is-ready,
.wb-composer__send.is-sending {
  background: var(--wb-primary);
  border-color: var(--wb-primary);
  box-shadow: var(--wb-rim-primary),var(--wb-shadow-xs);
  color: var(--wb-primary-fg);
}

.wb-composer__send:hover:not(:disabled) {
  background: var(--wb-primary-hover);
}

.wb-composer__send:active:not(:disabled) {
  background: var(--wb-primary-press);
  transform: scale(.96);
}

.wb-composer__send:disabled:not(.is-sending) {
  cursor: not-allowed;
}

.wb-composer__more:focus-visible,
.wb-composer__send:focus-visible,
.wb-composer__stop:focus-visible {
  box-shadow: var(--wb-ring);
}

.wb-composer__stop {
  background: var(--wb-bg-hover);
  color: var(--wb-fg-0);
  transition: background-color var(--wb-dur-fast) var(--wb-ease-out);
}

.wb-composer__stop:hover:not(:disabled) {
  background: var(--wb-bg-active);
}

.wb-composer__stop span {
  background: var(--wb-primary);
  border-radius: 3px;
  height: 12px;
  width: 12px;
}

.wb-composer__stop:disabled {
  cursor: not-allowed;
  opacity: var(--wb-disabled-opacity);
}

.wb-send-swap-enter-active,
.wb-send-swap-leave-active {
  transition: opacity .12s var(--wb-ease-out),transform .12s var(--wb-ease-out);
}

.wb-send-swap-enter-from,
.wb-send-swap-leave-to {
  opacity: 0;
  transform: scale(.92);
}

.wb-chip-enter-active {
  transition: opacity .16s var(--wb-ease-out),transform .16s var(--wb-ease-out);
}

.wb-chip-leave-active {
  transition: opacity .14s var(--wb-ease-in-out),transform .14s var(--wb-ease-in-out);
}

.wb-chip-enter-from {
  opacity: 0;
  transform: translateY(6px);
}

.wb-chip-leave-to {
  opacity: 0;
  transform: scale(.92);
}

.wb-composer__add-menu {
  min-width: 268px;
}

.wb-composer__github-item .wb-menu-text {
  white-space: normal;
}

.wb-composer__menu-copy {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.wb-composer__menu-sub {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
  line-height: 1.35;
  white-space: normal;
}

.wb-composer__plugin-row {
  align-items: center;
  display: inline-flex;
  gap: 8px;
  min-width: 0;
}

.wb-composer__plugin-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-composer__status-dot {
  background: var(--wb-fg-3);
  border-radius: var(--wb-radius-pill);
  flex-shrink: 0;
  height: 7px;
  width: 7px;
}

.wb-composer__status-dot.is-connected {
  background: var(--wb-success);
}

.wb-composer__status-dot.is-failed {
  background: var(--wb-danger);
}

.wb-composer__subpopover {
  width: min(360px,calc(100vw - 24px));
}

.wb-composer__subpopover .wb-popover-viewport {
  display: grid;
  gap: 8px;
  padding: 10px 12px;
}

.wb-composer__subhead {
  align-items: center;
  display: flex;
  gap: 6px;
}

.wb-composer__subtitle {
  color: var(--wb-fg-0);
  font-size: var(--wb-text-sm);
  font-weight: 500;
}

.wb-composer__subrow {
  align-items: center;
  display: flex;
  gap: 6px;
}

.wb-composer__issue-search {
  width: 100%;
}

.wb-composer__issue-list {
  display: grid;
  gap: 2px;
  max-height: 220px;
  overflow-y: auto;
}

.wb-composer__issue-item {
  align-items: center;
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-sm);
  color: var(--wb-fg-1);
  cursor: pointer;
  display: flex;
  font-family: inherit;
  font-size: var(--wb-text-sm);
  gap: 8px;
  min-height: var(--wb-h-sm);
  min-width: 0;
  outline: none;
  padding: 5px 8px;
  text-align: left;
  transition: background-color var(--wb-dur-fast) var(--wb-ease-out);
  width: 100%;
}

.wb-composer__issue-item.is-active,
.wb-composer__issue-item:hover {
  background: var(--wb-bg-hover);
  color: var(--wb-fg-0);
}

.wb-composer__issue-num {
  color: var(--wb-fg-3);
  flex: 0 0 auto;
  font-size: var(--wb-text-xs);
  font-variant-numeric: tabular-nums;
}

.wb-composer__issue-title {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-composer__menu-note {
  align-items: center;
  color: var(--wb-fg-3);
  display: flex;
  font-size: var(--wb-text-xs);
  gap: 6px;
  margin: 4px 2px;
}

.wb-composer__menu-note.is-error {
  color: var(--wb-danger-fg);
}

.wb-composer__folders {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  padding-top: 2px;
}

.wb-composer__folder-chip {
  align-items: center;
  background: var(--wb-bg-subtle);
  border: 1px solid var(--wb-border-control);
  border-radius: var(--wb-radius-sm);
  color: var(--wb-fg-1);
  display: inline-flex;
  font-size: var(--wb-text-xs);
  gap: 5px;
  max-width: 260px;
  padding: 3px 4px 3px 8px;
  white-space: nowrap;
}

.wb-composer__folder-chip.is-fixed {
  padding-right: 8px;
}

.wb-composer__error {
  color: var(--wb-danger-fg);
  font-size: var(--wb-text-xs);
  margin: 0 6px;
}

.wb-composer__row {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 4px 8px;
  justify-content: flex-end;
  min-height: var(--wb-h-sm);
  padding: 0 10px 0 8px;
}

.wb-composer__bottom-left {
  flex-wrap: wrap;
  margin-right: auto;
}

.wb-composer__bottom-left,
.wb-composer__pickers {
  align-items: center;
  display: flex;
  gap: 8px;
  min-width: 0;
}

.wb-composer__pickers {
  justify-content: flex-end;
}

@container (max-width: 440px) {
  .wb-composer__row {
    flex-wrap: wrap;
    gap: 4px 6px;
    justify-content: flex-end;
    padding: 0 4px;
  }
  .wb-composer__pickers {
    flex-wrap: wrap;
    justify-content: flex-end;
  }
  .wb-composer__pickers,
  .wb-composer__pickers .wb-mp {
    gap: 4px;
    max-width: 100%;
  }
  .wb-composer__pickers .wb-inline-choice {
    font-size: var(--wb-text-xs);
    max-width: 150px;
    padding: 0 4px;
  }
  .wb-composer__pickers .wb-mp .wb-inline-choice {
    max-width: 100%;
  }
}

@container (max-width: 340px) {
  .wb-composer__pickers > .wb-inline-choice {
    max-width: 118px;
  }
}

html.lite .wb-chip-enter-active,
html.lite .wb-chip-leave-active,
html.lite .wb-composer__box,
html.lite .wb-composer__edit textarea,
html.lite .wb-composer__icon,
html.lite .wb-composer__mini,
html.lite .wb-composer__send,
html.lite .wb-composer__stop,
html.lite .wb-send-swap-enter-active,
html.lite .wb-send-swap-leave-active {
  animation: none !important;
  transition: none !important;
}

@media (prefers-reduced-motion:reduce) {
  .wb-chip-enter-active,
  .wb-chip-leave-active,
  .wb-composer__box,
  .wb-composer__edit textarea,
  .wb-composer__icon,
  .wb-composer__mini,
  .wb-composer__send,
  .wb-composer__stop,
  .wb-send-swap-enter-active,
  .wb-send-swap-leave-active {
    animation: none !important;
    transition: none !important;
  }
}
</style>
