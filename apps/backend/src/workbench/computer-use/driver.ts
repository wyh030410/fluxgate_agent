// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
function abortable(ms2, signal) {
  return new Promise((resolve10, reject3) => {
    if (signal?.aborted) {
      reject3(new CuDriverError("cancelled", "cancelled"));
      return;
    }
    if (ms2 <= 0) {
      resolve10();
      return;
    }
    let t2 = setTimeout(() => {
      signal?.removeEventListener("abort", onAbort), resolve10();
    }, ms2), onAbort = () => {
      clearTimeout(t2), reject3(new CuDriverError("cancelled", "cancelled"));
    };
    signal?.addEventListener("abort", onAbort, { once: !0 });
  });
}
let CU_DRIVER_ERRORS, CuDriverError: any, TINY_PNG, FakeDesktopDriver;

    CU_DRIVER_ERRORS = [
      "cancelled",
      "window_gone",
      "window_hidden",
      "window_minimized",
      "window_changed",
      "point_outside",
      "point_covered",
      "cannot_focus",
      "focus_lost",
      "desktop_locked",
      "target_elevated",
      "input_blocked",
      "capture_failed",
      "forbidden",
      "bad_request",
      "unavailable",
      "timeout",
      "app_changed",
      "launch_failed",
      "internal"
    ], CuDriverError = class extends Error {
      code;
      constructor(code, message) {
        super(message), this.name = "CuDriverError", this.code = code;
      }
    };
    TINY_PNG = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=", FakeDesktopDriver = class {
      kind = "fake";
      actions = [];
      windows = /* @__PURE__ */ new Map();
      probeResult;
      opts;
      closed = !1;
      constructor(opts = {}) {
        this.opts = opts, this.probeResult = { platform: "win32", available: !0, reason: null, canCapture: !0, canInput: !0, desktopLocked: !1, ...opts.probe };
        for (let w of opts.windows ?? []) this.addWindow(w);
      }
      addWindow(w) {
        this.windows.set(w.id, {
          id: w.id,
          pid: w.pid ?? 1e3 + this.windows.size,
          exePath: w.exePath,
          signer: w.signer ?? null,
          originalName: w.originalName ?? null,
          title: w.title ?? w.id,
          bounds: w.bounds ?? { x: 100, y: 100, width: 800, height: 600 },
          minimized: w.minimized ?? !1,
          foreground: w.foreground ?? !1,
          elevated: w.elevated ?? !1,
          text: w.text ?? ""
        });
      }
      removeWindow(id) {
        this.windows.delete(id);
      }
      textOf(id) {
        return this.windows.get(id)?.text ?? "";
      }
      actionsFor(id, kind) {
        return this.actions.filter((a) => a.windowId === id && (!kind || a.kind === kind));
      }
      async probe() {
        return { ...this.probeResult };
      }
      async listWindows(signal) {
        return await abortable(this.opts.latencyMs ?? 0, signal), [...this.windows.values()].map(({ text: _t2, ...w }) => ({ ...w, bounds: { ...w.bounds } }));
      }
      target(t2) {
        let w = this.windows.get(t2.windowId);
        if (!w) throw new CuDriverError("window_gone", "the window no longer exists");
        if (w.pid !== t2.pid) throw new CuDriverError("window_changed", "the window belongs to another process now");
        return w;
      }
      running = /* @__PURE__ */ new Set();
      /** One controller per action: cancelAll() aborts everything running now. */
      signalFor(signal) {
        let ctrl = new AbortController();
        return this.running.add(ctrl), signal?.aborted ? ctrl.abort() : signal?.addEventListener("abort", () => ctrl.abort(), { once: !0 }), ctrl;
      }
      finish(ctrl) {
        this.running.delete(ctrl);
      }
      async stuck() {
        this.opts.stuckMs && await new Promise((r) => setTimeout(r, this.opts.stuckMs));
      }
      async screenshot(t2, opts, signal) {
        let s = this.signalFor(signal);
        try {
          let w = this.target(t2);
          if (w.minimized) throw new CuDriverError("window_minimized", "the window is minimized");
          await abortable(this.opts.latencyMs ?? 0, s.signal);
          let [, , cw, ch] = opts.crop ?? [0, 0, w.bounds.width, w.bounds.height], scale = Math.min(opts.crop ? 2 : 1, opts.maxWidth / cw, opts.maxHeight / ch);
          return this.actions.push({ kind: "screenshot", windowId: w.id, detail: { scale, ...(opts.crop ? { crop: opts.crop } : {}) }, at: Date.now() }), {
            windowId: w.id,
            png: TINY_PNG,
            width: Math.round(cw * scale),
            height: Math.round(ch * scale),
            windowWidth: w.bounds.width,
            windowHeight: w.bounds.height,
            blank: !1
          };
        } finally {
          this.finish(s);
        }
      }
      async mouse(t2, req2, signal) {
        let s = this.signalFor(signal);
        try {
          let w = this.target(t2);
          if (await this.stuck(), await abortable(this.opts.latencyMs ?? 0, s.signal), req2.action !== "activate" && (req2.x === void 0 || req2.y === void 0 || req2.x < 0 || req2.y < 0 || req2.x >= w.bounds.width || req2.y >= w.bounds.height))
            throw new CuDriverError("point_outside", "the point is outside the window");
          this.actions.push({ kind: "mouse", windowId: w.id, mode: t2.mode, strict: t2.strict === !0, detail: { ...req2 }, at: Date.now() });
        } finally {
          this.finish(s);
        }
      }
      async keyboard(t2, req2, signal) {
        let s = this.signalFor(signal);
        try {
          let w = this.target(t2);
          if (await this.stuck(), await abortable(this.opts.latencyMs ?? 0, s.signal), req2.action === "type") {
            let typed = 0;
            for (let ch2 of req2.text ?? "")
              await abortable(this.opts.typeDelayMs ?? 0, s.signal), w.text += ch2, typed++;
            return this.actions.push({ kind: "keyboard", windowId: w.id, mode: t2.mode, strict: t2.strict === !0, detail: { action: "type", length: typed }, at: Date.now() }), { typed };
          }
          return this.actions.push({ kind: "keyboard", windowId: w.id, mode: t2.mode, strict: t2.strict === !0, detail: { action: "key", keys: req2.keys, repeat: req2.repeat ?? 1 }, at: Date.now() }), {};
        } finally {
          this.finish(s);
        }
      }
      async hideWindows(ids2) {
        let out2 = [];
        for (let id of ids2) {
          let w = this.windows.get(id);
          !w || w.minimized || (w.minimized = !0, out2.push({ windowId: id, maximized: !1 }), this.actions.push({ kind: "hide", windowId: id, detail: {}, at: Date.now() }));
        }
        return out2;
      }
      async restoreWindows(list) {
        let n = 0;
        for (let h of list) {
          let w = this.windows.get(h.windowId);
          !w || !w.minimized || (w.minimized = !1, n++, this.actions.push({ kind: "restore", windowId: h.windowId, detail: {}, at: Date.now() }));
        }
        return n;
      }
      /** Start menu of the fake desktop: opts.apps [{ id, name, exePath, signer, originalName, window }]. */
      async listApps(signal) {
        return await abortable(this.opts.latencyMs ?? 0, signal), (this.opts.apps ?? []).map((a) => ({ id: a.id, name: a.name, exePath: a.exePath, signer: null, originalName: null }));
      }
      async appInfo(id, signal) {
        await abortable(this.opts.latencyMs ?? 0, signal);
        let a = (this.opts.apps ?? []).find((x) => x.id === id);
        if (!a) throw new CuDriverError("app_changed", "the app is not in the Start menu any more");
        return { id, name: a.name, exePath: a.exePath, signer: a.signer ?? null, originalName: a.originalName ?? null };
      }
      async launchApp(app, signal) {
        let a = await this.appInfo(app.id, signal);
        if (a.exePath !== app.exePath || a.signer !== app.signer) throw new CuDriverError("app_changed", "the app is another program now");
        this.actions.push({ kind: "launch", appId: a.id, detail: { exePath: a.exePath }, at: Date.now() });
        let { window } = this.opts.apps.find((x) => x.id === app.id);
        window && setTimeout(() => this.addWindow({ exePath: a.exePath, signer: a.signer, originalName: a.originalName, ...window }), this.opts.launchMs ?? 0);
      }
      cancelAll() {
        for (let c10 of this.running) c10.abort();
      }
      async close() {
        this.closed = !0, this.cancelAll();
      }
    };

export { CU_DRIVER_ERRORS, CuDriverError, FakeDesktopDriver, TINY_PNG, abortable };
