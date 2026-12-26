// Stop a background task and read its output, live while it runs; for the details section and the tasks panel.
import { computed, onBeforeUnmount, ref, shallowRef, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useWorkbenchHost } from "@/shared/lib/uiMode.js";
import { Class_Ps } from "@/shared/lib/workbenchClient.js";

export const OUTPUT_REFRESH_MS = 2000;

/** `props`: sessionId, session and, for a panel that can be hidden, active. */
export function useBackgroundTasks(props) {
  const { t, te } = useI18n();
  const host = useWorkbenchHost();
  const stoppingIds = ref([]);
  const stopErrors = ref({});
  const output = shallowRef(null);
  let asked = 0;
  const subagents = computed(() => props.session?.subagents ?? []);
  const backgroundTasks = computed(() => props.session?.backgroundTasks ?? []);
  const running = taskId => [...subagents.value, ...backgroundTasks.value].some(item => item.taskId === taskId && item.status === 'running');
  function errorText(error) {
    const key = `workbenchChat.errors.${error.code}`;
    return te(`${key}.title`) ? `${t(`${key}.title`)}\uFF1A${t(`${key}.reason`)}` : error.message;
  }
  /** `quiet`: the refresh in the background. It shows no progress, and a failure leaves the text as it is. */
  async function loadOutput(taskId, quiet = false) {
    const before = output.value?.taskId === taskId ? output.value : null;
    if (quiet && (!before || before.loading)) return;
    const turn = quiet ? asked : ++asked;
    if (!quiet) {
      output.value = { taskId, loading: true, error: null, text: before?.text ?? null, truncated: before?.truncated ?? false, totalBytes: before?.totalBytes ?? null };
    }
    let next;
    try {
      const result = await host.api.taskOutput(props.sessionId, taskId);
      next = { taskId, loading: false, error: null, text: result?.text ?? null, truncated: !!result?.truncated, totalBytes: result?.totalBytes ?? null };
    } catch (error) {
      if (quiet) return;
      next = { taskId, loading: false, error: error instanceof Class_Ps ? errorText(error.body) : t('workbenchShell.panels.outputFailed'), text: null, truncated: false, totalBytes: null };
    }
    if (turn === asked) output.value = next;
  }
  function closeOutput() {
    output.value = null;
    asked++;
  }
  const live = computed(() => !!output.value && props.active !== false && running(output.value.taskId));
  let timer = null;
  let reading = false;
  async function tick() {
    if (reading || !output.value || document.visibilityState === 'hidden') return;
    reading = true;
    await loadOutput(output.value.taskId, true);
    reading = false;
  }
  watch(live, (now, before) => {
    clearInterval(timer);
    timer = null;
    if (now) timer = setInterval(tick, OUTPUT_REFRESH_MS);
    // What it wrote last, and what was missed while the panel was hidden.
    if ((now || before) && output.value) loadOutput(output.value.taskId, true);
  }, { immediate: true });
  onBeforeUnmount(() => {
    clearInterval(timer);
    asked++;
  });
  async function stop({ taskId }) {
    if (stoppingIds.value.includes(taskId)) return;
    const settle = message => {
      if (message) stopErrors.value = { ...stopErrors.value, [taskId]: message };
      stoppingIds.value = stoppingIds.value.filter(id => id !== taskId);
    };
    stoppingIds.value = [...stoppingIds.value, taskId];
    const { [taskId]: _, ...others } = stopErrors.value;
    stopErrors.value = others;
    const result = await host.command({ type: 'background.stop', sessionId: props.sessionId, taskId });
    if (!result.ok) settle(errorText(result.error));else if (result.stopped === false) settle(t('workbenchShell.panels.stopNotRunning'));
  }
  function copyId({ taskId }) {
    globalThis.navigator?.clipboard?.writeText?.(taskId).catch(() => {});
  }
  watch([subagents, backgroundTasks], () => {
    if (stoppingIds.value.length) stoppingIds.value = stoppingIds.value.filter(running);
  });
  watch(() => props.sessionId, closeOutput);
  return { subagents, backgroundTasks, stoppingIds, stopErrors, output, loadOutput, closeOutput, stop, copyId };
}
