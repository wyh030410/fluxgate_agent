// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import * as fs8 from "fs";
var DEFAULT = {
  maximized: true,
  x: -1,
  y: -1,
  width: 1440,
  height: 900
};
function readWindowState(file) {
  try {
    const raw = fs8.readFileSync(file, "utf8");
    const parsed = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) return { ...DEFAULT };
    const { maximized, x, y, width, height } = parsed;
    if (typeof maximized !== "boolean" || typeof x !== "number" || typeof y !== "number" || typeof width !== "number" || typeof height !== "number" || !Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(width) || !Number.isFinite(height) || width < 400 || height < 300) {
      return { ...DEFAULT };
    }
    return { maximized, x, y, width, height };
  } catch {
    return { ...DEFAULT };
  }
}
function writeWindowState(file, state2) {
  try {
    const tmp = `${file}.tmp`;
    fs8.writeFileSync(tmp, JSON.stringify(state2, null, 2), "utf8");
    fs8.renameSync(tmp, file);
  } catch {
  }
}
function isOnScreen(state2, screens) {
  if (state2.x === -1 && state2.y === -1) return false;
  const margin = 50;
  return screens.some((s) => {
    const { x, y, width, height } = s.bounds;
    return state2.x >= x - margin && state2.x + state2.width <= x + width + margin && state2.y >= y - margin && state2.y + state2.height <= y + height + margin;
  });
}

export { DEFAULT, isOnScreen, readWindowState, writeWindowState };
