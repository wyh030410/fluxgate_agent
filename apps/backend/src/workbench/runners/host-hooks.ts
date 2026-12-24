// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { stripEngineEnv } from "../env";
import { redactSecrets } from "../errors";

import { spawn as spawn4 } from "node:child_process";
/**
 * The shell for hook commands: Git Bash on Windows, never a bare `bash` there (that is the WSL starter, or
 * nothing at all), and no other shell in its place: hook commands are written for a POSIX shell.
 */
function hookShell(opts) {
  if (opts.gitBashPath) return opts.gitBashPath;
  return (opts.platform ?? process.platform) === "win32" ? null : "bash";
}
function runHookCommand(hook, input2, opts) {
  let shell = hookShell(opts);
  if (!shell) return Promise.resolve({ code: null, stdout: "", stderr: "Git Bash is not available", timedOut: !1, notRun: !0 });
  return new Promise((resolve10) => {
    let env2 = stripEngineEnv(opts.baseEnv ?? process.env).env;
    hook.pluginRoot && (env2.CLAUDE_PLUGIN_ROOT = hook.pluginRoot), env2.CLAUDE_PROJECT_DIR = opts.cwd;
    let stdout = "", stderr = "", timedOut = !1, child;
    try {
      child = spawn4(shell, ["-c", hook.command], { cwd: opts.cwd, env: env2, windowsHide: !0, stdio: ["pipe", "pipe", "pipe"] });
    } catch (err) {
      resolve10({ code: null, stdout: "", stderr: String(err?.message ?? err), timedOut: !1 });
      return;
    }
    let timer = setTimeout(() => {
      timedOut = !0;
      try {
        child.kill();
      } catch {
      }
    }, Math.max(1, hook.timeoutSec ?? 60) * 1e3);
    child.stdout?.on("data", (b) => {
      stdout.length < OUTPUT_MAX && (stdout += b.toString("utf8"));
    }), child.stderr?.on("data", (b) => {
      stderr.length < OUTPUT_MAX && (stderr += b.toString("utf8"));
    }), child.on("error", (err) => {
      clearTimeout(timer), resolve10({ code: null, stdout, stderr: stderr || String(err.message), timedOut });
    }), child.on("close", (code) => {
      clearTimeout(timer), resolve10({ code, stdout, stderr, timedOut });
    });
    try {
      child.stdin?.end(JSON.stringify(input2 ?? {}));
    } catch {
    }
  });
}
function hostHookCallbacks(hooks2, opts) {
  let out2 = {};
  for (let hook of hooks2 ?? []) {
    if (!KNOWN_EVENTS.has(hook.event)) {
      opts.log?.(`host hook ${hook.id} skipped: unknown event ${hook.event}`);
      continue;
    }
    let callback = async (input2) => {
      let r = await runHookCommand(hook, input2, opts);
      if (r.notRun)
        return opts.log?.(`host hook ${hook.id} (${hook.event}) not run: Git Bash is not available`), opts.onNotRun?.(hook), {};
      if (r.code === 2) {
        let reason = redactSecrets(r.stderr.trim() || "Blocked by a hook").slice(0, 2e3);
        return hook.event === "PreToolUse" ? { hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "deny", permissionDecisionReason: reason } } : { decision: "block", reason };
      }
      if (r.code !== 0)
        return opts.log?.(`host hook ${hook.id} (${hook.event}) failed: ${r.timedOut ? "timeout" : `exit ${r.code}`} ${redactSecrets(r.stderr).slice(0, 300)}`), {};
      let text9 = r.stdout.trim();
      if (text9.startsWith("{"))
        try {
          let parsed = JSON.parse(text9);
          if (parsed && typeof parsed == "object" && !Array.isArray(parsed)) return parsed;
        } catch {
        }
      // For these events plain text is context for Claude, as in Claude Code.
      return text9 && CONTEXT_EVENTS.has(hook.event) ? { hookSpecificOutput: { hookEventName: hook.event, additionalContext: text9.slice(0, 1e4) } } : {};
    }, list = out2[hook.event] ?? [];
    list.push({ ...hook.matcher ? { matcher: hook.matcher } : {}, hooks: [callback] }), out2[hook.event] = list;
  }
  return out2;
}
let OUTPUT_MAX, KNOWN_EVENTS, CONTEXT_EVENTS;


    OUTPUT_MAX = 64 * 1024, // All hook events of the SDK (HOOK_EVENTS) but WorktreeCreate / WorktreeRemove: a hook there replaces the way
    // worktrees are made, and the workbench makes them itself.
    KNOWN_EVENTS = /* @__PURE__ */ new Set(["PreToolUse", "PostToolUse", "PostToolUseFailure", "PostToolBatch", "Notification", "UserPromptSubmit", "UserPromptExpansion", "SessionStart", "SessionEnd", "Stop", "StopFailure", "Interrupt", "SubagentStart", "SubagentStop", "PreCompact", "PostCompact", "PreModelSwitch", "PostModelSwitch", "PermissionRequest", "PermissionDenied", "Setup", "TeammateIdle", "TaskCreated", "TaskCompleted", "Elicitation", "ElicitationResult", "ConfigChange", "InstructionsLoaded", "CwdChanged", "FileChanged", "DirectoryAdded", "MessageDisplay", "PreSkillShellCommand"]), CONTEXT_EVENTS = /* @__PURE__ */ new Set(["UserPromptSubmit", "UserPromptExpansion", "SessionStart"]);

export { KNOWN_EVENTS, OUTPUT_MAX, hookShell, hostHookCallbacks, runHookCommand };
