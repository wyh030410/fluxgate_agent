<script setup>
import { computed, ref, unref } from "vue";
import FlowLinks from "@/ui/flow-links/FlowLinks.vue";

const state = ref(2);
const list = ['done', 'brand', 'muted', 'climax', 'character'];
const links = computed(() => [...[1, 2, 3, 4, 5].map(item => ({
  from: 'root',
  to: `b${item}`,
  tone: list[item - 1],
  active: state.value === item,
  faint: item === 3
})), ...(state.value ? [{
  from: `b${state.value}`,
  to: 'panel',
  active: true
}] : [])]);
const links2 = [1, 2, 3, 4, 5, 6, 7, 8].map(item => ({
  from: `e${item}`,
  to: `e${item + 1}`,
  tone: item < 4 ? 'done' : item === 4 ? 'brand' : 'muted',
  active: item === 4,
  faint: item > 4
}));
</script>

<template>
  <div class="demo">
    <h2>vertical</h2>
    <div class="tree">
      <FlowLinks :links="links" />
      <div class="row">
        <div class="node" data-flow-id="root">根</div>
      </div>
      <div class="row">
        <div
          v-for="item in 5"
          :key="item"
          class="node"
          :class="{ on: state === item }"
          :data-flow-id="`b${item}`"
          @click="state = state === item ? 0 : item"
        >分支 {{ item }}</div>
      </div>
      <div v-if="state" class="panel" data-flow-id="panel">详情面板（分支 {{ state }}）</div>
    </div>
    <h2>horizontal（上下错位）</h2>
    <div class="tree zig">
      <FlowLinks :links="links2" direction="horizontal" />
      <div
        v-for="item in 9"
        :key="item"
        class="node"
        :class="{ low: item % 2 === 0 }"
        :data-flow-id="`e${item}`"
      >第 {{ item }} 集</div>
    </div>
  </div>
</template>

<style scoped>
.demo {
  height: 100%;
  overflow: auto;
  padding: 32px;
}

h2 {
  font-size: 14px;
  margin: 16px 0;
}

.tree {
  align-items: center;
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  flex-direction: column;
  gap: 56px;
  padding: 24px;
  position: relative;
}

.row,
.tree {
  display: flex;
}

.row {
  gap: 28px;
}

.node {
  background: var(--surface-raised);
  border: 1px solid var(--border-strong);
  border-radius: 12px;
  cursor: pointer;
  padding: 10px 18px;
  position: relative;
  transition: transform .18s var(--ease-out),border-color .18s var(--ease-out),box-shadow .18s var(--ease-out);
  z-index: 1;
}

.node:hover {
  transform: translateY(-2px);
}

.node.on {
  border-color: var(--brand);
  box-shadow: 0 0 0 3px var(--brand-glow);
}

.panel {
  background: var(--surface-raised);
  border: 1px solid var(--brand-border);
  border-radius: 14px;
  padding: 28px;
  position: relative;
  width: 80%;
  z-index: 1;
}

.zig {
  align-items: flex-start;
  flex-direction: row;
  gap: 0;
}

.zig .node {
  margin-right: -24px;
}

.zig .node.low {
  margin-top: 84px;
}
</style>
