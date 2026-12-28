// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { ActivityHub } from "./activity";
import { appIdentityKey, appNameOf, appView, displayNameFromExe, isPathIdentityKey, levelRank, normalizeExePath } from "./apps";
import { CuDriverError } from "./driver";
import { openApplication, regionToWindow } from "./app-tools";
import { chordHasEscape, decideAccess, parseKeyChord, requiredLevel } from "./policy";
import { systemStatus } from "./system";
import { CU_SYSTEM_PERMISSIONS } from "../contracts/computer-use";
import { WorkbenchError } from "../errors";

import { randomUUID as randomUUID16 } from "node:crypto";
function text7(t2) {
  return { content: [{ type: "text", text: t2 }] };
}
function fail6(t2) {
  return { content: [{ type: "text", text: t2 }], isError: !0 };
}
let KNOWN_APPS_MAX, DEFAULT_SHOT, Cancelled, DRIVER_TEXT, ComputerUseService;







    KNOWN_APPS_MAX = 500, DEFAULT_SHOT = { width: 1280, height: 800 };
    Cancelled = class extends Error {
    }, DRIVER_TEXT = {
      cancelled: "Stopped by the user before the action finished. Anything already done is not undone.",
      window_gone: "The window was closed. Call list_windows again.",
      window_hidden: "The window is not visible. Call list_windows again.",
      window_minimized: 'The window is minimized. Use mouse action "activate" first.',
      window_changed: "The window now belongs to another process. Call list_windows again.",
      point_outside: "The point is outside the window.",
      point_covered: "Another window covers that point, so nothing was clicked.",
      cannot_focus: "The window could not be brought to the front, so no input was sent.",
      desktop_locked: "The screen is locked or a secure desktop is shown, so no input was sent.",
      target_elevated: "The app runs as administrator; Windows blocks input from normal apps into it.",
      input_blocked: "Windows blocked the input.",
      capture_failed: "The window could not be captured.",
      forbidden: "This window cannot be controlled.",
      app_changed: "The app changed in the Start menu meanwhile, so it was not opened.",
      launch_failed: "Windows did not open the app.",
      timeout: "The action timed out."
    }, ComputerUseService = class {
      activity = new ActivityHub();
      opts;
      store;
      platform;
      driverInstance = null;
      system;
      reported = {};
      checking = null;
      /** The value of the switch that is in effect. */
      applied = !1;
      grants = /* @__PURE__ */ new Map();
      known = /* @__PURE__ */ new Map();
      geometry = /* @__PURE__ */ new Map();
      stopped = /* @__PURE__ */ new Map();
      inflight = /* @__PURE__ */ new Set();
      access = /* @__PURE__ */ new Map();
      lockTail = Promise.resolve();
      idleTimer = null;
      hiddenThisPeriod = !1;
      closed = !1;
      /** Counters for tests / diagnostics (never contents). */
      stats = { calls: 0, driverCalls: 0, refused: 0 };
      constructor(opts) {
        this.opts = opts, this.store = opts.store, this.platform = opts.platform ?? process.platform, this.system = systemStatus(this.platform, null), this.applied = this.store.getSettings().enabled, this.activity.setEnabled(this.applied), this.activity.setHidden(this.store.getHidden());
      }
      log(line) {
        try {
          this.opts.log?.(line);
        } catch {
        }
      }
      driver() {
        return this.driverInstance || (this.driverInstance = typeof this.opts.driver == "function" ? this.opts.driver() : this.opts.driver), this.driverInstance;
      }
      // ---------------------------------------------------------------------------
      // Settings, system check, availability
      // ---------------------------------------------------------------------------
      settings() {
        return this.store.getSettings();
      }
      async updateSettings(patch) {
        let next = this.store.setSettings(patch);
        return await this.applyEnabled(), next;
      }
      /**
       * Make the stored switch count now. The settings have two switches: the one of this page comes through
       * updateSettings, the one of the Code page is only stored, so the workbench calls this after a change.
       */
      async applyEnabled() {
        let enabled = this.store.getSettings().enabled;
        if (this.closed || enabled === this.applied) return;
        this.applied = enabled, this.activity.setEnabled(enabled);
        if (enabled) {
          this.log("computer use enabled");
          try {
            this.opts.onEnabled?.();
          } catch {
          }
          await this.checkSystem();
        } else
          this.log("computer use disabled"), this.stop({ source: "disabled" }), await this.restoreHidden();
        // Switched back while this one was waiting: the later call tells the engines.
        if (this.closed || this.applied !== enabled) return;
        try {
          this.opts.onApplied?.(enabled);
        } catch {
        }
      }
      /** An engine that starts while the check is running waits for it, or its session would have no tools. */
      async settled() {
        this.store.getSettings().enabled && this.checking && await this.checking.catch(() => {
        });
      }
      systemStatus() {
        return structuredClone(this.system);
      }
      /** Run the wizard check (helper start + capability probe, or the reported macOS permissions). */
      checkSystem() {
        return this.checking ? this.checking : (this.checking = (async () => {
          try {
            let probe = this.platform === "win32" ? await this.driver().probe() : null;
            this.system = systemStatus(this.platform, probe, this.reported);
          } catch {
            this.system = systemStatus(this.platform, { platform: this.platform, available: !1, reason: "helper_failed", canCapture: !1, canInput: !1, desktopLocked: !1 }, this.reported);
          } finally {
            this.checking = null;
          }
          let missing = CU_SYSTEM_PERMISSIONS.filter((p) => this.system.permissions[p].state !== "granted");
          return this.log(`computer use system check: ${this.system.ready ? "ready" : `not ready (${missing.map((p) => `${p}=${this.system.permissions[p].state}:${this.system.permissions[p].reason ?? "-"}`).join(", ")})`}`), this.systemStatus();
        })(), this.checking);
      }
      /** macOS: permissions read by the desktop main process (systemPreferences). */
      reportSystemPermissions(reported) {
        return this.reported = { ...this.reported, ...reported }, this.platform !== "win32" && (this.system = systemStatus(this.platform, null, this.reported)), this.systemStatus();
      }
      /** CU-01 / CU-03: tools are offered only when enabled and every required permission is granted. */
      toolsAvailable() {
        return !this.closed && this.store.getSettings().enabled && this.system.ready;
      }
      /** Re-check in the background when the last check is older than maxAgeMs (engine starts call this). */
      refreshSystemIfStale(maxAgeMs = 6e4) {
        let at2 = this.system.checkedAt ? Date.parse(this.system.checkedAt) : 0;
        Date.now() - at2 > maxAgeMs && this.store.getSettings().enabled && this.checkSystem();
      }
      // ---------------------------------------------------------------------------
      // Apps and grants (CU-02)
      // ---------------------------------------------------------------------------
      /** Identity of the app owning a window: full path + verified signer (S-48). */
      identify(w) {
        let custom4 = this.opts.appIdentity?.(w);
        if (custom4)
          return {
            appId: custom4.appId,
            exePath: custom4.exePath,
            pid: w.pid,
            signer: custom4.signer ?? null,
            originalName: custom4.originalName ?? null,
            displayName: custom4.displayName ?? displayNameFromExe(custom4.exePath ?? custom4.appId)
          };
        let exePath = w.exePath || null, signer = w.signer ?? null, appId = exePath ? appIdentityKey(exePath, signer) : "unknown";
        return { appId, exePath, pid: w.pid, signer, originalName: w.originalName ?? null, displayName: displayNameFromExe(exePath ?? appId) };
      }
      /**
       * App view for a window. `windowLevel` (default) also applies the per-window checks: a window
       * showing a Fluxgate surface (extension popup, Fluxgate page in a browser tab) is `self` (S-49).
       */
      appFor(w, windowLevel = !0) {
        let id = this.identify(w);
        return id.exePath && id.appId !== "unknown" && (this.known.delete(id.appId), this.known.set(id.appId, { exePath: id.exePath, signer: id.signer ?? null, originalName: id.originalName ?? null, displayName: id.displayName }), this.known.size > KNOWN_APPS_MAX && this.known.delete(this.known.keys().next().value)), appView({ ...id, title: windowLevel ? w.title : null }, this.store.getRule(id.appId), this.opts.classify);
      }
      /**
       * Await a driver call, but once `signal` fires give it at most abortGraceMs to settle: the
       * tool call then reports "stopped" even if a misbehaving driver is still busy (the global lock
       * stays held until the driver really returns, so actions never overlap).
       */
      settle(work, signal, onLate) {
        return new Promise((resolve10, reject3) => {
          let timer = null, onAbort = () => {
            timer = setTimeout(() => {
              onLate(work), reject3(new Cancelled());
            }, this.opts.abortGraceMs ?? 1500), timer.unref?.();
          };
          signal.aborted ? onAbort() : signal.addEventListener("abort", onAbort, { once: !0 }), work.then(
            (v10) => {
              timer && clearTimeout(timer), signal.removeEventListener("abort", onAbort), resolve10(v10);
            },
            (e10) => {
              timer && clearTimeout(timer), signal.removeEventListener("abort", onAbort), reject3(e10);
            }
          );
        });
      }
      /** App-level view by key (settings rows): path / signer from what a window reported, else from the rule. */
      appById(appId, exePath = null) {
        let rule = this.store.getRule(appId), known = this.known.get(appId);
        return appView({
          appId,
          exePath: (isPathIdentityKey(appId) ? null : exePath) ?? known?.exePath ?? rule?.exePath ?? null,
          signer: known?.signer ?? rule?.signer ?? null,
          originalName: known?.originalName ?? rule?.originalName ?? null,
          displayName: rule?.displayName ?? known?.displayName
        }, rule, this.opts.classify);
      }
      /** Apps with a user rule (settings list; denied apps = access 'deny'). */
      listApps() {
        return this.store.listRules().map((r) => this.appById(r.appId, r.exePath));
      }
      /**
       * Path, signer and version name a rule for `appId` binds to. A full-path key must be one a window
       * reported (or an existing rule's), and its hash must match: a rule never covers another binary.
       */
      ruleTarget(appId, inputExePath) {
        let stored = this.store.getRule(appId);
        if (!isPathIdentityKey(appId))
          return { exePath: inputExePath ?? stored?.exePath ?? null, signer: stored?.signer ?? null, originalName: stored?.originalName ?? null };
        let src = this.known.get(appId) ?? (stored?.exePath ? { exePath: stored.exePath, signer: stored.signer ?? null, originalName: stored.originalName ?? null } : null);
        if (!src || appIdentityKey(src.exePath, src.signer) !== appId)
          throw new WorkbenchError("INVALID_COMMAND", "unknown app: open it so computer use can see one of its windows first", { hint: "computer_use_app_unknown" });
        if (inputExePath && normalizeExePath(inputExePath) !== normalizeExePath(src.exePath))
          throw new WorkbenchError("INVALID_COMMAND", "exePath does not belong to this app", { hint: "computer_use_app_path_mismatch" });
        return { exePath: src.exePath, signer: src.signer, originalName: src.originalName };
      }
      /** Apps that have a visible window now (to add a rule); titles are not included. */
      async runningApps() {
        let windows = await this.driver().listWindows(), seen = /* @__PURE__ */ new Map();
        for (let w of windows) {
          let app36 = this.appFor(w, !1);
          seen.has(app36.appId) || seen.set(app36.appId, app36);
        }
        return [...seen.values()].sort((a, b) => a.displayName.localeCompare(b.displayName));
      }
      setAppRule(appId, input2) {
        let target = this.ruleTarget(appId, input2.exePath), stored = this.store.getRule(appId), current = appView({ appId, ...target, displayName: stored?.displayName ?? this.known.get(appId)?.displayName }, stored, this.opts.classify);
        if (!current.configurable) throw new WorkbenchError("FORBIDDEN", "this app cannot be controlled and its rule cannot change", { hint: "computer_use_app_protected" });
        let override = input2.levelOverride === void 0 ? this.store.getRule(appId)?.levelOverride ?? null : input2.levelOverride;
        if (override && current.maxLevel && levelRank(override) > levelRank(current.maxLevel))
          throw new WorkbenchError("INVALID_COMMAND", `level ${override} is above the cap of this app category`, { hint: "computer_use_level_capped" });
        return this.store.setRule({
          appId,
          displayName: (input2.displayName ?? current.displayName).slice(0, 200),
          exePath: target.exePath,
          signer: target.signer,
          originalName: target.originalName,
          access: input2.access,
          levelOverride: override
        }), input2.access !== "allow" && this.dropGrants(appId), input2.access === "deny" && this.settleAccessForApp(appId, "deny"), this.appById(appId);
      }
      /** "撤销": the app goes to the denied list; the next call is refused (CU-02). */
      revokeApp(appId) {
        return this.setAppRule(appId, { access: "deny" });
      }
      /** Forget the user's rule: category defaults again (first use asks). */
      resetApp(appId) {
        return this.store.deleteRule(appId), this.dropGrants(appId), this.appById(appId);
      }
      dropGrants(appId) {
        for (let set3 of this.grants.values()) set3.delete(appId);
      }
      granted(sessionId2, appId) {
        return this.grants.get(sessionId2)?.has(appId) === !0;
      }
      /** Session archived / deleted: forget its approvals and screenshots geometry. */
      forgetSession(sessionId2) {
        this.grants.delete(sessionId2);
        for (let key of [...this.geometry.keys()]) key.startsWith(`${sessionId2}|`) && this.geometry.delete(key);
        this.stopped.delete(sessionId2);
      }
      // ---------------------------------------------------------------------------
      // Access prompts ("Allow for this session" / "Deny")
      // ---------------------------------------------------------------------------
      pendingAccess() {
        return [...this.access.values()].map((w) => ({ ...w.req }));
      }
      requestAccess(ctx, app36, level, signal) {
        for (let w of this.access.values())
          if (w.req.sessionId === ctx.sessionId && w.req.appId === app36.appId) return w.promise;
        let timeoutMs = this.opts.accessTimeoutMs ?? 12e4, now5 = Date.now(), req2 = {
          requestId: randomUUID16(),
          accountId: ctx.accountId,
          sessionId: ctx.sessionId,
          appId: app36.appId,
          appName: app36.displayName,
          exePath: app36.exePath,
          signer: app36.signer,
          category: app36.category,
          level,
          broadReach: app36.broadReach,
          createdAt: new Date(now5).toISOString(),
          expiresAt: new Date(now5 + timeoutMs).toISOString()
        }, settle, promise2 = new Promise((resolve10) => {
          let done = !1, timer = setTimeout(() => settle("timeout"), timeoutMs);
          timer.unref?.();
          let onAbort = () => settle("cancelled");
          signal.addEventListener("abort", onAbort, { once: !0 }), settle = (d) => {
            if (!done) {
              done = !0, clearTimeout(timer), signal.removeEventListener("abort", onAbort), this.access.delete(req2.requestId), this.activity.removeAccess(req2.requestId);
              try {
                this.opts.onAccess?.(req2, d === "allow_session" ? "allowed" : d === "deny" ? "denied" : d === "timeout" ? "expired" : "cancelled");
              } catch {
              }
              resolve10(d);
            }
          };
        });
        this.access.set(req2.requestId, { req: req2, settle, promise: promise2 }), this.activity.addAccess(req2);
        try {
          this.opts.onAccess?.(req2, "requested");
        } catch {
        }
        return this.log(`computer use: access prompt for ${app36.appId}`), promise2;
      }
      /** First answer wins; later answers get PERMISSION_ALREADY_RESOLVED. */
      answerAccess(requestId, decision) {
        let w = this.access.get(requestId);
        if (!w) throw new WorkbenchError("PERMISSION_ALREADY_RESOLVED", "this access request is no longer pending", { hint: "computer_use_access_resolved" });
        if (decision === "allow_session") {
          let set3 = this.grants.get(w.req.sessionId) ?? /* @__PURE__ */ new Set();
          set3.add(w.req.appId), this.grants.set(w.req.sessionId, set3);
        }
        this.log(`computer use: access ${decision} for ${w.req.appId}`);
        let req2 = { ...w.req };
        return w.settle(decision), req2;
      }
      settleAccessForApp(appId, decision) {
        for (let w of [...this.access.values()]) w.req.appId === appId && w.settle(decision);
      }
      // ---------------------------------------------------------------------------
      // Stop / turn tracking (CU-04)
      // ---------------------------------------------------------------------------
      isStopped(sessionId2) {
        let until = this.stopped.get(sessionId2);
        return until === void 0 ? !1 : Date.now() > until ? (this.stopped.delete(sessionId2), !1) : !0;
      }
      /**
       * Abort in-flight and queued actions (all sessions, or one), refuse further calls of those
       * sessions until their next turn, end the indicator period. Returns how many calls were aborted.
       */
      stop(opts) {
        let sessions = /* @__PURE__ */ new Set();
        if (opts.sessionId) sessions.add(opts.sessionId);
        else {
          for (let f of this.inflight) sessions.add(f.ctx.sessionId);
          for (let w of this.access.values()) sessions.add(w.req.sessionId);
          let active2 = this.activity.current();
          active2 && sessions.add(active2.sessionId);
        }
        let hold = this.opts.stopHoldMs ?? 3e4, ctxs = /* @__PURE__ */ new Map();
        for (let s of sessions) this.stopped.set(s, Date.now() + hold);
        let aborted2 = 0;
        for (let f of this.inflight)
          opts.sessionId && f.ctx.sessionId !== opts.sessionId || (f.ctrl.signal.aborted || (f.ctrl.abort(), aborted2++), ctxs.set(f.ctx.sessionId, f.ctx));
        if (aborted2 > 0)
          try {
            this.driverInstance?.cancelAll();
          } catch {
          }
        for (let w of [...this.access.values()])
          (!opts.sessionId || w.req.sessionId === opts.sessionId) && (ctxs.set(w.req.sessionId, { accountId: w.req.accountId, sessionId: w.req.sessionId }), w.settle("cancelled"));
        let active = this.activity.current();
        active && (!opts.sessionId || active.sessionId === opts.sessionId) && ctxs.set(active.sessionId, { accountId: active.accountId, sessionId: active.sessionId });
        for (let s of sessions) this.endPeriod(s);
        for (let ctx of ctxs.values())
          try {
            this.opts.onStop?.(ctx, opts.source);
          } catch {
          }
        if (this.log(`computer use stopped (${opts.source}): ${aborted2} action(s) aborted`), (opts.source === "hotkey" || opts.source === "indicator") && this.opts.interruptTurn)
          for (let ctx of ctxs.values())
            try {
              Promise.resolve(this.opts.interruptTurn(ctx)).catch(() => {
              });
            } catch {
            }
        return { aborted: aborted2, sessions: [...sessions] };
      }
      /**
       * Session events (INTEG wires SessionService.subscribe): a new turn clears the stop; a finished
       * turn aborts anything of that session still running and ends the indicator period.
       */
      observeSessionEvent(sessionId2, kind, payload) {
        if (kind === "turn.started" && this.stopped.delete(sessionId2), kind === "turn.completed") {
          let aborted2 = 0;
          for (let f of this.inflight) f.ctx.sessionId === sessionId2 && !f.ctrl.signal.aborted && (f.ctrl.abort(), aborted2++);
          if (aborted2 > 0) {
            try {
              this.driverInstance?.cancelAll();
            } catch {
            }
            this.log(`computer use: turn ended (${String(payload?.stopReason ?? "unknown")}), ${aborted2} action(s) aborted`);
          }
          this.stopped.delete(sessionId2), this.endPeriod(sessionId2);
        }
      }
      endPeriod(sessionId2) {
        this.activity.end(sessionId2) && (this.idleTimer && (clearTimeout(this.idleTimer), this.idleTimer = null), this.hiddenThisPeriod = !1, this.store.getSettings().unhideWhenDone && this.store.getHidden().length > 0 && this.restoreHidden());
      }
      touchIdle(sessionId2) {
        this.idleTimer && clearTimeout(this.idleTimer), this.idleTimer = setTimeout(() => {
          this.idleTimer = null, this.endPeriod(sessionId2);
        }, this.opts.idleEndMs ?? 15e3), this.idleTimer.unref?.();
      }
      // ---------------------------------------------------------------------------
      // Hidden windows (official "Unhide apps when Claude finishes")
      // ---------------------------------------------------------------------------
      hiddenWindows() {
        return this.store.getHidden();
      }
      async restoreHidden() {
        let list = this.store.getHidden();
        if (list.length === 0) return 0;
        let n = 0;
        try {
          n = await this.driver().restoreWindows(list.map((h) => ({ windowId: h.windowId, maximized: h.maximized })));
        } catch {
        }
        return this.store.setHidden([]), this.activity.setHidden([]), this.log(`computer use: restored ${n} hidden window(s)`), n;
      }
      async hideOthers(target, windows) {
        let others = windows.filter((w) => w.pid !== target.pid && !w.minimized && this.appFor(w).configurable);
        if (others.length === 0) return;
        let hidden = await this.driver().hideWindows(others.map((w) => w.id)), at2 = (/* @__PURE__ */ new Date()).toISOString(), byId = new Map(others.map((w) => [w.id, w])), list = [...this.store.getHidden(), ...hidden.map((h) => {
          let w = byId.get(h.windowId), app36 = w ? this.appFor(w) : null;
          return { windowId: h.windowId, appId: app36?.appId ?? "unknown", appName: app36?.displayName ?? "", maximized: h.maximized, hiddenAt: at2 };
        })];
        this.store.setHidden(list), this.activity.setHidden(list);
      }
      /** App start: windows hidden by a process that died are restored (if the setting asks for it). */
      async recover() {
        this.store.getHidden().length > 0 && this.store.getSettings().unhideWhenDone && await this.restoreHidden();
      }
      // ---------------------------------------------------------------------------
      // Calls
      // ---------------------------------------------------------------------------
      async acquire(signal) {
        let release, mine = new Promise((r) => {
          release = r;
        }), prev = this.lockTail;
        return this.lockTail = prev.then(() => mine), await new Promise((resolve10, reject3) => {
          if (signal.aborted) {
            release(), reject3(new Cancelled());
            return;
          }
          let onAbort = () => {
            release(), reject3(new Cancelled());
          };
          signal.addEventListener("abort", onAbort, { once: !0 }), prev.then(() => {
            signal.removeEventListener("abort", onAbort), !signal.aborted && resolve10();
          });
        }), release;
      }
      gate(ctx) {
        return this.closed ? "Computer use is not available." : this.store.getSettings().enabled ? this.system.ready ? this.isStopped(ctx.sessionId) ? "Stopped by the user. Computer use is available again with the next message." : null : `Computer use is not ready: missing system permission ${CU_SYSTEM_PERMISSIONS.filter((p) => this.system.permissions[p].state !== "granted").join(", ")}. The user can fix this in Settings > Computer use.` : "Computer use is turned off. The user can turn it on in Settings > Computer use.";
      }
      async call(ctx, call, signal) {
        this.stats.calls++;
        let blocked = this.gate(ctx);
        if (blocked)
          return this.stats.refused++, fail6(blocked);
        let keys2;
        if (call.tool === "keyboard") {
          if (call.action === "key") {
            let chord = parseKeyChord(call.keys ?? "");
            if (!chord.ok)
              return this.stats.refused++, fail6(`Key chord refused: ${chord.message}`);
            keys2 = chord.keys;
          } else if (!call.text)
            return fail6('text is required for action "type".');
        }
        let ctrl = new AbortController();
        signal && (signal.aborted ? ctrl.abort() : signal.addEventListener("abort", () => ctrl.abort(), { once: !0 }));
        let entry2 = { ctx, ctrl };
        this.inflight.add(entry2);
        let started = Date.now();
        try {
          let result2 = await this.run(ctx, call, keys2, ctrl.signal);
          return this.log(`computer use: ${call.tool}${"action" in call ? ` ${call.action}` : ""} -> ${result2.isError ? "refused" : "ok"} (${Date.now() - started} ms)`), result2;
        } catch (err) {
          return err instanceof Cancelled || err instanceof CuDriverError && err.code === "cancelled" || ctrl.signal.aborted ? (this.log(`computer use: ${call.tool} cancelled (${Date.now() - started} ms)`), fail6(DRIVER_TEXT.cancelled)) : err instanceof CuDriverError ? (this.log(`computer use: ${call.tool} failed: ${err.code}`), err.code === "unavailable" ? fail6(`Computer use helper is unavailable (${err.message}).`) : fail6(DRIVER_TEXT[err.code] ?? `The action failed (${err.code}).`)) : (this.log(`computer use: ${call.tool} failed: internal`), fail6("The action failed because of an internal error."));
        } finally {
          this.inflight.delete(entry2);
        }
      }
      async resolveWindow(windowId2, signal) {
        this.stats.driverCalls++;
        let windows = await this.driver().listWindows(signal), window2 = windows.find((w) => w.id === windowId2);
        return window2 ? { window: window2, windows } : null;
      }
      async run(ctx, call, keys2, signal) {
        if (call.tool === "list_windows") return this.listWindows(ctx, signal);
        if (call.tool === "open_application") return openApplication(this, ctx, call, signal);
        let first2 = await this.resolveWindow(call.windowId, signal);
        if (!first2) return fail6("Window not found. Call list_windows again.");
        let app36 = this.appFor(first2.window), decision = decideAccess(app36, call, this.granted(ctx.sessionId, app36.appId));
        if (decision.kind === "deny")
          return this.stats.refused++, fail6(decision.message);
        if (decision.kind === "ask") {
          let answer = await this.requestAccess(ctx, app36, requiredLevel(call) ?? "view", signal);
          if (answer === "cancelled" || signal.aborted) throw new Cancelled();
          if (answer !== "allow_session")
            return this.stats.refused++, fail6(answer === "timeout" ? `No answer to the access request for ${app36.displayName}; nothing was done.` : `The user denied access to ${app36.displayName}.`);
        }
        let release = await this.acquire(signal), late3 = null, keepLock = (p) => {
          late3 = p;
        };
        try {
          let again = this.gate(ctx);
          if (again)
            return this.stats.refused++, fail6(again);
          let second = await this.resolveWindow(call.windowId, signal);
          if (!second || second.window.pid !== first2.window.pid) return fail6("The window changed. Call list_windows again.");
          let target = second.window;
          if (app36 = this.appFor(target), decision = decideAccess(app36, call, this.granted(ctx.sessionId, app36.appId)), decision.kind !== "allow")
            return this.stats.refused++, fail6(decision.kind === "deny" ? decision.message : `Access to ${app36.displayName} was withdrawn.`);
          let settings = this.store.getSettings();
          if (call.tool === "screenshot" || call.tool === "zoom") {
            let crop, g = this.geometry.get(`${ctx.sessionId}|${target.id}`);
            if (call.tool === "zoom") {
              if (!g || g.pid !== target.pid) return fail6("Take a screenshot of this window first; the region is in pixels of that screenshot.");
              if (g.windowW !== target.bounds.width || g.windowH !== target.bounds.height) return fail6("The window has another size now. Take a new screenshot first.");
              if (crop = regionToWindow(call.region, g), typeof crop == "string") return fail6(crop);
            }
            this.activity.begin({ accountId: ctx.accountId, sessionId: ctx.sessionId, appId: app36.appId, appName: app36.displayName, exePath: app36.exePath, windowTitle: target.title, action: "screenshot" }), this.touchIdle(ctx.sessionId);
            let max3 = this.opts.screenshotMax ?? DEFAULT_SHOT;
            this.stats.driverCalls++;
            let shot = await this.settle(this.driver().screenshot({ windowId: target.id, pid: target.pid, mode: settings.inputMode }, { maxWidth: max3.width, maxHeight: max3.height, ...(crop ? { crop } : {}) }, signal), signal, keepLock);
            crop || this.geometry.set(`${ctx.sessionId}|${target.id}`, { imageW: shot.width, imageH: shot.height, windowW: shot.windowWidth, windowH: shot.windowHeight, pid: target.pid });
            let meta3 = {
              window_id: target.id,
              app: app36.displayName,
              title: target.title,
              width: shot.width,
              height: shot.height,
              note: shot.blank ? "The image is uniform: this app may draw in a way that cannot be captured." : crop ? "A part of the window, enlarged. Coordinates for mouse actions are still pixels of the last screenshot." : "Coordinates for mouse actions are pixels of this image."
            };
            return { content: [{ type: "text", text: JSON.stringify(meta3) }, { type: "image", data: shot.png, mimeType: "image/png" }] };
          }
          if (!await this.showActivity(ctx, app36, target.title, call.tool === "mouse" ? call.action : call.action === "type" ? "type" : "key", signal)) {
            return fail6("Nothing was done: the on-screen indicator that shows which app is being controlled is not available.");
          }
          settings.inputMode === "foreground" && settings.hideOtherWindows && !this.hiddenThisPeriod && (this.hiddenThisPeriod = !0, await this.hideOthers(target, second.windows));
          let t2 = { windowId: target.id, pid: target.pid, mode: settings.inputMode, strict: app36.category === "browser" };
          if (call.tool === "mouse") {
            let x2, y2, toX, toY;
            if (call.action !== "activate") {
              let g = this.geometry.get(`${ctx.sessionId}|${target.id}`);
              if (!g || g.pid !== target.pid) return fail6("Take a screenshot of this window first; mouse coordinates are pixels of that screenshot.");
              let map3 = (v10, img, win, label) => {
                if (v10 === void 0 || !Number.isFinite(v10)) throw new RangeError(`${label} is required`);
                if (v10 < 0 || v10 >= img) throw new RangeError(`${label} is outside the last screenshot (0-${img - 1})`);
                return Math.min(win - 1, Math.round(v10 * win / img));
              };
              try {
                x2 = map3(call.x, g.imageW, g.windowW, "x"), y2 = map3(call.y, g.imageH, g.windowH, "y"), call.action === "drag" && (toX = map3(call.toX, g.imageW, g.windowW, "to_x"), toY = map3(call.toY, g.imageH, g.windowH, "to_y"));
              } catch (err) {
                return fail6(`${err.message}.`);
              }
            }
            return this.stats.driverCalls++, await this.settle(this.driver().mouse(t2, { action: call.action, x: x2, y: y2, toX, toY, scrollX: call.scrollX, scrollY: call.scrollY }, signal), signal, keepLock), this.touchIdle(ctx.sessionId), text7(`Done: ${call.action} in ${app36.displayName}.`);
          }
          let suspendId = null;
          if (keys2 && chordHasEscape(keys2) && settings.inputMode === "foreground") {
            let s = this.activity.suspendHotkey(this.opts.hotkeyAckTimeoutMs ?? 300);
            suspendId = s.id, await s.acked;
          }
          try {
            this.stats.driverCalls++;
            let r = await this.settle(this.driver().keyboard(t2, call.action === "type" ? { action: "type", text: call.text } : { action: "key", keys: keys2, repeat: call.repeat }, signal), signal, keepLock);
            return this.touchIdle(ctx.sessionId), text7(call.action === "type" ? `Typed ${r.typed ?? [...call.text ?? ""].length} characters into ${app36.displayName}.` : `Pressed ${keys2.join("+")} in ${app36.displayName}.`);
          } finally {
            suspendId && this.activity.resumeHotkey(suspendId);
          }
        } finally {
          let pending = late3;
          pending ? pending.then(release, release) : release();
        }
      }
      /** Say on screen what is operated now; false = the indicator did not appear, so nothing may be done. */
      async showActivity(ctx, app36, windowTitle, action, signal) {
        let act = this.activity.begin({ accountId: ctx.accountId, sessionId: ctx.sessionId, appId: app36.appId, appName: app36.displayName, exePath: app36.exePath, windowTitle, action });
        if (this.touchIdle(ctx.sessionId), this.opts.requireIndicator === !1 || this.activity.isAcked(act.key)) return !0;
        let shown2 = await this.activity.waitAck(act.key, this.opts.indicatorTimeoutMs ?? 2e3, signal);
        if (signal.aborted) throw new Cancelled();
        return shown2;
      }
      async listWindows(ctx, signal) {
        this.stats.driverCalls++;
        let windows = await this.driver().listWindows(signal), entries = [], hidden = 0;
        for (let w of windows) {
          let app36 = this.appFor(w);
          if (!app36.configurable || app36.access === "deny") {
            hidden++;
            continue;
          }
          let allowed = app36.access === "allow" || this.granted(ctx.sessionId, app36.appId);
          entries.push({
            window_id: w.id,
            app: app36.displayName,
            app_id: appNameOf(app36.appId),
            // Titles can be private (mail subjects, file names): only for apps the user already allowed.
            title: allowed ? w.title : null,
            width: w.bounds.width,
            height: w.bounds.height,
            minimized: w.minimized,
            foreground: w.foreground,
            level: app36.level,
            access: allowed ? "allowed" : "ask_first"
          });
        }
        return text7(JSON.stringify({
          windows: entries,
          not_listed: hidden,
          levels: "view = screenshots only; click = click and scroll; full = also type, drag and keys",
          ask_first: "the title is shown after the user allows the app; any action on it asks the user first"
        }));
      }
      async close() {
        if (!this.closed) {
          this.stop({ source: "shutdown" }), this.closed = !0, this.idleTimer && (clearTimeout(this.idleTimer), this.idleTimer = null), this.activity.close();
          try {
            await this.driverInstance?.close();
          } catch {
          }
        }
      }
    };

export { Cancelled, ComputerUseService, DEFAULT_SHOT, DRIVER_TEXT, KNOWN_APPS_MAX, fail6, text7 };
