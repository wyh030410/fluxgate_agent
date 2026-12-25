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
/** What a hook gets: the user's environment without the engine's, the plugin's folder and its options. */
function hookEnv(hook, opts) {
  let env2 = stripEngineEnv(opts.baseEnv ?? process.env).env;
  return hook.pluginRoot && (env2.CLAUDE_PLUGIN_ROOT = hook.pluginRoot), Object.assign(env2, hook.optionEnv?.()), env2.CLAUDE_PROJECT_DIR = opts.cwd, env2;
}
/** A hook may print what it was given: the values of its options do not go into a message or the log. */
function withoutOptions(hook, text9) {
  let values2 = Object.values(hook.optionEnv?.() ?? {}).filter((v10) => v10.length >= 6).sort((a, b) => b.length - a.length);
  return redactSecrets(values2.reduce((t2, v10) => t2.replaceAll(v10, "••••"), text9));
}
function runHook(hook, input2, opts) {
  return hook.spec ? opts.postHook(hook.spec, input2, hookEnv(hook, opts), hookTimeout(hook) * 1e3) : runHookCommand(hook, input2, opts);
}
function runHookCommand(hook, input2, opts) {
  let shell = hookShell(opts);
  if (!shell) return Promise.resolve({ code: null, stdout: "", stderr: "Git Bash is not available", timedOut: !1, notRun: !0 });
  return new Promise((resolve10) => {
    let env2 = hookEnv(hook, opts), stdout = "", stderr = "", timedOut = !1, child;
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
    }, hookTimeout(hook) * 1e3);
    child.stdout?.on("data", (b) => {
      stdout.length < OUTPUT_MAX && (stdout += b.toString("utf8"));
    }), child.stderr?.on("data", (b) => {
      stderr.length < OUTPUT_MAX && (stderr += b.toString("utf8"));
    }), child.on("error", (err) => {
      clearTimeout(timer), resolve10({ code: null, stdout, stderr: stderr || String(err.message), timedOut });
    }), child.on("close", (code) => {
      clearTimeout(timer), resolve10({ code, stdout, stderr, timedOut });
    });
    // A command may end without reading its input. The pipe then breaks, and an error nobody listens to ends the process.
    child.stdin?.on("error", () => {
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
    // Those of the types prompt and agent the engine runs itself (extensions/plugins/model-hooks.ts); http needs
    // `opts.postHook` (http-hook.ts), which only this computer's runner has.
    if (hook.spec && !(hook.spec.type === "http" && opts.postHook)) continue;
    if (!KNOWN_EVENTS.has(hook.event)) {
      opts.log?.(`host hook ${hook.id} skipped: unknown event ${hook.event}`);
      continue;
    }
    let lastFailure = null, callback = async (input2) => {
      let r = await runHook(hook, input2, opts);
      if (r.notRun)
        return opts.log?.(`host hook ${hook.id} (${hook.event}) not run: Git Bash is not available`), opts.onNotRun?.(hook), {};
      r.code === 0 && (lastFailure = null);
      if (r.code === 2) {
        let reason = withoutOptions(hook, r.stderr.trim() || "Blocked by a hook").slice(0, 2e3);
        return hook.event === "PreToolUse" ? { hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "deny", permissionDecisionReason: reason } } : { decision: "block", reason };
      }
      if (r.code !== 0) {
        let result = r.timedOut ? "timeout" : r.code === null ? hook.spec ? "not reached" : "not started" : hook.spec ? "refused" : `exit ${r.code}`, stderr = withoutOptions(hook, r.stderr).trim(), failure = `${result}\n${stderr}`;
        opts.log?.(`host hook ${hook.id} (${hook.event}) failed: ${result} ${stderr.slice(0, 300)}`);
        // The same failure again and again (a hook on every tool call) is told once.
        failure !== lastFailure && opts.onFailure?.({ event: hook.event, command: redactSecrets(String(hook.command)).replace(/\s+/g, " ").trim().slice(0, 80), result, stderr: stderr.slice(0, 1e3) });
        return lastFailure = failure, {};
      }
      let text9 = r.stdout.trim();
      if (text9.startsWith("{"))
        try {
          let parsed = JSON.parse(text9);
          if (parsed && typeof parsed == "object" && !Array.isArray(parsed)) return parsed;
        } catch {
        }
      // Claude Code: what these two hooks print as plain text is context for the model.
      return text9 && CONTEXT_EVENTS.has(hook.event) ? { hookSpecificOutput: { hookEventName: hook.event, additionalContext: redactSecrets(text9).slice(0, CONTEXT_MAX) } } : {};
    }, list = out2[hook.event] ?? [];
    list.push({ ...hook.matcher ? { matcher: hook.matcher } : {}, hooks: [callback], timeout: hookTimeout(hook) + CALLBACK_GRACE_S }), out2[hook.event] = list;
  }
  // The engine calls SessionStart callbacks only after a compaction: at a start it has not read them yet.
  // They run with the first message instead, and what they say goes along with it.
  if (opts.startSource && out2.SessionStart) {
    let started = false, start = async (input2) => {
      if (started) return {};
      started = true;
      let answers = await Promise.all(out2.SessionStart.filter((entry) => matchesSource(entry.matcher, opts.startSource)).map((entry) => entry.hooks[0]({ session_id: input2?.session_id, transcript_path: input2?.transcript_path, cwd: input2?.cwd, hook_event_name: "SessionStart", source: opts.startSource })));
      let context = answers.map((a) => a.hookSpecificOutput?.additionalContext).filter((t) => typeof t == "string" && t).join("\n\n").slice(0, CONTEXT_MAX), message = answers.map((a) => a.systemMessage).filter((t) => typeof t == "string" && t).join("\n");
      // Whatever a start hook answers, it cannot refuse the message it happens to run with.
      return { ...message ? { systemMessage: message } : {}, ...context ? { hookSpecificOutput: { hookEventName: "UserPromptSubmit", additionalContext: context } } : {} };
    };
    out2.UserPromptSubmit = [{ hooks: [start], timeout: START_TIMEOUT_S }, ...out2.UserPromptSubmit ?? []];
  }
  return out2;
}
function matchesSource(matcher, source) {
  if (!matcher || matcher === "*") return true;
  try {
    return new RegExp(`^(?:${matcher})$`).test(source);
  } catch {
    return matcher === source;
  }
}
/** Seconds a hook command may take: its own limit, else the limit of Claude Code (10 minutes). */
const HOOK_TIMEOUT_S = 600, CALLBACK_GRACE_S = 5;
const hookTimeout = (hook) => Math.max(1, hook.timeoutSec ?? HOOK_TIMEOUT_S);
const START_TIMEOUT_S = 600;
const CONTEXT_EVENTS = new Set(["UserPromptSubmit", "UserPromptExpansion", "SessionStart"]), CONTEXT_MAX = 1e4;
let OUTPUT_MAX, KNOWN_EVENTS: any;


    OUTPUT_MAX = 64 * 1024, // All hook events of the SDK (HOOK_EVENTS) but WorktreeCreate / WorktreeRemove: a hook there replaces the way
    // worktrees are made, and the workbench makes them itself.
    KNOWN_EVENTS = /* @__PURE__ */ new Set(["PreToolUse", "PostToolUse", "PostToolUseFailure", "PostToolBatch", "Notification", "UserPromptSubmit", "UserPromptExpansion", "SessionStart", "SessionEnd", "Stop", "StopFailure", "Interrupt", "SubagentStart", "SubagentStop", "PreCompact", "PostCompact", "PreModelSwitch", "PostModelSwitch", "PermissionRequest", "PermissionDenied", "Setup", "TeammateIdle", "TaskCreated", "TaskCompleted", "Elicitation", "ElicitationResult", "ConfigChange", "InstructionsLoaded", "CwdChanged", "FileChanged", "DirectoryAdded", "MessageDisplay", "PreSkillShellCommand"]);

export { HOOK_TIMEOUT_S, KNOWN_EVENTS, OUTPUT_MAX, hookShell, hostHookCallbacks, runHook, runHookCommand };
