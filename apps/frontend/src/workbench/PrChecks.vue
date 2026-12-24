<script setup lang="ts">
// The single checks of a pull request, folded; the failed ones first.
import { ChevronRightIcon, CircleCheckIcon, CircleDashedIcon, CircleMinusIcon, CircleXIcon, ExternalLinkIcon } from "lucide-vue-next";
import { computed, ref } from "vue";
import { useI18n } from "vue-i18n";

const props = defineProps({
  checks: {
    default: () => []
  },
  /** Returns a link that may be opened, or null. */
  safeLink: {
    type: Function
  }
});
const { t } = useI18n();
const ORDER = ['failed', 'pending', 'cancelled', 'skipped', 'success'];
const ICONS = { failed: CircleXIcon, pending: CircleDashedIcon, cancelled: CircleMinusIcon, skipped: CircleMinusIcon, success: CircleCheckIcon };
const open = ref(false);
const rows = computed(() => props.checks.map((check, index) => ({
  key: `${check.runId}:${index}`,
  name: check.name,
  status: ORDER.includes(check.status) ? check.status : 'pending',
  href: props.safeLink(check.detailsUrl)
})).sort((a, b) => ORDER.indexOf(a.status) - ORDER.indexOf(b.status)));
const failed = computed(() => rows.value.filter(row => row.status === 'failed').length);
</script>

<template>
  <div v-if="rows.length" class="pr-checks">
    <button type="button" class="pr-checks__toggle" :aria-expanded="open" data-pr-checks-toggle="" @click="open = !open">
      <ChevronRightIcon class="pr-checks__chevron" :class="{ 'is-open': open }" :size="13" :stroke-width="1.75" aria-hidden="true" />
      <span>{{ t('workbench.pr.checks.count', { n: rows.length }) }}</span>
      <span v-if="failed" class="pr-checks__failed">{{ t('workbench.pr.checks.failedCount', { n: failed }) }}</span>
    </button>
    <ul v-if="open" class="pr-checks__list" data-pr-checks="">
      <li v-for="row in rows" :key="row.key" class="pr-checks__row" :class="`is-${row.status}`" :data-pr-check="row.status">
        <component :is="ICONS[row.status]" class="pr-checks__icon" :size="14" :stroke-width="1.75" aria-hidden="true" />
        <a v-if="row.href" class="pr-checks__name" :href="row.href" :title="row.name" target="_blank" rel="noopener noreferrer"><span>{{ row.name }}</span><ExternalLinkIcon :size="12" :stroke-width="1.75" aria-hidden="true" /></a>
        <span v-else class="pr-checks__name" :title="row.name"><span>{{ row.name }}</span></span>
        <span class="pr-checks__state">{{ t(`workbench.pr.checks.${row.status}`) }}</span>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.pr-checks {
  font-size: var(--wb-text-xs);
  min-width: 0;
}

.pr-checks__toggle {
  align-items: center;
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-sm);
  color: var(--wb-fg-2);
  cursor: pointer;
  display: flex;
  font: inherit;
  gap: 6px;
  margin-left: -4px;
  min-height: 24px;
  outline: none;
  padding: 0 6px 0 4px;
}

.pr-checks__toggle:hover {
  background: var(--wb-bg-hover);
  color: var(--wb-fg-0);
}

.pr-checks__toggle:focus-visible,
.pr-checks__name:focus-visible {
  box-shadow: var(--wb-ring);
}

.pr-checks__chevron {
  transition: transform var(--wb-dur-fast) var(--wb-ease-out);
}

.pr-checks__chevron.is-open {
  transform: rotate(90deg);
}

.pr-checks__failed {
  color: var(--wb-danger-fg);
}

.pr-checks__list {
  display: grid;
  grid-template-columns: minmax(0,1fr);
  list-style: none;
  margin: 2px 0 0;
  max-height: 220px;
  overflow: auto;
  padding: 0;
}

.pr-checks__row {
  align-items: center;
  display: flex;
  gap: 8px;
  min-height: 26px;
  min-width: 0;
}

.pr-checks__icon {
  color: var(--wb-fg-3);
  flex: none;
}

.is-failed .pr-checks__icon {
  color: var(--wb-danger);
}

.is-pending .pr-checks__icon {
  color: var(--wb-warning);
}

.is-success .pr-checks__icon {
  color: var(--wb-success);
}

.pr-checks__name {
  align-items: center;
  border-radius: var(--wb-radius-sm);
  color: var(--wb-fg-1);
  display: flex;
  flex: 1;
  gap: 5px;
  min-width: 0;
  outline: none;
  text-decoration: none;
}

.pr-checks__name span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.pr-checks__name svg {
  color: var(--wb-fg-3);
  flex: none;
}

a.pr-checks__name:hover {
  color: var(--wb-primary);
  text-decoration: underline;
}

.pr-checks__state {
  color: var(--wb-fg-3);
  flex: none;
}

@media (prefers-reduced-motion:reduce) {
  .pr-checks__chevron {
    transition: none;
  }
}
</style>
