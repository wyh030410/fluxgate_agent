<script lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from "vue";
import { useWorkbenchHost } from "@/shared/lib/uiMode.js";
import { fn_Jo } from "@/workbench/lib/sessionFolders.js";
import WorkbenchContentEntries from "@/workbench/WorkbenchContentEntries.vue";

function fn__d(arg, arg2) {
  return arg ? arg2 && arg2.seq > arg.seq ? arg2 : arg : arg2;
}
function fn_NI2(arg, arg2) {
  const fn = (arg3, arg4) => 'workbench.content.read.' + JSON.stringify([arg2, arg3, arg4]);
  function fn2(arg3, arg4) {
    const item = arg.getItem(fn(arg3, arg4));
    if (item === null) return null;
    try {
      const value = JSON.parse(item);
      return fn_Jo(value);
    } catch {
      return null;
    }
  }
  return {
    snapshot: arg3 => ({
      plan: fn2(arg3, 'plan'),
      tasks: fn2(arg3, 'tasks')
    }),
    mark(arg3, arg4, arg5) {
      const value = fn_Jo(arg5),
        value2 = fn2(arg3, arg4),
        value3 = fn__d(value2, value);
      return value3 && value3 !== value2 && arg.setItem(fn(arg3, arg4), JSON.stringify(value3)), value3;
    }
  };
}
function fn_OI2(arg) {
  const state2 = reactive({}),
    fn = arg2 => state2[arg2] ?? (state2[arg2] = {
      plan: null,
      tasks: null
    });
  function fn2(arg2, arg3, arg4) {
    const value = fn(arg2);
    value[arg3] = fn__d(value[arg3], arg4);
  }
  const dispose = arg.onChanged(arg2 => fn2(arg2.sessionId, arg2.kind, arg2.cursor));
  return {
    snapshot: arg2 => fn(arg2),
    async load(arg2) {
      const snapshotResult = await arg.snapshot(arg2);
      for (const [item, item2] of Object.entries(snapshotResult.cursors ?? {})) {
        fn2(item, 'plan', item2.plan);
        fn2(item, 'tasks', item2.tasks);
      }
    },
    async mark(arg2, arg3, arg4) {
      fn2(arg2, arg3, arg4);
      const value = await arg.mark(arg2, arg3, arg4.seq, arg4.hash);
      return value.cursor && fn2(arg2, arg3, value.cursor), fn(arg2)[arg3];
    },
    dispose
  };
}
</script>

<script setup lang="ts">
const props = defineProps({
  session: {}
});
const emit = defineEmits(['openPlan']);
const workbenchHost = useWorkbenchHost();
const contentRead = globalThis.window?.studioDesktop?.workbench?.contentRead;
const value = contentRead ? fn_OI2(contentRead) : null;
const state2 = ref(0);
const visible = ref(false);
const computedValue = computed(() => !value && typeof window < 'u' && workbenchHost.accountId.value ? fn_NI2(window.localStorage, workbenchHost.accountId.value) : null);
const read = computed(() => (state2.value, value?.snapshot(props.session.id) ?? computedValue.value?.snapshot(props.session.id) ?? {}));
watch(() => [props.session.id, workbenchHost.accountId.value], () => {
  value?.load([props.session.id]).catch(() => {});
}, {
  immediate: true
});
function fn() {
  visible.value = document.visibilityState !== 'hidden';
}
async function handleRead(arg, arg2, arg3) {
  try {
    if (value) {
      await value.mark(arg, arg2, arg3);
    } else {
      computedValue.value?.mark(arg, arg2, arg3);
      state2.value++;
    }
  } catch {}
}
onMounted(() => {
  fn();
  document.addEventListener('visibilitychange', fn);
});
onBeforeUnmount(() => {
  value?.dispose();
  document.removeEventListener('visibilitychange', fn);
});
</script>

<template>
  <WorkbenchContentEntries :session="session" :read="read" :visible="visible" @read="handleRead" @open-plan="emit('openPlan')" />
</template>
