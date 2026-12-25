<script lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, unref, useId, watch } from "vue";
import { useI18n } from "vue-i18n";
import { fn_planErrorAlreadyResolved } from "@/shared/lib/planErrors.js";
import { settingsTarget } from "@/shared/lib/settingsDialogState.js";
import PermissionMark from "@/shared/PermissionMark.vue";
import { ruleWords } from "@/shared/lib/ruleWords.ts";
import WbButton from "@/shared/WbButton.vue";
import WbInput from "@/shared/WbInput.vue";
import WbSelect from "@/shared/WbSelect.vue";

function fn_ele(arg, arg2 = null) {
  const map5 = new Map();
  for (const item of arg) {
    const value = item.scope === 'all_projects' || !item.projectId ? 'all' : `project:${item.projectId}`;
    let value2 = map5.get(value);
    if (!value2) {
      value2 = {
        key: value,
        scope: value === 'all' ? 'all_projects' : 'project',
        projectId: value === 'all' ? null : item.projectId,
        title: value === 'all' ? null : item.projectTitle,
        root: value === 'all' ? null : item.projectRoot,
        current: value !== 'all' && item.projectId === arg2,
        rules: []
      };
      map5.set(value, value2);
    }
    value2.rules.push(item);
  }
  const fn = arg3 => arg3.current ? 0 : arg3.scope === 'all_projects' ? 1 : 2;
  return [...map5.values()].sort((value, value2) => fn(value) - fn(value2) || (value.title ?? '').localeCompare(value2.title ?? '') || value.key.localeCompare(value2.key));
}
function fn_tle(arg, arg2) {
  const lowerCase = arg2.trim().toLowerCase();
  return lowerCase ? arg.filter(item => [item.rule, item.toolName, item.projectTitle ?? '', item.projectRoot ?? ''].some(item2 => item2.toLowerCase().includes(lowerCase))) : [...arg];
}
function fn_planRulesScopeAll(arg, arg2, arg3) {
  return arg.scope === 'all_projects' ? 'workbench.plan.rules.scopeAll' : arg3 && arg3 === arg2 ? 'workbench.plan.rules.scopeThisProject' : 'workbench.plan.rules.scopeProject';
}
function fn_Ly2(arg, arg2) {
  return arg.filter(item => item.id !== arg2);
}
function fn_My(arg) {
  const date = new Date(arg);
  if (Number.isNaN(date.getTime())) return arg;
  const fn = arg2 => String(arg2).padStart(2, '0');
  return `${date.getFullYear()}-${fn(date.getMonth() + 1)}-${fn(date.getDate())} ${fn(date.getHours())}:${fn(date.getMinutes())}`;
}
function fn_planRulesRevokedRestart(arg) {
  const sessionsNeedingRestart = arg?.sessionsNeedingRestart;
  return (Array.isArray(sessionsNeedingRestart) ? sessionsNeedingRestart.length : 0) > 0 ? 'workbench.plan.rules.revokedRestart' : 'workbench.plan.rules.revoked';
}
</script>

<script setup lang="ts">
const props = defineProps({
  load: {},
  revoke: {},
  add: {
    type: [Function, null],
    default: null
  },
  projects: {
    default: () => []
  },
  revokeSite: {
    type: [Function, null],
    default: null
  },
  sitesGroupId: {},
  projectId: {
    default: null
  },
  onlyProject: {
    type: Boolean,
    default: false
  },
  initialRules: {
    default: null
  }
});
const emit = defineEmits(['site-count']);
const sitesGroup = ref(null);
// The list may already be in sight: it lights up like a found setting, or the click would seem to do nothing.
const pointedAt = ref(false);
let pointedTimer = null;
function pointAtSites(group) {
  group.focus({
    preventScroll: true
  });
  group.scrollIntoView({
    block: 'center'
  });
  clearTimeout(pointedTimer);
  pointedAt.value = true;
  pointedTimer = setTimeout(() => {
    pointedAt.value = false;
  }, 1600);
}
onBeforeUnmount(() => clearTimeout(pointedTimer));
function openSites() {
  state6.value = '';
  if (sitesGroup.value) pointAtSites(sitesGroup.value);
}
// Asked for from elsewhere, e.g. the menu of the browser: the list is on the page only once the rules are loaded.
watch([settingsTarget, sitesGroup], ([target, group]) => {
  if (target !== 'workbench-allowed-sites' || !group || !props.sitesGroupId) return;
  settingsTarget.value = null;
  pointAtSites(group);
}, {
  flush: 'post',
  immediate: true
});
defineExpose({
  openSites
});
const {
  t
} = useI18n();
const ariaLabelledby = `wb-rules-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
const state4 = ref(props.initialRules ?? []);
const state5 = ref(props.initialRules ? 'ready' : 'loading');
const state6 = ref('');
const id = ref(null);
const state7 = ref(null);
const state8 = ref(null);
const state9 = ref([]);
watch(() => state5.value === 'ready' ? state9.value.length : null, arg => emit('site-count', arg), {
  immediate: true
});
const site = ref(null);
const computedValue = computed(() => site.value ? t('workbench.plan.rules.siteRevoked', {
  site: site.value
}) : state8.value ? t(state8.value) : '');
const computedValue2 = computed(() => {
  const lowerCase = state6.value.trim().toLowerCase();
  return lowerCase ? state9.value.filter(item => item.site.includes(lowerCase)) : state9.value;
});
const state10 = ref(null);
const computedValue3 = computed(() => fn_ele(fn_tle(state4.value, state6.value), props.projectId));
function describe(rule) {
  const words = ruleWords(rule);
  return t(`workbenchApproval.what.${words.key}`, words);
}
async function handleClick(quiet) {
  if (quiet !== true) state5.value = 'loading';
  try {
    const loadResult = await props.load(props.onlyProject ? props.projectId : null);
    state4.value = Array.isArray(loadResult) ? loadResult : loadResult.rules;
    state9.value = Array.isArray(loadResult) ? [] : loadResult.sites ?? [];
    state5.value = 'ready';
  } catch {
    state5.value = 'error';
  }
}
async function fn(value) {
  state7.value = value;
  addNotice.value = null;
  state8.value = null;
  site.value = null;
  state10.value = null;
  const restrictive = ['ask', 'deny'].includes(state4.value.find(rule => rule.id === value)?.behavior);
  try {
    const value2 = await props.revoke(value, props.projectId);
    if (value2.ok) {
      state4.value = fn_Ly2(state4.value, value);
      state8.value = restrictive && !value2.data?.sessionsNeedingRestart?.length ? 'workbenchApproval.rules.removed' : fn_planRulesRevokedRestart(value2.data);
    } else {
      if (value2.error?.hint === 'rule_not_found') {
        state4.value = fn_Ly2(state4.value, value);
        state8.value = 'workbench.plan.rules.revoked';
      } else {
        state10.value = fn_planErrorAlreadyResolved(value2.error?.code);
      }
    }
  } catch {
    state10.value = fn_planErrorAlreadyResolved(null);
  } finally {
    state7.value = null;
    id.value = null;
  }
}
async function fn2(value) {
  if (props.revokeSite) {
    state7.value = `site:${value}`;
    state8.value = null;
    site.value = null;
    state10.value = null;
    try {
      const value2 = await props.revokeSite(value);
      if (value2.ok || value2.error?.hint === 'site_not_found') {
        state9.value = state9.value.filter(item => item.site !== value);
        site.value = value;
      } else {
        state10.value = fn_planErrorAlreadyResolved(value2.error?.code);
      }
    } catch {
      state10.value = fn_planErrorAlreadyResolved(null);
    } finally {
      state7.value = null;
      id.value = null;
    }
  }
}
const newRule = ref('');
const newBehavior = ref('allow');
const newScope = ref('all');
const adding = ref(false);
const addError = ref(null);
const addNotice = ref(null);
watch([newRule, newBehavior], () => { addError.value = null; });
const behaviorOptions = computed(() => ['allow', 'ask', 'deny'].map(value => ({ value, label: t(`workbenchApproval.rules.${value}`) })));
const scopeOptions = computed(() => [{ value: 'all', label: t('workbench.plan.rules.scopeAll') }, ...props.projects.map(project => ({ value: project.id, label: project.title || project.rootPath }))]);
const addErrors = { rule_invalid: 'invalid', rule_behavior: 'invalid', rule_too_broad: 'tooBroad' };
async function addRule() {
  if (adding.value || !newRule.value.trim()) return;
  adding.value = true;
  addError.value = null;
  addNotice.value = null;
  state8.value = null;
  try {
    const result = await props.add({ rule: newRule.value.trim(), behavior: newBehavior.value, projectId: newScope.value === 'all' ? null : newScope.value });
    if (!result.ok) {
      addError.value = `workbenchApproval.rules.${addErrors[result.error?.hint] ?? 'failed'}`;
      return;
    }
    newRule.value = '';
    addNotice.value = result.data?.sessionsNeedingRestart?.length ? 'workbenchApproval.rules.addedRestart' : 'workbenchApproval.rules.added';
    await handleClick(true);
  } catch {
    addError.value = 'workbenchApproval.rules.failed';
  } finally {
    adding.value = false;
  }
}
onMounted(() => {
  if (!props.initialRules) {
    handleClick();
  }
});
watch(() => [props.projectId, props.onlyProject], () => {
  handleClick();
});
</script>

<template>
  <section class="wb-rules" :aria-labelledby="ariaLabelledby">
    <header class="wb-rules__head">
      <PermissionMark name="form" />
      <h3 :id="ariaLabelledby" class="wb-rules__title">{{ t('workbenchApproval.rules.title') }}</h3>
      <input
        v-if="state4.length > 0 || state9.length > 0"
        v-model="state6"
        class="wb-rules__search"
        type="search"
        :placeholder="t('workbench.plan.rules.search')"
        :aria-label="t('workbench.plan.rules.search')"
        @keydown.esc="state6 = ''"
      >
    </header>
    <p class="wb-rules__intro">{{ t('workbenchApproval.rules.intro') }}</p>
    <form v-if="add" class="wb-rules__form" data-testid="workbench-rule-form" @submit.prevent="addRule">
      <div class="wb-rules__fields">
        <WbSelect
          v-model="newBehavior"
          class="wb-rules__behavior"
          :options="behaviorOptions"
          :aria-label="t('workbenchApproval.rules.behavior')"
          data-testid="workbench-rule-behavior"
        />
        <WbInput
          v-model="newRule"
          class="wb-rules__pattern"
          maxlength="500"
          spellcheck="false"
          autocomplete="off"
          :placeholder="t('workbenchApproval.rules.placeholder')"
          :aria-label="t('workbenchApproval.rules.pattern')"
          data-testid="workbench-rule-pattern"
        />
        <WbSelect
          v-if="projects.length"
          v-model="newScope"
          class="wb-rules__where"
          :options="scopeOptions"
          :aria-label="t('workbenchApproval.rules.scope')"
          data-testid="workbench-rule-scope"
        />
        <WbButton type="submit" variant="outline" size="md" :loading="adding" :disabled="adding || !newRule.trim()" data-testid="workbench-rule-add">{{ t('workbenchApproval.rules.add') }}</WbButton>
      </div>
      <p v-if="addError" class="wb-rules__fail" role="alert" data-testid="workbench-rule-error">{{ t(addError) }}</p>
      <p v-else-if="addNotice" class="wb-rules__notice" role="status" data-testid="workbench-rule-added">{{ t(addNotice) }}</p>
      <p v-else class="wb-rules__intro">{{ t('workbenchApproval.rules.help') }}</p>
    </form>
    <div v-if="state5 === 'loading'" class="wb-rules__skeleton" aria-hidden="true">
      <span v-for="item in 3" :key="item" class="wb-rules__bar" />
    </div>
    <div v-else-if="state5 === 'error'" class="wb-rules__error" role="alert">
      <span>{{ t('workbench.plan.rules.loadFailed') }}</span>
      <button type="button" class="btn btn-sm" data-action="retry" @click="handleClick">{{ t('workbench.plan.rules.retry') }}</button>
    </div>
    <div v-else-if="state4.length === 0" class="wb-rules__empty">
      <PermissionMark name="star" />
      <p><strong>{{ t('workbench.plan.rules.empty') }}</strong><span>{{ t('workbenchApproval.rules.emptyHint') }}</span></p>
    </div>
    <p v-else-if="!computedValue3.length" class="wb-rules__intro" role="status">{{ t('workbenchApproval.rules.noMatch') }}</p>
    <template v-else>
      <div v-for="item in computedValue3" :key="item.key" class="wb-rules__group" :data-group="item.key">
        <h4 class="wb-rules__group-title"><PermissionMark :name="item.scope === 'all_projects' ? 'star' : 'folder'" size="bare" />{{ item.scope === 'all_projects' ? t('workbench.plan.rules.scopeAll') : item.title ?? t('workbench.plan.rules.unknownProject') }} <span v-if="item.current" class="wb-rules__chip">{{ t('workbench.plan.rules.scopeThisProject') }}</span><small v-if="item.root">{{ item.root }}</small></h4>
        <ul class="wb-rules__list">
          <li v-for="rule in item.rules" :key="rule.id" class="wb-rules__row" :data-rule-id="rule.id">
            <span class="wb-rules__behaves" :class="`is-${rule.behavior ?? 'allow'}`"><PermissionMark :name="rule.behavior ?? 'allow'" size="bare" />{{ t(`workbenchApproval.rules.${rule.behavior ?? 'allow'}`) }}</span>
            <span class="wb-rules__what">
              <code class="wb-rules__rule">{{ rule.rule }}</code>
              <span class="wb-rules__words">{{ describe(rule.rule) }}</span>
              <span class="wb-rules__meta">{{ t(fn_planRulesScopeAll(rule, projectId, rule.projectId)) }} · {{ t('workbench.plan.rules.createdAt', { time: fn_My(rule.createdAt) }) }}</span>
            </span>
            <span class="wb-rules__actions">
              <template v-if="id === rule.id">
                <button
                  type="button"
                  class="btn btn-danger btn-sm"
                  data-action="confirm-revoke"
                  :disabled="state7 === rule.id"
                  @click="fn(rule.id)"
                >{{ t('workbench.plan.rules.confirmRevoke') }}</button>
                <button
                  type="button"
                  class="btn btn-ghost btn-sm"
                  data-action="cancel"
                  :disabled="state7 === rule.id"
                  @click="id = null"
                >{{ t('workbench.plan.rules.cancel') }}</button>
              </template>
              <button
                v-else
                type="button"
                class="btn btn-ghost btn-sm"
                data-action="revoke"
                @click="id = rule.id"
              >{{ t('workbench.plan.rules.revoke') }}</button>
            </span>
          </li>
        </ul>
      </div>
    </template>
    <div
      v-if="state5 === 'ready' &amp;&amp; (sitesGroupId || state9.length)"
      :id="sitesGroupId"
      ref_key="sitesGroup"
      ref="sitesGroup"
      tabindex="-1"
      class="wb-rules__group"
      :class="{ 'is-search-hit': pointedAt, 'is-search-flash': pointedAt }"
      data-group="sites"
    >
      <h4 class="wb-rules__group-title"><PermissionMark name="web" size="bare" />{{ t('workbench.plan.rules.sites') }}</h4>
      <p v-if="!state9.length" class="wb-rules__empty is-line">{{ t('workbench.plan.rules.sitesEmpty') }}</p>
      <ul v-else class="wb-rules__list">
        <li v-for="item in computedValue2" :key="item.site" class="wb-rules__row" :data-site="item.site">
          <span class="wb-rules__behaves is-allow"><PermissionMark name="allow" size="bare" />{{ t('workbenchApproval.rules.allow') }}</span>
          <span class="wb-rules__what">
            <code class="wb-rules__rule">{{ item.site }}</code>
            <span class="wb-rules__meta">{{ t('workbench.plan.rules.createdAt', { time: fn_My(item.createdAt) }) }}</span>
          </span>
          <span class="wb-rules__actions">
            <template v-if="id === `site:${item.site}`">
              <button
                type="button"
                class="btn btn-danger btn-sm"
                data-action="confirm-revoke-site"
                :disabled="state7 === `site:${item.site}`"
                @click="fn2(item.site)"
              >{{ t('workbench.plan.rules.confirmRevoke') }}</button>
              <button
                type="button"
                class="btn btn-ghost btn-sm"
                data-action="cancel"
                :disabled="state7 === `site:${item.site}`"
                @click="id = null"
              >{{ t('workbench.plan.rules.cancel') }}</button>
            </template>
            <button
              v-else
              type="button"
              class="btn btn-ghost btn-sm"
              data-action="revoke-site"
              :disabled="!revokeSite"
              @click="id = `site:${item.site}`"
            >{{ t('workbench.plan.rules.revoke') }}</button>
          </span>
        </li>
      </ul>
    </div>
    <p v-if="computedValue" class="wb-rules__notice" role="status" data-testid="workbench-rules-notice">{{ computedValue }}</p>
    <p v-if="state10" class="wb-rules__fail" role="alert">{{ t(state10) }}</p>
  </section>
</template>

<style scoped>
.wb-rules {
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 0;
}

.wb-rules__head {
  align-items: center;
  display: flex;
  gap: 12px;
}

.wb-rules__title {
  color: var(--wb-fg-0);
  font-size: var(--wb-text-base,14px);
  font-weight: 600;
  margin: 0;
}

.wb-rules__search {
  background: var(--wb-bg-surface);
  border: 1px solid var(--wb-border-control);
  border-radius: var(--wb-radius-md,8px);
  color: var(--wb-fg-0);
  font: inherit;
  font-size: var(--wb-text-xs,12px);
  margin-left: auto;
  padding: 4px 10px;
  width: min(240px,50%);
}

.wb-rules__search:focus-visible {
  border-color: var(--wb-ring-border);
  box-shadow: var(--wb-ring-soft);
  outline: none;
}

.wb-rules__intro {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs,12px);
  margin: 0;
}

.wb-rules__form {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.wb-rules__fields {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.wb-rules__fields :deep(.wb-rules__behavior) {
  flex: none;
  width: 104px;
}

.wb-rules__fields :deep(.wb-rules__pattern) {
  flex: 1 1 180px;
  min-width: 0;
}

.wb-rules__fields :deep(.wb-rules__where) {
  flex: none;
  width: 140px;
}

.wb-rules__behaves {
  align-items: center;
  color: var(--wb-success-fg);
  display: inline-flex;
  font-size: var(--wb-text-xs,12px);
  font-weight: 500;
  gap: 8px;
}

.wb-rules__behaves.is-deny {
  color: var(--wb-danger-fg);
}

.wb-rules__behaves.is-ask {
  color: var(--wb-warning-fg);
}

.wb-rules__what {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.wb-rules__words:first-letter {
  text-transform: uppercase;
}

.wb-rules__words {
  color: var(--wb-fg-2);
  font-size: var(--wb-text-xs,12px);
  line-height: 1.5;
  overflow-wrap: anywhere;
}

.wb-rules__skeleton {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.wb-rules__bar {
  background: var(--wb-bg-subtle);
  border-radius: var(--wb-radius-md,8px);
  display: block;
  height: 28px;
}

.wb-rules__error {
  align-items: center;
  color: var(--wb-danger-fg);
  display: flex;
  font-size: var(--wb-text-sm,13px);
  gap: 12px;
}

.wb-rules__empty {
  align-items: center;
  border: 1px dashed var(--wb-border-control);
  border-radius: var(--wb-radius-md,8px);
  color: var(--wb-fg-3);
  display: flex;
  font-size: var(--wb-text-sm,13px);
  gap: 14px;
  line-height: 1.5;
  margin: 0;
  padding: 14px 16px;
}

.wb-rules__empty.is-line {
  padding: 9px 14px;
}

.wb-rules__empty p {
  display: flex;
  flex-direction: column;
  gap: 2px;
  margin: 0;
}

.wb-rules__empty strong {
  color: var(--wb-fg-1);
  font-weight: 500;
}

.wb-rules__group {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.wb-rules__group-title {
  align-items: center;
  color: var(--wb-fg-2);
  display: flex;
  font-size: var(--wb-text-xs,12px);
  font-weight: 500;
  flex-wrap: wrap;
  gap: 4px 8px;
  margin: 6px 0 2px;
}

.wb-rules__group-title small {
  color: var(--wb-fg-3);
  font: 400 var(--wb-text-xs,12px)/1.5 var(--font-mono);
  overflow-wrap: anywhere;
}

.wb-rules__chip {
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-pill,9999px);
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs,12px);
  font-weight: 400;
  padding: 0 6px;
}

.wb-rules__list {
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-md,8px);
  list-style: none;
  margin: 0;
  padding: 0;
}

.wb-rules__row {
  align-items: center;
  display: grid;
  gap: 12px;
  grid-template-columns: 74px minmax(0,1fr) auto;
  min-height: 36px;
  padding: 9px 12px;
  transition: background-color var(--wb-dur-fast,.15s) var(--wb-ease-out);
}

.wb-rules__row+.wb-rules__row {
  border-top: 1px solid var(--wb-border);
}

.wb-rules__row:hover {
  background: var(--wb-bg-hover);
}

.wb-rules__rule {
  color: var(--wb-fg-0);
  font: 400 var(--wb-text-sm,13px)/1.5 var(--font-mono);
  overflow-wrap: anywhere;
}

.wb-rules__meta {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs,12px);
}

.wb-rules__actions {
  display: flex;
  gap: 4px;
}

.wb-rules__notice {
  color: var(--wb-fg-2);
}

.wb-rules__fail,
.wb-rules__notice {
  font-size: var(--wb-text-xs,12px);
  margin: 0;
}

.wb-rules__fail {
  color: var(--wb-danger-fg);
}

@media (max-width:640px) {
  .wb-rules__row {
    gap: 6px 12px;
    grid-template-columns: minmax(0,1fr) auto;
  }
  .wb-rules__what {
    grid-column: 1/-1;
    grid-row: 2;
  }
}
</style>
