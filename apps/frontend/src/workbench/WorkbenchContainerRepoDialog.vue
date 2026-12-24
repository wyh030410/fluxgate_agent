<script setup lang="ts">
import { FolderGit2Icon, SearchIcon } from "lucide-vue-next";
import { computed, ref, unref } from "vue";
import { useI18n } from "vue-i18n";
import WbButton from "@/shared/WbButton.vue";
import WbDialog from "@/shared/WbDialog.vue";
import WbInput from "@/shared/WbInput.vue";
import WbEmpty from "@/shared/WbEmpty.vue";

const props = defineProps({
  folderPath: {},
  repos: {},
  truncated: {
    type: Boolean,
    default: false
  },
  busy: {
    type: Boolean,
    default: false
  },
  allowKeep: {
    type: Boolean,
    default: true
  }
});
const emit = defineEmits(['select', 'keep', 'cancel']);
const {
  t,
  locale
} = useI18n();
const modelValue = ref('');
const folder = computed(() => props.folderPath.replace(/[\\/]+$/, '').split(/[\\/]/).filter(Boolean).pop() || props.folderPath);
const computedValue = computed(() => {
  const lowerCase = modelValue.value.trim().toLowerCase();
  return lowerCase ? props.repos.filter(repo => repo.name.toLowerCase().includes(lowerCase)) : props.repos;
});
function fn(arg) {
  if (!Number.isFinite(arg) || arg <= 0) return '';
  try {
    return new Date(arg).toLocaleDateString(locale.value);
  } catch {
    return '';
  }
}
</script>

<template>
  <WbDialog
    :open="true"
    size="sm"
    :dismissible="!busy"
    :title="t('workbenchShell.worktree.containerTitle')"
    :description="t('workbenchShell.worktree.containerHint', { folder: folder })"
    data-testid="workbench-container-dialog"
    @update:open="!$event &amp;&amp; !busy &amp;&amp; emit('cancel');"
  >
    <div class="wb-container-body">
      <WbInput
        v-model="modelValue"
        type="search"
        size="sm"
        :placeholder="t('workbenchShell.worktree.containerSearch')"
        :aria-label="t('workbenchShell.worktree.containerSearch')"
        :disabled="busy"
        data-testid="workbench-container-search"
      >
        <template #prefix>
          <SearchIcon :size="14" :stroke-width="1.75" aria-hidden="true" />
        </template>
      </WbInput>
      <div class="wb-container__list" role="list">
        <button
          v-for="item in computedValue"
          :key="item.name"
          type="button"
          role="listitem"
          class="wb-container__row"
          :disabled="busy"
          :data-container-repo="item.name"
          data-testid="workbench-container-item"
          @click="emit('select', item.name)"
        >
          <FolderGit2Icon :size="15" :stroke-width="1.75" class="wb-container__icon-git" aria-hidden="true" />
          <span class="wb-container__name">{{ item.name }}</span>
          <span class="wb-container__time">{{ fn(item.mtimeMs) }}</span>
        </button>
        <WbEmpty
          v-if="!computedValue.length"
          variant="compact"
          :title="t('workbenchShell.worktree.containerEmpty')"
        />
      </div>
      <p v-if="truncated" class="wb-container__truncated">{{ t('workbenchShell.worktree.containerTruncated') }}</p>
    </div>
    <template #footer>
      <div class="wb-container__foot">
        <WbButton variant="ghost" size="sm" :disabled="busy" @click="emit('cancel')">{{ t('workbenchSession.cancel') }}</WbButton>
        <WbButton
          v-if="allowKeep"
          variant="outline"
          size="sm"
          :disabled="busy"
          data-testid="workbench-container-keep"
          @click="emit('keep')"
        >{{ t('workbenchShell.worktree.keepContainerFolder') }}</WbButton>
      </div>
    </template>
  </WbDialog>
</template>

<style scoped>
.wb-container-body {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.wb-container__list {
  display: flex;
  flex-direction: column;
  gap: 2px;
  max-height: 260px;
  overflow-y: auto;
}

.wb-container__row {
  align-items: center;
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-md);
  color: var(--wb-fg-1);
  cursor: pointer;
  display: grid;
  font: inherit;
  font-size: var(--wb-text-sm);
  gap: 8px;
  grid-template-columns: 16px minmax(0,1fr) auto;
  min-height: 36px;
  outline: none;
  padding: 0 10px;
  text-align: left;
  transition: background-color var(--wb-dur-fast) var(--wb-ease-out),color var(--wb-dur-fast) var(--wb-ease-out);
}

.wb-container__row:hover:not(:disabled) {
  background: var(--wb-bg-hover);
  color: var(--wb-fg-0);
}

.wb-container__row:focus-visible {
  box-shadow: var(--wb-ring);
}

.wb-container__row:disabled {
  cursor: not-allowed;
  opacity: var(--wb-disabled-opacity);
}

.wb-container__icon-git {
  color: var(--wb-fg-2);
}

.wb-container__name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-container__time {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.wb-container__truncated {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
  line-height: 1.45;
  margin: 0;
}

.wb-container__foot {
  align-items: center;
  display: flex;
  gap: 8px;
  justify-content: space-between;
  width: 100%;
}

@media (prefers-reduced-motion:reduce) {
  .wb-container__row {
    transition: none !important;
  }
}
</style>
