// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import * as crypto5 from "crypto";
import * as fs7 from "fs";
import * as path10 from "path";
var MARKER = ".template-version";
var MANIFEST = ".template-manifest.json";
var BACKUP_DIR = ".template-backup";
function sha2562(file) {
  return crypto5.createHash("sha256").update(fs7.readFileSync(file)).digest("hex");
}
function listFiles(root, rel = "") {
  const out = [];
  for (const entry of fs7.readdirSync(path10.join(root, rel), { withFileTypes: true })) {
    const childRel = rel ? `${rel}/${entry.name}` : entry.name;
    if (entry.isDirectory()) out.push(...listFiles(root, childRel));
    else if (entry.isFile()) out.push(childRel);
  }
  return out;
}
function backupFile(destDir, rel, timestamp) {
  const src = path10.join(destDir, rel);
  const backup = path10.join(destDir, BACKUP_DIR, timestamp, rel);
  fs7.mkdirSync(path10.dirname(backup), { recursive: true });
  try {
    fs7.copyFileSync(src, backup);
  } catch {
  }
}
function syncWorkspaceTemplate(templateDir, destDir, version) {
  const result = { skipped: false, copied: [], updated: [], keptUserEdits: [] };
  const markerPath = path10.join(destDir, MARKER);
  if (fs7.existsSync(markerPath) && fs7.readFileSync(markerPath, "utf8").trim() === version) {
    result.skipped = true;
    return result;
  }
  fs7.mkdirSync(destDir, { recursive: true });
  const manifestPath = path10.join(destDir, MANIFEST);
  let previous = null;
  try {
    previous = JSON.parse(fs7.readFileSync(manifestPath, "utf8"));
  } catch {
    previous = null;
  }
  const backupTimestamp = String(Date.now());
  const next = {};
  for (const rel of listFiles(templateDir)) {
    const src = path10.join(templateDir, rel);
    const dst = path10.join(destDir, rel);
    const srcHash = sha2562(src);
    next[rel] = srcHash;
    if (!fs7.existsSync(dst)) {
      fs7.mkdirSync(path10.dirname(dst), { recursive: true });
      fs7.copyFileSync(src, dst);
      result.copied.push(rel);
      continue;
    }
    const dstHash = sha2562(dst);
    if (dstHash === srcHash) continue;
    const untouched = previous ? previous[rel] === dstHash : rel.startsWith("prompts/");
    if (untouched) {
      backupFile(destDir, rel, backupTimestamp);
      fs7.copyFileSync(src, dst);
      result.updated.push(rel);
    } else {
      result.keptUserEdits.push(rel);
    }
  }
  const manifestTmp = `${manifestPath}.tmp`;
  fs7.writeFileSync(manifestTmp, JSON.stringify(next, null, 0));
  fs7.renameSync(manifestTmp, manifestPath);
  fs7.writeFileSync(markerPath, version);
  return result;
}

export { BACKUP_DIR, MANIFEST, MARKER, backupFile, listFiles, sha2562, syncWorkspaceTemplate };
