// What the built-in Claude Code keeps of a conversation in the config folder this app gave it, and its removal.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { WorkbenchError } from "./errors";
import { shQuote } from "./ssh/ssh-args";

const UUID = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const real = (p: string) => { try { return fs.realpathSync.native(p); } catch { return null; } };

/**
 * Removes one engine session: its transcripts (one per folder it was in) with their subfolders, the file checkpoints,
 * the task list and the shell environment. Only inside `configDir`; a folder in there that is a link is left alone, and so is the user's own
 * ~/.claude. Files that cannot be removed do not keep the others.
 */
export function removeEngineSession(configDir: string, id: string): void {
  const root = real(configDir);
  if (!UUID.test(id) || !root || root === real(path.join(os.homedir(), ".claude"))) return;
  const own = (dir: string) => real(dir) === dir, projects = path.join(root, "projects");
  const folders = own(projects) ? fs.readdirSync(projects, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => path.join(projects, d.name)).filter(own) : [];
  const files = [...folders.flatMap((dir) => [path.join(dir, `${id}.jsonl`), path.join(dir, id)]), ...["file-history", "tasks", "session-env"].map((name) => path.join(root, name)).filter(own).map((dir) => path.join(dir, id))];
  let failed: unknown = null;
  for (const file of files) try { fs.rmSync(file, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); } catch (err) { failed ??= err; }
  if (failed) throw failed;
}

/** The same for /bin/sh in WSL or on an SSH machine; `configDirs` are relative to the home folder there. */
export function removeEngineSessionsScript(configDirs: string[], ids: string[]): string {
  if (configDirs.some((dir) => !dir.startsWith(".fluxgate/") || dir.split("/").includes(".."))) throw new WorkbenchError("INTERNAL", "not a config folder of this app");
  return `# FLUXGATE_SCRIPT=remove_engine_sessions
echo FLUXGATE_READY
[ -n "$HOME" ] || exit 3
n=0; e=0
drop() { if [ -e "$1" ] || [ -L "$1" ]; then n=$((n+1)); rm -rf -- "$1" </dev/null || e=1; fi; }
user=$(cd "$HOME/.claude" 2>/dev/null && pwd -P)
for c in ${configDirs.map(shQuote).join(" ")}; do
  [ -d "$HOME/$c" ] || continue
  r=$(cd "$HOME/$c" 2>/dev/null && pwd -P) || { e=1; continue; }
  [ "$r" = "$user" ] && continue
  for d in "$r/projects"/*/ "$r/file-history/" "$r/tasks/" "$r/session-env/"; do
    d=\${d%/}
    [ -d "$d" ] || continue
    [ "$(cd "$d" 2>/dev/null && pwd -P)" = "$d" ] || continue
    for i in ${ids.filter((id) => UUID.test(id)).join(" ")}; do drop "$d/$i.jsonl"; drop "$d/$i"; done
  done
done
echo "FLUXGATE_REMOVED=$n"
[ "$e" = 0 ] && echo FLUXGATE_REMOVE_END
`;
}
/** How many files and folders that script removed; throws unless it went through all of them. */
export function removedCount(stdout: string): number {
  const n = /^FLUXGATE_REMOVED=(\d+)$/m.exec(stdout)?.[1];
  if (n === undefined || !/^FLUXGATE_REMOVE_END$/m.test(stdout)) throw new WorkbenchError("WORKSPACE_IO_ERROR", "the engine files were not removed", { hint: "engine_files_left" });
  return Number(n);
}
