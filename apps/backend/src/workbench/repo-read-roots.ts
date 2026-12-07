// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { sameOrInside2 } from "./read-boundary";

import fs46 from "node:fs";
import os11 from "node:os";
import path61 from "node:path";
function defaultRealpath5(p) {
  try {
    return fs46.realpathSync.native(p);
  } catch {
    return null;
  }
}
function systemRoots(win) {
  return win ? [
    process.env.SystemRoot ?? "",
    process.env.windir ?? "",
    process.env.ProgramFiles ?? "",
    process.env["ProgramFiles(x86)"] ?? "",
    process.env.ProgramData ?? "",
    "C:\\Windows",
    "C:\\Program Files",
    "C:\\Program Files (x86)",
    "C:\\ProgramData"
  ].filter(Boolean) : ["/etc", "/usr", "/bin", "/sbin", "/System", "/Library", "/proc", "/sys", "/dev"];
}
function nearestGitEntry(start, P2) {
  let cur = start;
  for (let i = 0; i < 256; i++) {
    let entry2 = null;
    try {
      entry2 = fs46.lstatSync(P2.join(cur, ".git"));
    } catch {
      entry2 = null;
    }
    if (entry2 && (entry2.isDirectory() || entry2.isFile())) return cur;
    let parent = P2.dirname(cur);
    if (parent === cur) return null;
    cur = parent;
  }
  return null;
}
async function repositoryReadRoots(git2, cwd, opts = {}) {
  let win = (opts.platform ?? process.platform) === "win32", P2 = win ? path61.win32 : path61.posix, realpath4 = opts.realpath ?? defaultRealpath5;
  if (!cwd || !P2.isAbsolute(cwd) || /^[\\/]{2}/.test(cwd)) return [];
  let here = realpath4(P2.resolve(cwd));
  if (!here) return [];
  let candidate = nearestGitEntry(here, P2);
  if (!candidate || sameOrInside2(candidate, here, win)) return [];
  let stdout;
  try {
    let r = await git2.run(["rev-parse", "--show-toplevel"], { cwd: here, timeoutMs: opts.timeoutMs ?? 1e4, okCodes: [128] });
    if (r.code !== 0) return [];
    stdout = r.stdout;
  } catch {
    return [];
  }
  let raw2 = stdout.split(/\r?\n/)[0]?.trim() ?? "";
  if (!raw2 || raw2.includes("\0") || !P2.isAbsolute(raw2)) return [];
  let reported = realpath4(P2.resolve(raw2));
  if (!reported || !(sameOrInside2(reported, candidate, win) && sameOrInside2(candidate, reported, win))) return [];
  let top = candidate;
  if (P2.parse(top).root.replace(/[\\/]+$/, "").toLowerCase() === top.replace(/[\\/]+$/, "").toLowerCase()) return [];
  let home = realpath4(opts.homeDir ?? os11.homedir()) ?? P2.resolve(opts.homeDir ?? os11.homedir());
  if (home && sameOrInside2(home, top, win)) return [];
  for (let entry2 of [...opts.protectedRoots ?? [], ...systemRoots(win)]) {
    if (!entry2) continue;
    let p = realpath4(P2.resolve(entry2)) ?? P2.resolve(entry2);
    if (sameOrInside2(top, p, win) || sameOrInside2(p, top, win)) return [];
  }
  return [top];
}

export { defaultRealpath5, nearestGitEntry, repositoryReadRoots, systemRoots };
