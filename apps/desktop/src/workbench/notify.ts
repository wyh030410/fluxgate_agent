// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
var NOTICE_TITLES = {
  zh: { stopped: "\u4F1A\u8BDD\u51FA\u9519\u505C\u6B62", limited: "\u4F1A\u8BDD\u8FBE\u5230\u8F6E\u6570\u4E0A\u9650", catchUp: "\u6B63\u5728\u8865\u8DD1\u9519\u8FC7\u7684\u5B9A\u65F6\u4EFB\u52A1", taskDone: "\u4F1A\u8BDD\u5DF2\u5B8C\u6210", approvalNeeded: "\u9700\u8981\u4F60\u5BA1\u6279", scheduledResult: "\u5B9A\u65F6\u4EFB\u52A1\u5DF2\u5B8C\u6210" },
  en: { stopped: "Session stopped with an error", limited: "Session reached its turn limit", catchUp: "Running a missed scheduled task", taskDone: "Session completed", approvalNeeded: "Approval needed", scheduledResult: "Scheduled task finished" }
};
// How a finished turn is announced. Nothing for the user's own stop, nor for what start-up closes after a crash
// (ENGINE_CRASHED): every restart would bring a notice for work that ended long ago.
function turnNotice(payload) {
  if (payload?.stopReason === "end_turn") return "done";
  if (payload?.stopReason === "max_turns") return "limited";
  return payload?.stopReason === "error" && payload.errorCode !== "ENGINE_CRASHED" ? "stopped" : null;
}
function registerNotify(ctx) {
  let disposed = false;
  const active = /* @__PURE__ */ new Map();
  const retryable = /* @__PURE__ */ new Map();
  const memoryClaims = /* @__PURE__ */ new Set();
  const text = (kind) => NOTICE_TITLES[ctx.getLocale() === "zh" ? "zh" : "en"][kind];
  const kindOn = (kind, accountId) => {
    try {
      return ctx.kindEnabled?.(kind, accountId) !== false;
    } catch {
      return true;
    }
  };
  function status(notice, next, meta) {
    notice.status = next;
    // What happened, for the notice the app shows itself.
    if (meta) notice.kind = meta.text ?? meta.kind;
    if (next === "failed" || next === "unavailable") {
      const kept = meta ?? retryable.get(notice.key)?.meta ?? { kind: "taskDone", requestId: null };
      retryable.delete(notice.key);
      retryable.set(notice.key, { notice, meta: kept });
      while (retryable.size > 50) retryable.delete(retryable.keys().next().value);
    } else if (next === "sent" || next === "processed") retryable.delete(notice.key);
    try {
      ctx.onStatus?.({ ...notice });
    } catch {
    }
  }
  function processed(accountId, sessionId, requestId) {
    const matches = (notice, meta) => notice.accountId === accountId && notice.sessionId === sessionId && (requestId === void 0 || meta.kind === "approvalNeeded" && meta.requestId === requestId);
    for (const [key, entry] of active) {
      if (!matches(entry.notice, entry.meta)) continue;
      active.delete(key);
      status(entry.notice, "processed");
      try {
        entry.notification.close();
      } catch {
      }
    }
    for (const { notice, meta } of [...retryable.values()]) if (matches(notice, meta)) status(notice, "processed");
  }
  function claim(key) {
    if (memoryClaims.has(key)) return false;
    try {
      return ctx.ledger.claim(key);
    } catch (error) {
      memoryClaims.add(key);
      while (memoryClaims.size > 1e4) memoryClaims.delete(memoryClaims.values().next().value);
      try {
        ctx.onLedgerError?.(error);
      } catch {
      }
      return true;
    }
  }
  function deliver(notice, meta) {
    if (!ctx.isSupported()) {
      status(notice, "unavailable", meta);
      return;
    }
    const { key, accountId, sessionId } = notice;
    try {
      const notification = ctx.createNotification({ title: text(meta.text ?? meta.kind), body: notice.title.replace(/[\x00-\x1f\x7f]/g, " ").slice(0, 200), silent: false });
      const current2 = () => !disposed && active.get(key)?.notification === notification;
      active.set(key, { notification, notice, meta });
      notification.on("show", () => {
        if (current2()) status(notice, "sent");
      });
      notification.on("failed", () => {
        if (current2()) {
          active.delete(key);
          status(notice, "failed", meta);
        }
      });
      notification.on("close", () => {
        if (active.get(key)?.notification === notification) active.delete(key);
      });
      notification.on("click", () => {
        if (!current2() || ctx.getAccountId() !== accountId) return;
        const session2 = ctx.getSession(accountId, sessionId);
        if (!session2 || session2.archived) return;
        status(notice, "processed");
        active.delete(key);
        ctx.focusSession(accountId, sessionId);
      });
      status(notice, "sending");
      notification.show();
    } catch {
      active.delete(key);
      status(notice, "failed", meta);
    }
  }
  const unsubscribe = ctx.subscribe((event, delivery) => {
    if (disposed || !event || event.v !== 1 || typeof event.id !== "string" || !event.id || !Number.isSafeInteger(event.seq) || event.seq < 1) return;
    if (typeof event.sessionId !== "string" || !event.sessionId || event.accountId !== ctx.getAccountId()) return;
    if (event.kind === "session.state" && event.payload?.state === "archived") {
      processed(event.accountId, event.sessionId);
      return;
    }
    const rawRequest = event.payload?.requestId;
    const requestId = typeof rawRequest === "string" && rawRequest && rawRequest.length <= 200 ? rawRequest : null;
    if (event.kind === "permission.resolved") {
      if (requestId) processed(event.accountId, event.sessionId, requestId);
      return;
    }
    const catchUp = event.kind === "schedule.run.started" && event.payload?.catchUp === true;
    if (event.kind !== "turn.completed" && event.kind !== "permission.requested" && !catchUp) return;
    const approval = event.kind === "permission.requested";
    if (approval && !requestId) return;
    const session2 = ctx.getSession(event.accountId, event.sessionId);
    if (!session2) return;
    const kind = approval ? "approvalNeeded" : session2.scheduled || catchUp ? "scheduledResult" : "taskDone";
    const ended = event.kind === "turn.completed" ? turnNotice(event.payload) : null;
    const key = approval ? JSON.stringify([event.accountId, event.sessionId, "approval", requestId]) : JSON.stringify([event.accountId, event.sessionId, event.id]);
    const eligible = delivery === "live" && (approval || catchUp || ended) && !session2.archived && ctx.enabled?.(event.accountId) !== false && kindOn(kind, event.accountId) && !ctx.isSessionVisible(event.accountId, event.sessionId);
    if (!claim(key) || !eligible) return;
    deliver({ key, accountId: event.accountId, sessionId: event.sessionId, title: session2.title, status: "sending" }, { kind, requestId: approval ? requestId : null, ...catchUp ? { text: "catchUp" } : ended && ended !== "done" ? { text: ended } : {} });
  });
  return {
    /**
     * Explicit retry of a notice whose native delivery failed or was unavailable (the in-app
     * fallback's retry button). Automatic replay never retries. Returns false when there is
     * nothing to retry (sent / processed / in flight, another account, archived or now-visible session).
     */
    retryNotice(key) {
      const entry = retryable.get(key);
      if (disposed || !entry || active.has(key) || entry.notice.accountId !== ctx.getAccountId()) return false;
      const notice = entry.notice;
      const session2 = ctx.getSession(notice.accountId, notice.sessionId);
      if (!session2 || session2.archived || ctx.isSessionVisible(notice.accountId, notice.sessionId)) {
        status(notice, "processed");
        return false;
      }
      retryable.delete(key);
      notice.title = session2.title;
      deliver(notice, entry.meta);
      return true;
    },
    /** The current account's notices waiting for an explicit retry (restores the in-app fallback after a reload). */
    pendingNotices() {
      const account = ctx.getAccountId();
      return [...retryable.values()].filter(({ notice }) => notice.accountId === account).map(({ notice }) => ({ ...notice }));
    },
    /** Call on account changes as well as application shutdown. Re-register for the new account. */
    dispose() {
      disposed = true;
      unsubscribe();
      for (const entry of active.values()) {
        try {
          entry.notification.close();
        } catch {
        }
      }
      active.clear();
      retryable.clear();
      memoryClaims.clear();
    }
  };
}

export { NOTICE_TITLES, registerNotify, turnNotice };
