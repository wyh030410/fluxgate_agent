<script setup lang="ts">
import { pathInside } from "@/workbench/lib/fileLinks.js";
import { computed, ref, watch } from "vue";
import { useWorkbenchHost } from "@/shared/lib/uiMode.js";
import { fn_ed } from "@/ssh/lib/sshRemoteApi.js";
import WorkbenchPreviewPane from "@/panels/preview/WorkbenchPreviewPane.vue";

const props = defineProps({
  sessionId: {},
  session: {},
  active: {
    type: Boolean,
    default: true
  },
  target: {
    default: null
  },
  embedded: {
    type: Boolean,
    default: false
  },
  toolsTarget: {
    default: null
  }
});
const emit = defineEmits(['close']);
const workbenchHost = useWorkbenchHost();
const computedValue = computed(() => props.session?.runnerKind === 'wsl');
const disableScripts = ref(true);
watch(() => [computedValue.value, props.sessionId, props.target?.path], async ([arg,, arg2], arg3, arg4) => {
  if (!arg || !arg2) return;
  let value = true;
  arg4(() => {
    value = false;
  });
  disableScripts.value = true;
  try {
    const value2 = await workbenchHost.api.get('/policies');
    if (value) {
      disableScripts.value = value2.effective.disableRemotePreviewScripts?.value === true;
    }
  } catch {}
}, {
  immediate: true
});
const workspaceRoot = computed(() => computedValue.value ? workbenchHost.projects.value.find(project => project.id === props.session?.projectId)?.rootPath ?? null : (props.session?.additionalDirectories ?? []).find(folder => pathInside(folder, props.target?.path)) ?? props.session?.cwd ?? props.session?.ownFolder ?? null);
const target2 = computed(() => props.target ? {
  ...props.target,
  // Another click on the same file opens it anew: it may have been written again.
  request: props.target,
  sessionId: props.sessionId,
  projectId: props.session?.projectId ?? null,
  workspaceRoot: workspaceRoot.value,
  ...(computedValue.value ? {
    path: fn_ed(props.target.path, props.session?.cwd),
    remoteRestricted: true,
    disableScripts: disableScripts.value
  } : {})
} : null);
</script>

<template>
  <WorkbenchPreviewPane
    :target="target2"
    :workspace-root="workspaceRoot"
    :embedded="embedded"
    :tools-target="toolsTarget"
    data-panel-host="preview"
    @close="emit('close')"
  />
</template>
