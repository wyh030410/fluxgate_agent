// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { WorkbenchError } from "../errors";

import fs65 from "node:fs";
import path82 from "node:path";
function isLocalAbsolutePath(value) {
  return typeof value != "string" || value.length === 0 || value.length > PATH_MAX || value.includes("\0") ? !1 : /^[A-Za-z]:[\\/]/.test(value) ? !0 : value.startsWith("\\") ? !1 : value.startsWith("/") && !value.startsWith("//");
}
function assertLocalAbsolutePath(value, what) {
  if (!isLocalAbsolutePath(value))
    throw new WorkbenchError("FORBIDDEN", `${what} must be a local absolute folder (no UNC or device paths)`, { hint: "unc_path" });
  return path82.resolve(value);
}
function isInside3(root2, child) {
  let norm3 = (p) => process.platform === "win32" ? p.toLowerCase() : p, rel = path82.relative(norm3(root2), norm3(child));
  return rel === "" || !rel.startsWith("..") && !path82.isAbsolute(rel);
}
function realLocalPath(p, what) {
  let real2;
  try {
    real2 = fs65.realpathSync.native(p);
  } catch (err) {
    throw new WorkbenchError("WORKSPACE_IO_ERROR", `${what} cannot be resolved`, { detail: err.code ?? null });
  }
  let plain = real2.startsWith("\\\\?\\") && /^[A-Za-z]:[\\/]/.test(real2.slice(4)) ? real2.slice(4) : real2;
  return assertLocalAbsolutePath(plain, what);
}
function assertNoLinksBelow(root2, target, what) {
  let rel = path82.relative(root2, target);
  if (rel === "") return;
  if (rel.startsWith("..") || path82.isAbsolute(rel))
    throw new WorkbenchError("WORKSPACE_PATH_OUTSIDE", `${what} is outside its root`);
  let cur = root2;
  for (let part of rel.split(path82.sep)) {
    cur = path82.join(cur, part);
    let st2;
    try {
      st2 = fs65.lstatSync(cur);
    } catch (err) {
      if (err.code === "ENOENT") return;
      throw new WorkbenchError("WORKSPACE_IO_ERROR", `${what} cannot be checked`, { detail: err.code ?? null });
    }
    if (st2.isSymbolicLink())
      throw new WorkbenchError("WORKSPACE_PATH_OUTSIDE", `${what} goes through a link`, { detail: part });
  }
}
function isValidProjectHash(value) {
  return typeof value == "string" && /^[A-Za-z0-9_.-]{1,200}$/.test(value) && !/^\.+$/.test(value);
}
function isValidCliSessionId(value) {
  return typeof value == "string" && /^[A-Za-z0-9_-]{8,200}$/.test(value);
}
let PATH_MAX;

    PATH_MAX = 1e3;

export { PATH_MAX, assertLocalAbsolutePath, assertNoLinksBelow, isInside3, isLocalAbsolutePath, isValidCliSessionId, isValidProjectHash, realLocalPath };
