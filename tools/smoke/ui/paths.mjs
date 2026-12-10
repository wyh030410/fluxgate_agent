// PR #32 review N4: hidden UI runs may only write below a scratch root (default F:\fluxgate-tmp on
// Windows; FLUXGATE_UI_ALLOWED_ROOT elsewhere or to override). Paths are resolved through existing
// junctions / symlinks first. The real app-data folders and F:\fluxgate (an installed app) are refused
// even if a root would include them.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const win = process.platform === "win32";
const norm = (p) => { const r = path.resolve(p); return win ? r.toLowerCase() : r; };
const inside = (child, parent) => { const c = norm(child), p = norm(parent); return c === p || c.startsWith(p.endsWith(path.sep) ? p : p + path.sep); };

// Resolve the deepest existing ancestor through junctions / symlinks, then append the rest.
function realResolve(p) {
  let cur = path.resolve(p);
  const rest = [];
  while (!fs.existsSync(cur)) {
    const parent = path.dirname(cur);
    if (parent === cur) break;
    rest.unshift(path.basename(cur));
    cur = parent;
  }
  let real = cur;
  try { real = fs.realpathSync.native(cur); } catch { /* keep */ }
  return path.join(real, ...rest);
}

// PR #33 review L1: UNC / administrative-share forms (two leading slashes or backslashes, e.g. a share
// pointing at C:\Users) are refused for roots and paths alike: the denied folders are only known in their
// drive-letter form. The long-path prefix for a drive (\\?\X:) is allowed.
const UNC = /^[\\/]{2}/;
const LONG_DRIVE = /^[\\/]{2}[?.][\\/][A-Za-z]:/;
function assertNotUnc(p, what) {
  const s = String(p);
  if (UNC.test(s) && !LONG_DRIVE.test(s)) throw new Error(`refusing to start: ${what} ${s} is a UNC / network path`);
}

export function scratchRoot(env = process.env) {
  const raw = env.FLUXGATE_UI_ALLOWED_ROOT || (win ? path.win32.resolve("F:/fluxgate-tmp") : "");
  if (!raw) throw new Error("refusing to start: set FLUXGATE_UI_ALLOWED_ROOT to a scratch directory for hidden UI runs");
  assertNotUnc(raw, "FLUXGATE_UI_ALLOWED_ROOT");
  const root = realResolve(raw);
  assertNotUnc(root, "FLUXGATE_UI_ALLOWED_ROOT");
  return root;
}

// `home` is only for tests (a fake home whose AppData is denied); the harness scripts use the real one.
export function assertScratchPath(p, what, env = process.env, { home = os.homedir() } = {}) {
  if (!p) throw new Error(`refusing to start: ${what} is required`);
  assertNotUnc(p, what);
  const resolved = realResolve(p);
  assertNotUnc(resolved, what);
  const denied = [env.APPDATA, env.LOCALAPPDATA, path.join(home, "AppData"), path.join(home, "Library", "Application Support"), path.join(home, ".config"), win ? path.win32.resolve("F:/fluxgate") : null].filter(Boolean);
  // Compare both the given and the resolved forms against both forms of each denied folder (a denied
  // folder may itself be a junction, e.g. F:/fluxgate pointing at the install directory).
  for (const d of denied) {
    for (const cand of [path.resolve(p), resolved]) for (const den of [d, realResolve(d)]) {
      if (inside(cand, den)) throw new Error(`refusing to start: ${what} ${resolved} is inside ${d} (real app data / installed app)`);
    }
  }
  const root = scratchRoot(env);
  if (!inside(resolved, root) || norm(resolved) === norm(root)) throw new Error(`refusing to start: ${what} ${resolved} is not a directory below the scratch root ${root}`);
  return resolved;
}
