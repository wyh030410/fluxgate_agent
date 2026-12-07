// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { isVerifiedChild, sharedProcessSnapshotter, verifiedDescendants } from "./process-snapshot";

function normalizeCommand(text9) {
  return text9.replace(/["'`\\\s]/g, "");
}
function commandLineMatches(commandLine, command) {
  if (!commandLine) return !1;
  let needle = normalizeCommand(command).slice(0, 200);
  return needle.length < 3 ? !1 : normalizeCommand(commandLine).includes(needle);
}
function commandLineContainsCommand(commandLine, command) {
  if (!commandLine) return !1;
  let needle = normalizeCommand(command);
  return needle.length < 3 ? !1 : normalizeCommand(commandLine).includes(needle);
}
function attributeVerified(enginePid, engineSpawnedAt, procs, takeRoot) {
  let candidates = [], spared = [], rejected = [], reject3 = (p, reason) => rejected.push({ pid: p.pid, ppid: p.ppid, name: p.name, reason }), direct = procs.filter((p) => p.ppid === enginePid && p.pid !== enginePid), engine = procs.find((p) => p.pid === enginePid), engineOk = engine !== void 0 && engine.createdMs > 0 && (engineSpawnedAt == null || engine.createdMs <= engineSpawnedAt + ENGINE_SPAWN_SLACK_MS);
  if (!engine || !engineOk) {
    for (let p of direct) reject3(p, "engine_unverified");
    return { candidates, spared, rejected };
  }
  let taken = /* @__PURE__ */ new Set();
  for (let root2 of direct) {
    let link = isVerifiedChild(root2, engine);
    if (link) {
      reject3(root2, link);
      continue;
    }
    if (!takeRoot(root2)) {
      spared.push(root2);
      continue;
    }
    let tree = verifiedDescendants(procs, root2);
    for (let p of [root2, ...tree.descendants])
      taken.has(p.pid) || (taken.add(p.pid), candidates.push(p));
    for (let r of tree.rejected) reject3(r.proc, r.reason);
  }
  return { candidates, spared, rejected };
}
function attributeForegroundProcesses(input2) {
  return attributeVerified(input2.enginePid, input2.engineSpawnedAt, input2.procs, (root2) => {
    let recent = root2.createdMs >= input2.windowStart - CLOCK_SKEW_MS, isConsoleHost = root2.name.toLowerCase() === "conhost.exe", background = (input2.backgroundCommands ?? []).some((c10) => commandLineMatches(root2.commandLine, c10)), take = recent && !isConsoleHost && !background;
    if (take && input2.backgroundCommandsInWindow.length > 0) {
      let fg2 = input2.foregroundCommands.some((c10) => commandLineMatches(root2.commandLine, c10)), bg2 = input2.backgroundCommandsInWindow.some((c10) => commandLineMatches(root2.commandLine, c10));
      take = fg2 && !bg2;
    }
    return take;
  });
}
function attributeTaskProcesses(input2) {
  return attributeVerified(input2.enginePid, input2.engineSpawnedAt, input2.procs, (root2) => root2.createdMs < input2.taskStart - CLOCK_SKEW_MS || root2.name.toLowerCase() === "conhost.exe" || !commandLineContainsCommand(root2.commandLine, input2.taskCommand) ? !1 : !input2.otherCommands.some((c10) => commandLineContainsCommand(root2.commandLine, c10)));
}
function describe4(list, max3 = 8) {
  let shown2 = list.slice(0, max3).map((p) => `${p.name || "?"}#${p.pid}`).join(", ");
  return list.length > max3 ? `${shown2}, +${list.length - max3} more` : shown2;
}
let SHELL_TOOLS2, CLOCK_SKEW_MS, ENGINE_SPAWN_SLACK_MS, ToolTreeGuard;

    SHELL_TOOLS2 = /* @__PURE__ */ new Set(["Bash", "PowerShell"]), CLOCK_SKEW_MS = 5, ENGINE_SPAWN_SLACK_MS = 1e3;
    ToolTreeGuard = class {
      tools = /* @__PURE__ */ new Map();
      backgroundAgents = /* @__PURE__ */ new Set();
      opts;
      snapshotter;
      holding = !1;
      disposed = !1;
      /** Last finished stop report (tests and diagnostics). */
      lastReport = null;
      constructor(opts = {}) {
        this.opts = opts, this.snapshotter = opts.snapshotter ?? sharedProcessSnapshotter();
      }
      get platform() {
        return this.opts.platform ?? process.platform;
      }
      now() {
        return (this.opts.now ?? Date.now)();
      }
      /** Feed every runner event (cheap; only a few kinds matter). */
      observe(event) {
        switch (event.kind) {
          case "tool.started": {
            let p = event.payload;
            if (!SHELL_TOOLS2.has(p.name) || this.tools.has(p.toolUseId)) return;
            let background = p.parentToolUseId !== null && this.backgroundAgents.has(p.parentToolUseId);
            this.tools.set(p.toolUseId, { toolUseId: p.toolUseId, name: p.name, startedAt: this.now(), background, command: "", open: !0 });
            return;
          }
          case "tool.input": {
            let p = event.payload;
            if (!SHELL_TOOLS2.has(p.name)) return;
            let input2 = p.input ?? {}, known = this.tools.get(p.toolUseId), background = (known?.background ?? !1) || input2.run_in_background === !0 || p.parentToolUseId !== null && this.backgroundAgents.has(p.parentToolUseId);
            this.tools.set(p.toolUseId, {
              toolUseId: p.toolUseId,
              name: p.name,
              startedAt: known?.startedAt ?? this.now(),
              background,
              command: typeof input2.command == "string" ? input2.command : "",
              open: known?.open ?? !0
            }), this.hold();
            return;
          }
          case "subagent.started":
            event.payload.background && event.payload.toolUseId && this.backgroundAgents.add(event.payload.toolUseId);
            return;
          case "background.task": {
            let id = event.payload.toolUseId, t2 = id ? this.tools.get(id) : void 0;
            t2 && (t2.background = !0);
            return;
          }
          case "tool.result": {
            let t2 = this.tools.get(event.payload.toolUseId);
            t2 && (t2.open = !1);
            return;
          }
          case "turn.completed":
            for (let [id, t2] of this.tools) t2.background || this.tools.delete(id);
            return;
          default:
            return;
        }
      }
      hold() {
        this.holding || this.disposed || this.platform !== "win32" || (this.holding = !0, this.snapshotter.acquire());
      }
      log(message) {
        this.opts.log?.(message);
      }
      /** Open foreground shell tools right now. */
      foregroundOpen() {
        return [...this.tools.values()].filter((t2) => t2.open && !t2.background);
      }
      /**
       * Call right before the interrupt is sent. Resolves `ready` once the stop-time snapshot is taken
       * (or after snapshotWaitMs), and `done` when the guard finished (after the grace period).
       * `engineSpawnedAt` = Date.now() right after the engine was spawned (engine identity check).
       */
      beginStop(enginePid, engineSpawnedAt = null) {
        let fg2 = this.foregroundOpen();
        if (this.disposed || this.platform !== "win32" || !enginePid || fg2.length === 0) return this.noop();
        let windowStart = Math.min(...fg2.map((t2) => t2.startedAt)), allBackground = [...this.tools.values()].filter((t2) => t2.background), background = allBackground.filter((t2) => t2.startedAt >= windowStart - CLOCK_SKEW_MS);
        return this.run(enginePid, (procs) => attributeForegroundProcesses({
          enginePid,
          engineSpawnedAt,
          procs,
          windowStart,
          foregroundCommands: fg2.map((t2) => t2.command).filter(Boolean),
          backgroundCommandsInWindow: background.map((t2) => t2.command).filter(Boolean),
          backgroundCommands: allBackground.map((t2) => t2.command).filter(Boolean)
        }), "stop guard");
      }
      /**
       * PANEL-14: call right before asking the engine to stop ONE background shell task (the tool use
       * that started it). Same rules and timing as beginStop, limited to that task's processes. Returns
       * a no-op handle when the task is not a tracked background shell command (agents, workflows: the
       * engine alone ends those) or off Windows. Call `cancel()` if the engine refused the stop.
       */
      beginTaskStop(toolUseId, enginePid, engineSpawnedAt = null) {
        let task = toolUseId ? this.tools.get(toolUseId) : void 0;
        if (this.disposed || this.platform !== "win32" || !enginePid || !task || !task.background || normalizeCommand(task.command).length < 3) return this.noop();
        this.hold();
        let otherCommands = [...this.tools.values()].filter((t2) => t2 !== task).map((t2) => t2.command).filter(Boolean);
        return this.run(enginePid, (procs) => attributeTaskProcesses({
          enginePid,
          engineSpawnedAt,
          procs,
          taskStart: task.startedAt,
          taskCommand: task.command,
          otherCommands
        }), "task stop guard");
      }
      noop() {
        let report = { action: "none", candidates: [], killed: [], spared: [], rejected: [], leftToEngine: [], elapsedMs: 0 };
        return this.lastReport = report, { ready: Promise.resolve(), done: Promise.resolve(report), cancel: () => {
        } };
      }
      run(enginePid, attribute, label) {
        let t02 = this.now(), cancelled = !1, report = (r) => {
          let full = {
            candidates: [],
            killed: [],
            spared: [],
            rejected: [],
            leftToEngine: [],
            ...r,
            elapsedMs: this.now() - t02
          };
          return this.lastReport = full, full;
        }, snap0 = this.snapshotter.tree(enginePid), ready = Promise.race([
          snap0.then(() => {
          }, () => {
          }),
          new Promise((resolve10) => {
            setTimeout(resolve10, this.opts.snapshotWaitMs ?? 300).unref?.();
          })
        ]), done = (async () => {
          let s02 = await snap0.catch(() => null);
          if (!s02) return report({ action: "unavailable" });
          let { candidates, spared, rejected } = attribute(s02), base7 = { candidates: candidates.map((c10) => c10.pid), spared: spared.map((p) => p.pid), rejected: rejected.map((r) => r.pid) };
          if (rejected.length > 0) {
            let why = [...new Set(rejected.map((r) => r.reason))].join(" / ");
            this.log(`${label} ignored ${rejected.length} process(es) whose parent link could not be verified (${why}): ${describe4(rejected)}`);
          }
          if (candidates.length === 0) return report({ action: "checked", ...base7 });
          let graceLeft = (this.opts.graceMs ?? 1200) - (this.now() - t02);
          if (graceLeft > 0 && await new Promise((resolve10) => {
            setTimeout(resolve10, graceLeft).unref?.();
          }), cancelled) return report({ action: "cancelled", ...base7 });
          let s12 = await this.snapshotter.tree(candidates.map((c10) => c10.pid)).catch(() => null);
          if (!s12)
            return this.log(`${label} could not re-check ${candidates.length} process(es); left to Claude Code`), report({ action: "unavailable", ...base7, leftToEngine: base7.candidates });
          let now5 = new Map(s12.map((p) => [p.pid, p])), alive = candidates.filter((c10) => now5.get(c10.pid)?.createdMs === c10.createdMs), key = (p) => `${p.pid}:${p.createdMs}`, known = new Set(candidates.map(key)), late3 = [];
          for (let c10 of alive)
            for (let d of verifiedDescendants(s12, now5.get(c10.pid)).descendants)
              known.has(key(d)) || (known.add(key(d)), late3.push(d));
          if (late3.length > 0 && this.log(`${label}: ${late3.length} process(es) started after the stop-time snapshot left to Claude Code: ${describe4(late3)}`), alive.length === 0) return report({ action: "checked", ...base7, leftToEngine: late3.map((p) => p.pid) });
          let order = [...alive].sort((a, b) => b.createdMs - a.createdMs), targets = order.map((p) => ({ pid: p.pid, createdMs: p.createdMs })), outcomes = await (this.opts.kill ?? ((t2) => this.snapshotter.killIdentified(t2)))(targets).catch(() => null), killed = [], notEnded = [];
          if (!outcomes)
            this.log(`${label}: identity-checked kill unavailable; ${order.length} process(es) left to Claude Code: ${describe4(order)}`), notEnded.push(...order);
          else {
            let status2 = new Map(outcomes.map((o) => [o.pid, o.status]));
            for (let p of order) {
              let st2 = status2.get(p.pid);
              st2 === "killed" ? killed.push(p.pid) : st2 !== "gone" && st2 !== "exited" && notEnded.push(p);
            }
            notEnded.length > 0 && this.log(`${label} did not end ${notEnded.length} process(es) (identity no longer matches or not allowed); left to Claude Code: ${notEnded.map((p) => `${p.name || "?"}#${p.pid}:${status2.get(p.pid) ?? "no answer"}`).join(", ")}`);
          }
          return killed.length > 0 && this.log(`${label} terminated ${killed.length} process(es) Claude Code had not ended after ${this.opts.graceMs ?? 1200} ms`), report({ action: "checked", ...base7, killed, leftToEngine: [...notEnded, ...late3].map((p) => p.pid) });
        })();
        return { ready, done, cancel: () => {
          cancelled = !0;
        } };
      }
      /** Release the snapshot helper (session closed). */
      dispose() {
        this.disposed || (this.disposed = !0, this.holding && (this.holding = !1, this.snapshotter.release()));
      }
    };

export { CLOCK_SKEW_MS, ENGINE_SPAWN_SLACK_MS, SHELL_TOOLS2, ToolTreeGuard, attributeForegroundProcesses, attributeTaskProcesses, attributeVerified, commandLineContainsCommand, commandLineMatches, describe4, normalizeCommand };
