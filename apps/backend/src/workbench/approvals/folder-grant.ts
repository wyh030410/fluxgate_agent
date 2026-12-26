import fs from "node:fs";
import os from "node:os";
import path from "node:path";

/*
 * A read outside the session's folders gets a card each time. The card may offer to add the folder the read is in to
 * the session, as the folder picker does: from then on the session treats it like its own folder. The path comes from the
 * request itself, never from the answer. Places with keys, sign-ins or program data are not offered; the user can
 * still allow such a read once, or choose the folder in the picker.
 */
type Request = { kind: string; toolName: string; input?: unknown; host?: unknown; site?: unknown; risk?: string; askRule?: unknown; decisionReasonType?: string };
type Options = { automation?: boolean; homeDir?: string; isProtected?: (dir: string) => boolean };

const FILE_READS = new Map([["Read", "file_path"], ["NotebookRead", "notebook_path"], ["Glob", "path"], ["Grep", "path"], ["LS", "path"]]);
const inside = (child: string, parent: string): boolean => {
  const rel = path.relative(parent, child);
  return rel === "" || !(rel === ".." || rel.startsWith(`..${path.sep}`) || path.isAbsolute(rel));
};
function isSensitive(dir: string, home: string): boolean {
  // The home folder itself and everything above it.
  if (inside(home, dir)) return true;
  // Dot folders hold keys, sign-ins and settings (.ssh, .aws, .claude, .git), AppData the data of programs.
  return dir.split(path.sep).some((part) => part.length > 1 && part.startsWith(".")) || inside(dir, path.join(home, "AppData")) || inside(dir, path.join(home, "Library"));
}
function real(p: string): string {
  try {
    return fs.realpathSync.native(p);
  } catch {
    return path.resolve(p);
  }
}

/** The folder this card may add to the session, or null when the answer is not offered. */
export function folderGrantOf(request: Request, opts: Options = {}): string | null {
  const key = FILE_READS.get(request.toolName);
  if (!key || opts.automation || request.kind !== "tool" || request.host || request.site || request.askRule) return null;
  if (request.risk !== "outside_workspace" || request.decisionReasonType === "safetyCheck") return null;
  const raw = (request.input as Record<string, unknown> | null)?.[key];
  // Network and device paths are never added from a card.
  if (typeof raw !== "string" || !path.isAbsolute(raw) || /^[\\/]{2}/.test(raw)) return null;
  const target = real(raw);
  let dir: string;
  try {
    dir = fs.statSync(target).isDirectory() ? target : path.dirname(target);
  } catch {
    return null;
  }
  return /^[\\/]{2}/.test(dir) || isSensitive(dir, real(opts.homeDir ?? os.homedir())) || opts.isProtected?.(dir) ? null : dir;
}
/** Another waiting read that the added folder covers. */
export const coveredBy = (folder: string, added: string): boolean => inside(folder, added);
