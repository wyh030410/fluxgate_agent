// The session in use lets other parts of the window (the search) open its panels.
import { shallowRef } from "vue";

/** (panel) => void, null while no session is open. */
export const panelOpener = shallowRef(null);

/** Returns what takes the offer back. */
export function offerPanelOpener(open) {
  panelOpener.value = open;
  return () => {
    if (panelOpener.value === open) panelOpener.value = null;
  };
}
