import { computed, getCurrentScope, onScopeDispose, reactive, watch } from "vue";
import { fn_workbench } from "@/shared/lib/workbenchClient.js";
import { libraryVersion } from "@/settings/library/libraryApi.js";

const errorCode = error => error?.data?.error?.hint ?? error?.error?.hint ?? error?.hint ?? null;

/**
 * The Claude setup a folder brings itself and the user's answer to it. `source` gives the folder
 * ({ sessionId } | { projectId } | { folderHandle } | { rootPath }), {} without a folder, or null for "not now".
 */
export function useFolderSetup(source, api = fn_workbench()) {
  const state = reactive({ setup: null, names: null, busy: false, error: null });
  let run = 0;
  async function load() {
    const ref = source(),
      id = ++run;
    if (!ref) {
      state.setup = state.names = null;
      return;
    }
    try {
      const value = await api.post('/folder-setup/view', ref);
      if (id === run) {
        state.setup = value.setup;
        state.names = value.names;
      }
    } catch {
      if (id === run) state.setup = null; // Not reachable: the engine then starts without it, too.
    }
  }
  async function decide(trust) {
    const ref = source(),
      setup = state.setup;
    if (!ref || !setup || state.busy) return;
    state.busy = true;
    state.error = null;
    try {
      await api.post('/folder-setup/decide', { ...ref, fingerprint: setup.fingerprint, trust });
      await load();
    } catch (error) {
      state.error = errorCode(error) === 'folder_setup_changed' ? 'changed' : 'failed';
      await load();
    } finally {
      state.busy = false;
    }
  }
  const stop = watch(() => JSON.stringify(source()), () => {
    state.error = null;
    load();
  }, { immediate: true });
  // Skills or sub-agents were written, removed or switched in the settings.
  const stopLibrary = watch(libraryVersion, load);
  function dispose() {
    run++;
    stop();
    stopLibrary();
  }
  if (getCurrentScope()) onScopeDispose(dispose);
  return {
    dispose,
    state,
    reload: load,
    decide,
    visible: computed(() => !!state.setup && state.setup.required && !state.setup.trusted && !state.setup.declined)
  };
}
