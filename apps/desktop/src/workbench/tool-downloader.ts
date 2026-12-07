// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { sha256 } from "./package-delta";
import { TOOLS_MANIFEST_URL } from "./tool-constants";

import * as import_node_crypto13 from "node:crypto";
import * as import_node_fs12 from "node:fs";
import * as import_promises9 from "node:fs/promises";
import * as import_node_https from "node:https";
import * as import_node_http2 from "node:http";
import * as import_node_path19 from "node:path";
import * as import_promises10 from "node:stream/promises";
import * as import_node_stream2 from "node:stream";
/* ---- */
var MAX_RETRIES = 3;
var RETRY_BASE_MS = 2e3;
var _testSourceOverrideAllowed = false;
function allowToolSourceOverrideForTests(allow) {
  _testSourceOverrideAllowed = allow;
}
function isLocalhostOverride(url) {
  try {
    const u = new URL(url);
    return u.hostname === "localhost" || u.hostname === "127.0.0.1" || u.hostname === "[::1]";
  } catch {
    return false;
  }
}
function resolveManifestUrl() {
  if (!_testSourceOverrideAllowed) return TOOLS_MANIFEST_URL;
  const override = process.env["FLUXGATE_TOOL_MANIFEST_URL_OVERRIDE"];
  if (override && isLocalhostOverride(override)) return override;
  return TOOLS_MANIFEST_URL;
}
function httpsGet(url, options) {
  return new Promise((resolve4, reject) => {
    if (options.signal?.aborted) {
      reject(new Error("aborted"));
      return;
    }
    const u = new URL(url);
    const isLocalhost = _testSourceOverrideAllowed && isLocalhostOverride(url);
    if (u.protocol !== "https:" && !isLocalhost) {
      reject(new Error(`tool downloader: only HTTPS allowed, got ${u.protocol}`));
      return;
    }
    const transport = isLocalhost ? import_node_http2.default : import_node_https.default;
    const headers = {};
    if (options.rangeStart && options.rangeStart > 0) headers["Range"] = `bytes=${options.rangeStart}-`;
    const req = transport.get(url, { headers }, (res) => {
      if (res.statusCode === 301 || res.statusCode === 302 || res.statusCode === 303 || res.statusCode === 307 || res.statusCode === 308) {
        res.resume();
        reject(new Error(`tool downloader: redirect not followed (${res.statusCode} \u2192 ${res.headers.location})`));
        return;
      }
      resolve4(res);
    });
    req.on("error", reject);
    options.signal?.addEventListener("abort", () => {
      req.destroy();
      reject(new Error("aborted"));
    }, { once: true });
  });
}
function sha256Stream() {
  const hash = import_node_crypto13.default.createHash("sha256");
  return { hash, write: (c) => hash.update(c), digest: () => hash.digest("hex") };
}
async function fetchManifest(signal) {
  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      const res = await httpsGet(resolveManifestUrl(), { signal });
      if (res.statusCode !== 200) {
        res.resume();
        throw new Error(`manifest fetch failed: HTTP ${res.statusCode}`);
      }
      const chunks = [];
      for await (const chunk of res) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
      const text = Buffer.concat(chunks).toString("utf8");
      const m = JSON.parse(text);
      if (!m || m.schema !== 1 || typeof m.tools !== "object") throw new Error("invalid tool manifest schema");
      return m;
    } catch (err) {
      if (attempt === MAX_RETRIES || err.message === "aborted") throw err;
      await new Promise((r) => setTimeout(r, RETRY_BASE_MS * 2 ** (attempt - 1)));
    }
  }
  throw new Error("fetchManifest: unreachable");
}
async function downloadFile(opts) {
  const { url, destPath, sha256: sha2563, size, signal, onProgress } = opts;
  const tmpPath = destPath + ".part";
  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      let rangeStart = 0;
      let existingBytes = null;
      try {
        const st = import_node_fs12.default.statSync(tmpPath);
        if (st.size > 0 && st.size < size) {
          rangeStart = st.size;
          existingBytes = import_node_fs12.default.readFileSync(tmpPath);
        } else if (st.size === size) {
          rangeStart = st.size;
        }
      } catch {
      }
      const res = await httpsGet(url, { signal, rangeStart });
      if (rangeStart > 0 && res.statusCode !== 206) {
        res.resume();
        rangeStart = 0;
        existingBytes = null;
        const res2 = await httpsGet(url, { signal });
        if (res2.statusCode !== 200) {
          res2.resume();
          throw new Error(`download failed: HTTP ${res2.statusCode}`);
        }
        await writeAndVerify(res2, tmpPath, destPath, sha2563, size, signal, onProgress, 0, null);
        return;
      }
      if (res.statusCode !== 200 && res.statusCode !== 206) {
        res.resume();
        throw new Error(`download failed: HTTP ${res.statusCode}`);
      }
      await writeAndVerify(res, tmpPath, destPath, sha2563, size, signal, onProgress, rangeStart, existingBytes);
      return;
    } catch (err) {
      if (attempt === MAX_RETRIES || err.message === "aborted") throw err;
      await new Promise((r) => setTimeout(r, RETRY_BASE_MS * 2 ** (attempt - 1)));
    }
  }
}
async function writeAndVerify(res, tmpPath, destPath, sha2563, size, signal, onProgress, rangeStart, existingBytes) {
  const hasher = sha256Stream();
  if (existingBytes) hasher.write(existingBytes);
  const flags = rangeStart > 0 ? "a" : "w";
  await import_promises9.default.mkdir(import_node_path19.default.dirname(tmpPath), { recursive: true });
  const ws = import_node_fs12.default.createWriteStream(tmpPath, { flags });
  let received = rangeStart;
  await (0, import_promises10.pipeline)(
    res,
    new import_node_stream2.Writable({
      write(chunk, _enc, cb) {
        hasher.write(chunk);
        ws.write(chunk, (err) => {
          if (err) cb(err);
          else cb();
        });
        received += chunk.length;
        onProgress?.(received, size);
      }
    })
  );
  ws.close();
  if (signal?.aborted) {
    try {
      import_node_fs12.default.unlinkSync(tmpPath);
    } catch {
    }
    throw new Error("aborted");
  }
  const actual = hasher.digest();
  if (actual !== sha2563) {
    try {
      import_node_fs12.default.unlinkSync(tmpPath);
    } catch {
    }
    throw new Error(`sha256 mismatch: expected ${sha2563}, got ${actual}`);
  }
  import_node_fs12.default.renameSync(tmpPath, destPath);
}
async function extract7zExe(archivePath, destDir, signal) {
  const { execFile: execFile6 } = await import("node:child_process");
  await import_promises9.default.mkdir(destDir, { recursive: true });
  await new Promise((resolve4, reject) => {
    const child = execFile6(archivePath, [`-o${destDir}`, "-y"], { windowsHide: true, timeout: 12e4 }, (err) => {
      if (err) reject(err);
      else resolve4();
    });
    signal?.addEventListener("abort", () => {
      child.kill();
      reject(new Error("aborted"));
    }, { once: true });
  });
}
function findFileRecursive(dir, name) {
  try {
    for (const entry of import_node_fs12.default.readdirSync(dir, { withFileTypes: true })) {
      if (entry.isDirectory()) {
        const found = findFileRecursive(import_node_path19.default.join(dir, entry.name), name);
        if (found) return found;
      } else if (entry.name.toLowerCase() === name.toLowerCase()) {
        return import_node_path19.default.join(dir, entry.name);
      }
    }
  } catch {
  }
  return null;
}
async function extractZip(archivePath, destDir, entries, signal) {
  const { execFile: execFile6 } = await import("node:child_process");
  const root = process.env.SystemRoot || "C:\\Windows";
  const powershell = import_node_path19.default.join(root, "System32", "WindowsPowerShell", "v1.0", "powershell.exe");
  const tmpDir = archivePath + "_extract_tmp";
  await import_promises9.default.mkdir(destDir, { recursive: true });
  try {
    import_node_fs12.default.rmSync(tmpDir, { recursive: true, force: true });
  } catch {
  }
  await new Promise((resolve4, reject) => {
    const child = execFile6(
      powershell,
      ["-NonInteractive", "-Command", `Expand-Archive -LiteralPath '${archivePath.replace(/'/g, "''")}' -DestinationPath '${tmpDir.replace(/'/g, "''")}' -Force`],
      { windowsHide: true, timeout: 18e4 },
      (err) => {
        if (err) reject(err);
        else resolve4();
      }
    );
    signal?.addEventListener("abort", () => {
      child.kill();
      reject(new Error("aborted"));
    }, { once: true });
  });
  for (const entry of entries) {
    if (signal?.aborted) break;
    const baseName = import_node_path19.default.basename(entry);
    const found = findFileRecursive(tmpDir, baseName);
    if (found) {
      const relDest = import_node_path19.default.join(destDir, ...entry.split("/"));
      import_node_fs12.default.mkdirSync(import_node_path19.default.dirname(relDest), { recursive: true });
      import_node_fs12.default.copyFileSync(found, relDest);
    }
  }
  try {
    import_node_fs12.default.rmSync(tmpDir, { recursive: true, force: true });
  } catch {
  }
  if (signal?.aborted) throw new Error("aborted");
}
async function downloadTool(opts) {
  const { toolId, installBase, signal, onProgress } = opts;
  const progress = (phase, received = 0, total = 0, errorCode) => {
    onProgress?.({ toolId, phase, bytesReceived: received, bytesTotal: total, statusKey: `workbench.tool.${phase}`, errorCode });
  };
  progress("manifest");
  const manifest = await fetchManifest(signal);
  const entry = manifest.tools[toolId];
  if (!entry) throw new Error(`tool ${toolId} not found in manifest`);
  const installDir = import_node_path19.default.join(installBase, toolId, entry.version);
  const archivePath = import_node_path19.default.join(installBase, "archives", import_node_path19.default.basename(entry.file));
  const primaryRel = entry.extractedEntry ?? entry.ffmpegEntry ?? "bin/bash.exe";
  const primaryExe = import_node_path19.default.join(installDir, ...primaryRel.split("/"));
  const secondaryRel = entry.gitExe ?? entry.ffprobeEntry;
  const secondaryExe = secondaryRel ? import_node_path19.default.join(installDir, ...secondaryRel.split("/")) : void 0;
  if (import_node_fs12.default.existsSync(primaryExe) && (!secondaryExe || import_node_fs12.default.existsSync(secondaryExe))) {
    progress("done", entry.size, entry.size);
    return { toolId, installDir, primaryExe, secondaryExe };
  }
  if (!import_node_fs12.default.existsSync(archivePath) || import_node_fs12.default.statSync(archivePath).size !== entry.size) {
    progress("download", 0, entry.size);
    await downloadFile({
      url: entry.url,
      destPath: archivePath,
      sha256: entry.sha256,
      size: entry.size,
      signal,
      onProgress: (r, t) => progress("download", r, t)
    });
  }
  progress("verify", entry.size, entry.size);
  const actual = await new Promise((resolve4, reject) => {
    const hash = import_node_crypto13.default.createHash("sha256");
    const rs = import_node_fs12.default.createReadStream(archivePath, { highWaterMark: 1 << 20 });
    rs.on("data", (c) => hash.update(c));
    rs.on("end", () => resolve4(hash.digest("hex")));
    rs.on("error", reject);
  });
  if (actual !== entry.sha256) {
    try {
      import_node_fs12.default.unlinkSync(archivePath);
    } catch {
    }
    throw new Error(`tool ${toolId}: archive sha256 mismatch (expected ${entry.sha256})`);
  }
  progress("extract", entry.size, entry.size);
  await import_promises9.default.mkdir(installDir, { recursive: true });
  if (archivePath.endsWith(".exe") || archivePath.endsWith(".7z.exe")) {
    await extract7zExe(archivePath, installDir, signal);
  } else {
    const entriesToExtract = [primaryRel, ...secondaryRel ? [secondaryRel] : []].filter(Boolean);
    await extractZip(archivePath, installDir, entriesToExtract, signal);
  }
  if (!import_node_fs12.default.existsSync(primaryExe)) throw new Error(`tool ${toolId}: expected executable not found after extraction: ${primaryExe}`);
  progress("done", entry.size, entry.size);
  return { toolId, installDir, primaryExe, secondaryExe };
}

export { MAX_RETRIES, RETRY_BASE_MS, _testSourceOverrideAllowed, allowToolSourceOverrideForTests, downloadFile, downloadTool, extract7zExe, extractZip, fetchManifest, findFileRecursive, httpsGet, isLocalhostOverride, resolveManifestUrl, sha256Stream, writeAndVerify };
