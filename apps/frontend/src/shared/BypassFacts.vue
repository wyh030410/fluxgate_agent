<script setup lang="ts">
// What bypassing permissions means, in plain words. It has to stay true to workbench/approvals (guards, restrictions,
// browser approvals) in the backend.
import { useI18n } from "vue-i18n";
import PermissionMark from "@/shared/PermissionMark.vue";

const {
  t
} = useI18n();
const GROUPS = [{
  id: 'runs',
  icon: 'bypassPermissions',
  rows: ['edits', 'commands', 'outside', 'sites', 'tools']
}, {
  id: 'asks',
  icon: 'default',
  rows: ['rules', 'unclear', 'person', 'apps', 'blocked']
}];
</script>

<template>
  <div class="wb-bypass-facts" data-testid="workbench-bypass-facts">
    <section v-for="group in GROUPS" :key="group.id" :class="`is-${group.id}`">
      <h4><PermissionMark :name="group.icon" size="bare" />{{ t(`workbenchApproval.bypass.${group.id}`) }}</h4>
      <ul>
        <li v-for="row in group.rows" :key="row">{{ t(`workbenchApproval.bypass.${row}`) }}</li>
      </ul>
    </section>
  </div>
</template>

<style scoped>
.wb-bypass-facts {
  display: grid;
  gap: 14px;
  padding-top: 14px;
}

.wb-bypass-facts h4 {
  align-items: center;
  color: var(--wb-fg-0);
  display: flex;
  font-size: var(--wb-text-sm,13px);
  font-weight: 600;
  gap: 8px;
  margin: 0 0 6px;
}

.wb-bypass-facts ul {
  display: grid;
  gap: 4px;
  list-style: none;
  margin: 0;
  padding: 0 0 0 26px;
}

.wb-bypass-facts li {
  color: var(--wb-fg-2);
  line-height: 1.5;
  position: relative;
}

.wb-bypass-facts li:before {
  background: var(--wb-fg-3);
  content: "";
  height: 4px;
  left: -13px;
  position: absolute;
  top: .55em;
  width: 4px;
}

.is-runs li:before {
  background: #ff7a5c;
}

.is-asks li:before {
  background: #f3c08f;
}
</style>
