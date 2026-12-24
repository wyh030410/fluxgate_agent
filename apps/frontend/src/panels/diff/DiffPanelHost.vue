<script setup lang="ts">
import { computed, ref, shallowRef, watch } from "vue";
import { useI18n } from "vue-i18n";
import { Class_Ps } from "@/shared/lib/workbenchClient.js";
import { useWorkbenchHost } from "@/shared/lib/uiMode.js";
import WorkbenchDiffPane from "@/panels/diff/WorkbenchDiffPane.vue";

const props = defineProps({
  sessionId: {},
  session: {},
  active: {
    type: Boolean,
    default: true
  },
  reviewTarget: {},
  embedded: {
    type: Boolean,
    default: false
  },
  toolsTarget: {
    default: null
  }
});
const emit = defineEmits(['close']);
const {
  t,
  te
} = useI18n();
const workbenchHost = useWorkbenchHost();
const snapshot = shallowRef(null);
const state = ref(false);
const error = ref(null);
let value = null;
let count = 0;
const computedValue = computed(() => {
  const diff = props.session?.diff;
  return diff ? diff.version ?? `${diff.files}:${diff.additions}:${diff.deletions}` : 'none';
});
const archived = computed(() => props.session?.state === 'archived');
function fn(arg) {
  const value2 = `workbenchChat.errors.${arg.code}`;
  return te(`${value2}.title`) ? `${t(`${value2}.title`)}\uFF1A${t(`${value2}.reason`)}` : arg.message;
}
async function handleRefresh() {
  const value2 = ++count,
    value3 = computedValue.value;
  state.value = true;
  error.value = null;
  try {
    const diffResult = await workbenchHost.api.diff(props.sessionId);
    if (value2 !== count) return;
    snapshot.value = diffResult;
    value = value3;
  } catch (error2) {
    if (value2 !== count) return;
    error.value = error2 instanceof Class_Ps ? fn(error2.body) : t('workbenchShell.panels.diffLoadFailed');
  } finally {
    if (value2 === count) {
      state.value = false;
    }
  }
}
async function submit(arg) {
  error.value = null;
  const comments = arg.comments.map(comment => ({
      path: comment.filePath,
      line: comment.lineNumber,
      endLine: null,
      side: comment.side,
      text: comment.text,
      version: comment.diffVersion || null
    })),
    value2 = await workbenchHost.command({
      type: 'diff.comments.submit',
      sessionId: props.sessionId,
      comments
    });
  if (!value2.ok) throw error.value = fn(value2.error), new Error(value2.error.code);
}
watch([() => props.active, computedValue], ([arg]) => {
  if (arg && (snapshot.value === null || value !== computedValue.value) && !state.value) {
    handleRefresh();
  }
}, {
  immediate: true
});
</script>

<template>
  <WorkbenchDiffPane
    :snapshot="snapshot"
    :review-target="reviewTarget"
    :loading="state &amp;&amp; !snapshot"
    :archived="archived"
    :submit="submit"
    :error="error"
    :embedded="embedded"
    :tools-target="toolsTarget"
    data-panel-host="diff"
    @refresh="handleRefresh"
    @close="emit('close')"
  />
</template>
