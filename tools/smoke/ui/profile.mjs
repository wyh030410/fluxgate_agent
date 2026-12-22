// The profile a hidden UI run starts with. Two files in it send the app's data somewhere else, so a run starts only
// where neither exists. The app writes data-location.txt itself: a second launch of a source run on the same
// profile says --reuse-profile, and then the file may only point into that profile. storage-config.json never may.
import fs from "node:fs";
import path from "node:path";

const there = (file) => fs.lstatSync(file, { throwIfNoEntry: false }) !== undefined; // also a broken link

/** Why no app may be started on this profile, or null. */
export function profileProblem(userData, { reuse = false, packaged = false } = {}) {
  if (reuse && packaged) return "--reuse-profile is not for a packaged app: use a new --user-data directory";
  const pointer = path.join(userData, "data-location.txt"), config = path.join(userData, "storage-config.json");
  if (there(config)) return `${config} exists: it can move the app's data elsewhere; use a new --user-data directory`;
  if (!there(pointer)) return null;
  if (!reuse) return `${pointer} exists: the profile is not new; use a new --user-data directory${packaged ? "" : ", or --reuse-profile for another launch on it"}`;
  let target;
  try {
    const raw = fs.readFileSync(pointer);
    target = raw.toString(raw[0] === 0xff && raw[1] === 0xfe ? "utf16le" : "utf8").replace(/^\uFEFF/, "").trim();
    const inside = path.relative(fs.realpathSync.native(userData), fs.realpathSync.native(target));
    if (path.isAbsolute(target) && inside && !inside.startsWith("..") && !path.isAbsolute(inside)) return null;
  } catch { /* cannot be read, or points at nothing */ }
  return `${pointer} does not point to a folder in this profile`;
}
