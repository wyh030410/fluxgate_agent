import { onBeforeUnmount, onMounted, ref, watch } from "vue";

export const hasFiles = event => Array.from(event.dataTransfer?.types ?? []).includes('Files');

/** A file dropped beside a drop zone must do nothing: by default the window would open it. */
let guards = 0;
const refuse = event => {
  if (!hasFiles(event) || event.defaultPrevented) return;
  event.preventDefault();
  if (event.type === 'dragover') event.dataTransfer.dropEffect = 'none';
};
export function useDropGuard() {
  onMounted(() => {
    if (guards++) return;
    window.addEventListener('dragover', refuse);
    window.addEventListener('drop', refuse);
  });
  onBeforeUnmount(() => {
    if (--guards) return;
    window.removeEventListener('dragover', refuse);
    window.removeEventListener('drop', refuse);
  });
}

/**
 * Take files dropped anywhere on `element()` (a whole pane). Listens before the elements inside, so the
 * message box in the pane does not take the same files a second time. Returns the ref "a file is over it".
 */
export function useFileDrop(element, { enabled, onFiles }) {
  const over = ref(false);
  let host = null;
  let timer = null;
  const leave = () => {
    clearTimeout(timer);
    over.value = false;
  };
  function handle(event) {
    if (!hasFiles(event)) return;
    event.preventDefault();
    event.stopPropagation();
    if (event.type === 'drop') {
      leave();
      const files = Array.from(event.dataTransfer.files ?? []);
      if (enabled() && files.length) onFiles(files);
      return;
    }
    if (event.type === 'dragleave') return;
    event.dataTransfer.dropEffect = enabled() ? 'copy' : 'none';
    over.value = enabled();
    // dragover repeats while the file is over the pane; when it stops, the file has left or was dropped elsewhere.
    clearTimeout(timer);
    timer = setTimeout(leave, 600);
  }
  const events = ['dragenter', 'dragover', 'dragleave', 'drop'];
  function detach() {
    for (const name of events) host?.removeEventListener(name, handle, true);
    host = null;
    leave();
  }
  onMounted(() => watch(element, next => {
    detach();
    host = next ?? null;
    for (const name of events) host?.addEventListener(name, handle, true);
  }, { immediate: true, flush: 'post' }));
  onBeforeUnmount(detach);
  return over;
}
