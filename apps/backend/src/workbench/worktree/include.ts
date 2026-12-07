// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { normalizeWorkspacePath } from "../contracts/workspace";
import { isWithin } from "./fsutil";

import fs75 from "node:fs";
import path92 from "node:path";
async function listIncludeCandidates(git2, repoTop, platform2 = process.platform) {
  let includeFile = path92.join(repoTop, WORKTREE_INCLUDE_FILE), st2;
  try {
    st2 = fs75.lstatSync(includeFile);
  } catch {
    return { present: !1, rejected: !1, candidates: [], notIgnored: [] };
  }
  if (st2.isSymbolicLink() || !st2.isFile()) return { present: !0, rejected: !0, candidates: [], notIgnored: [] };
  try {
    if (!isWithin(fs75.realpathSync(repoTop), fs75.realpathSync(includeFile), platform2)) return { present: !0, rejected: !0, candidates: [], notIgnored: [] };
  } catch {
    return { present: !0, rejected: !0, candidates: [], notIgnored: [] };
  }
  let raw2 = (await git2.run(["ls-files", "-z", "--others", "--ignored", `--exclude-from=${includeFile}`], { cwd: repoTop, timeoutMs: 6e4 })).stdout.split("\0").filter((p) => p && !p.endsWith("/"));
  if (raw2.length === 0) return { present: !0, rejected: !1, candidates: [], notIgnored: [] };
  let checked = await git2.run(["check-ignore", "-z", "--stdin"], { cwd: repoTop, input: raw2.join("\0") + "\0", okCodes: [1], timeoutMs: 6e4 }), ignored = new Set(checked.stdout.split("\0").filter(Boolean));
  return { present: !0, rejected: !1, candidates: raw2.filter((p) => ignored.has(p)), notIgnored: raw2.filter((p) => !ignored.has(p)) };
}
function hasLinkComponent(root2, rel) {
  let cursor2 = root2;
  for (let seg of rel.split("/")) {
    cursor2 = path92.join(cursor2, seg);
    let st2;
    try {
      st2 = fs75.lstatSync(cursor2);
    } catch {
      return !1;
    }
    if (st2.isSymbolicLink()) return !0;
  }
  return !1;
}
function ensureRealParents(top, rel) {
  let segs = rel.split("/"), cursor2 = top;
  for (let seg of segs.slice(0, -1)) {
    cursor2 = path92.join(cursor2, seg);
    let st2 = null;
    try {
      st2 = fs75.lstatSync(cursor2);
    } catch {
      st2 = null;
    }
    if (st2) {
      if (st2.isSymbolicLink() || !st2.isDirectory()) return !1;
    } else
      fs75.mkdirSync(cursor2);
  }
  return !0;
}
async function copyWorktreeInclude(opts) {
  let platform2 = opts.platform ?? process.platform, maxFiles = opts.maxFiles ?? 1e3, maxBytes = opts.maxBytes ?? 256 * 1024 * 1024, result2 = { present: !1, copied: [], skipped: [], bytes: 0, truncated: !1 }, listed = await listIncludeCandidates(opts.git, opts.repoTop, platform2);
  if (result2.present = listed.present, listed.rejected)
    return result2.skipped.push({ path: WORKTREE_INCLUDE_FILE, reason: "include_file_not_regular" }), result2;
  for (let p of listed.notIgnored) result2.skipped.push({ path: p, reason: "not_gitignored" });
  if (listed.candidates.length === 0) return result2;
  let realRepo = fs75.realpathSync(opts.repoTop), realTree = fs75.realpathSync(opts.worktreeTop), excluded = (opts.excludePrefixes ?? []).map((p) => p.replace(/\\/g, "/").replace(/\/+$/, "") + "/");
  for (let candidate of listed.candidates) {
    let rel;
    try {
      rel = normalizeWorkspacePath(candidate);
    } catch {
      result2.skipped.push({ path: candidate, reason: "path_rejected" });
      continue;
    }
    if (!rel || rel !== candidate.replace(/\\/g, "/")) {
      result2.skipped.push({ path: candidate, reason: "path_rejected" });
      continue;
    }
    if (rel.split("/").some((s) => s.toLowerCase() === ".git") || excluded.some((prefix) => (rel + "/").toLowerCase().startsWith(prefix.toLowerCase()))) {
      result2.skipped.push({ path: rel, reason: "git_internal" });
      continue;
    }
    if (result2.copied.length >= maxFiles) {
      result2.skipped.push({ path: rel, reason: "limit_exceeded" }), result2.truncated = !0;
      continue;
    }
    let src = path92.join(opts.repoTop, ...rel.split("/"));
    if (hasLinkComponent(opts.repoTop, rel)) {
      result2.skipped.push({ path: rel, reason: "link_in_source" });
      continue;
    }
    let st2;
    try {
      st2 = fs75.lstatSync(src);
    } catch {
      result2.skipped.push({ path: rel, reason: "not_regular_file" });
      continue;
    }
    if (!st2.isFile()) {
      result2.skipped.push({ path: rel, reason: "not_regular_file" });
      continue;
    }
    try {
      if (!isWithin(realRepo, fs75.realpathSync(src), platform2)) {
        result2.skipped.push({ path: rel, reason: "source_outside_repository" });
        continue;
      }
    } catch {
      result2.skipped.push({ path: rel, reason: "not_regular_file" });
      continue;
    }
    if (result2.bytes + st2.size > maxBytes) {
      result2.skipped.push({ path: rel, reason: "limit_exceeded" }), result2.truncated = !0;
      continue;
    }
    let dest = path92.join(opts.worktreeTop, ...rel.split("/"));
    try {
      if (!ensureRealParents(opts.worktreeTop, rel) || hasLinkComponent(opts.worktreeTop, rel.split("/").slice(0, -1).join("/") || ".")) {
        result2.skipped.push({ path: rel, reason: "link_in_destination" });
        continue;
      }
      if (!isWithin(realTree, fs75.realpathSync(path92.dirname(dest)), platform2)) {
        result2.skipped.push({ path: rel, reason: "link_in_destination" });
        continue;
      }
      fs75.copyFileSync(src, dest, fs75.constants.COPYFILE_EXCL), result2.copied.push(rel), result2.bytes += st2.size;
    } catch (err) {
      let code = err.code;
      result2.skipped.push({ path: rel, reason: code === "EEXIST" ? "destination_exists" : "copy_failed" });
    }
  }
  return result2;
}
let WORKTREE_INCLUDE_FILE;


    WORKTREE_INCLUDE_FILE = ".worktreeinclude";

export { WORKTREE_INCLUDE_FILE, copyWorktreeInclude, ensureRealParents, hasLinkComponent, listIncludeCandidates };
