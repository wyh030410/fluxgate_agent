// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
function redactSupportText(value, secrets = []) {
  let text9 = value;
  for (let secret of [...secrets].filter(Boolean).sort((a, b) => b.length - a.length))
    text9 = text9.split(secret).join(SUPPORT_REDACTED);
  return text9.replace(/-----BEGIN [^-]*(?:PRIVATE KEY|CERTIFICATE)-----[\s\S]*?(?:-----END [^-]+-----|$)/g, SUPPORT_REDACTED).replace(/\b(?:Bearer|Basic)\s+[^\s"',;]+/gi, SUPPORT_REDACTED).replace(/\b(?:sk-(?:ant-)?|sk_)[A-Za-z0-9_-]{6,}/g, SUPPORT_REDACTED).replace(/(["']?(?:[\w-]*(?:token|secret|password|api[_-]?key|cookie|authorization)[\w-]*)["']?\s*[:=]\s*)(?:"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|[^\s,;]+)/gi, `$1${SUPPORT_REDACTED}`).replace(/https?:\/\/[^\s<>"']+/gi, (raw2) => {
    try {
      let url2 = new URL(raw2);
      return `${url2.protocol}//${url2.hostname}${url2.port ? `:${url2.port}` : ""}/[path-omitted]`;
    } catch {
      return SUPPORT_REDACTED;
    }
  }).replace(/[A-Z]:[\\/][^\r\n"<>|]*/gi, "[local-path]").replace(/\/(?:Users|home|tmp|var|workspace|workspaces)\/[^\s"']+/g, "[local-path]").replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, "[email]");
}
function startupMetadata(line) {
  let match2 = /^(\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z) (.+)$/.exec(line);
  if (!match2) return null;
  let timestamp = match2[1], message = match2[2], simple = {
    "preparing workspace": "workspace_preparing",
    "backend healthy, loading application": "backend_healthy",
    "application loaded": "application_loaded",
    "renderer unresponsive": "renderer_unresponsive",
    "window close: flush complete": "window_closed",
    "before-quit: flush complete, exiting": "application_exiting"
  };
  if (Object.hasOwn(simple, message)) return { timestamp, event: simple[message] };
  let spawned = /^backend spawned pid=(\d{1,10})$/.exec(message);
  if (spawned) return { timestamp, event: "backend_spawned", pid: Number(spawned[1]) };
  let exited = /^backend exited code=(-?\d{1,6}|null) restarting=(true|false)$/.exec(message);
  return exited ? { timestamp, event: "backend_exited", ...exited[1] === "null" ? {} : { exitCode: Number(exited[1]) } } : null;
}
function sanitizeLog(raw2, secrets = []) {
  let result2 = [], omittedLines = 0;
  for (let line of raw2.split(/\r?\n/)) {
    if (!line.trim()) continue;
    let value;
    try {
      let parsed = JSON.parse(line);
      if (!parsed || typeof parsed != "object" || Array.isArray(parsed)) {
        omittedLines++;
        continue;
      }
      value = parsed;
    } catch {
      let startup = startupMetadata(line);
      startup ? result2.push(JSON.stringify(startup)) : omittedLines++;
      continue;
    }
    let safe2 = {};
    for (let key of numericFields) {
      let item = value[key];
      typeof item == "number" && Number.isFinite(item) && (safe2[key] = item);
    }
    for (let key of ["timestamp", "ts"]) {
      let item = value[key];
      typeof item == "string" && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{1,3})?Z$/.test(item) && (safe2[key] = item);
    }
    typeof value.level == "string" && labels.has(value.level) && (safe2.level = value.level);
    for (let key of ["code", "errno"]) {
      let item = value[key];
      typeof item == "string" && /^(?:E[A-Z0-9_]{2,40}|[A-Z]{2,20}(?:_[A-Z0-9]{1,20}){1,5})$/.test(item) && (safe2[key] = item);
    }
    Object.keys(safe2).length ? result2.push(JSON.stringify(safe2)) : omittedLines++;
  }
  return { text: redactSupportText(result2.join(`
`) + (result2.length ? `
` : ""), secrets), omittedLines };
}
let SUPPORT_REDACTED, numericFields, labels;

    SUPPORT_REDACTED = "[redacted]";
    numericFields = ["time", "level", "status", "statusCode", "exitCode", "durationMs", "latencyMs", "pid", "seq"], labels = /* @__PURE__ */ new Set(["debug", "info", "warn", "error", "fatal", "trace"]);

export { SUPPORT_REDACTED, labels, numericFields, redactSupportText, sanitizeLog, startupMetadata };
