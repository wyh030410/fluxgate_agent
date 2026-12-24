// The pixel pet beside the chat box: whether it is shown, and what a session means to it.
import { readonly, ref } from "vue";

const storageKey = 'fluxgate-agent:composer-pet';

function readEnabled() {
  try {
    return localStorage.getItem(storageKey) !== 'off';
  } catch {
    return true;
  }
}

const enabled = ref(readEnabled());

// Another window of the app changed the setting.
if (typeof window !== 'undefined') {
  window.addEventListener('storage', event => {
    if (event.key === storageKey || event.key === null) enabled.value = readEnabled();
  });
}

export const petEnabled = readonly(enabled);

export function setPetEnabled(value) {
  enabled.value = value;
  try {
    localStorage.setItem(storageKey, value ? 'on' : 'off');
  } catch {}
}

const failedStops = new Set(['error', 'max_tokens', 'max_turns', 'max_budget', 'refusal']);

/**
 * How the last turn of a session ended.
 * `turnId` changes when a turn has finished; `endedAt` tells a fresh one from history that is still loading.
 */
export function lastTurnOutcome(view) {
  let sawError = false;
  for (let index = view.transcript.length - 1; index >= 0; index--) {
    const item = view.transcript[index];
    if (item.type === 'error') sawError = true;
    if (item.type === 'turn') {
      const failed = view.state === 'error' || sawError || failedStops.has(item.stopReason);
      return { turnId: item.id, endedAt: item.ts, status: failed ? 'error' : item.stopReason === 'interrupted' ? 'stopped' : 'idle' };
    }
  }
  return { turnId: null, endedAt: null, status: view.state === 'error' || sawError ? 'error' : 'idle' };
}
