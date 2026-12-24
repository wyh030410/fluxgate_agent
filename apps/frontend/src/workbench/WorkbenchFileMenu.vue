<script setup lang="ts">
import { nextTick, ref, unref } from "vue";
import { max3 } from "@/shared/lib/collabConfig.js";
import { useWorkbenchHost } from "@/shared/lib/uiMode.js";
import { useTranscriptViewMode } from "@/ssh/lib/workbenchUiState.js";
import { fn_Dl, fn_Vr } from "@/workbench/lib/attachments.js";
import { fn_nd } from "@/workbench/lib/fileMenu.js";
import WorkbenchContextMenu from "@/workbench/WorkbenchContextMenu.vue";

const props = defineProps({
  sessionId: {},
  readOnly: {
    type: Boolean
  }
});
const workbenchHost = useWorkbenchHost();
const transcriptViewMode = useTranscriptViewMode(workbenchHost);
const workbench = globalThis.window?.studioDesktop?.workbench;
const bridge = workbench?.openIn ? fn_nd(workbench.openIn) : undefined;
const menu = ref(null);
const target = ref({
  kind: 'file',
  sessionId: props.sessionId,
  path: '',
  source: 'files'
});
const state2 = ref(false);
async function stageAttachment(arg) {
  const value = transcriptViewMode.draftOf(arg.sessionId);
  if (fn_Vr(value.attachments) >= max3) throw new Error('ATTACHMENT_LIMIT');
  const localId = fn_Dl(),
    name = arg.path.split(/[\\/]/).filter(Boolean).pop() || arg.path;
  value.attachments.push({
    localId,
    name,
    size: 0,
    status: 'uploading',
    attachmentId: null,
    errorCode: null
  });
  try {
    const attachment = (await workbenchHost.api.post('/attachments/workspace', {
      sessionId: arg.sessionId,
      path: arg.path
    }))?.attachment;
    if (!attachment?.attachmentId) throw new Error('ATTACH_FAILED');
    value.attachments = value.attachments.map(attachment2 => attachment2.localId === localId ? {
      ...attachment2,
      name: attachment.name || name,
      size: Number(attachment.size) || 0,
      status: 'ready',
      attachmentId: attachment.attachmentId,
      errorCode: null
    } : attachment2);
  } catch (error) {
    throw value.attachments = value.attachments.filter(attachment => attachment.localId !== localId), error;
  }
}
async function open(arg) {
  if (arg.path) {
    target.value = {
      kind: 'file',
      sessionId: props.sessionId,
      path: arg.path,
      source: arg.source
    };
    state2.value = arg.directory === true;
    await nextTick();
    menu.value?.openMenu(new MouseEvent('contextmenu', {
      clientX: arg.x,
      clientY: arg.y
    }));
  }
}
defineExpose({
  open,
  stageAttachment
});
</script>

<template>
  <WorkbenchContextMenu
    ref_key="menu"
    ref="menu"
    class="wb-file-menu"
    :target="target"
    :bridge="bridge"
    :stage-attachment="state2 ? undefined : stageAttachment"
    :read-only="readOnly"
    data-testid="workbench-file-menu"
  >
    <span class="wb-file-menu__anchor" aria-hidden="true" />
  </WorkbenchContextMenu>
</template>

<style scoped>
.wb-file-menu {
  height: 0;
  overflow: visible;
  position: absolute;
  width: 0;
}

.wb-file-menu__anchor {
  display: block;
  height: 0;
  width: 0;
}
</style>
