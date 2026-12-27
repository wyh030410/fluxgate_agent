// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { WorkbenchError } from "../errors";
import { detectWslDistros, getWsl2Distros } from "./detect";
import { windowsToWslInDistro } from "./path-convert";

let WSL_UNAVAILABLE, WslRunner, WslRunnerSession;



    WSL_UNAVAILABLE = {
      // WSL does not support auto mode (non-essential traffic off, no classifier)
      auto: ["nonessential_traffic_disabled", "wsl_no_auto_mode"]
    }, WslRunner = class {
      kind = "wsl";
      opts;
      /** Cached distros list (lazy, populated on first start()). */
      distros = null;
      /** Inner runner per resolved distro (created lazily; the default distro may change while the app runs). */
      inner = /* @__PURE__ */ new Map();
      constructor(opts) {
        this.opts = opts;
      }
      capabilities() {
        return {
          kind: this.kind,
          permissionModes: ["default", "acceptEdits", "plan", "dontAsk"],
          efforts: ["low", "medium", "high", "xhigh", "max"],
          steerPriorities: ["next", "now"],
          resume: !0,
          fork: !0,
          setModel: !0,
          setEffort: !0,
          // Context report is expensive locally; skip for WSL (same reasoning as remote).
          contextReport: !1,
          // WSL-02 / CHAT-15: only image attachments (no PDF file upload in WSL context).
          attachments: { images: !0, pdf: !1 },
          // WSL-01: paths are in the Linux namespace → remote: true so the UI does not
          // show Windows path operations.
          remote: !0,
          // Auto mode and other unavailable modes with reasons.
          unavailable: WSL_UNAVAILABLE
        };
      }
      async start(spec) {
        if (spec.permissionMode === "auto") throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "permission mode auto is unavailable", { hint: "auto_mode_unavailable" });
        let distro = await this.resolveDistro(), inner = this.getOrCreateInner(distro), wslSpec = this.opts.specTranslator ? this.opts.specTranslator(spec, distro) : this.translateSpec(spec, distro), innerSession = await inner.start(wslSpec);
        return new WslRunnerSession(this.kind, innerSession);
      }
      /** Only in the distribution that sessions start in now. */
      async removeEngineSessions(accountId, ids) {
        await this.getOrCreateInner(await this.resolveDistro()).removeEngineSessions(accountId, ids);
      }
      // ── private helpers ───────────────────────────────────────────────────────
      async resolveDistro() {
        this.distros || (this.distros = await detectWslDistros(this.opts.detectExecFn));
        let wsl2 = getWsl2Distros(this.distros);
        if (wsl2.length === 0)
          throw this.distros = null, new WorkbenchError("ENGINE_START_FAILED", "No WSL 2 distribution found. Install WSL 2 to use WSL sessions.", {
            hint: "wsl_no_distro",
            detail: "wsl --list --verbose reported no WSL 2 distributions"
          });
        if (this.opts.distroName) {
          let named = wsl2.find((d) => d.name === this.opts.distroName);
          if (!named)
            throw new WorkbenchError("ENGINE_START_FAILED", `WSL 2 distribution "${this.opts.distroName}" not found.`, {
              hint: "wsl_no_distro"
            });
          return named;
        }
        return wsl2[0];
      }
      getOrCreateInner(distro) {
        let inner = this.inner.get(distro.name);
        return inner || (inner = this.opts.innerRunnerFactory(distro), this.inner.set(distro.name, inner)), inner;
      }
      /**
       * Convert Windows absolute paths in the RunnerSpec to WSL /mnt/<drive>/... paths.
       * The inner runner operates in the Linux filesystem namespace.
       */
      translateSpec(spec, distro) {
        let convert = (p, label) => {
          let out2 = windowsToWslInDistro(p, distro.name);
          if (out2) return out2;
          throw new WorkbenchError("PROJECT_DIR_INVALID", `${label} cannot be used in WSL distribution ${distro.name}`, { hint: "wsl_path_unsupported", detail: p });
        };
        return {
          ...spec,
          cwd: convert(spec.cwd, "session cwd"),
          additionalDirectories: spec.additionalDirectories.map((d, i) => convert(d, `additionalDirectories[${i}]`)),
          // configDir is not converted here: the inner runner places the isolated config inside the
          // distro (~/.fluxgate/claude-config/<account>/<mode>, wsl/claude-runner.ts).
          auth: { ...spec.auth }
        };
      }
    }, WslRunnerSession = class {
      kind;
      engineSessionId;
      events;
      /** Optional stopTask forwarded from the inner session (C2, PANEL-14). */
      stopTask;
      inner;
      constructor(kind, inner) {
        this.inner = inner, this.kind = kind, this.engineSessionId = inner.engineSessionId, this.events = inner.events, inner.stopTask && (this.stopTask = (taskId) => inner.stopTask(taskId));
      }
      send(message) {
        return this.inner.send(message);
      }
      steer(message, priority) {
        return this.inner.steer(message, priority);
      }
      interrupt() {
        return this.inner.interrupt();
      }
      setPermissionMode(mode) {
        return mode === "auto" ? Promise.reject(new WorkbenchError("CAPABILITY_UNAVAILABLE", "permission mode auto is unavailable", { hint: "auto_mode_unavailable" })) : this.inner.setPermissionMode(mode);
      }
      setModel(model) {
        return this.inner.setModel(model);
      }
      setEffort(effort) {
        return this.inner.setEffort(effort);
      }
      respondPermission(requestId, response) {
        return this.inner.respondPermission(requestId, response);
      }
      requestContextUsage() {
        return this.inner.requestContextUsage();
      }
      close() {
        return this.inner.close();
      }
      diagnostics() {
        return this.inner.diagnostics();
      }
    };

export { WSL_UNAVAILABLE, WslRunner, WslRunnerSession };
