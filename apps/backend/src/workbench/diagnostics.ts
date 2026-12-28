// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { isPlainObject5 } from "./contracts/common";
import { WorkbenchError } from "./errors";
import { APPLE_GIT, appleGitReady } from "./worktree/git";

import { constants as constants3 } from "node:fs";
import { access as access2, realpath as realpath2, stat as stat2 } from "node:fs/promises";
import { createHash as createHash22, createPublicKey, verify } from "node:crypto";
import path58 from "node:path";
function searchPath(env2, platform2) {
  let paths = platform2 === "win32" ? path58.win32 : path58.posix, variable = (platform2 === "win32" ? Object.keys(env2).sort().find((k2) => k2.toUpperCase() === "PATH") : "PATH" in env2 ? "PATH" : void 0) ?? null, value = variable ? env2[variable] ?? "" : "", raw2 = value ? value.split(platform2 === "win32" ? ";" : ":") : [], entries = [], ignoredEntryCount = 0;
  for (let part of raw2) {
    let item = platform2 === "win32" && /^".*"$/.test(part) ? part.slice(1, -1) : part;
    if (!paths.isAbsolute(item) || platform2 === "win32" && !/^[a-z]:[\\/]/i.test(item) || /^(?:\\\\|\/\/)/.test(item) || /[\x00-\x1f]/.test(item) || /%[^%]+%|\$\{|\$\(/.test(item)) {
      ignoredEntryCount++;
      continue;
    }
    entries.some((p) => platform2 === "win32" ? p.toLowerCase() === item.toLowerCase() : p === item) || entries.push(item);
  }
  let extKey = Object.keys(env2).sort().find((k2) => k2.toUpperCase() === "PATHEXT"), extensions = platform2 === "win32" ? (extKey && env2[extKey] !== void 0 ? env2[extKey] : ".COM;.EXE;.BAT;.CMD").split(";").map((e10) => e10.toLowerCase()).filter((e10) => /^\.(com|exe|bat|cmd)$/.test(e10)) : [""];
  return { variable, value, extensions: [...new Set(extensions)], entries, ignoredEntryCount };
}
function fingerprint2(value) {
  return createHash22("sha256").update(JSON.stringify([value.value, value.extensions])).digest("hex");
}
async function usableFile(file4, platform2) {
  try {
    return (await stat2(file4)).isFile() ? (await access2(file4, platform2 === "win32" ? constants3.R_OK : constants3.X_OK), "available") : null;
  } catch (err) {
    return err.code === "EACCES" || err.code === "EPERM" ? "not_executable" : null;
  }
}
function createWorkbenchDiagnostics(options4 = {}) {
  let platform2 = options4.platform ?? process.platform, paths = platform2 === "win32" ? path58.win32 : path58.posix, readEnvironment = options4.readEnvironment ?? (() => options4.environment ?? process.env), initial2 = searchPath(options4.environment ?? readEnvironment(), platform2), initialFingerprint = fingerprint2(initial2), bundledTools = { ...options4.bundledTools }, capturedAt = new Date((options4.now ?? Date.now)()).toISOString();
  return async () => {
    let tools = await Promise.all(DIAGNOSTIC_TOOLS.map(async (name40) => {
      let bundled = bundledTools[name40], candidates = [];
      bundled && paths.isAbsolute(bundled) && candidates.push({ file: bundled, source: "bundled" });
      for (let entry2 of initial2.entries) for (let ext of initial2.extensions) candidates.push({ file: paths.join(entry2, name40 + ext), source: "PATH" });
      let blocked = !1;
      for (let candidate of candidates) {
        let status2 = await usableFile(candidate.file, platform2);
        // Without the command line tools this file only opens Apple's installer.
        if (platform2 === "darwin" && candidate.file === APPLE_GIT && status2 === "available" && !await (options4.appleGitReady ?? appleGitReady)(process.env)) continue;
        if (status2 === "available") return { name: name40, status: status2, path: candidate.file, source: candidate.source, messageKey: "workbench.desktop.toolAvailable" };
        status2 === "not_executable" && (blocked = !0);
      }
      return { name: name40, status: blocked ? "not_executable" : "not_found", path: null, source: null, messageKey: blocked ? "workbench.desktop.toolNotExecutable" : "workbench.desktop.toolNotFound" };
    })), changedSinceStartup = fingerprint2(searchPath(readEnvironment(), platform2)) !== initialFingerprint;
    return {
      v: 1,
      platform: platform2,
      capturedAt,
      path: { source: "backend_process_startup_snapshot", variable: initial2.variable, entryCount: initial2.entries.length, ignoredEntryCount: initial2.ignoredEntryCount, changedSinceStartup, systemChangesVisible: !1, valuesExposed: !1 },
      tools,
      restartRequired: changedSinceStartup || tools.some((t2) => t2.status !== "available"),
      restartAfterSystemPathChange: !0,
      powershellProfileLoaded: !1,
      engineRequiresSystemNode: !1,
      guidanceKeys: ["workbench.desktop.pathSource", "workbench.desktop.restartHost", "workbench.desktop.noProfile", "workbench.desktop.managedEngine", "workbench.desktop.privateEnvironment"]
    };
  };
}
/** The desktop process signs the handle; its clock and this one can be some milliseconds apart for the whole run. */
const CLOCK_SLACK_MS = 1e3;
function createFolderHandleResolver(publicKeyPem, options4 = {}) {
  let publicKey = createPublicKey(publicKeyPem);
  if (publicKey.asymmetricKeyType !== "ed25519") throw new Error("Folder authorization requires an Ed25519 public key");
  let now5 = options4.now ?? Date.now;
  return async (accountId, handle) => {
    let deny2 = () => new WorkbenchError("FORBIDDEN", "folder authorization is invalid or expired", { hint: "choose_folder_again" });
    if (typeof handle != "string" || handle.length > 49152 || !/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(handle)) throw deny2();
    let [payload, signature] = handle.split("."), signatureBytes = Buffer.from(signature, "base64url");
    if (signatureBytes.length !== 64 || !verify(null, Buffer.from(payload), publicKey, signatureBytes)) throw deny2();
    let data;
    try {
      data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    } catch {
      throw deny2();
    }
    if (!isPlainObject5(data)) throw deny2();
    let { rootPath, issuedAt, expiresAt } = data;
    if (data.v !== 1 || data.purpose !== "workbench.project.create" || data.accountId !== accountId || typeof rootPath != "string" || !path58.isAbsolute(rootPath) || process.platform === "win32" && !/^[a-z]:[\\/]/i.test(rootPath) || /[\x00-\x1f]/.test(rootPath) || /^(?:\\\\|\/\/)/.test(rootPath) || typeof data.dev != "string" || typeof data.ino != "string" || typeof data.nonce != "string" || !/^[A-Za-z0-9_-]{43}$/.test(data.nonce) || !Number.isSafeInteger(issuedAt) || !Number.isSafeInteger(expiresAt) || issuedAt > now5() + CLOCK_SLACK_MS || expiresAt <= now5() || expiresAt - issuedAt <= 0 || expiresAt - issuedAt > 6e5) throw deny2();
    try {
      let canonical = await realpath2(rootPath), equal = process.platform === "win32" ? canonical.toLowerCase() === rootPath.toLowerCase() : canonical === rootPath, info2 = await stat2(canonical, { bigint: !0 });
      if (!equal || !info2.isDirectory() || String(info2.dev) !== data.dev || String(info2.ino) !== data.ino || now5() >= expiresAt) throw deny2();
      return canonical;
    } catch (err) {
      throw err instanceof WorkbenchError ? err : new WorkbenchError("PROJECT_DIR_INVALID", "selected folder is no longer available", { hint: "choose_folder_again" });
    }
  };
}
let DIAGNOSTIC_TOOLS;


    DIAGNOSTIC_TOOLS = ["node", "npm", "git"];

export { DIAGNOSTIC_TOOLS, createFolderHandleResolver, createWorkbenchDiagnostics, fingerprint2, searchPath, usableFile };
