<script setup lang="ts">
import { SearchXIcon, TerminalIcon, XIcon } from "lucide-vue-next";
import { computed, nextTick, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useRouter } from "vue-router";
import WbAlert from "@/shared/WbAlert.vue";
import WbDialog from "@/shared/WbDialog.vue";
import WbEmpty from "@/shared/WbEmpty.vue";
import WbSpinner from "@/shared/WbSpinner.vue";
import WbCommandShell from "@/ui/command-shell/WbCommandShell.vue";
import { useWorkbenchHost } from "@/shared/lib/uiMode.js";
import { fn_Rd2 as highlight } from "@/ssh/lib/sessionsStore.js";
import { sessionJumps } from "@/workbench/lib/sessionJumps.js";

const { t, te, locale } = useI18n();
const router = useRouter();
const host = useWorkbenchHost();
const shell = ref(null);
const query = ref('');
const sessions = ref([]);
const loading = ref(false);
const importing = ref(null);
const problem = ref(null);
let round = 0, timer = null, returnTo = null;

async function search() {
  const current = ++round;
  loading.value = true;
  try {
    const found = await host.api.get(`/cli-sessions?limit=60&q=${encodeURIComponent(query.value.trim())}`);
    if (current !== round) return;
    sessions.value = found.sessions;
    problem.value = null;
  } catch {
    if (current === round) problem.value = t('workbenchResume.errors.list');
  } finally {
    if (current === round) loading.value = false;
  }
}
function when(iso) {
  const time = Date.parse(iso ?? ''), minutes = Math.floor((Date.now() - time) / 60000), say = (key, n) => t(`workbenchSession.searchPalette.${key}`, { n });
  if (!Number.isFinite(time)) return '';
  if (minutes < 1) return say('relJustNow');
  if (minutes < 60) return say('relMinutes', minutes);
  if (minutes < 1440) return say('relHours', Math.floor(minutes / 60));
  return minutes < 43200 ? say('relDays', Math.floor(minutes / 1440)) : new Date(time).toLocaleDateString(locale.value);
}
const groups = computed(() => [{
  id: 'cli',
  items: sessions.value.map(session => ({
    id: `${session.projectHash}/${session.sessionId}`,
    label: session.title || t('workbenchResume.untitled'),
    disabled: importing.value !== null,
    testId: `resume-item-${session.sessionId}`,
    data: session
  }))
}]);
const hints = computed(() => [{ keys: ['↑', '↓'], label: t('workbenchSession.searchPalette.hintMove') }, { keys: ['↵'], label: t('workbenchResume.continue') }, { keys: ['Esc'], label: t('workbenchSession.searchPalette.hintClose') }]);
const place = session => [session.cwd, session.branch].filter(Boolean).join('  ·  ');

function close(restore = true) {
  sessionJumps.resumeOpen = false;
  round++;
  if (restore) nextTick(() => returnTo?.isConnected && returnTo.focus());
}
async function choose(item) {
  if (importing.value) return;
  const { sessionId, projectHash } = item.data;
  importing.value = item.id;
  problem.value = null;
  try {
    const result = await host.command({ type: 'session.resume_cli', cliSessionId: sessionId, projectHash });
    if (!result.ok) {
      const key = `workbenchResume.errors.${result.error.hint}`;
      problem.value = te(key) ? t(key) : t('workbenchResume.errors.failed');
      return;
    }
    await host.refreshLists().catch(() => {});
    close(false);
    host.activeSessionId.value = result.data.sessionId;
    router.push(`/workbench/${result.data.sessionId}`);
  } catch {
    problem.value = t('workbenchResume.errors.failed');
  } finally {
    importing.value = null;
  }
}
watch(query, () => {
  clearTimeout(timer);
  if (sessionJumps.resumeOpen) timer = setTimeout(search, 200);
});
watch(() => sessionJumps.resumeOpen, async open => {
  if (!open) return;
  returnTo = document.activeElement;
  problem.value = null;
  query.value = sessionJumps.resumeQuery;
  search();
  await nextTick();
  await nextTick();
  shell.value?.focusInput?.();
}, { immediate: true });
</script>

<template>
  <WbDialog
    :open="sessionJumps.resumeOpen"
    layer="command"
    size="lg"
    :show-close-button="false"
    :scroll-fade="false"
    :initial-focus="() => null"
    content-class="wb-search-dialog-shell"
    :aria-label="t('workbenchResume.title')"
    data-testid="workbench-resume-dialog"
    @update:open="$event || close()"
  >
    <WbCommandShell
      ref="shell"
      v-model:query="query"
      :groups="groups"
      :placeholder="t('workbenchResume.placeholder')"
      :search-aria-label="t('workbenchResume.placeholder')"
      :clear-label="t('workbenchSession.searchPalette.clearFilter')"
      :external-filter="true"
      :hints="hints"
      max-height="min(620px, calc(100vh - 108px))"
      input-test-id="resume-input"
      list-test-id="resume-list"
      @select="choose"
      @escape="close()"
    >
      <template #search-addon>
        <WbSpinner v-if="loading || importing" size="sm" aria-hidden="true" />
        <button type="button" class="wb-resume__close" :aria-label="t('workbenchSession.searchPalette.hintClose')" @click="close()">
          <XIcon :size="15" :stroke-width="1.75" aria-hidden="true" />
        </button>
      </template>
      <template #before-list>
        <p class="wb-resume__head">{{ t('workbenchResume.title') }}</p>
        <WbAlert v-if="problem" class="wb-resume__problem" variant="danger" :description="problem" role="alert" data-testid="resume-problem" />
      </template>
      <template #empty>
        <WbEmpty v-if="!loading" variant="compact" :icon="SearchXIcon" :title="query.trim() ? t('workbenchSession.searchPalette.noMatches') : t('workbenchResume.none')" data-testid="resume-empty" />
      </template>
      <template #item="{ item }">
        <TerminalIcon class="wb-resume__icon" :size="15" :stroke-width="1.75" aria-hidden="true" />
        <span class="wb-resume__main">
          <span class="wb-resume__title">
            <template v-for="(part, index) in highlight(item.label, query)" :key="index"><mark v-if="part.match" class="wb-resume__mark">{{ part.text }}</mark><template v-else>{{ part.text }}</template></template>
          </span>
          <span class="wb-resume__place" :title="place(item.data)">
            <template v-for="(part, index) in highlight(place(item.data), query)" :key="index"><mark v-if="part.match" class="wb-resume__mark">{{ part.text }}</mark><template v-else>{{ part.text }}</template></template>
          </span>
          <span v-if="item.data.preview.length" class="wb-resume__preview">{{ item.data.preview.at(-1) }}</span>
        </span>
        <span class="wb-resume__time">{{ importing === item.id ? t('workbenchResume.opening') : when(item.data.lastActivity) }}</span>
      </template>
    </WbCommandShell>
  </WbDialog>
</template>

<style scoped>
.wb-resume__close {
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-sm);
  color: var(--wb-fg-2);
  cursor: pointer;
  display: inline-grid;
  flex-shrink: 0;
  height: 26px;
  place-items: center;
  width: 26px;
}

.wb-resume__close:hover {
  background: var(--wb-bg-hover);
  color: var(--wb-fg-0);
}

.wb-resume__close:focus-visible {
  box-shadow: var(--wb-ring);
  outline: none;
}

.wb-resume__head {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
  margin: 0;
  padding: 10px 16px 2px;
}

.wb-resume__problem {
  margin: 6px 12px 2px;
}

.wb-resume__icon {
  align-self: flex-start;
  color: var(--wb-fg-3);
  flex-shrink: 0;
  margin-top: 2px;
}

.wb-resume__main {
  display: grid;
  flex: 1;
  gap: 2px;
  min-width: 0;
}

.wb-resume__title,
.wb-resume__place,
.wb-resume__preview {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-resume__title {
  font-size: var(--wb-text-sm);
  font-weight: 500;
}

.wb-resume__place,
.wb-resume__preview {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
}

.wb-resume__preview {
  color: var(--wb-fg-2);
}

.wb-resume__mark {
  background: var(--wb-warning-bg);
  border-radius: 3px;
  color: var(--wb-fg-0);
}

.wb-resume__time {
  align-self: flex-start;
  color: var(--wb-fg-3);
  flex-shrink: 0;
  font-size: var(--wb-text-xs);
  margin-left: auto;
  white-space: nowrap;
}
</style>
