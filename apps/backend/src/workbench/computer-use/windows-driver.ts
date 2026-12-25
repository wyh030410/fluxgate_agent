// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { CU_DRIVER_ERRORS, CuDriverError } from "./driver";

import { spawn as spawn8 } from "node:child_process";
import { createHash as createHash20 } from "node:crypto";
import fs42 from "node:fs";
import path55 from "node:path";
import readline4 from "node:readline";
import { fileURLToPath as fileURLToPath6 } from "node:url";
function helperBootstrap(expectedSha256) {
  if (!/^[0-9a-f]{64}$/.test(expectedSha256)) throw new Error("invalid helper digest");
  return [
    `if ($ExecutionContext.SessionState.LanguageMode -ne 'FullLanguage') { Write-Output ('${BOOTSTRAP_FAIL_PREFIX}constrained_language'); exit 3 }`,
    "$ErrorActionPreference = 'Stop'",
    `try { $b = [IO.File]::ReadAllBytes($env:${HELPER_FILE_ENV}) } catch { Write-Output ('${BOOTSTRAP_FAIL_PREFIX}helper_missing'); exit 6 }`,
    "$t = [Text.Encoding]::UTF8.GetString($b)",
    "$n = $t.Replace([string][char]13 + [char]10, [string][char]10)",
    "$h = [BitConverter]::ToString([Security.Cryptography.SHA256]::Create().ComputeHash([Text.Encoding]::UTF8.GetBytes($n))).Replace('-', '').ToLowerInvariant()",
    `if ($h -ne '${expectedSha256}') { Write-Output ('${BOOTSTRAP_FAIL_PREFIX}helper_integrity'); exit 5 }`,
    "& ([scriptblock]::Create($t))"
  ].join("; ");
}
function helperArgs(expectedSha256 = HELPER_SHA256) {
  return ["-NoProfile", "-NonInteractive", "-Command", helperBootstrap(expectedSha256)];
}
function helperDigest(content) {
  let text9 = (typeof content == "string" ? content : content.toString("utf8")).replace(/\r\n/g, `
`);
  return createHash20("sha256").update(text9, "utf8").digest("hex");
}
function resolveHelperPath(explicit, env2 = process.env) {
  let candidates = [];
  explicit && candidates.push(explicit), env2[HELPER_PATH_ENV] && candidates.push(env2[HELPER_PATH_ENV]);
  try {
    candidates.push(path55.join(path55.dirname(fileURLToPath6(import.meta.url)), "helper", HELPER_FILE_NAME));
  } catch {
  }
  for (let p of candidates)
    try {
      if (fs42.statSync(p).isFile()) return p;
    } catch {
    }
  return null;
}
function envValue(env2, name40) {
  let upper = name40.toUpperCase();
  for (let [k2, v10] of Object.entries(env2)) if (k2.toUpperCase() === upper && typeof v10 == "string") return v10;
}
function systemRoot(env2) {
  return envValue(env2, "SystemRoot") ?? envValue(env2, "windir");
}
function powershellExe(env2) {
  let root2 = systemRoot(env2);
  return root2 ? path55.join(root2, "System32", "WindowsPowerShell", "v1.0", "powershell.exe") : "powershell.exe";
}
function taskkillExe(env2) {
  let root2 = systemRoot(env2);
  return root2 ? path55.join(root2, "System32", "taskkill.exe") : "taskkill.exe";
}
function helperChildEnv(env2, helperFile) {
  let allowed = new Set(HELPER_ENV_ALLOWLIST.map((k2) => k2.toUpperCase())), out2 = {}, seen = /* @__PURE__ */ new Set();
  for (let [k2, v10] of Object.entries(env2)) {
    let upper = k2.toUpperCase();
    typeof v10 != "string" || !allowed.has(upper) || seen.has(upper) || (seen.add(upper), out2[k2] = v10);
  }
  return helperFile && (out2[HELPER_FILE_ENV] = helperFile), out2;
}
function toDriverError(raw2) {
  let e10 = raw2 ?? {}, code = typeof e10.code == "string" && CU_DRIVER_ERRORS.includes(e10.code) ? e10.code : "internal";
  return new CuDriverError(code, typeof e10.message == "string" ? e10.message.slice(0, 300) : code);
}
const appOf = (a) => ({ id: String(a.id), name: String(a.name), exePath: String(a.exe), signer: typeof a.signer == "string" && a.signer ? a.signer.slice(0, 200) : null, originalName: typeof a.orig == "string" && a.orig ? a.orig.slice(0, 200) : null });
let HELPER_SHA256, HELPER_FILE_NAME, HELPER_PATH_ENV, HARD_STOP_MS, START_TIMEOUT_MS, REQUEST_TIMEOUT_MS, HELPER_FILE_ENV, BOOTSTRAP_FAIL_PREFIX, HELPER_ENV_ALLOWLIST, WindowsDesktopDriver;

    HELPER_SHA256 = "76695623d3b7913310a89034d647d02dde5ee65be6b880f60a8d8da8e3468172", HELPER_FILE_NAME = "fluxgate-cu-helper.ps1", HELPER_PATH_ENV = "FLUXGATE_WORKBENCH_CU_HELPER", HARD_STOP_MS = 800, START_TIMEOUT_MS = 2e4, REQUEST_TIMEOUT_MS = 15e3, HELPER_FILE_ENV = "FLUXGATE_CU_HELPER_FILE", BOOTSTRAP_FAIL_PREFIX = "FLUXGATE_CU_FAIL ";
    HELPER_ENV_ALLOWLIST = [
      "SystemRoot",
      "windir",
      "SystemDrive",
      "ComSpec",
      "PATH",
      "PATHEXT",
      "TEMP",
      "TMP",
      "USERPROFILE",
      "LOCALAPPDATA",
      "APPDATA",
      "PROCESSOR_ARCHITECTURE",
      "NUMBER_OF_PROCESSORS",
      "OS",
      "__PSLockdownPolicy"
    ];
    WindowsDesktopDriver = class {
      kind = "windows";
      opts;
      child = null;
      starting = null;
      lastFailure = null;
      pending = /* @__PURE__ */ new Map();
      nextId = 1;
      hardStop = null;
      constructor(opts = {}) {
        this.opts = opts;
      }
      log(line) {
        try {
          this.opts.log?.(line);
        } catch {
        }
      }
      start() {
        return process.platform !== "win32" ? Promise.resolve({ ok: !1, reason: "unsupported_platform" }) : this.child && this.starting ? this.starting : (this.starting = new Promise((resolve10) => {
          let settled = !1, done = (r) => {
            settled || (settled = !0, r.ok || (this.lastFailure = r.reason, this.log(`computer use helper unavailable: ${r.reason}`)), resolve10(r));
          }, env2 = this.opts.env ?? process.env, script = resolveHelperPath(this.opts.helperPath, env2);
          if (!script) {
            done({ ok: !1, reason: "helper_missing" });
            return;
          }
          let digest2;
          try {
            digest2 = helperDigest(fs42.readFileSync(script));
          } catch {
            done({ ok: !1, reason: "helper_missing" });
            return;
          }
          let expected = this.opts.expectedSha256 ?? HELPER_SHA256;
          if (digest2 !== expected) {
            done({ ok: !1, reason: "helper_integrity" });
            return;
          }
          let child;
          try {
            child = spawn8(powershellExe(env2), helperArgs(expected), { stdio: ["pipe", "pipe", "pipe"], windowsHide: !0, env: helperChildEnv(env2, script) });
          } catch {
            done({ ok: !1, reason: "spawn_failed" });
            return;
          }
          this.child = child, child.unref(), child.stdin.on("error", () => {
          }), child.stdin.unref?.(), child.stdout.unref?.(), child.stderr.unref?.();
          let stderr = "";
          child.stderr.on("data", (d) => {
            stderr = (stderr + d.toString("utf8")).slice(-2e3);
          });
          let timer = setTimeout(() => {
            done({ ok: !1, reason: "helper_timeout" }), this.kill();
          }, this.opts.startTimeoutMs ?? START_TIMEOUT_MS);
          timer.unref?.(), readline4.createInterface({ input: child.stdout }).on("line", (line) => {
            if (line.startsWith(BOOTSTRAP_FAIL_PREFIX)) {
              clearTimeout(timer);
              let reason = line.slice(BOOTSTRAP_FAIL_PREFIX.length).trim();
              done({ ok: !1, reason: /^[a-z_]{1,40}$/.test(reason) ? reason : "helper_failed" }), this.kill();
              return;
            }
            let msg;
            try {
              msg = JSON.parse(line);
            } catch {
              return;
            }
            if ("ready" in msg) {
              clearTimeout(timer), msg.ready === !0 ? done({ ok: !0 }) : (done({ ok: !1, reason: typeof msg.code == "string" ? msg.code : "helper_failed" }), this.kill());
              return;
            }
            let id = typeof msg.id == "string" ? msg.id : null, p = id ? this.pending.get(id) : void 0;
            !p || !id || (this.pending.delete(id), clearTimeout(p.timer), msg.ok === !0 ? p.resolve(msg.result) : p.reject(toDriverError(msg.error)), this.pending.size === 0 && this.hardStop && (clearTimeout(this.hardStop), this.hardStop = null));
          });
          let onGone = (code) => {
            clearTimeout(timer), done({ ok: !1, reason: /ConstrainedLanguage|language mode/i.test(stderr) ? "constrained_language" : `helper_exited_${code ?? "signal"}` });
            for (let [id, p] of this.pending)
              this.pending.delete(id), clearTimeout(p.timer), p.reject(new CuDriverError("cancelled", "the helper stopped"));
            this.child === child && (this.child = null, this.starting = null);
          };
          child.on("exit", onGone), child.on("error", () => onGone(null));
        }), this.starting);
      }
      kill() {
        let child = this.child;
        if (child) {
          this.child = null, this.starting = null;
          try {
            child.stdin.end();
          } catch {
          }
          try {
            child.kill();
          } catch {
          }
          if (child.pid) {
            let env2 = this.opts.env ?? process.env;
            try {
              spawn8(taskkillExe(env2), ["/PID", String(child.pid), "/T", "/F"], { windowsHide: !0, stdio: "ignore", env: helperChildEnv(env2, null) }).unref();
            } catch {
            }
          }
        }
      }
      async request(op2, payload, signal, timeoutMs) {
        if (signal?.aborted) throw new CuDriverError("cancelled", "cancelled");
        let started = await this.start();
        if (!started.ok) throw new CuDriverError("unavailable", started.reason);
        let child = this.child;
        if (!child) throw new CuDriverError("unavailable", this.lastFailure ?? "helper not running");
        let id = `q${this.nextId++}`;
        return new Promise((resolve10, reject3) => {
          let timer = setTimeout(() => {
            this.pending.delete(id) && (reject3(new CuDriverError("timeout", `${op2} timed out`)), this.kill());
          }, timeoutMs ?? this.opts.requestTimeoutMs ?? REQUEST_TIMEOUT_MS);
          timer.unref?.();
          let onAbort = () => this.cancelAll();
          signal?.addEventListener("abort", onAbort, { once: !0 }), this.pending.set(id, {
            resolve: (v10) => {
              signal?.removeEventListener("abort", onAbort), resolve10(v10);
            },
            reject: (e10) => {
              signal?.removeEventListener("abort", onAbort), reject3(e10);
            },
            timer
          });
          try {
            child.stdin.write(`${JSON.stringify({ id, op: op2, ...payload })}
`);
          } catch {
            this.pending.delete(id), clearTimeout(timer), reject3(new CuDriverError("unavailable", "helper not writable"));
          }
        });
      }
      async probe() {
        let base7 = { platform: process.platform, available: !1, reason: null, canCapture: !1, canInput: !1, desktopLocked: !1 };
        if (process.platform !== "win32") return { ...base7, reason: "unsupported_platform" };
        try {
          let r = await this.request("probe", {}, void 0, 1e4);
          return { ...base7, available: !0, canCapture: r.capture === !0, canInput: r.input === !0, desktopLocked: r.desktopLocked === !0, reason: r.desktopLocked ? "desktop_locked" : null };
        } catch (err) {
          let reason = err instanceof CuDriverError ? err.code === "unavailable" ? err.message : err.code : "helper_failed";
          return { ...base7, reason };
        }
      }
      async listWindows(signal) {
        return (await this.request("list", {}, signal)).map((w) => ({
          id: String(w.hwnd),
          pid: Number(w.pid) || 0,
          exePath: typeof w.exe == "string" ? w.exe : null,
          signer: typeof w.signer == "string" && w.signer ? w.signer.slice(0, 200) : null,
          originalName: typeof w.orig == "string" && w.orig ? w.orig.slice(0, 200) : null,
          title: typeof w.title == "string" ? w.title : "",
          bounds: { x: Number(w.x) || 0, y: Number(w.y) || 0, width: Number(w.w) || 0, height: Number(w.h) || 0 },
          minimized: w.minimized === !0,
          foreground: w.foreground === !0,
          elevated: w.elevated === !0
        }));
      }
      async screenshot(t2, opts, signal) {
        let r = await this.request("screenshot", { hwnd: t2.windowId, pid: t2.pid, maxWidth: opts.maxWidth, maxHeight: opts.maxHeight, ...(opts.crop ? { crop: opts.crop } : {}) }, signal);
        return {
          windowId: t2.windowId,
          png: String(r.png ?? ""),
          width: Number(r.width) || 0,
          height: Number(r.height) || 0,
          windowWidth: Number(r.windowWidth) || 0,
          windowHeight: Number(r.windowHeight) || 0,
          blank: r.blank === !0
        };
      }
      async mouse(t2, req2, signal) {
        await this.request("mouse", { ...req2, hwnd: t2.windowId, pid: t2.pid, mode: t2.mode, strict: t2.strict === !0 }, signal);
      }
      async keyboard(t2, req2, signal) {
        let r = await this.request("keyboard", { ...req2, hwnd: t2.windowId, pid: t2.pid, mode: t2.mode, strict: t2.strict === !0 }, signal, 12e4);
        return { typed: typeof r?.typed == "number" ? r.typed : void 0 };
      }
      async hideWindows(ids2) {
        return ids2.length === 0 ? [] : (await this.request("hide", { hwnds: ids2 })).map((h) => ({ windowId: String(h.hwnd), maximized: h.maximized === !0 }));
      }
      async restoreWindows(list) {
        if (list.length === 0) return 0;
        let r = await this.request("restore", { hwnds: list.map((h) => h.windowId), maximized: list.filter((h) => h.maximized).map((h) => h.windowId) });
        return Number(r?.restored) || 0;
      }
      /** Apps of the Start menu, without their signers (checking a signature takes a moment each). */
      async listApps(signal) {
        return (await this.request("apps", {}, signal)).map(appOf);
      }
      async appInfo(id, signal) {
        return appOf(await this.request("app", { app: id }, signal));
      }
      async launchApp(app, signal) {
        await this.request("launch", { app: app.id, exe: app.exePath, signer: app.signer }, signal);
      }
      cancelAll() {
        let child = this.child;
        if (!(!child || this.pending.size === 0)) {
          try {
            child.stdin.write(`{"op":"cancel"}
`);
          } catch {
          }
          this.hardStop || (this.hardStop = setTimeout(() => {
            if (this.hardStop = null, this.pending.size !== 0) {
              this.log("computer use helper did not stop in time; ending it");
              for (let [id, p] of this.pending)
                this.pending.delete(id), clearTimeout(p.timer), p.reject(new CuDriverError("cancelled", "cancelled"));
              this.kill();
            }
          }, this.opts.hardStopMs ?? HARD_STOP_MS), this.hardStop.unref?.());
        }
      }
      async close() {
        let child = this.child;
        if (!child) return;
        for (let [id, p] of this.pending)
          this.pending.delete(id), clearTimeout(p.timer), p.reject(new CuDriverError("cancelled", "driver closed"));
        try {
          child.stdin.write(`{"op":"exit"}
`);
        } catch {
        }
        let t2 = setTimeout(() => this.kill(), 1e3);
        t2.unref?.(), child.once("exit", () => clearTimeout(t2)), this.child = null, this.starting = null;
      }
      /** Diagnostics: why the helper is unavailable (null = fine or never started). */
      failure() {
        return this.lastFailure;
      }
    };

export { BOOTSTRAP_FAIL_PREFIX, HARD_STOP_MS, HELPER_ENV_ALLOWLIST, HELPER_FILE_ENV, HELPER_FILE_NAME, HELPER_PATH_ENV, HELPER_SHA256, REQUEST_TIMEOUT_MS, START_TIMEOUT_MS, WindowsDesktopDriver, envValue, helperArgs, helperBootstrap, helperChildEnv, helperDigest, powershellExe, resolveHelperPath, systemRoot, taskkillExe, toDriverError };
