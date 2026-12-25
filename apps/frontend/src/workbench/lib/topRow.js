// The top row of the window is one: at its left the title of the session, above the panels their tabs. The session says how
// much of it the panels take, the strip with the title keeps out of that.
import { ref } from "vue";

export const panelsAbove = ref(0);
let owner = null;

/** `width`: pixels from the right edge of the window; null gives the place back. */
export function takeTopRow(id, width) {
  if (width === null && owner !== id) return;
  owner = width === null ? null : id;
  panelsAbove.value = width ?? 0;
}
