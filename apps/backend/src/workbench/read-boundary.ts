// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { createHash } from "node:crypto";
import fs27 from "node:fs";
import os7 from "node:os";
import path31 from "node:path";
function defaultRealpath2(p) {
  try {
    return fs27.realpathSync.native(p);
  } catch {
    return null;
  }
}
function trimSep2(p, win) {
  let s = p;
  for (; s.length > 1 && /[\\/]$/.test(s) && !(win && /^[a-z]:[\\/]$/i.test(s)); ) s = s.slice(0, -1);
  return s;
}
function sameOrInside2(child, parent, win) {
  let norm3 = (p) => trimSep2(win ? p.replace(/\//g, "\\").toLowerCase() : p, win), c10 = norm3(child), r = norm3(parent);
  if (c10 === r) return !0;
  let sep4 = win ? "\\" : "/";
  return c10.startsWith(r.endsWith(sep4) ? r : r + sep4);
}
function isUncOrDevicePath(p, win) {
  return win && /^[\\/]{2}/.test(p);
}
function isDeviceNamespace2(p, win) {
  return win && /^[\\/]{2}[?.][\\/]/.test(p);
}
function resolveReal2(p, ctx) {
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
function makeCtx2(b) {
  let win = (b.platform ?? process.platform) === "win32", P2 = win ? path31.win32 : path31.posix, realpath4 = b.realpath ?? defaultRealpath2, cwd = P2.resolve(b.cwd), valid2 = (d) => typeof d == "string" && d.length > 0, lexicalRoots = [cwd, ...(b.additionalDirectories ?? []).filter(valid2).map((d) => P2.resolve(d))], extra = (b.extraRoots ?? []).filter(valid2).map((d) => P2.resolve(d)), ctx = { win, P: P2, cwd, home: b.homeDir ?? os7.homedir(), realpath: realpath4, lexicalRoots, realRoots: [], extraAllowed: b.extraAllowed ?? null };
  return ctx.realRoots = [...lexicalRoots, ...extra].filter((r) => !isUncOrDevicePath(r, win)).map((r) => resolveReal2(r, ctx)), ctx;
}
function candidatePaths2(raw2, ctx) {
  if (raw2.includes("\0")) return null;
  let s = raw2.trim();
  if (!s) return null;
  let out2 = [];
  if (s.startsWith("~"))
    if (s === "~" || s.startsWith("~/") || ctx.win && s.startsWith("~\\")) out2.push(ctx.P.resolve(ctx.home, s.slice(1).replace(/^[\\/]+/, "") || "."));
    else return null;
  if (ctx.win) {
    if (/^[a-z]:(?![\\/])/i.test(s)) return null;
    if (isUncOrDevicePath(s, !0)) return [s.replace(/\//g, "\\")];
    let gitBash = /^\/([a-z])(\/.*)?$/i.exec(s);
    gitBash && out2.push(ctx.P.resolve(`${gitBash[1].toUpperCase()}:\\${(gitBash[2] ?? "").replace(/\//g, "\\")}`));
  }
  return out2.push(ctx.P.resolve(ctx.cwd, s)), out2;
}
function outsidePath(abs, ctx) {
  if (isDeviceNamespace2(abs, ctx.win)) return abs;
  if (isUncOrDevicePath(abs, ctx.win))
    return ctx.lexicalRoots.some((r) => isUncOrDevicePath(r, ctx.win) && !isDeviceNamespace2(r, ctx.win) && sameOrInside2(abs, r, ctx.win)) ? null : abs;
  let real2 = resolveReal2(abs, ctx);
  return ctx.realRoots.some((r) => sameOrInside2(real2, r, ctx.win)) || ctx.extraAllowed?.(real2) ? null : real2;
}
function checkPathArg2(raw2, ctx, label) {
  if (typeof raw2 != "string") return { inside: !1, reason: `${label} is missing or not a string`, path: null };
  let candidates = candidatePaths2(raw2, ctx);
  if (!candidates) return { inside: !1, reason: `${label} cannot be judged safely`, path: raw2 };
  for (let c10 of candidates) {
    let out2 = outsidePath(c10, ctx);
    if (out2 !== null) return { inside: !1, reason: `${label} is outside the workspace`, path: out2 };
  }
  return { inside: !0 };
}
function isAbsolutePattern2(p, ctx) {
  return p.startsWith("~") ? !0 : ctx.win ? /^[a-z]:/i.test(p) || /^[\\/]/.test(p) : p.startsWith("/");
}
function staticPrefix2(pattern2) {
  let parts = pattern2.split(/[\\/]/), keep = [];
  for (let part of parts) {
    if (GLOB_MAGIC2.test(part)) break;
    keep.push(part);
  }
  return keep.length === 1 && keep[0] === "" ? pattern2.slice(0, 1) : keep.length >= 2 && keep[0] === "" && keep[1] === "" ? `${pattern2.slice(0, 2)}${keep.slice(2).join("\\")}` : keep.join("/") || ".";
}
function checkGlobPattern2(raw2, ctx, label, required2) {
  if (raw2 == null)
    return required2 ? { inside: !1, reason: `${label} is missing`, path: null } : { inside: !0 };
  if (typeof raw2 != "string") return { inside: !1, reason: `${label} is not a string`, path: null };
  if (raw2.includes("\0")) return { inside: !1, reason: `${label} cannot be judged safely`, path: raw2 };
  let p = raw2.trim();
  return CLIMBS2.test(p) ? { inside: !1, reason: `${label} climbs out of the search folder`, path: raw2 } : ABSOLUTE_ALTERNATIVE2.test(p) ? { inside: !1, reason: `${label} has an absolute alternative`, path: raw2 } : isAbsolutePattern2(p, ctx) ? checkPathArg2(staticPrefix2(p), ctx, `${label} (static prefix)`) : { inside: !0 };
}
function checkReadBoundary(toolName, input2, boundary) {
  if (!READ_BOUNDARY_TOOLS.has(toolName)) return { inside: !0 };
  if (!input2 || typeof input2 != "object" || Array.isArray(input2)) return { inside: !1, reason: "tool input is malformed", path: null };
  let args = input2, ctx = makeCtx2(boundary);
  switch (toolName) {
    case "Read":
      return checkPathArg2(args.file_path, ctx, "Read file_path");
    case "NotebookRead":
      return checkPathArg2(args.notebook_path ?? args.file_path, ctx, "NotebookRead notebook_path");
    case "LS":
      return checkPathArg2(args.path, ctx, "LS path");
    case "Glob":
    case "Grep": {
      if (args.path !== void 0 && args.path !== null && args.path !== "") {
        let v10 = checkPathArg2(args.path, ctx, `${toolName} path`);
        if (!v10.inside) return v10;
      }
      return toolName === "Glob" ? checkGlobPattern2(args.pattern, ctx, "Glob pattern", !0) : checkGlobPattern2(args.glob, ctx, "Grep glob", !1);
    }
    default:
      return { inside: !0 };
  }
}
function engineOwnedReadable(opts) {
  let win = (opts.platform ?? process.platform) === "win32", P2 = win ? path31.win32 : path31.posix, realpath4 = opts.realpath ?? defaultRealpath2, base7 = resolveReal2(opts.configDir, { P: P2, realpath: realpath4 }), key = (s) => win ? s.toLowerCase() : s, session = opts.engineSessionId ? key(opts.engineSessionId) : null;
  return (real2) => {
    if (!sameOrInside2(real2, base7, win)) return !1;
    let rel = P2.relative(base7, real2);
    if (!rel || rel.startsWith("..") || P2.isAbsolute(rel)) return !1;
    let parts = rel.split(/[\\/]+/).map(key);
    return ENGINE_READABLE_FOLDERS.has(parts[0]) ? parts.length >= 2 : parts[0] === "projects" && parts.length >= 4 ? parts[2] === "memory" || session !== null && parts[2] === session : !1;
  };
}
/**
 * The files Claude Code writes for this session: its plan while it plans, the memory of the session's own folders and its
 * scratchpad in the folder for temporary files. Those of other projects and sessions are not among them: memory is read as
 * instructions there. `folders`: the working folder and its repository.
 */
function engineOwnedWritable(opts) {
  let win = (opts.platform ?? process.platform) === "win32", P2 = win ? path31.win32 : path31.posix, base = { P: P2, realpath: opts.realpath ?? defaultRealpath2 }, below = (real, root) => {
    let folder = resolveReal2(root, base);
    return sameOrInside2(real, folder, win) ? P2.relative(folder, real).split(/[\\/]+/).map((s) => win ? s.toLowerCase() : s) : [];
  };
  // The names the engine gives: a folder with "-" for every other sign, cut at 200; a session by its id or 12 digits of its hash.
  let session = String(opts.engineSessionId ?? "").toLowerCase(), digits = session && String(createHash("sha256").update(session).digest().readBigUInt64BE() % 10n ** 12n).padStart(12, "0"), projects = (opts.folders ?? []).flatMap((f) => [f, resolveReal2(f, base)]).map((f) => (win ? f.toLowerCase() : f).replace(/[^a-zA-Z0-9]/g, "-")), isOwn = (name) => projects.some((p) => p.length <= 200 ? name === p : name.startsWith(`${p.slice(0, 200)}-`));
  return (real, mode) => {
    let own = below(real, opts.configDir), temp = opts.tempDir ? below(real, opts.tempDir) : [];
    if (own[0] === "plans") return mode === "plan" && own.length === 2 && real.endsWith(".md");
    if (own[0] === "projects") return own[2] === "memory" && own.length >= 4 && real.endsWith(".md") && isOwn(own[1]);
    if (!session || !/^claude(-\d+)?$/.test(temp[0] ?? "")) return !1;
    return temp[1] === "s" && temp[2] === digits && temp[3] === "scratchpad" && temp.length > 4 || temp[2] === session && temp[3] === "scratchpad" && temp.length > 4;
  };
}
let READ_BOUNDARY_TOOLS, GLOB_MAGIC2, CLIMBS2, ABSOLUTE_ALTERNATIVE2, ENGINE_READABLE_FOLDERS;

    READ_BOUNDARY_TOOLS = /* @__PURE__ */ new Set(["Read", "Glob", "Grep", "LS", "NotebookRead"]), GLOB_MAGIC2 = /[*?[\]{}()!]/;
    CLIMBS2 = /(^|[\\/{,])\s*\.\.(?=$|[\\/},])/, ABSOLUTE_ALTERNATIVE2 = /[{,]\s*(?:[a-z]:|[\\/~])/i;
    ENGINE_READABLE_FOLDERS = /* @__PURE__ */ new Set(["plans", "skills", "plugins", "agents", "commands", "output-styles"]);

export { ABSOLUTE_ALTERNATIVE2, CLIMBS2, ENGINE_READABLE_FOLDERS, GLOB_MAGIC2, READ_BOUNDARY_TOOLS, candidatePaths2, checkGlobPattern2, checkPathArg2, checkReadBoundary, defaultRealpath2, engineOwnedReadable, engineOwnedWritable, isAbsolutePattern2, isDeviceNamespace2, isUncOrDevicePath, makeCtx2, outsidePath, resolveReal2, sameOrInside2, staticPrefix2, trimSep2 };
