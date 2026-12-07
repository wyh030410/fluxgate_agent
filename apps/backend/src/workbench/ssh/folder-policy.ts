// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { normalizeRemoteFolderEntry } from "../contracts/policy";

import path53 from "node:path";
function normalizeFolderAllowlist(list) {
  if (list == null) return null;
  let out2 = [];
  for (let item of list) {
    let norm3 = normalizeRemoteFolderEntry(item);
    norm3 !== null && !out2.includes(norm3) && out2.push(norm3);
  }
  return out2;
}
function normalizeAbsoluteRemotePath(p) {
  if (typeof p != "string" || !p.startsWith("/") || /[\u0000]/.test(p)) return null;
  let n = path53.posix.normalize(p);
  return n.length > 1 && n.endsWith("/") ? n.slice(0, -1) : n;
}
function inside(folder, root2) {
  return folder === root2 || folder.startsWith(root2 === "/" ? "/" : `${root2}/`);
}
function expandFolderAllowlist(list, homes) {
  let knownHomes = [...new Set(homes.map((h) => h ? normalizeAbsoluteRemotePath(h) : null).filter((h) => h !== null))], out2 = [];
  for (let entry2 of list)
    if (entry2 === "~" || entry2.startsWith("~/"))
      for (let home of knownHomes) out2.push(entry2 === "~" ? home : path53.posix.join(home, entry2.slice(2)));
    else {
      let abs = normalizeAbsoluteRemotePath(entry2);
      abs && out2.push(abs);
    }
  return [...new Set(out2)];
}
function remoteFolderVerdict(folder, allowlist, homes = []) {
  if (allowlist === null) return "allowed";
  let abs = normalizeAbsoluteRemotePath(folder);
  if (abs === null) return "refused";
  if (expandFolderAllowlist(allowlist, homes).some((root2) => inside(abs, root2))) return "allowed";
  let hasHomeEntry = allowlist.some((e10) => e10 === "~" || e10.startsWith("~/")), homeKnown = homes.some((h) => h && normalizeAbsoluteRemotePath(h));
  return hasHomeEntry && !homeKnown ? "unknown" : "refused";
}
let FOLDER_RESTRICTED_HINT;

    FOLDER_RESTRICTED_HINT = "ssh_folder_restricted";

export { FOLDER_RESTRICTED_HINT, expandFolderAllowlist, inside, normalizeAbsoluteRemotePath, normalizeFolderAllowlist, remoteFolderVerdict };
