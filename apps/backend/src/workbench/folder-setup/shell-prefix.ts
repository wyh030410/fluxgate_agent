// Commands of a trusted folder (hooks, skill commands) run as children of the engine and would inherit its key for the
// local model proxy. The engine's own switch for that (CLAUDE_CODE_SUBPROCESS_ENV_SCRUB) also forces the asking mode,
// so the commands go through this one-line shell script instead.
import fs from "node:fs";
import path from "node:path";

const SCRIPT = `#!/usr/bin/env bash
unset ANTHROPIC_API_KEY ANTHROPIC_AUTH_TOKEN CLAUDE_CODE_MESSAGING_TOKEN CLAUDE_CODE_MESSAGING_SOCKET
exec "\${BASH:-bash}" -c "$1"
`;
export function ensureShellPrefix(dir: string): string {
  const file = path.join(dir, "folder-command.sh");
  let now: string | null = null;
  try { now = fs.readFileSync(file, "utf8"); } catch { /* not there yet */ }
  if (now !== SCRIPT) { fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(file, SCRIPT, { mode: 0o755 }); }
  return file;
}
