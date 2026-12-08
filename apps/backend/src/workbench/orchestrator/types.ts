// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { createHash as createHash13 } from "node:crypto";
function sessionHref(sessionId2) {
  return `#wb-session:${sessionId2}`;
}
function stableUuid(name40) {
  let h = createHash13("sha256").update(`fluxgate-workbench-orchestrator\0${name40}`).digest();
  h[6] = h[6] & 15 | 80, h[8] = h[8] & 63 | 128;
  let hex3 = h.subarray(0, 16).toString("hex");
  return `${hex3.slice(0, 8)}-${hex3.slice(8, 12)}-${hex3.slice(12, 16)}-${hex3.slice(16, 20)}-${hex3.slice(20, 32)}`;
}
function clip4(text9, max3) {
  let chars = Array.from(text9);
  return chars.length > max3 ? `${chars.slice(0, max3).join("")}\u2026` : text9;
}

export { clip4, sessionHref, stableUuid };
