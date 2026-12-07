// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import * as http3 from "node:http";
var HOST_EVENTS_PATH = "/api/v1/workbench/events";
function isEvent(value) {
  if (!value || typeof value !== "object") return false;
  const v = value;
  return v.v === 1 && typeof v.id === "string" && typeof v.accountId === "string" && typeof v.sessionId === "string" && typeof v.seq === "number" && typeof v.kind === "string" && !!v.payload && typeof v.payload === "object";
}
function parseSseChunk(buffer, onMessage) {
  let rest = buffer.replace(/\r\n/g, "\n");
  let idx = rest.indexOf("\n\n");
  while (idx >= 0) {
    const block = rest.slice(0, idx);
    rest = rest.slice(idx + 2);
    let event = "message";
    const data = [];
    for (const line of block.split("\n")) {
      if (!line || line.startsWith(":")) continue;
      const colon = line.indexOf(":");
      const field = colon < 0 ? line : line.slice(0, colon);
      const value = colon < 0 ? "" : line.slice(colon + 1).replace(/^ /, "");
      if (field === "event") event = value;
      else if (field === "data") data.push(value);
    }
    if (data.length > 0) onMessage(event, data.join("\n"));
    idx = rest.indexOf("\n\n");
  }
  return rest;
}
function startHostEventStream(opts) {
  const backoff = opts.backoffMs && opts.backoffMs.length > 0 ? opts.backoffMs : [1e3, 2e3, 5e3, 1e4];
  const request3 = opts.request ?? http3.request;
  let stopped = false;
  let attempt = 0;
  let timer = null;
  let current2 = null;
  let isConnected = false;
  const log = (line) => {
    try {
      opts.log?.(`[workbench-events] ${line}`);
    } catch {
    }
  };
  const schedule = () => {
    if (stopped || timer) return;
    const delay = backoff[Math.min(attempt, backoff.length - 1)];
    attempt += 1;
    timer = setTimeout(() => {
      timer = null;
      connect();
    }, delay);
    timer.unref?.();
  };
  const connect = () => {
    if (stopped) return;
    const port = opts.getPort();
    if (!port || !opts.isReady()) {
      schedule();
      return;
    }
    const query = opts.kinds.length > 0 ? `?kinds=${encodeURIComponent(opts.kinds.join(","))}` : "";
    try {
      const req = request3({
        host: "127.0.0.1",
        port,
        path: `${HOST_EVENTS_PATH}${query}`,
        method: "GET",
        headers: { "X-Studio-Token": opts.token, Accept: "text/event-stream" }
      }, (res) => {
        try {
          onResponse(res);
        } catch (err) {
          log(`stream disabled: ${err.message}`);
          stopped = true;
        }
      });
      current2 = req;
      req.on("error", (err) => {
        isConnected = false;
        if (!stopped) {
          log(`stream error: ${err.message}`);
          schedule();
        }
      });
      req.end();
    } catch (err) {
      log(`stream disabled: ${err.message}`);
      stopped = true;
    }
  };
  const onResponse = (res) => {
    if (res.statusCode !== 200) {
      log(`stream refused: ${res.statusCode}`);
      res.resume();
      schedule();
      return;
    }
    isConnected = true;
    attempt = 0;
    try {
      opts.onConnected?.();
    } catch {
    }
    res.setEncoding("utf8");
    let buffer = "";
    res.on("data", (chunk) => {
      buffer = parseSseChunk(buffer + chunk, (event, data) => {
        if (event !== "wb") return;
        let parsed;
        try {
          parsed = JSON.parse(data);
        } catch {
          return;
        }
        if (!isEvent(parsed)) return;
        try {
          opts.onEvent(parsed);
        } catch (err) {
          log(`listener failed: ${err.message}`);
        }
      });
      if (buffer.length > 4 * 1024 * 1024) buffer = "";
    });
    res.on("end", () => {
      isConnected = false;
      if (!stopped) schedule();
    });
    res.on("error", () => {
      isConnected = false;
      if (!stopped) schedule();
    });
  };
  connect();
  return {
    stop() {
      stopped = true;
      if (timer) {
        clearTimeout(timer);
        timer = null;
      }
      try {
        current2?.destroy();
      } catch {
      }
      current2 = null;
      isConnected = false;
    },
    connected: () => isConnected
  };
}

export { HOST_EVENTS_PATH, isEvent, parseSseChunk, startHostEventStream };
