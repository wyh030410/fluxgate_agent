<script lang="ts">
import { computed, unref } from "vue";
import { const_Xu, useDirectorCtx } from "@/pages/director/lib/directorDefaults.js";
import { const_Cy2, const_po, fn_Yr } from "@/vendor/vue-flow.js";

function fn_Pk(arg) {
  const role = arg.role;
  return role != null && const_Xu.includes(role) ? role : 'input';
}
function fn_flowRoleFirst(arg) {
  switch (arg) {
    case 'first':
      return 'director.flow.role.first';
    case 'last':
      return 'director.flow.role.last';
    case 'reference':
      return 'director.flow.role.reference';
    default:
      return;
  }
}
</script>

<script setup lang="ts">
defineOptions({
  inheritAttrs: false
});
const props = defineProps({
  id: {},
  sourceX: {},
  sourceY: {},
  targetX: {},
  targetY: {},
  sourcePosition: {},
  targetPosition: {},
  data: {},
  selected: {
    type: Boolean
  },
  markerEnd: {}
});
const {
  t,
  cycleEdgeRole
} = useDirectorCtx();
const computedValue = computed(() => fn_Pk(props.data.edge));
const computedValue2 = computed(() => fn_flowRoleFirst(computedValue.value));
const stroke = computed(() => computedValue.value === 'first' || computedValue.value === 'last' ? 'var(--brand)' : 'var(--text-3)');
const computedValue3 = computed(() => fn_Yr({
  sourceX: props.sourceX,
  sourceY: props.sourceY,
  sourcePosition: props.sourcePosition,
  targetX: props.targetX,
  targetY: props.targetY,
  targetPosition: props.targetPosition
}));
</script>

<template>
  <const_po
    :id="id"
    :path="computedValue3[0]"
    :marker-end="markerEnd"
    :style="{ stroke: stroke, strokeWidth: selected ? 2.5 : 1.5, strokeDasharray: computedValue === 'input' ? '5 4' : undefined }"
  />
  <const_Cy2 v-if="computedValue2">
    <button
      type="button"
      :class="['flow-role-chip nodrag nopan', `role-${computedValue}`, { selected: selected }]"
      :style="{ transform: `translate(-50%, -50%) translate(${computedValue3[1]}px, ${computedValue3[2]}px)` }"
      :title="t('director.flow.role.switchHint')"
      :data-flow-edge-id="data.edge.id"
      data-testid="flow-role-chip"
      @click.stop="cycleEdgeRole(data.edge.id)"
    >{{ t(computedValue2) }}</button>
  </const_Cy2>
</template>

<style scoped>
.flow-role-chip {
  background: var(--bg-1);
  border: 1px solid var(--border);
  border-radius: 9px;
  color: var(--text-2);
  cursor: pointer;
  font-size: 10px;
  font-weight: 600;
  height: 18px;
  line-height: 16px;
  padding: 0 7px;
  pointer-events: all;
  position: absolute;
  transition: background .12s,border-color .12s,color .12s;
  white-space: nowrap;
}

.flow-role-chip:hover {
  border-color: var(--text-3);
  color: var(--text-1);
}

.flow-role-chip.role-first,
.flow-role-chip.role-last {
  background: var(--brand-bg);
  border-color: var(--brand);
  color: var(--brand);
}

.flow-role-chip.selected {
  box-shadow: 0 0 0 2px var(--brand-bg);
}
</style>
