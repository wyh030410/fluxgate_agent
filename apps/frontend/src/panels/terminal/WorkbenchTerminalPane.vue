<script lang="ts">
import { CheckIcon, CopyIcon, EllipsisVerticalIcon, EraserIcon, FolderOpenIcon, LockIcon, PencilIcon, PlusIcon, ShieldCheckIcon, UnlockIcon, XIcon } from "lucide-vue-next";
import { computed, nextTick, onBeforeUnmount, ref, shallowReactive, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { request } from "@/shared/lib/api.js";
import { useAnchoredToast } from "@/shared/lib/anchoredToast.js";
import WbSpinner from "@/shared/WbSpinner.vue";
import WbButton from "@/shared/WbButton.vue";
import WbTooltip from "@/shared/WbTooltip.vue";
import WbAlert from "@/shared/WbAlert.vue";
import WbMenuItem from "@/shared/WbMenuItem.vue";
import WbMenuCheckboxItem from "@/shared/WbMenuCheckboxItem.vue";
import WbMenu from "@/shared/WbMenu.vue";
import PaneEmpty from "@/workbench/PaneEmpty.vue";
import WbPopover from "@/shared/WbPopover.vue";
import { fn_vn } from "@/ssh/lib/provisionApi.js";
import WbContextMenu from "@/ui/context-menu/WbContextMenu.vue";
import { fn_An, fn_In, fn_Pn } from "@/panels/terminal/lib/terminalSocket.js";
import { offerPaneStatus } from "@/workbench/lib/paneStatus.js";
import { offerPaneTabs } from "@/workbench/lib/paneTabs.js";
import WorkbenchTerminalView from "@/panels/terminal/WorkbenchTerminalView.vue";

const maxlength = 40;
const const_Th = 8;
const workbenchTerminalPath = '/workbench/terminal';
function fn_Oh(arg) {
  const value = encodeURIComponent;
  return {
    session: arg2 => arg('GET', `${workbenchTerminalPath}/sessions/${value(arg2)}`),
    create: async (arg2, cols, rows) => {
      const value2 = {};
      return cols !== undefined && rows !== undefined && fn_Pn(cols, rows) && Object.assign(value2, {
        cols,
        rows
      }), (await arg('POST', `${workbenchTerminalPath}/sessions/${value(arg2)}/terminals`, value2)).terminal;
    },
    ticket: arg2 => arg('POST', `${workbenchTerminalPath}/terminals/${value(arg2)}/ticket`, {}),
    rename: async (arg2, name) => (await arg('POST', `${workbenchTerminalPath}/terminals/${value(arg2)}/rename`, {
      name
    })).terminal,
    close: arg2 => arg('POST', `${workbenchTerminalPath}/terminals/${value(arg2)}/close`, {})
  };
}
function fn_workbenchTerminalTab(arg, arg2) {
  return arg.name ?? arg2('workbench.terminal.tab', {
    n: arg.index
  });
}
function fn_Wh(arg) {
  switch (arg) {
    case 'open':
      return 'running';
    case 'idle':
    case 'connecting':
      return 'connecting';
    case 'exited':
      return 'exited';
    case 'closed':
      return 'closed';
    default:
      return 'disconnected';
  }
}
</script>

<script setup lang="ts">
const props = defineProps({
  sessionId: {},
  archived: {
    type: Boolean,
    default: false
  },
  visible: {
    type: Boolean,
    default: true
  },
  autoCreate: {
    type: Boolean,
    default: true
  },
  embedded: {
    type: Boolean,
    default: false
  },
  toolsTarget: {
    default: null
  }
});
const {
  t,
  te
} = useI18n();
const anchoredToast = useAnchoredToast();
const api = fn_Oh(request);
const state = ref([]);
const terminalId = ref(null);
const environment = ref(null);
const maxTerminals = ref(const_Th);
const state2 = ref(false);
const state3 = ref(false);
const title = ref(null);
const description = ref(null);
const loading = ref(false);
const value = shallowReactive(new Set());
const ariaExpanded = ref(false);
const ariaPressed = ref(false);
const state4 = ref(false);
const state5 = ref(null);
const name = ref('');
const renameInput = ref(null);
const cwdBtnRef = ref(null);
const copyBtnRef = ref(null);
const overflowWrapRef = ref(null);
const ctxMenuRef = ref(null);
const state6 = ref('');
const map2 = new Map();
let value2 = null;
let count = 0;
const computedValue = computed(() => state.value.find(item => item.info.terminalId === terminalId.value) ?? null);
const computedValue2 = computed(() => state.value.length >= maxTerminals.value);
const computedValue3 = computed(() => props.archived || state2.value);
const computedValue4 = computed(() => !!(environment.value || computedValue.value));
const computedValue5 = computed(() => {
  const cwd = environment.value?.cwd ?? '',
    value3 = cwd.split(/[\\/]/).filter(Boolean);
  return value3.length ? value3[value3.length - 1] : cwd;
});
const computedValue6 = computed(() => {
  const list = ['engine_credential', 'engine_setting', 'removed'],
    value3 = environment.value?.protected ?? [];
  return list.map(reason => ({
    reason,
    names: value3.filter(item => item.reason === reason).map(item => item.name)
  })).filter(item => item.names.length > 0);
});
const items = computed(() => [{
  kind: 'item',
  id: 'rename',
  label: t('workbench.terminal.rename'),
  icon: PencilIcon
}, {
  kind: 'separator',
  id: 'sep-close'
}, {
  kind: 'item',
  id: 'close',
  label: t('workbench.terminal.close'),
  icon: XIcon,
  variant: 'destructive'
}]);
function fn(arg) {
  return fn_workbenchTerminalTab(arg.info, t);
}
function fn2(arg) {
  const value3 = fn_In(arg);
  return value3 === 'terminal_limit' ? t('workbench.terminal.limit', {
    n: maxTerminals.value
  }) : value3 === 'folder_missing' || value3 === 'SESSION_LOAD_FAILED' ? t('workbench.terminal.error.folderMissing') : value3 === 'terminal_unavailable' || value3 === 'terminal_spawn_failed' ? t('workbench.terminal.error.unavailable') : value3 === 'SESSION_ARCHIVED' ? t('workbench.terminal.archived') : fn_vn(value3, t, te) ?? t('workbench.terminal.error.generic');
}
function fn3(arg, arg2) {
  if (arg2) {
    map2.set(arg, arg2);
  } else {
    map2.delete(arg);
  }
}
function fn4() {
  return terminalId.value ? map2.get(terminalId.value) ?? null : null;
}
async function handleClick() {
  const value3 = ++count;
  state3.value = true;
  title.value = null;
  try {
    const value4 = await api.session(props.sessionId);
    if (value3 !== count) return;
    environment.value = value4.environment;
    maxTerminals.value = value4.maxTerminals;
    state2.value = value4.archived === true;
    state.value = value4.terminals.map(info => ({
      info,
      state: 'idle'
    }));
    if (!state.value.some(item => item.info.terminalId === terminalId.value)) {
      terminalId.value = state.value[0]?.info.terminalId ?? null;
    }
    state3.value = false;
    if (!state.value.length && props.autoCreate && !computedValue3.value && props.visible) {
      await handleClick2();
    }
  } catch (error) {
    if (value3 !== count) return;
    state3.value = false;
    title.value = fn2(error);
  }
}
async function handleClick2() {
  if (!(loading.value || computedValue3.value || computedValue2.value)) {
    loading.value = true;
    description.value = null;
    try {
      const info = await api.create(props.sessionId);
      state.value.push({
        info,
        state: 'idle'
      });
      terminalId.value = info.terminalId;
      await nextTick();
      map2.get(info.terminalId)?.setScrollLock(ariaPressed.value);
    } catch (error) {
      description.value = fn2(error);
    } finally {
      loading.value = false;
    }
  }
}
function fn5(value3) {
  terminalId.value = value3;
  nextTick(() => map2.get(value3)?.focus());
}
function fn6(arg, arg2) {
  if (arg.button === 1 && !value.has(arg2)) {
    arg.preventDefault();
    fn7(arg2);
  }
}
function handleKeydown(arg) {
  if (state5.value || !state.value.length) return;
  const index = state.value.findIndex(item => item.info.terminalId === terminalId.value);
  let value3 = -1;
  if (arg.key === 'ArrowRight' ? value3 = (index + 1) % state.value.length : arg.key === 'ArrowLeft' ? value3 = (index - 1 + state.value.length) % state.value.length : arg.key === 'Home' ? value3 = 0 : arg.key === 'End' && (value3 = state.value.length - 1), value3 < 0) return;
  arg.preventDefault();
  const value4 = state.value[value3];
  if (value4) {
    terminalId.value = value4.info.terminalId;
    nextTick(() => {
      document.querySelector(`[data-terminal-tab="${value4.info.terminalId}"]`)?.focus();
    });
  }
}
async function fn7(arg) {
  if (!value.has(arg)) {
    value.add(arg);
    description.value = null;
    try {
      await api.close(arg);
    } catch (error) {
      if (!fn_An(error)) {
        description.value = fn2(error);
        value.delete(arg);
        return;
      }
    }
    value.delete(arg);
    fn8(arg);
  }
}
function fn8(arg) {
  const index = state.value.findIndex(item => item.info.terminalId === arg);
  if (!(index < 0)) {
    state.value.splice(index, 1);
    if (terminalId.value === arg) {
      terminalId.value = state.value[Math.min(index, state.value.length - 1)]?.info.terminalId ?? null;
    }
  }
}
function fn9(arg, arg2) {
  const value3 = state.value.find(item => item.info.terminalId === arg);
  if (value3) {
    value3.state = arg2.state;
    if (arg2.state === 'exited') {
      value3.info = {
        ...value3.info,
        state: 'exited',
        exitCode: arg2.exitCode
      };
    }
  }
}
function fn10(arg, value3) {
  state6.value = value3;
  ctxMenuRef.value?.openAt(arg.clientX, arg.clientY, arg.currentTarget);
}
function handleSelect(arg) {
  if (arg === 'rename') {
    fn11(state6.value);
  } else {
    if (arg === 'close') {
      fn7(state6.value);
    }
  }
}
function fn11(value3) {
  const value4 = state.value.find(item => item.info.terminalId === value3);
  if (value4) {
    state5.value = value3;
    name.value = value4.info.name ?? '';
    nextTick(() => {
      const value5 = Array.isArray(renameInput.value) ? renameInput.value[0] : renameInput.value;
      value5?.focus();
      value5?.select();
    });
  }
}
async function handleBlur() {
  const value3 = state5.value;
  if (!value3) return;
  state5.value = null;
  const value4 = state.value.find(item => item.info.terminalId === value3);
  if (!value4) return;
  const value5 = name.value.trim() || null;
  if (value5 !== value4.info.name) try {
    const value6 = await api.rename(value3, value5);
    value4.info = {
      ...value4.info,
      name: value6.name
    };
  } catch (error) {
    description.value = fn2(error);
  }
}
async function fn12(arg) {
  try {
    return await navigator.clipboard?.writeText(arg), true;
  } catch {
    return false;
  }
}
async function handleClick3() {
  if (environment.value?.cwd && (await fn12(environment.value.cwd))) {
    anchoredToast.show(cwdBtnRef.value, t('workbench.terminal.copied'));
  }
}
async function handleSelect2() {
  if (environment.value?.cwd && (await fn12(environment.value.cwd))) {
    anchoredToast.show(overflowWrapRef.value, t('workbench.terminal.copied'));
  }
}
function handleSelect3() {
  nextTick(() => {
    ariaExpanded.value = true;
  });
}
async function handleClick4() {
  const value3 = fn4();
  if (value3) {
    if (await fn12(value3.text())) {
      anchoredToast.show(copyBtnRef.value?.offsetParent ? copyBtnRef.value : overflowWrapRef.value, t('workbench.terminal.copied'));
    }
    state4.value = true;
    if (value2) {
      clearTimeout(value2);
    }
    value2 = setTimeout(() => {
      state4.value = false;
    }, 1500);
  }
}
function handleUpdateModelValue() {
  ariaPressed.value = !ariaPressed.value;
  for (const item of map2.values()) {
    item.setScrollLock(ariaPressed.value);
  }
}
// The last line of the open terminal, for the card while the panel is minimised.
let withdrawStatus = null;
let withdrawNew = null;
watch(() => props.sessionId, () => {
  withdrawStatus?.();
  withdrawNew?.();
  // "New terminal" in the row of the panels; the terminals themselves are tabs of this panel.
  withdrawNew = offerPaneTabs(props.sessionId, 'terminal', {
    create: handleClick2,
    blocked: () => computedValue3.value ? t('workbench.terminal.archived') : computedValue2.value ? t('workbench.terminal.limit', { n: maxTerminals.value }) : null
  });
  withdrawStatus = offerPaneStatus(props.sessionId, 'terminal', () => fn4()?.lastLine() ?? '');
  state.value = [];
  terminalId.value = null;
  environment.value = null;
  state2.value = false;
  handleClick();
}, {
  immediate: true
});
watch(() => props.visible, arg => {
  if (arg && !state.value.length && !state3.value && !title.value && props.autoCreate && !computedValue3.value) {
    handleClick2();
  }
});
watch(() => props.archived, arg => {
  if (arg) {
    ariaExpanded.value = false;
  }
});
onBeforeUnmount(() => {
  withdrawStatus?.();
  withdrawNew?.();
  if (value2) {
    clearTimeout(value2);
  }
  count++;
});
</script>

<template>
  <section
    class="wbt-pane"
    :class="{ 'is-embedded': embedded }"
    :aria-label="t('workbench.terminal.title')"
    data-testid="workbench-terminal-pane"
  >
    <Teleport defer="" :to="toolsTarget || 'body'" :disabled="!embedded || !toolsTarget">
      <header class="wbt-head" :class="{ 'is-embedded': embedded }" data-pane-tools-of="terminal">
        <div
          class="wbt-tabs"
          role="tablist"
          :aria-label="t('workbench.terminal.title')"
          @keydown="handleKeydown"
        >
          <div
            v-for="item in state"
            :key="item.info.terminalId"
            class="wbt-tab"
            :class="{ 'is-active': item.info.terminalId === terminalId }"
            data-testid="workbench-terminal-tab"
            @contextmenu.prevent="fn10($event, item.info.terminalId)"
          >
            <input
              v-if="state5 === item.info.terminalId"
              ref_key="renameInput"
              ref="renameInput"
              v-model="name"
              class="wbt-rename"
              :aria-label="t('workbench.terminal.rename')"
              :maxlength="maxlength"
              @keydown.enter.prevent="handleBlur"
              v-on:keydown.esc.prevent.stop="state5 = null"
              @blur="handleBlur"
            >
            <WbTooltip v-else :text="fn(item)" side="bottom">
              <button
                type="button"
                role="tab"
                class="wbt-tab-btn"
                :data-terminal-tab="item.info.terminalId"
                :aria-selected="item.info.terminalId === terminalId"
                :tabindex="item.info.terminalId === terminalId ? 0 : -1"
                @click="fn5(item.info.terminalId)"
                @auxclick="fn6($event, item.info.terminalId)"
                @dblclick="fn11(item.info.terminalId)"
              >
                <span class="wbt-dot" :class="`is-${fn_Wh(item.state)}`" aria-hidden="true" />
                <span class="wbt-tab-label">{{ fn(item) }}</span>
              </button>
            </WbTooltip>
            <WbTooltip :text="t('workbench.terminal.close')" side="bottom">
              <button
                type="button"
                class="wbt-icon wbt-tab-close"
                tabindex="-1"
                :aria-label="t('workbench.terminal.close')"
                :disabled="value.has(item.info.terminalId)"
                @click="fn7(item.info.terminalId)"
              >
                <XIcon :size="14" :stroke-width="1.75" aria-hidden="true" />
              </button>
            </WbTooltip>
          </div>
        </div>
        <WbTooltip
          v-if="!computedValue3"
          :text="computedValue2 ? t('workbench.terminal.limit', { n: maxTerminals }) : t('workbench.terminal.new')"
          side="bottom"
        >
          <span class="wbt-tip-wrap">
            <button
              type="button"
              class="wbt-icon"
              data-testid="workbench-terminal-new"
              :aria-label="t('workbench.terminal.new')"
              :disabled="computedValue2 || loading || !!title"
              @click="handleClick2"
            >
              <PlusIcon :size="18" :stroke-width="1.75" aria-hidden="true" />
            </button>
          </span>
        </WbTooltip>
        <div class="wbt-tools">
          <WbTooltip
            v-if="environment"
            :text="`${t('workbench.terminal.cwd')}: ${environment.cwd}`"
            side="bottom"
          >
            <button
              ref_key="cwdBtnRef"
              ref="cwdBtnRef"
              type="button"
              class="wbt-cwd wbt-wide-only"
              :aria-label="`${t('workbench.terminal.copyCwd')}: ${environment.cwd}`"
              @click="handleClick3"
            >{{ computedValue5 }}</button>
          </WbTooltip>
          <WbPopover
            v-if="environment &amp;&amp; environment.protected.length"
            v-model:open="ariaExpanded"
            side="bottom"
            align="end"
            :aria-label="t('workbench.terminal.protected.title')"
            content-class="wbt-protected-popover"
            data-testid="workbench-terminal-protected-popover"
          >
            <div class="wbt-pop-content">
              <div class="wbt-pop-title">{{ t('workbench.terminal.protected.title') }}</div>
              <p class="wbt-pop-hint">{{ t('workbench.terminal.protected.hint') }}</p>
              <template v-for="item in computedValue6" :key="item.reason">
                <div class="wbt-pop-group">{{ t(`workbench.terminal.protected.${item.reason}`) }}</div>
                <ul class="wbt-pop-list">
                  <li v-for="name2 in item.names" :key="name2">
                    <code>{{ name2 }}</code>
                  </li>
                </ul>
              </template>
            </div>
            <template #trigger>
              <span class="wbt-protected-anchor">
                <WbTooltip :text="t('workbench.terminal.protected.title')" side="bottom">
                  <button
                    type="button"
                    class="wbt-icon"
                    data-testid="workbench-terminal-protected"
                    :aria-label="t('workbench.terminal.protected.title')"
                    :aria-expanded="ariaExpanded"
                  >
                    <ShieldCheckIcon :size="18" :stroke-width="1.75" aria-hidden="true" />
                  </button>
                </WbTooltip>
              </span>
            </template>
          </WbPopover>
          <template v-if="computedValue">
            <WbTooltip :text="t('workbench.terminal.clear')" side="bottom">
              <button
                type="button"
                class="wbt-icon wbt-wide-only"
                :aria-label="t('workbench.terminal.clear')"
                @click="fn4()?.clear()"
              >
                <EraserIcon :size="18" :stroke-width="1.75" aria-hidden="true" />
              </button>
            </WbTooltip>
            <WbTooltip
              :text="state4 ? t('workbench.terminal.copied') : t('workbench.terminal.copy')"
              side="bottom"
            >
              <button
                ref_key="copyBtnRef"
                ref="copyBtnRef"
                type="button"
                class="wbt-icon wbt-wide-only"
                :aria-label="t('workbench.terminal.copy')"
                @click="handleClick4"
              >
                <CheckIcon v-if="state4" :size="18" :stroke-width="1.75" aria-hidden="true" />
                <CopyIcon v-else :size="18" :stroke-width="1.75" aria-hidden="true" />
              </button>
            </WbTooltip>
            <WbTooltip :text="t('workbench.terminal.scrollLock')" side="bottom">
              <button
                type="button"
                class="wbt-icon wbt-lock wbt-wide-only"
                :class="{ 'is-on': ariaPressed }"
                :aria-pressed="ariaPressed"
                :aria-label="t('workbench.terminal.scrollLock')"
                @click="handleUpdateModelValue"
              >
                <LockIcon v-if="ariaPressed" :size="18" :stroke-width="1.75" aria-hidden="true" />
                <UnlockIcon v-else :size="18" :stroke-width="1.75" aria-hidden="true" />
              </button>
            </WbTooltip>
          </template>
          <span v-if="computedValue4" ref_key="overflowWrapRef" ref="overflowWrapRef" class="wbt-overflow-wrap">
            <WbTooltip :text="t('workbench.terminal.more')" side="bottom">
              <span class="wbt-menu-anchor">
                <WbMenu
                  side="bottom"
                  align="end"
                  :aria-label="t('workbench.terminal.more')"
                  data-testid="workbench-terminal-overflow"
                >
                  <WbMenuItem v-if="environment" @select="handleSelect2"><template #icon>
                      <FolderOpenIcon :size="15" :stroke-width="1.75" aria-hidden="true" />
                    </template> {{ t('workbench.terminal.copyCwd') }} ({{ computedValue5 }}) </WbMenuItem>
                  <WbMenuItem v-if="environment &amp;&amp; environment.protected.length" @select="handleSelect3"><template #icon>
                      <ShieldCheckIcon :size="15" :stroke-width="1.75" aria-hidden="true" />
                    </template> {{ t('workbench.terminal.protected.title') }}</WbMenuItem>
                  <WbMenuItem v-if="computedValue" @select="fn4()?.clear()"><template #icon>
                      <EraserIcon :size="15" :stroke-width="1.75" aria-hidden="true" />
                    </template> {{ t('workbench.terminal.clear') }}</WbMenuItem>
                  <WbMenuItem v-if="computedValue" @select="handleClick4"><template #icon>
                      <CopyIcon :size="15" :stroke-width="1.75" aria-hidden="true" />
                    </template> {{ t('workbench.terminal.copy') }}</WbMenuItem>
                  <WbMenuCheckboxItem
                    v-if="computedValue"
                    :model-value="ariaPressed"
                    @update:modelValue="handleUpdateModelValue"
                  >{{ t('workbench.terminal.scrollLock') }}</WbMenuCheckboxItem>
                  <template #trigger>
                    <button
                      type="button"
                      class="wbt-icon"
                      :aria-label="t('workbench.terminal.more')"
                      data-testid="workbench-terminal-overflow-trigger"
                    >
                      <EllipsisVerticalIcon :size="18" :stroke-width="1.75" aria-hidden="true" />
                    </button>
                  </template>
                </WbMenu>
              </span>
            </WbTooltip>
          </span>
        </div>
      </header>
    </Teleport>
    <div class="wbt-body">
      <WorkbenchTerminalView
        v-for="item in state"
        :key="item.info.terminalId"
        :ref="arg => fn3(item.info.terminalId, arg)"
        :terminal-id="item.info.terminalId"
        :api="api"
        :active="visible &amp;&amp; item.info.terminalId === terminalId"
        :label="fn(item)"
        @state="fn9(item.info.terminalId, $event)"
        v-show="item.info.terminalId === terminalId"
      />
      <div v-if="!state.length" class="wbt-empty" :role="title ? 'alert' : 'status'">
        <div v-if="state3" class="wbt-loading">
          <WbSpinner size="sm" />
          <span>{{ t('workbench.terminal.state.connecting') }}</span>
        </div>
        <PaneEmpty v-else-if="title" art="unplugged" :title="title">
          <template #action>
            <WbButton variant="outline" size="sm" @click="handleClick">{{ t('workbench.terminal.retry') }}</WbButton>
          </template>
        </PaneEmpty>
        <PaneEmpty v-else-if="computedValue3" art="moon" :title="t('workbench.terminal.archived')" />
        <PaneEmpty v-else art="terminal" :title="t('workbench.terminal.empty')">
          <template #action>
            <WbButton variant="outline" size="sm" :loading="loading" @click="handleClick2">{{ t('workbench.terminal.new') }}</WbButton>
          </template>
        </PaneEmpty>
      </div>
      <div v-if="description" class="wbt-error-wrap">
        <WbAlert variant="danger" :description="description">
          <template #action>
            <WbButton variant="ghost" size="xs" @click="description = null">{{ t('workbench.terminal.dismiss') }}</WbButton>
          </template>
        </WbAlert>
      </div>
    </div>
    <WbContextMenu
      ref_key="ctxMenuRef"
      ref="ctxMenuRef"
      :items="items"
      :aria-label="t('workbench.terminal.title')"
      @select="handleSelect"
    />
  </section>
</template>

<style scoped>
.wbt-pane {
  background: var(--wb-code-bg,var(--wb-bg-surface));
  border-top: 1px solid var(--wb-border);
  color: var(--wb-code-fg,var(--wb-fg-1));
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 200px;
  min-width: var(--wb-pane-min,280px);
  position: relative;
  width: 100%;
}

.wbt-pane.is-embedded {
  border-top: 0;
}

.wbt-head {
  align-items: center;
  background: var(--wb-bg-surface);
  border-bottom: 1px solid var(--wb-border);
  color: var(--wb-fg-1);
  display: flex;
  gap: 6px;
  height: 40px;
  min-height: 40px;
  padding: 0 8px;
  box-sizing: border-box;
}

.wbt-head.is-embedded {
  background: transparent;
  border: 0;
  flex: 1 1 auto;
  height: 40px;
  min-height: 0;
  min-width: 0;
  padding: 0;
}

.wbt-tabs {
  align-items: center;
  display: flex;
  flex: 0 1 auto;
  gap: 2px;
  min-width: 0;
  overflow-x: auto;
  scrollbar-width: none;
}

.wbt-tabs::-webkit-scrollbar {
  display: none;
}

.wbt-tab {
  align-items: center;
  border-radius: var(--wb-radius-sm);
  color: var(--wb-fg-3);
  display: flex;
  flex: 0 0 auto;
  height: 32px;
  max-width: 180px;
  transition: background-color var(--wb-dur-fast) var(--wb-ease-out),color var(--wb-dur-fast) var(--wb-ease-out);
}

.wbt-tab:hover {
  background: var(--wb-bg-hover);
  color: var(--wb-fg-1);
}

.wbt-tab.is-active {
  background: var(--wb-bg-active);
  color: var(--wb-fg-0);
}

.wbt-tab-btn {
  align-items: center;
  background: transparent;
  border: 0;
  color: inherit;
  cursor: pointer;
  display: flex;
  font: inherit;
  font-size: var(--wb-text-xs);
  font-weight: 500;
  gap: 7px;
  height: 100%;
  min-width: 0;
  outline: none;
  padding: 0 4px 0 10px;
}

.wbt-tab-label {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wbt-tab-close {
  height: 24px;
  margin-right: 4px;
  opacity: 0;
  width: 24px;
}

.wbt-tab.is-active .wbt-tab-close,
.wbt-tab:focus-within .wbt-tab-close,
.wbt-tab:hover .wbt-tab-close {
  opacity: 1;
}

@media (hover:none) {
  .wbt-tab-close {
    opacity: 1;
  }
}

.wbt-rename {
  background: var(--wb-bg-surface);
  border: 1px solid var(--wb-ring-border);
  border-radius: var(--wb-radius-sm);
  box-shadow: var(--wb-ring-soft);
  color: var(--wb-fg-0);
  font: inherit;
  font-size: var(--wb-text-xs);
  height: 26px;
  margin: 0 4px;
  outline: none;
  padding: 0 6px;
  width: 120px;
}

.wbt-tools {
  align-items: center;
  display: flex;
  flex: 0 0 auto;
  gap: 2px;
  margin-left: auto;
  min-width: 0;
}

.wbt-menu-anchor,
.wbt-tip-wrap {
  align-items: center;
  display: inline-flex;
}

.wbt-cwd {
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-sm);
  color: var(--wb-fg-3);
  cursor: copy;
  font-family: var(--font-mono,ui-monospace,monospace);
  font-size: var(--wb-text-xs);
  height: 32px;
  max-width: 180px;
  outline: none;
  overflow: hidden;
  padding: 0 8px;
  text-overflow: ellipsis;
  transition: background-color var(--wb-dur-fast) var(--wb-ease-out),color var(--wb-dur-fast) var(--wb-ease-out);
  white-space: nowrap;
}

.wbt-cwd:hover {
  background: var(--wb-bg-hover);
  color: var(--wb-fg-1);
}

.wbt-icon {
  align-items: center;
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-sm);
  color: var(--wb-fg-2);
  cursor: pointer;
  display: inline-flex;
  flex: 0 0 auto;
  height: var(--wb-h-md);
  justify-content: center;
  outline: none;
  padding: 0;
  transition: background-color var(--wb-dur-fast) var(--wb-ease-out),color var(--wb-dur-fast) var(--wb-ease-out),opacity var(--wb-dur-fast) var(--wb-ease-out);
  width: var(--wb-h-md);
}

.wbt-icon:hover:not(:disabled) {
  background: var(--wb-bg-hover);
  color: var(--wb-fg-0);
}

.wbt-cwd:active,
.wbt-icon:active:not(:disabled) {
  background: var(--wb-bg-active);
}

.wbt-icon.wbt-tab-close {
  border-radius: 6px;
  height: 24px;
  width: 24px;
}

.wbt-icon:disabled {
  cursor: not-allowed;
  opacity: var(--wb-disabled-opacity);
}

.wbt-icon.is-on {
  background: var(--wb-bg-active);
  color: var(--wb-fg-0);
}

.wbt-cwd:focus-visible,
.wbt-icon:focus-visible,
.wbt-tab-btn:focus-visible {
  box-shadow: var(--wb-ring);
}

.wbt-dot {
  background: var(--wb-fg-3);
  border-radius: var(--wb-radius-pill);
  flex: 0 0 6px;
  height: 6px;
  transition: background-color var(--wb-dur-fast) var(--wb-ease-out);
  width: 6px;
}

.wbt-dot.is-running {
  background: var(--wb-success);
}

.wbt-dot.is-connecting,
.wbt-dot.is-disconnected {
  background: var(--wb-warning);
}

.wbt-protected-anchor {
  align-items: center;
  display: inline-flex;
}

.wbt-overflow-wrap {
  align-items: center;
  display: none;
}

@container wb-tools (max-width: 480px) {
  .wbt-head.is-embedded .wbt-wide-only {
    display: none;
  }
  .wbt-head.is-embedded .wbt-protected-anchor {
    height: var(--wb-h-md);
    overflow: hidden;
    pointer-events: none;
    visibility: hidden;
    width: 0;
  }
  .wbt-head.is-embedded .wbt-overflow-wrap {
    display: inline-flex;
  }
}

/* The menu of a tab closes it too. */
@container wb-tools (max-width: 200px) {
  .wbt-head.is-embedded {
    gap: 2px;
  }
  .wbt-head.is-embedded .wbt-tab-close {
    display: none;
  }
  .wbt-head.is-embedded .wbt-tab-btn {
    gap: 4px;
    padding: 0 6px;
  }
}

.wbt-body {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  min-height: 0;
  position: relative;
}

.wbt-empty {
  align-items: center;
  display: flex;
  height: 100%;
  justify-content: center;
  padding: 20px;
}

.wbt-loading {
  align-items: center;
  color: var(--wb-fg-3);
  display: inline-flex;
  font-size: var(--wb-text-sm);
  gap: 8px;
}

.wbt-error-wrap {
  bottom: 12px;
  left: 12px;
  position: absolute;
  right: 12px;
  z-index: 4;
}

:global(html.lite) {
  transition: none !important;
}

@media (prefers-reduced-motion:reduce) {
  .wbt-cwd,
  .wbt-dot,
  .wbt-icon,
  .wbt-tab {
    transition: none !important;
  }
}
</style>

<style>
.wbt-protected-popover {
  width: min(320px,calc(100vw - 24px));
}

.wbt-pop-content {
  color: var(--wb-fg-1);
  font-size: var(--wb-text-xs);
}

.wbt-pop-title {
  color: var(--wb-fg-0);
  font-size: var(--wb-text-sm);
  font-weight: 600;
}

.wbt-pop-hint {
  color: var(--wb-fg-3);
  line-height: 1.45;
  margin: 4px 0 10px;
}

.wbt-pop-group {
  color: var(--wb-fg-2);
  font-weight: 500;
  margin-top: 8px;
}

.wbt-pop-list {
  display: flex;
  flex-direction: column;
  gap: 2px;
  list-style: none;
  margin: 4px 0 0;
  padding: 0;
}

.wbt-pop-list code {
  color: var(--wb-fg-1);
  font-family: var(--font-mono,ui-monospace,monospace);
  font-size: var(--wb-text-xs);
  word-break: break-all;
}
</style>
