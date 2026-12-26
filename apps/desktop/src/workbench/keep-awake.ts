// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import * as import_node_http3 from "node:http";
var KEEP_AWAKE_PATH = "/api/v1/workbench/settings-behaviors/keep-awake";
var KEEP_AWAKE_WAIT_MS = 25e3;
function parseState(value) {
  if (!value || typeof value !== "object") return null;
  const v = value;
  if (typeof v.hold !== "boolean" || typeof v.version !== "number" || !Number.isInteger(v.version) || v.version < 0) return null;
  return {
    version: v.version,
    hold: v.hold,
    enabled: v.enabled === true,
    running: typeof v.running === "number" ? v.running : 0,
    reason: typeof v.reason === "string" ? v.reason : ""
  };
}
function registerKeepAwake(ctx) {
  const waitMs = ctx.waitMs ?? KEEP_AWAKE_WAIT_MS;
  const retryMs = ctx.retryMs ?? 5e3;
  let blockerId = null;
  let disposed = false;
  let version = null;
  let current2 = null;
  let refreshing = false;
  let retryTimer = null;
  let wakeRetry = null;
  const apply = (hold, reason) => {
    try {
      if (hold && blockerId === null) {
        blockerId = ctx.powerSaveBlocker.start("prevent-app-suspension");
        ctx.log?.(`keep awake: holding (${reason === "schedule" ? "a scheduled task is waiting" : "a workbench session is running"})`);
      } else if (!hold && blockerId !== null) {
        if (ctx.powerSaveBlocker.isStarted(blockerId)) ctx.powerSaveBlocker.stop(blockerId);
        blockerId = null;
        ctx.log?.("keep awake: released");
      }
    } catch (err) {
      ctx.log?.(`keep awake: blocker call failed: ${String(err?.message ?? err)}`);
    }
  };
  const pause = (ms) => new Promise((resolve4) => {
    wakeRetry = () => {
      if (retryTimer) clearTimeout(retryTimer);
      retryTimer = null;
      wakeRetry = null;
      resolve4();
    };
    retryTimer = setTimeout(() => wakeRetry?.(), ms);
    retryTimer?.unref?.();
  });
  const loop = async () => {
    while (!disposed) {
      const ac = new AbortController();
      current2 = ac;
      try {
        const state2 = parseState(await ctx.fetchState(version, version === null ? 0 : waitMs, ac.signal));
        if (disposed) break;
        if (!state2) throw new Error("invalid keep-awake state");
        apply(state2.hold, state2.reason);
        version = state2.version;
      } catch (err) {
        if (disposed) break;
        if (refreshing) {
          refreshing = false;
          version = null;
          continue;
        }
        apply(false);
        version = null;
        ctx.log?.(`keep awake: state unavailable (${String(err?.message ?? err).slice(0, 120)})`);
        await pause(retryMs);
      } finally {
        if (current2 === ac) current2 = null;
      }
    }
  };
  void loop().catch((err) => {
    apply(false);
    ctx.log?.(`keep awake: stopped (${String(err?.message ?? err).slice(0, 120)})`);
  });
  return {
    holding: () => blockerId !== null,
    refresh: () => {
      if (disposed) return;
      if (current2) {
        refreshing = true;
        current2.abort();
      } else {
        version = null;
        wakeRetry?.();
      }
    },
    dispose: () => {
      disposed = true;
      current2?.abort();
      wakeRetry?.();
      apply(false);
    }
  };
}
function createKeepAwakeFetcher(opts) {
  return (since, waitMs, signal) => new Promise((resolve4, reject) => {
    const port = opts.port();
    if (!port || opts.ready && !opts.ready()) {
      reject(new Error("backend not ready"));
      return;
    }
    const query = `?wait=${Math.max(0, Math.floor(waitMs))}${since === null ? "" : `&since=${since}`}`;
    const req = import_node_http3.default.request({
      host: "127.0.0.1",
      port,
      path: `${KEEP_AWAKE_PATH}${query}`,
      method: "GET",
      headers: { "X-Studio-Token": opts.token(), Accept: "application/json" },
      timeout: waitMs + 1e4,
      signal
    }, (res) => {
      let raw = "";
      res.setEncoding("utf8");
      res.on("data", (chunk) => {
        raw += chunk;
        if (raw.length > 64 * 1024) req.destroy(new Error("response too large"));
      });
      res.on("end", () => {
        try {
          const body = JSON.parse(raw);
          if (res.statusCode !== 200 || body.ok !== true) {
            reject(new Error(`keep-awake query failed: ${res.statusCode}`));
            return;
          }
          resolve4(body.data);
        } catch {
          reject(new Error("keep-awake query: bad JSON"));
        }
      });
    });
    req.on("timeout", () => req.destroy(new Error("keep-awake query timed out")));
    req.on("error", reject);
    req.end();
  });
}

export { KEEP_AWAKE_PATH, KEEP_AWAKE_WAIT_MS, createKeepAwakeFetcher, parseState, registerKeepAwake };
