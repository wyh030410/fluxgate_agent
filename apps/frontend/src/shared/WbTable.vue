<script setup lang="ts">
import { unref, useSlots } from "vue";

defineOptions({
  name: 'WbTable',
  inheritAttrs: false
});
defineProps({
  columns: {
    default: undefined
  },
  rows: {
    default: () => []
  },
  rowKey: {
    default: 'id'
  },
  variant: {
    default: 'default'
  },
  compact: {
    type: Boolean,
    default: false
  },
  caption: {
    default: undefined
  },
  emptyText: {
    default: '暂无数据'
  }
});
const emit = defineEmits(['rowClick']);
const slots = useSlots();
</script>

<template>
  <div
    class="wb-table-wrap"
    :class="[`wb-table-wrap--${variant}`, { 'is-compact': compact }]"
    :data-variant="variant"
    data-slot="table-container"
    v-bind="$attrs"
  >
    <table class="wb-table" data-slot="table">
      <caption v-if="caption || slots.caption" class="wb-table__caption" data-slot="table-caption">
        <slot name="caption">{{ caption }}</slot>
      </caption>
      <template v-if="columns">
        <thead class="wb-table__head" data-slot="table-header">
          <tr class="wb-table__row" data-slot="table-row">
            <th
              v-for="column in columns"
              :key="column.key"
              scope="col"
              class="wb-table__th"
              :style="{ textAlign: column.align ?? 'left', width: column.width }"
              data-slot="table-head"
            >{{ column.label }}</th>
          </tr>
        </thead>
        <tbody class="wb-table__body" data-slot="table-body">
          <tr
            v-for="(row, index) in rows"
            :key="String(row[rowKey] ?? index)"
            class="wb-table__row is-hoverable"
            data-slot="table-row"
            @click="emit('rowClick', row, index)"
          >
            <td
              v-for="column in columns"
              :key="column.key"
              class="wb-table__td"
              :style="{ textAlign: column.align ?? 'left' }"
              data-slot="table-cell"
            >
              <slot :name="`cell-${column.key}`" :row="row" :value="row[column.key]" :index="index">{{ row[column.key] ?? '' }}</slot>
            </td>
          </tr>
          <tr v-if="!rows.length" class="wb-table__row wb-table__empty-row">
            <td :colspan="columns.length" class="wb-table__td wb-table__empty">
              <slot name="empty">{{ emptyText }}</slot>
            </td>
          </tr>
        </tbody>
        <tfoot v-if="slots.foot" class="wb-table__foot" data-slot="table-footer">
          <slot name="foot" />
        </tfoot>
      </template>
      <slot v-else />
    </table>
  </div>
</template>

<style>
.wb-table-wrap {
  box-sizing: border-box;
  overflow-x: auto;
  position: relative;
  width: 100%;
}

.wb-table {
  border-collapse: collapse;
  caption-side: bottom;
  color: var(--wb-fg-1);
  font-size: var(--wb-text-sm,13px);
  font-variant-numeric: tabular-nums;
  width: 100%;
}

.wb-table-wrap--card .wb-table {
  border-collapse: separate;
  border-spacing: 0;
}

.wb-table th,
.wb-table__th {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs,12px);
  font-weight: 500;
  height: 36px;
  line-height: 1.2;
  padding: 0 12px;
  text-align: left;
}

.wb-table td,
.wb-table th,
.wb-table__td,
.wb-table__th {
  border-bottom: 1px solid var(--wb-border);
  vertical-align: middle;
  white-space: nowrap;
}

.wb-table td,
.wb-table__td {
  line-height: 1.4;
  padding: 10px 12px;
}

.wb-table-wrap.is-compact .wb-table__th,
.wb-table-wrap.is-compact th {
  height: 32px;
  padding: 0 10px;
}

.wb-table-wrap.is-compact .wb-table__td,
.wb-table-wrap.is-compact td {
  padding: 7px 10px;
}

.wb-table tbody tr:last-child td,
.wb-table__body .wb-table__row:last-child .wb-table__td {
  border-bottom: 0;
}

.wb-table tbody tr:hover td,
.wb-table__body .wb-table__row.is-hoverable:hover .wb-table__td {
  background: var(--wb-bg-hover);
}

.wb-table tfoot td,
.wb-table__foot td {
  background: var(--wb-bg-subtle);
  border-bottom: 0;
  border-top: 1px solid var(--wb-border);
  font-weight: 500;
}

.wb-table__empty {
  color: var(--wb-fg-3);
  padding: 24px 12px !important;
  text-align: center !important;
}

.wb-table__caption {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs,12px);
  margin-top: 10px;
}
</style>
