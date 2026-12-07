// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { sanitizeLog } from "./redaction";

import { lstat as lstat2, open, realpath as realpath3 } from "node:fs/promises";
import path89 from "node:path";
async function previewSupportLogs(logDirectory, selected, secrets = []) {
  if (selected.length > SUPPORT_LOG_IDS.length || new Set(selected).size !== selected.length || selected.some((id) => !SUPPORT_LOG_IDS.includes(id)))
    throw new Error("Invalid support log selection");
  let logs = [], root2 = await realpath3(logDirectory);
  for (let id of selected) {
    let candidate = path89.join(root2, id), handle;
    try {
      let info2 = await lstat2(candidate);
      if (!info2.isFile() || info2.isSymbolicLink()) continue;
      let canonical = await realpath3(candidate);
      if (!(process.platform === "win32" ? path89.dirname(canonical).toLowerCase() === root2.toLowerCase() : path89.dirname(canonical) === root2)) continue;
      handle = await open(candidate, "r");
      let actual = await handle.stat();
      if (!actual.isFile() || actual.dev !== info2.dev || actual.ino !== info2.ino || await realpath3(candidate) !== canonical) continue;
      let size2 = Math.min(actual.size, MAX_LOG_BYTES), bytes = Buffer.alloc(size2), { bytesRead } = await handle.read(bytes, 0, size2, Math.max(0, actual.size - size2)), raw2 = bytes.subarray(0, bytesRead).toString("utf8"), truncated = actual.size > MAX_LOG_BYTES;
      truncated && (raw2 = raw2.includes(`
`) ? raw2.slice(raw2.indexOf(`
`) + 1) : "");
      let safe2 = sanitizeLog(raw2, secrets);
      logs.push({ id, name: id, ...safe2, truncated });
    } catch (error48) {
      if (!["ENOENT", "EACCES", "EPERM", "EISDIR"].includes(error48.code ?? "")) throw new Error("Support logs unavailable");
    } finally {
      await handle?.close();
    }
  }
  return logs;
}
async function availableSupportLogs(logDirectory) {
  return previewSupportLogs(logDirectory, SUPPORT_LOG_IDS);
}
let SUPPORT_LOG_IDS, MAX_LOG_BYTES;

    SUPPORT_LOG_IDS = ["startup.log", "startup.log.previous", "backend.log", "workbench.log", "ssh.log", "ssh.log.old"], MAX_LOG_BYTES = 512 * 1024;

export { MAX_LOG_BYTES, SUPPORT_LOG_IDS, availableSupportLogs, previewSupportLogs };
