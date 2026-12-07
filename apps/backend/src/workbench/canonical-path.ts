// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import fs85 from "node:fs";
import path104 from "node:path";
var CanonicalPathError = class extends Error {
  code;
  constructor(code, message) {
    super(message), this.code = code;
  }
}, RESERVED = /^(con|prn|aux|nul|com[1-9¹²³]|lpt[1-9¹²³]|conin\$|conout\$)$/i, CONTROL2 = /[\x00-\x1f]/, FORBIDDEN_WIN = /[<>:"|?*]/, DEFAULT_STREAM = /::\$data$/i;
function windowsSegmentProblem(segment) {
  if (!segment || segment === "." || segment === "..") return "bad_name";
  if (CONTROL2.test(segment) || FORBIDDEN_WIN.test(segment)) return segment.includes(":") ? "stream" : "bad_name";
  if (/[. ]$/.test(segment)) return "bad_name";
  let stem = segment.split(".")[0].replace(/ +$/, "");
  return RESERVED.test(stem) ? "reserved_name" : null;
}
function isMissing(err) {
  let code = err?.code;
  return code === "ENOENT" || code === "ENOTDIR";
}
function canonicalizeLocalPath(input2, opts = {}) {
  let platform2 = opts.platform ?? process.platform, realpath4 = opts.realpath ?? ((p2) => fs85.realpathSync.native(p2)), lstat3 = opts.lstat ?? ((p2) => fs85.lstatSync(p2));
  if (typeof input2 != "string" || !input2 || input2.length > 32e3 || input2.includes("\0")) throw new CanonicalPathError("invalid", "invalid path");
  if (CONTROL2.test(input2)) throw new CanonicalPathError("invalid", "control characters in path");
  if (platform2 !== "win32") {
    if (!input2.startsWith("/")) throw new CanonicalPathError("not_local", "not an absolute path");
    let resolved2 = path104.posix.resolve(input2);
    return realWithTail(resolved2, path104.posix, realpath4, lstat3, () => null);
  }
  let p = path104.win32;
  if (/^[\\/]{2}/.test(input2)) throw new CanonicalPathError("not_local", "network or device path");
  if (!/^[A-Za-z]:[\\/]/.test(input2)) throw new CanonicalPathError("not_local", "not an absolute local path");
  let resolved = p.resolve(input2);
  if (DEFAULT_STREAM.test(resolved) && (resolved = p.resolve(resolved.replace(DEFAULT_STREAM, ""))), !/^[A-Za-z]:\\/.test(resolved)) throw new CanonicalPathError("not_local", "not an absolute local path");
  for (let seg of resolved.slice(3).split("\\").filter(Boolean)) {
    let problem = windowsSegmentProblem(seg);
    if (problem) throw new CanonicalPathError(problem, `path segment not allowed (${problem})`);
  }
  let out2 = realWithTail(resolved, p, realpath4, lstat3, (seg) => windowsSegmentProblem(seg));
  if (/^[\\/]{2}/.test(out2) && !opts.allowNetwork) throw new CanonicalPathError("network_path", "path is on a network share");
  if (!/^[A-Za-z]:\\/.test(out2) && !/^\\\\/.test(out2)) throw new CanonicalPathError("not_local", "unexpected real path form");
  return out2;
}
function realWithTail(resolved, p, realpath4, lstat3, segmentProblem) {
  let tail2 = [], cur = resolved;
  for (; ; )
    try {
      lstat3(cur);
      break;
    } catch (err) {
      if (!isMissing(err)) throw new CanonicalPathError("inaccessible", "path cannot be inspected");
      let parent = p.dirname(cur);
      if (parent === cur) throw new CanonicalPathError("inaccessible", "no existing part of the path");
      tail2.unshift(p.basename(cur)), cur = parent;
    }
  let real2;
  try {
    real2 = realpath4(cur);
  } catch {
    throw new CanonicalPathError("inaccessible", "path cannot be resolved");
  }
  for (let seg of tail2) {
    let problem = segmentProblem(seg);
    if (problem) throw new CanonicalPathError(problem, `path segment not allowed (${problem})`);
  }
  let joined = tail2.length ? p.join(real2, ...tail2) : real2;
  return joined.length > p.parse(joined).root.length ? joined.replace(/[\\/]+$/, "") : joined;
}

export { CONTROL2, CanonicalPathError, DEFAULT_STREAM, FORBIDDEN_WIN, RESERVED, canonicalizeLocalPath, isMissing, realWithTail, windowsSegmentProblem };
