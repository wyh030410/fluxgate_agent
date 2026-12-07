// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import fs26 from "node:fs";
import os6 from "node:os";
import path30 from "node:path";
function defaultRealpath(p) {
  try {
    return fs26.realpathSync.native(p);
  } catch {
    return null;
  }
}
function trimSep(p, win) {
  let s = p;
  for (; s.length > 1 && /[\\/]$/.test(s) && !(win && /^[a-z]:[\\/]$/i.test(s)); ) s = s.slice(0, -1);
  return s;
}
function sameOrInside(child, parent, win) {
  let norm3 = (p) => trimSep(win ? p.replace(/\//g, "\\").toLowerCase() : p, win), c10 = norm3(child), r = norm3(parent);
  if (c10 === r) return !0;
  let sep4 = win ? "\\" : "/";
  return c10.startsWith(r.endsWith(sep4) ? r : r + sep4);
}
function isUncOrDevice(p, win) {
  return win && /^[\\/]{2}/.test(p);
}
function isDeviceNamespace(p, win) {
  return win && /^[\\/]{2}[?.][\\/]/.test(p);
}
function resolveReal(p, ctx) {
  let cur = ctx.P.resolve(p), rest2 = [];
  for (let i = 0; i < 128; i++) {
    let real2 = ctx.realpath(cur);
    if (real2) return rest2.length ? ctx.P.join(real2, ...rest2.reverse()) : real2;
    let parent = ctx.P.dirname(cur);
    if (parent === cur) break;
    rest2.push(ctx.P.basename(cur)), cur = parent;
  }
  return ctx.P.resolve(p);
}
function makeCtx(b) {
  let win = (b.platform ?? process.platform) === "win32", P2 = win ? path30.win32 : path30.posix, realpath4 = b.realpath ?? defaultRealpath, cwd = P2.resolve(b.cwd), lexicalRoots = [cwd, ...b.additionalDirectories.filter((d) => typeof d == "string" && d).map((d) => P2.resolve(d))], ctx = { win, P: P2, cwd, home: b.homeDir ?? os6.homedir(), realpath: realpath4, lexicalRoots, realRoots: [] };
  return ctx.realRoots = lexicalRoots.filter((r) => !isUncOrDevice(r, win)).map((r) => resolveReal(r, ctx)), ctx;
}
function candidatePaths(raw2, ctx) {
  if (raw2.includes("\0")) return null;
  let s = raw2.trim();
  if (!s) return null;
  let out2 = [];
  if (s.startsWith("~"))
    if (s === "~" || s.startsWith("~/") || ctx.win && s.startsWith("~\\")) out2.push(ctx.P.resolve(ctx.home, s.slice(1).replace(/^[\\/]+/, "") || "."));
    else return null;
  if (ctx.win) {
    if (/^[a-z]:(?![\\/])/i.test(s)) return null;
    let gitBash = /^\/([a-z])(\/.*)?$/i.exec(s);
    gitBash && out2.push(ctx.P.resolve(`${gitBash[1].toUpperCase()}:\\${(gitBash[2] ?? "").replace(/\//g, "\\")}`));
  }
  return out2.push(ctx.P.resolve(ctx.cwd, s)), out2;
}
function insideWorkspace(abs, ctx) {
  if (isDeviceNamespace(abs, ctx.win)) return !1;
  if (isUncOrDevice(abs, ctx.win))
    return ctx.lexicalRoots.some((r) => isUncOrDevice(r, ctx.win) && !isDeviceNamespace(r, ctx.win) && sameOrInside(abs, r, ctx.win));
  let real2 = resolveReal(abs, ctx);
  return ctx.realRoots.some((r) => sameOrInside(real2, r, ctx.win));
}
function checkPathArg(raw2, ctx, label) {
  if (typeof raw2 != "string") return { allow: !1, reason: `${label} is missing or not a string`, path: null };
  let candidates = candidatePaths(raw2, ctx);
  if (!candidates) return { allow: !1, reason: `${label} cannot be judged safely`, path: raw2 };
  for (let c10 of candidates)
    if (!insideWorkspace(c10, ctx)) return { allow: !1, reason: `${label} is outside the workspace`, path: c10 };
  return { allow: !0 };
}
function isAbsolutePattern(p, ctx) {
  return p.startsWith("~") ? !0 : ctx.win ? /^[a-z]:/i.test(p) || /^[\\/]/.test(p) : p.startsWith("/");
}
function staticPrefix(pattern2) {
  let parts = pattern2.split(/[\\/]/), keep = [];
  for (let part of parts) {
    if (GLOB_MAGIC.test(part)) break;
    keep.push(part);
  }
  return keep.length === 1 && keep[0] === "" ? pattern2.slice(0, 1) : keep.join("/") || ".";
}
function checkGlobPattern(raw2, ctx, label, required2) {
  if (raw2 == null)
    return required2 ? { allow: !1, reason: `${label} is missing`, path: null } : { allow: !0 };
  if (typeof raw2 != "string") return { allow: !1, reason: `${label} is not a string`, path: null };
  if (raw2.includes("\0")) return { allow: !1, reason: `${label} cannot be judged safely`, path: raw2 };
  let p = raw2.trim();
  if (CLIMBS.test(p)) return { allow: !1, reason: `${label} climbs out of the search folder`, path: raw2 };
  if (ABSOLUTE_ALTERNATIVE.test(p)) return { allow: !1, reason: `${label} has an absolute alternative`, path: raw2 };
  if (isAbsolutePattern(p, ctx)) {
    let prefix = staticPrefix(p);
    return checkPathArg(prefix, ctx, `${label} (static prefix)`);
  }
  return { allow: !0 };
}
function checkSubagentReadAccess(toolName, input2, boundary, blockedPath) {
  if (!DEEP_REVIEW_READ_TOOLS.has(toolName))
    return { allow: !1, reason: `${toolName} is not a read-only review tool`, path: null };
  if (!input2 || typeof input2 != "object" || Array.isArray(input2))
    return { allow: !1, reason: "tool input is malformed", path: null };
  let args = input2, ctx = makeCtx(boundary);
  if (blockedPath) {
    let v10 = checkPathArg(blockedPath, ctx, "engine-reported path");
    if (!v10.allow) return v10;
  }
  switch (toolName) {
    case "Read":
      return checkPathArg(args.file_path, ctx, "Read file_path");
    case "LS":
      return checkPathArg(args.path, ctx, "LS path");
    case "Glob":
    case "Grep": {
      if (args.path !== void 0 && args.path !== null && args.path !== "") {
        let v10 = checkPathArg(args.path, ctx, `${toolName} path`);
        if (!v10.allow) return v10;
      }
      return toolName === "Glob" ? checkGlobPattern(args.pattern, ctx, "Glob pattern", !0) : checkGlobPattern(args.glob, ctx, "Grep glob", !1);
    }
    default:
      return { allow: !1, reason: `${toolName} is not a read-only review tool`, path: null };
  }
}
let DEEP_REVIEW_READ_TOOLS, GLOB_MAGIC, CLIMBS, ABSOLUTE_ALTERNATIVE;

    DEEP_REVIEW_READ_TOOLS = /* @__PURE__ */ new Set(["Read", "Glob", "Grep", "LS"]), GLOB_MAGIC = /[*?[\]{}()!]/;
    CLIMBS = /(^|[\\/{,])\s*\.\.(?=$|[\\/},])/, ABSOLUTE_ALTERNATIVE = /[{,]\s*(?:[a-z]:|[\\/~])/i;

export { ABSOLUTE_ALTERNATIVE, CLIMBS, DEEP_REVIEW_READ_TOOLS, GLOB_MAGIC, candidatePaths, checkGlobPattern, checkPathArg, checkSubagentReadAccess, defaultRealpath, insideWorkspace, isAbsolutePattern, isDeviceNamespace, isUncOrDevice, makeCtx, resolveReal, sameOrInside, staticPrefix, trimSep };
