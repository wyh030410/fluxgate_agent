// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { createHash as createHash27 } from "node:crypto";
function kindOf(x2, y2) {
  if (CONFLICTS.has(x2 + y2)) return "conflicted";
  let letters = x2 + y2;
  return letters.includes("R") ? "renamed" : letters.includes("C") ? "copied" : letters.includes("T") ? "type_changed" : x2 === "A" ? "added" : letters.includes("D") ? "deleted" : "modified";
}
function parsePorcelainZ2(out2) {
  let result2 = { tracked: [], untracked: [] }, parts = out2.split("\0");
  for (let i = 0; i < parts.length; i++) {
    let entry2 = parts[i];
    if (entry2.length < 4) continue;
    let x2 = entry2[0], y2 = entry2[1], file4 = entry2.slice(3);
    if (x2 === "?" && y2 === "?") {
      result2.untracked.push(file4);
      continue;
    }
    if (x2 === "!" && y2 === "!") continue;
    let change = { path: file4, index: x2, worktree: y2, kind: kindOf(x2, y2) };
    (x2 === "R" || x2 === "C" || y2 === "R" || y2 === "C") && (change.from = parts[i + 1], i++), result2.tracked.push(change);
  }
  return result2;
}
function statusFingerprint(head2, porcelain) {
  return createHash27("sha256").update(head2).update("\0").update(porcelain).digest("hex");
}
let CONFLICTS;

    CONFLICTS = /* @__PURE__ */ new Set(["DD", "AU", "UD", "UA", "DU", "AA", "UU"]);

export { CONFLICTS, kindOf, parsePorcelainZ2, statusFingerprint };
