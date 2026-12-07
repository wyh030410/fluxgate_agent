// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { WorkbenchError } from "./errors";

import fs19 from "node:fs";
import path22 from "node:path";
function samePath(a, b, platform2 = process.platform) {
  let pa2 = path22.resolve(a), pb2 = path22.resolve(b);
  return platform2 === "win32" ? pa2.toLowerCase() === pb2.toLowerCase() : pa2 === pb2;
}
function assertUuid(sessionId2) {
  if (typeof sessionId2 != "string" || !UUID_RE2.test(sessionId2))
    throw new WorkbenchError("FORBIDDEN", "invalid scratch session id", { hint: "scratch_path_invalid" });
}
function realScratchBase(scratchRoot, create2) {
  if (!scratchRoot || !path22.isAbsolute(scratchRoot))
    throw new WorkbenchError("FORBIDDEN", "scratch root must be an absolute path", { hint: "scratch_path_invalid" });
  create2 && fs19.mkdirSync(scratchRoot, { recursive: !0 });
  let st2;
  try {
    st2 = fs19.lstatSync(scratchRoot);
  } catch (err) {
    if (!create2 && err?.code === "ENOENT") return null;
    throw new WorkbenchError("FORBIDDEN", "scratch root is not accessible", { hint: "scratch_path_invalid" });
  }
  if (st2.isSymbolicLink() || !st2.isDirectory())
    throw new WorkbenchError("FORBIDDEN", "scratch root must be a real directory", { hint: "scratch_path_invalid" });
  return fs19.realpathSync.native(scratchRoot);
}
function resolveScratchDir(scratchRoot, sessionId2, platform2 = process.platform) {
  assertUuid(sessionId2);
  let baseReal = realScratchBase(scratchRoot, !0), candidate = path22.join(baseReal, sessionId2);
  if (!samePath(path22.dirname(candidate), baseReal, platform2))
    throw new WorkbenchError("FORBIDDEN", "scratch path escapes scratch root", { hint: "scratch_path_invalid" });
  if (fs19.existsSync(candidate)) {
    let st2 = fs19.lstatSync(candidate);
    if (st2.isSymbolicLink() || !st2.isDirectory())
      throw new WorkbenchError("FORBIDDEN", "scratch folder must be a real directory", { hint: "scratch_path_invalid" });
    let realTarget = fs19.realpathSync.native(candidate);
    if (!samePath(path22.dirname(realTarget), baseReal, platform2) || !samePath(path22.basename(realTarget), sessionId2, platform2))
      throw new WorkbenchError("FORBIDDEN", "scratch folder escapes scratch root", { hint: "scratch_path_invalid" });
    return realTarget;
  }
  return fs19.mkdirSync(candidate), fs19.realpathSync.native(candidate);
}
function assertContainedScratchDir(scratchRoot, dirPath, sessionId2, platform2 = process.platform) {
  if (assertUuid(sessionId2), !dirPath || !path22.isAbsolute(dirPath) || dirPath.includes("\0"))
    throw new WorkbenchError("FORBIDDEN", "invalid scratch directory path", { hint: "scratch_path_invalid" });
  let baseReal = realScratchBase(scratchRoot, !1);
  if (!baseReal) {
    let expected2 = path22.join(path22.resolve(scratchRoot), sessionId2);
    if (!samePath(dirPath, expected2, platform2))
      throw new WorkbenchError("FORBIDDEN", "scratch path escapes scratch root", { hint: "scratch_path_invalid" });
    return { realBase: path22.resolve(scratchRoot), realDir: null };
  }
  let expected = path22.join(baseReal, sessionId2);
  if (!samePath(path22.resolve(dirPath), expected, platform2))
    throw new WorkbenchError("FORBIDDEN", "scratch path escapes scratch root", { hint: "scratch_path_invalid" });
  let st2;
  try {
    st2 = fs19.lstatSync(expected);
  } catch (err) {
    if (err?.code === "ENOENT") return { realBase: baseReal, realDir: null };
    throw new WorkbenchError("FORBIDDEN", "scratch directory cannot be inspected", { hint: "scratch_path_invalid" });
  }
  if (st2.isSymbolicLink() || !st2.isDirectory())
    throw new WorkbenchError("FORBIDDEN", "scratch directory must not be a symbolic link", { hint: "scratch_path_invalid" });
  let realDir = fs19.realpathSync.native(expected);
  if (!samePath(path22.dirname(realDir), baseReal, platform2) || !samePath(path22.basename(realDir), sessionId2, platform2))
    throw new WorkbenchError("FORBIDDEN", "scratch directory escapes scratch root", { hint: "scratch_path_invalid" });
  return { realBase: baseReal, realDir };
}
function inspectScratchDir(scratchRoot, dirPath, sessionId2, platform2 = process.platform) {
  let { realDir } = assertContainedScratchDir(scratchRoot, dirPath, sessionId2, platform2);
  if (!realDir) return { exists: !1, hasFiles: !1, fileCount: 0 };
  let entries = fs19.readdirSync(realDir);
  return { exists: !0, hasFiles: entries.length > 0, fileCount: entries.length };
}
function removeScratchDir(scratchRoot, dirPath, sessionId2, platform2 = process.platform) {
  let { realDir } = assertContainedScratchDir(scratchRoot, dirPath, sessionId2, platform2);
  return realDir ? (fs19.rmSync(realDir, { recursive: !0, force: !0 }), !0) : !1;
}
function resolveScratchProjectRoot(scratchRoot) {
  return realScratchBase(scratchRoot, !0);
}
let UUID_RE2;

    UUID_RE2 = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export { UUID_RE2, assertContainedScratchDir, assertUuid, inspectScratchDir, realScratchBase, removeScratchDir, resolveScratchDir, resolveScratchProjectRoot, samePath };
