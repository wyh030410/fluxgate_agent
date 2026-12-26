// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import * as http2 from "node:http";
import * as fs5 from "node:fs";
import * as path7 from "node:path";
function probeHealth(port, timeoutMs) {
  return new Promise((resolve4, reject) => {
    const request3 = http2.get({ hostname: "127.0.0.1", port, path: "/api/v1/health", agent: false }, (response) => {
      response.resume();
      if (response.statusCode === 200) finish();
      else finish(new Error(`Health HTTP ${response.statusCode}`));
    });
    const timer = setTimeout(() => {
      const error = new Error("Health request timed out");
      request3.destroy(error);
      finish(error);
    }, timeoutMs);
    let finished = false;
    function finish(error) {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      if (error) reject(error);
      else resolve4();
    }
    request3.on("error", finish);
  });
}
async function waitForBackend(port, timeoutMs = 6e4, shouldStop = () => false) {
  const deadline = Date.now() + timeoutMs;
  let lastError = "";
  while (Date.now() < deadline) {
    if (shouldStop()) throw new Error("\u542F\u52A8\u5DF2\u53D6\u6D88");
    try {
      await probeHealth(port, Math.min(1e3, Math.max(1, deadline - Date.now())));
      return;
    } catch (error) {
      lastError = error.message;
    }
    const remaining = deadline - Date.now();
    if (remaining > 0) await new Promise((resolve4) => setTimeout(resolve4, Math.min(50, remaining)));
  }
  throw new Error(`\u540E\u53F0\u670D\u52A1\u5728 ${Math.round(timeoutMs / 1e3)} \u79D2\u5185\u672A\u5C31\u7EEA\uFF1A${lastError}`);
}
function redactStartupLog(value) {
  return String(value instanceof Error ? value.stack || value.message : value).replace(/https?:\/\/[^\s"'<>]+/gi, "[URL omitted]").replace(/(Bearer\s+)\S+/gi, "$1[redacted]").replace(/((?:api[_-]?key|signature|token|secret)\s*["']?\s*[:=]\s*["']?)[^\s,"'}&]+/gi, "$1[redacted]").replace(/\bsk-[\w-]+/g, "[redacted]");
}
/** Up to 0.7 the backend printed the bodies of requests, which can hold secrets: they are taken out of logs that are still there. */
function dropRequestBodies(file) {
  try {
    const text = fs5.readFileSync(file, "utf8");
    if (!text.includes("body: ")) return;
    // From the colour code before a body to the one after it, wherever its lines were cut.
    const kept = text.replace(/\x1b\[2mbody: [\s\S]*?(?:\x1b\[0m[^\n]*|$)/g, "").split("\n").filter((line) => !line.includes("body: ")).join("\n");
    fs5.writeFileSync(`${file}.new`, kept);
    fs5.renameSync(`${file}.new`, file);
  } catch (error) {
    if (error.code === "ENOENT") return;
    for (const leftover of [`${file}.new`, file]) {
      try {
        fs5.rmSync(leftover, { force: true });
      } catch {
      }
    }
  }
}
function createStartupLog(directory) {
  const file = path7.join(directory, "startup.log");
  dropRequestBodies(file);
  dropRequestBodies(`${file}.previous`);
  try {
    fs5.mkdirSync(directory, { recursive: true });
    if (fs5.existsSync(file) && fs5.statSync(file).size > 2 * 1024 * 1024) {
      fs5.rmSync(`${file}.previous`, { force: true });
      fs5.renameSync(file, `${file}.previous`);
    }
  } catch {
  }
  return {
    file,
    write(message) {
      try {
        fs5.appendFileSync(file, `${(/* @__PURE__ */ new Date()).toISOString()} ${redactStartupLog(message).slice(0, 16384)}
`);
      } catch {
      }
    }
  };
}

export { createStartupLog, probeHealth, redactStartupLog, waitForBackend };
