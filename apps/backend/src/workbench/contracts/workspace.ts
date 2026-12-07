// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { WorkbenchError } from "../errors";

function normalizeWorkspacePath(input2) {
  if (typeof input2 != "string" || input2.includes("\0")) throw outside(input2);
  let unified = input2.replace(/\\/g, "/");
  if (unified.startsWith("/") || /^[A-Za-z]:/.test(unified) || unified.startsWith("//")) throw outside(input2);
  let parts = [];
  for (let seg of unified.split("/"))
    if (!(seg === "" || seg === ".")) {
      if (seg === ".." || !isPortableSegment(seg)) throw outside(input2);
      parts.push(seg);
    }
  return parts.join("/");
}
function isPortableSegment(seg) {
  return /[\x00-\x1f<>:"|?*]/.test(seg) || /[. ]$/.test(seg) ? !1 : !RESERVED_DEVICE_NAMES.test(seg.split(".")[0].replace(/ +$/, ""));
}
function outside(input2) {
  return new WorkbenchError("WORKSPACE_PATH_OUTSIDE", "path is outside the workspace", { detail: String(input2).slice(0, 200) });
}
let RESERVED_DEVICE_NAMES;

    RESERVED_DEVICE_NAMES = /^(con|prn|aux|nul|com[1-9¹²³]|lpt[1-9¹²³]|conin\$|conout\$)$/i;

export { RESERVED_DEVICE_NAMES, isPortableSegment, normalizeWorkspacePath, outside };
