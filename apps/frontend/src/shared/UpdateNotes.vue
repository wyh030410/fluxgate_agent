<script setup lang="ts">
import { computed } from "vue";
import { fn_yS } from "@/shared/lib/anchoredToast.js";

const props = defineProps({
  notes: {}
});
const computedValue = computed(() => fn_yS(props.notes));
</script>

<template>
  <div v-if="computedValue.length" class="update-notes" data-testid="update-notes">
    <template v-for="(item, index) in computedValue" :key="index">
      <p v-if="item.kind === 'line'" class="update-notes__line">{{ item.text }}</p>
      <ul v-else-if="item.kind === 'list'" class="update-notes__list">
        <li v-for="(item2, index2) in item.items" :key="index2">{{ item2 }}</li>
      </ul>
      <div v-else class="update-notes__gap" aria-hidden="true" />
    </template>
  </div>
</template>

<style scoped>
.update-notes {
  color: inherit;
  font-size: inherit;
  line-height: 1.6;
  overflow-wrap: anywhere;
}

.update-notes__line {
  margin: 0;
  white-space: pre-wrap;
}

.update-notes__list {
  list-style: disc;
  margin: 0;
  padding-left: 1.25em;
}

.update-notes__list li {
  white-space: pre-wrap;
}

.update-notes__gap {
  height: .5em;
}
</style>
