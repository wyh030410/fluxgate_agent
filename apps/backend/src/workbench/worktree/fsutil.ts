// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { createHash as createHash30 } from "node:crypto";
import fs74 from "node:fs";
import path91 from "node:path";
function pathKey(p, platform2 = process.platform) {
  let win = platform2 === "win32", k2 = win ? path91.win32.resolve(p) : path91.posix.resolve(p);
  for (; k2.length > 1 && /[\\/]$/.test(k2) && !/^[A-Za-z]:\\$/.test(k2); ) k2 = k2.slice(0, -1);
  return win ? k2.toLowerCase() : k2;
}
function samePath3(a, b, platform2 = process.platform) {
  return pathKey(a, platform2) === pathKey(b, platform2);
}
function isWithin(root2, child, platform2 = process.platform) {
  let r = pathKey(root2, platform2), c10 = pathKey(child, platform2);
  if (c10 === r) return !0;
  let sep4 = platform2 === "win32" ? "\\" : "/";
  return c10.startsWith(r.endsWith(sep4) ? r : r + sep4);
}
function isLocalAbsolutePath2(p, platform2 = process.platform) {
  return typeof p != "string" || !p || p.includes("\0") ? !1 : platform2 === "win32" ? /^[A-Za-z]:[\\/]/.test(p) : p.startsWith("/") && !p.startsWith("//");
}
function summarizePath(p) {
  let base7 = path91.basename(p.replace(/[\\/]+$/, "")) || "?", hash2 = createHash30("sha256").update(pathKey(p)).digest("hex").slice(0, 8);
  return `\u2026${path91.sep}${base7}#${hash2}`;
}
function volumeOf(p, platform2 = process.platform) {
  return platform2 === "win32" ? path91.win32.parse(path91.win32.resolve(p)).root || p : "/";
}
async function diskSpace(p) {
  let dir = path91.resolve(p);
  for (let i = 0; i < 128 && !fs74.existsSync(dir); i++) {
    let parent = path91.dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  let st2 = await fs74.promises.statfs(dir);
  return { volume: volumeOf(dir), freeBytes: Number(st2.bavail) * Number(st2.bsize), totalBytes: Number(st2.blocks) * Number(st2.bsize) };
}
async function measureUsage(dir, opts = {}) {
  let maxEntries = opts.maxEntries ?? 3e5, deadline = Date.now() + (opts.timeBudgetMs ?? 15e3), out2 = { bytes: 0, files: 0, dirs: 0, links: 0, partial: !1 }, stack = [dir], seen = 0;
  for (; stack.length > 0; ) {
    if (seen >= maxEntries || Date.now() > deadline) {
      out2.partial = !0;
      break;
    }
    let current = stack.pop(), entries;
    try {
      entries = await fs74.promises.readdir(current, { withFileTypes: !0 });
    } catch {
      continue;
    }
    out2.dirs++;
    for (let entry2 of entries) {
      seen++;
      let full = path91.join(current, entry2.name);
      if (entry2.isSymbolicLink()) {
        out2.links++;
        continue;
      }
      if (entry2.isDirectory()) {
        stack.push(full);
        continue;
      }
      try {
        let st2 = await fs74.promises.lstat(full);
        if (st2.isSymbolicLink()) {
          out2.links++;
          continue;
        }
        if (st2.isDirectory()) {
          stack.push(full);
          continue;
        }
        out2.files++, out2.bytes += st2.size;
      } catch {
      }
    }
  }
  return out2;
}
function slugify3(title2, max3 = 32) {
  return title2.normalize("NFKD").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, max3).replace(/-+$/g, "") || "session";
}

export { diskSpace, isLocalAbsolutePath2, isWithin, measureUsage, pathKey, samePath3, slugify3, summarizePath, volumeOf };
