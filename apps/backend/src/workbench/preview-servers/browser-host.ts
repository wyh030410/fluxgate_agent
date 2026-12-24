// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
function createParentPortBrowserHost(port3, opts = {}) {
  let nextId = 1, pending = /* @__PURE__ */ new Map(), sessions = /* @__PURE__ */ new Map(), timeoutMs = opts.timeoutMs ?? 2e4, listener = (e10) => {
    let m = e10?.data;
    if (!(!m || typeof m != "object" || m.ch !== PREVIEW_BRIDGE_CHANNEL)) {
      if (m.kind === "res") {
        let p = pending.get(m.id);
        if (!p) return;
        pending.delete(m.id), clearTimeout(p.timer), m.ok ? p.resolve(m.result) : p.reject(m.error.code === "UNAVAILABLE" ? new BrowserUnavailableError(m.error.message) : new BridgeError(m.error.code, m.error.message));
      } else if (m.kind === "event") {
        let s = sessions.get(m.attachId);
        for (let h of s?.handlers.get(m.method) ?? [])
          try {
            h(m.params);
          } catch {
          }
      } else if (m.kind === "detached") {
        let s = sessions.get(m.attachId);
        if (s && !s.closed) {
          s.closed = !0, sessions.delete(m.attachId);
          for (let h of s.closeHandlers)
            try {
              h(m.reason);
            } catch {
            }
        }
      }
    }
  };
  port3.on("message", listener);
  let request = (req2) => new Promise((resolve10, reject3) => {
    let id = nextId++, timer = setTimeout(() => {
      pending.delete(id), reject3(new BrowserUnavailableError(`the browser pane did not answer (${req2.op})`));
    }, timeoutMs);
    timer.unref?.(), pending.set(id, { resolve: resolve10, reject: reject3, timer });
    try {
      port3.postMessage({ ch: PREVIEW_BRIDGE_CHANNEL, kind: "req", id, ...req2 });
    } catch (err) {
      pending.delete(id), clearTimeout(timer), reject3(new BrowserUnavailableError(String(err?.message ?? err)));
    }
  });
  return {
    open: (sessionId2, url2, o = {}) => request({ op: "open", sessionId: sessionId2, url: url2, reuse: o.reuse, activate: o.activate }),
    activeTab: (sessionId2) => request({ op: "active", sessionId: sessionId2 }),
    navigate: (sessionId2, tabId, url2) => request({ op: "navigate", sessionId: sessionId2, tabId, url: url2 }),
    history: (sessionId2, tabId, action) => request({ op: "history", sessionId: sessionId2, tabId, action }),
    tabs: (sessionId2) => request({ op: "tabs", sessionId: sessionId2 }),
    tab: (sessionId2, tabId, action) => request({ op: "tab", sessionId: sessionId2, tabId, action }),
    async attach(sessionId2, tabId) {
      let { attachId } = await request({ op: "cdp.attach", sessionId: sessionId2, tabId }), state2 = { handlers: /* @__PURE__ */ new Map(), closeHandlers: [], closed: !1 };
      return sessions.set(attachId, state2), {
        get closed() {
          return state2.closed;
        },
        send: (method, params) => state2.closed ? Promise.reject(new BridgeError("DETACHED", "page channel closed")) : request({ op: "cdp.send", attachId, method, params }),
        /** `size`: { width, height, mobile }, null for the size of the panel; `colorScheme`: light / dark. */
        emulate: (o) => state2.closed ? Promise.reject(new BridgeError("DETACHED", "page channel closed")) : request({ op: "emulate", attachId, ...o }),
        on(event, handler) {
          let set3 = state2.handlers.get(event) ?? /* @__PURE__ */ new Set();
          return set3.add(handler), state2.handlers.set(event, set3), () => {
            set3.delete(handler);
          };
        },
        onClose(handler) {
          state2.closeHandlers.push(handler);
        },
        async close() {
          if (!state2.closed) {
            state2.closed = !0, sessions.delete(attachId), await request({ op: "cdp.detach", attachId }).catch(() => {
            });
            for (let h of state2.closeHandlers)
              try {
                h("closed");
              } catch {
              }
          }
        }
      };
    },
    dispose() {
      port3.off?.("message", listener);
      for (let [id, p] of pending)
        clearTimeout(p.timer), p.reject(new BrowserUnavailableError("bridge closed")), pending.delete(id);
      for (let [id, s] of sessions) {
        s.closed = !0, sessions.delete(id);
        for (let h of s.closeHandlers)
          try {
            h("bridge closed");
          } catch {
          }
      }
    }
  };
}
function electronParentPort() {
  let p = process.parentPort;
  return p && typeof p.postMessage == "function" && typeof p.on == "function" ? p : null;
}
let BrowserUnavailableError, NO_BROWSER_HOST, PREVIEW_BRIDGE_CHANNEL, BridgeError;

    BrowserUnavailableError = class extends Error {
      constructor(message = "the browser pane is not available in this environment") {
        super(message);
      }
    }, NO_BROWSER_HOST = {
      open: async () => {
        throw new BrowserUnavailableError();
      },
      activeTab: async () => {
        throw new BrowserUnavailableError();
      },
      navigate: async () => {
        throw new BrowserUnavailableError();
      },
      history: async () => {
        throw new BrowserUnavailableError();
      },
      tabs: async () => {
        throw new BrowserUnavailableError();
      },
      tab: async () => {
        throw new BrowserUnavailableError();
      },
      attach: async () => {
        throw new BrowserUnavailableError();
      }
    }, PREVIEW_BRIDGE_CHANNEL = "fluxgate.workbench.preview.v1", BridgeError = class extends Error {
      constructor(code, message) {
        super(message);
        this.code = code;
      }
      code;
    };

export { BridgeError, BrowserUnavailableError, NO_BROWSER_HOST, PREVIEW_BRIDGE_CHANNEL, createParentPortBrowserHost, electronParentPort };
