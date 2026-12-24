<script setup lang="ts">
import { EllipsisIcon } from "lucide-vue-next";
import { inject, ref, unref } from "vue";
import { useI18n } from "vue-i18n";
import WbTooltip from "@/shared/WbTooltip.vue";
import WbMenuItem from "@/shared/WbMenuItem.vue";
import WbMenu from "@/shared/WbMenu.vue";
import { const_Qr, fn_qr } from "@/ssh/lib/orchestratorApi.js";
import ProjectSettingsDialog from "@/ssh/ProjectSettingsDialog.vue";

const props = defineProps({
  projectId: {},
  models: {},
  runnerEfforts: {},
  placement: {}
});
const emit = defineEmits(['schedule', 'library', 'changed']);
const value = inject(const_Qr, null) ?? fn_qr();
const {
  t
} = useI18n();
const disabled = ref(false);
const open = ref(false);
const paused = ref(false);
const state2 = ref('');
async function fn() {
  state2.value = '';
  try {
    paused.value = (await value.lead.settings(props.projectId)).paused;
  } catch (error) {
    disabled.value = false;
    state2.value = String(error);
  }
}
function handleUpdateOpen(value2) {
  disabled.value = value2;
  if (value2) {
    fn();
  }
}
function fn2() {
  disabled.value = true;
  fn();
}
function handleSelect() {
  if (disabled.value) {
    disabled.value = false;
    open.value = true;
  }
}
function handleSelect2() {
  if (disabled.value) {
    disabled.value = false;
    emit('schedule', props.projectId);
  }
}
async function handleSelect3() {
  if (!disabled.value) return;
  disabled.value = false;
  const value2 = paused.value ? 'project.resume' : 'project.pause';
  try {
    await value.lead.projectCommand(props.projectId, value2);
    emit('changed', value2);
  } catch (error) {
    state2.value = String(error);
  }
}
</script>

<template>
  <div
    class="project-menu"
    :class="`is-${placement}`"
    :data-project-menu="projectId"
    @contextmenu.prevent.stop="fn2"
  >
    <slot />
    <button
      v-if="placement === 'header'"
      type="button"
      class="project-menu__text"
      data-open-library=""
      @click="emit('library', projectId)"
    >{{ t('workbenchLead.project.library') }}</button>
    <WbTooltip :text="t('workbenchLead.rail.more')" :disabled="disabled">
      <span class="project-menu__more-anchor">
        <WbMenu
          :open="disabled"
          align="end"
          :aria-label="t('workbenchLead.rail.more')"
          @update:open="handleUpdateOpen"
        >
          <WbMenuItem data-project-menu-settings="" @select="handleSelect" @click="handleSelect">{{ t('workbenchLead.defaults.title') }}</WbMenuItem>
          <WbMenuItem data-project-menu-schedules="" @select="handleSelect2" @click="handleSelect2">{{ t('workbenchLead.project.schedules') }}</WbMenuItem>
          <WbMenuItem data-project-menu-pause="" @select="handleSelect3" @click="handleSelect3">{{ t(paused ? 'workbenchLead.project.resume' : 'workbenchLead.project.pause') }}</WbMenuItem>
          <template #trigger>
            <button
              type="button"
              class="project-menu__more"
              :aria-label="t('workbenchLead.rail.more')"
              data-project-more=""
            >
              <EllipsisIcon :size="15" :stroke-width="1.75" />
            </button>
          </template>
        </WbMenu>
      </span>
    </WbTooltip>
    <p v-if="state2" class="project-menu__error" role="alert">{{ state2 }}</p>
    <ProjectSettingsDialog
      v-if="open"
      :key="projectId"
      :open="open"
      :project-id="projectId"
      :models="models"
      :runner-efforts="runnerEfforts"
      @changed="emit('changed', $event)"
      @close="open = false"
    />
  </div>
</template>

<style scoped>
.project-menu {
  align-items: center;
  display: flex;
  gap: 2px;
  min-width: 0;
  position: relative;
}

.project-menu.is-row {
  width: 100%;
}

.project-menu.is-row > :deep(:first-child) {
  flex: 1;
  min-width: 0;
}

.project-menu__more-anchor {
  display: inline-flex;
  flex-shrink: 0;
}

.project-menu__more,
.project-menu__text {
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-sm);
  color: var(--wb-fg-2);
  cursor: pointer;
  display: inline-grid;
  flex-shrink: 0;
  font: inherit;
  height: 26px;
  place-items: center;
  transition: background-color var(--wb-dur-fast) var(--wb-ease-out),opacity var(--wb-dur-fast) var(--wb-ease-out);
}

.project-menu__more {
  padding: 0;
  width: 26px;
}

.project-menu__text {
  font-size: var(--wb-text-xs);
  padding: 0 8px;
}

.project-menu__more:hover,
.project-menu__more[aria-expanded=true],
.project-menu__text:hover {
  background: var(--wb-bg-hover);
  color: var(--wb-fg-0);
}

.project-menu.is-row .project-menu__more {
  opacity: 0;
}

.project-menu.is-row .project-menu__more[aria-expanded=true],
.project-menu.is-row:focus-within .project-menu__more,
.project-menu.is-row:hover .project-menu__more {
  opacity: 1;
}

.project-menu button:focus-visible {
  box-shadow: var(--wb-ring);
  outline: none;
}

.project-menu__error {
  color: var(--wb-danger-fg);
  font-size: var(--wb-text-xs);
  margin: 4px 0 0;
  position: absolute;
  right: 0;
  top: 100%;
}

@media (prefers-reduced-motion:reduce) {
  .project-menu__more,
  .project-menu__text {
    transition: none;
  }
}

@media (hover:none) {
  .project-menu.is-row .project-menu__more {
    opacity: 1;
  }
}
</style>
