// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import * as import_node_fs6 from "node:fs";
import * as import_node_path9 from "node:path";
var CanonicalPathError = class extends Error {
  code;
  constructor(code, message) {
    super(message);
    this.code = code;
  }
};
var RESERVED = /^(con|prn|aux|nul|com[1-9¹²³]|lpt[1-9¹²³]|conin\$|conout\$)$/i;
var CONTROL = /[\x00-\x1f]/;
var FORBIDDEN_WIN = /[<>:"|?*]/;
var DEFAULT_STREAM = /::\$data$/i;
function windowsSegmentProblem(segment) {
  if (!segment || segment === "." || segment === "..") return "bad_name";
  if (CONTROL.test(segment) || FORBIDDEN_WIN.test(segment)) return segment.includes(":") ? "stream" : "bad_name";
  if (/[. ]$/.test(segment)) return "bad_name";
  const stem = segment.split(".")[0].replace(/ +$/, "");
  if (RESERVED.test(stem)) return "reserved_name";
  return null;
}
function isMissing(err) {
  const code = err?.code;
  return code === "ENOENT" || code === "ENOTDIR";
}
function canonicalizeLocalPath(input, opts = {}) {
  const platform = opts.platform ?? process.platform;
  const realpath5 = opts.realpath ?? ((p2) => import_node_fs6.default.realpathSync.native(p2));
  const lstat2 = opts.lstat ?? ((p2) => import_node_fs6.default.lstatSync(p2));
  if (typeof input !== "string" || !input || input.length > 32e3 || input.includes("\0")) throw new CanonicalPathError("invalid", "invalid path");
  if (CONTROL.test(input)) throw new CanonicalPathError("invalid", "control characters in path");
  if (platform !== "win32") {
    if (!input.startsWith("/")) throw new CanonicalPathError("not_local", "not an absolute path");
    const resolved2 = import_node_path9.default.posix.resolve(input);
    return realWithTail(resolved2, import_node_path9.default.posix, realpath5, lstat2, () => null);
  }
  const p = import_node_path9.default.win32;
  if (/^[\\/]{2}/.test(input)) throw new CanonicalPathError("not_local", "network or device path");
  if (!/^[A-Za-z]:[\\/]/.test(input)) throw new CanonicalPathError("not_local", "not an absolute local path");
  let resolved = p.resolve(input);
  if (DEFAULT_STREAM.test(resolved)) resolved = p.resolve(resolved.replace(DEFAULT_STREAM, ""));
  if (!/^[A-Za-z]:\\/.test(resolved)) throw new CanonicalPathError("not_local", "not an absolute local path");
  for (const seg of resolved.slice(3).split("\\").filter(Boolean)) {
    const problem = windowsSegmentProblem(seg);
    if (problem) throw new CanonicalPathError(problem, `path segment not allowed (${problem})`);
  }
  const out = realWithTail(resolved, p, realpath5, lstat2, (seg) => windowsSegmentProblem(seg));
  if (/^[\\/]{2}/.test(out) && !opts.allowNetwork) throw new CanonicalPathError("network_path", "path is on a network share");
  if (!/^[A-Za-z]:\\/.test(out) && !/^\\\\/.test(out)) throw new CanonicalPathError("not_local", "unexpected real path form");
  return out;
}
function realWithTail(resolved, p, realpath5, lstat2, segmentProblem) {
  const tail = [];
  let cur = resolved;
  for (; ; ) {
    try {
      lstat2(cur);
      break;
    } catch (err) {
      if (!isMissing(err)) throw new CanonicalPathError("inaccessible", "path cannot be inspected");
      const parent = p.dirname(cur);
      if (parent === cur) throw new CanonicalPathError("inaccessible", "no existing part of the path");
      tail.unshift(p.basename(cur));
      cur = parent;
    }
  }
  let real2;
  try {
    real2 = realpath5(cur);
  } catch {
    throw new CanonicalPathError("inaccessible", "path cannot be resolved");
  }
  for (const seg of tail) {
    const problem = segmentProblem(seg);
    if (problem) throw new CanonicalPathError(problem, `path segment not allowed (${problem})`);
  }
  const joined = tail.length ? p.join(real2, ...tail) : real2;
  return joined.length > p.parse(joined).root.length ? joined.replace(/[\\/]+$/, "") : joined;
}
function tryCanonicalizeLocalPath(input, opts = {}) {
  try {
    return canonicalizeLocalPath(input, opts);
  } catch {
    return null;
  }
}
function samePath(a, b, platform = process.platform) {
  return platform === "win32" ? a.toLowerCase() === b.toLowerCase() : a === b;
}
function isInsidePath(root, child, platform = process.platform) {
  const p = platform === "win32" ? import_node_path9.default.win32 : import_node_path9.default.posix;
  const rel = p.relative(root, child);
  return rel === "" || rel.split(/[\\/]/)[0] !== ".." && !p.isAbsolute(rel);
}

export { CONTROL, CanonicalPathError, DEFAULT_STREAM, FORBIDDEN_WIN, RESERVED, canonicalizeLocalPath, isInsidePath, isMissing, realWithTail, samePath, tryCanonicalizeLocalPath, windowsSegmentProblem };
