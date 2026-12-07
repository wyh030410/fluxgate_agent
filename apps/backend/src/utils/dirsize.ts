// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import fsp from "fs/promises";
import path12 from "path";
var DB_FILE_BASE = "studio.sqlite3";
async function walkFiles(dir, onFile) {
  let entries;
  try {
    entries = await fsp.readdir(dir, { withFileTypes: !0 });
  } catch {
    return;
  }
  for (let entry2 of entries) {
    let full = path12.join(dir, entry2.name);
    if (entry2.isDirectory())
      await walkFiles(full, onFile);
    else if (entry2.isFile())
      try {
        let st2 = await fsp.stat(full);
        onFile(full, st2.size);
      } catch {
      }
  }
}
async function dirUsage(dataRoot, sqlitePath) {
  let usage = { db: 0, images: 0, videos: 0, merged: 0, uploads: 0, temp: 0, other: 0, total: 0 }, add2 = (bucket, size2) => {
    usage[bucket] += size2, usage.total += size2;
  };
  for (let suffix of ["", "-wal", "-shm"])
    try {
      let st2 = await fsp.stat(sqlitePath + suffix);
      st2.isFile() && add2("db", st2.size);
    } catch {
    }
  return await walkFiles(dataRoot, (filePath, size2) => {
    let rel = path12.relative(dataRoot, filePath);
    if (rel === DB_FILE_BASE || rel.startsWith(DB_FILE_BASE + "-")) return;
    let parts = rel.split(path12.sep);
    if (parts[0] === "static" && parts.length >= 2) {
      let sub = parts[1];
      if (sub === "images" || sub === "videos" || sub === "merged" || sub === "uploads" || sub === "temp") {
        add2(sub, size2);
        return;
      }
    }
    add2("other", size2);
  }), usage;
}
async function volumeFreeBytes(dir) {
  try {
    let st2 = await fsp.statfs(dir);
    return st2.bavail * st2.bsize;
  } catch {
    return null;
  }
}

export { DB_FILE_BASE, dirUsage, volumeFreeBytes, walkFiles };
