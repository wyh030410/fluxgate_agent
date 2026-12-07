// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
var REASONS = /* @__PURE__ */ new Set(["prompt", "host_key", "cannot_reconnect"]);
var REMOTE_ATTENTION_EVENT_KINDS = ["remote.attention", "remote.connection"];
var REMOTE_ATTENTION_TEXT = {
  zh: {
    prompt: "SSH \u91CD\u65B0\u8FDE\u63A5\u9700\u8981\u4F60\u8F93\u5165",
    host_key: "\u9700\u8981\u68C0\u67E5\u8FDC\u7A0B\u4E3B\u673A\u5BC6\u94A5",
    cannot_reconnect: "\u65E0\u6CD5\u91CD\u65B0\u8FDE\u63A5\u8FDC\u7A0B\u4E3B\u673A"
  },
  en: {
    prompt: "SSH reconnect needs your input",
    host_key: "Check the remote host key",
    cannot_reconnect: "Couldn't reconnect to the remote machine"
  }
};
var MAX_HANDLED = 2e3;
function createRemoteAttention(ctx) {
  const log = (line) => {
    try {
      ctx.log?.(`[workbench-attention] ${line}`);
    } catch {
    }
  };
  const windowMs = ctx.groupWindowMs ?? 300;
  let disposed = false;
  const handled = /* @__PURE__ */ new Set();
  const groups = /* @__PURE__ */ new Map();
  const active = /* @__PURE__ */ new Map();
  let waiters = [];
  const remember2 = (id) => {
    handled.add(id);
    while (handled.size > MAX_HANDLED) handled.delete(handled.values().next().value);
  };
  const wakeIfSettled = () => {
    if (groups.size > 0) return;
    const list = waiters;
    waiters = [];
    for (const w of list) w();
  };
  const close = (key) => {
    const entry = active.get(key);
    if (!entry) return;
    active.delete(key);
    try {
      entry.notification.close();
    } catch {
    }
  };
  const closeWhere = (pred) => {
    for (const [key, entry] of [...active]) if (pred(entry)) close(key);
  };
  function show(key, reason, accountId, sessionId, title, sessions) {
    if (!ctx.isSupported()) return;
    try {
      const body = title.replace(/[\x00-\x1f\x7f]/g, " ").slice(0, 200);
      const notification = ctx.createNotification({ title: REMOTE_ATTENTION_TEXT[ctx.getLocale()][reason], body, silent: false });
      active.set(key, { notification, accountId, sessions });
      notification.on("failed", () => {
        if (active.get(key)?.notification === notification) active.delete(key);
      });
      notification.on("close", () => {
        if (active.get(key)?.notification === notification) active.delete(key);
      });
      notification.on("click", () => {
        if (disposed || active.get(key)?.notification !== notification) return;
        active.delete(key);
        if (ctx.getAccountId() !== accountId) return;
        const session2 = ctx.getSession(accountId, sessionId);
        if (!session2 || session2.archived) return;
        ctx.focusSession(accountId, sessionId);
      });
      notification.show();
    } catch (err) {
      active.delete(key);
      log(`notification failed: ${err?.message ?? err}`);
    }
  }
  function decide(id) {
    const group = groups.get(id);
    groups.delete(id);
    if (!group || disposed) {
      wakeIfSettled();
      return;
    }
    remember2(id);
    try {
      if (group.seen || !ctx.enabled() || ctx.getAccountId() !== group.accountId) return;
      const target = group.sessions.find((s) => {
        const session2 = ctx.getSession(group.accountId, s);
        return !!session2 && !session2.archived;
      });
      if (!target) return;
      const sessions = new Set(group.sessions);
      closeWhere((entry) => [...entry.sessions].some((s) => sessions.has(s)));
      show(id, group.reason, group.accountId, target, ctx.getSession(group.accountId, target).title, sessions);
    } finally {
      wakeIfSettled();
    }
  }
  function onMachineAttention(event) {
    const reason = event.payload.reason;
    const id = event.payload.attentionId;
    if (typeof reason !== "string" || !REASONS.has(reason) || typeof id !== "string" || !id || id.length > 64) return;
    if (handled.has(id)) return;
    const visible = ctx.isSessionVisible(event.accountId, event.sessionId);
    const group = groups.get(id);
    if (group) {
      if (!group.sessions.includes(event.sessionId)) group.sessions.push(event.sessionId);
      group.seen ||= visible;
      return;
    }
    const timer = setTimeout(() => decide(id), windowMs);
    timer.unref?.();
    groups.set(id, { reason, accountId: event.accountId, sessions: [event.sessionId], seen: visible, timer });
  }
  return {
    onEvent(event) {
      if (disposed || !event || typeof event.sessionId !== "string" || !event.sessionId || event.accountId !== ctx.getAccountId()) return;
      const payload = event.payload ?? {};
      try {
        switch (event.kind) {
          case "remote.attention":
            onMachineAttention({ ...event, payload });
            break;
          case "remote.connection":
            if (payload.phase === "connected") closeWhere((entry) => entry.sessions.has(event.sessionId));
            break;
          case "session.state":
            if (payload.state === "archived") closeWhere((entry) => entry.sessions.has(event.sessionId));
            break;
          default:
        }
      } catch (err) {
        log(`event failed: ${err?.message ?? err}`);
      }
    },
    settle() {
      if (groups.size === 0) return Promise.resolve();
      return new Promise((resolve4) => {
        waiters.push(resolve4);
      });
    },
    dispose() {
      disposed = true;
      for (const g of groups.values()) clearTimeout(g.timer);
      groups.clear();
      for (const key of [...active.keys()]) close(key);
      handled.clear();
      wakeIfSettled();
    }
  };
}

export { MAX_HANDLED, REASONS, REMOTE_ATTENTION_EVENT_KINDS, REMOTE_ATTENTION_TEXT, createRemoteAttention };
