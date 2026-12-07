// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { isInside3, isLocalAbsolutePath, isValidCliSessionId, isValidProjectHash, realLocalPath } from "./paths";
import { WorkbenchError } from "../errors";

import fs66 from "node:fs";
import path83 from "node:path";
function isBlockedFilename(name40) {
  return BLOCKED_FILENAME_PATTERNS.some((p) => p.test(name40));
}
function tryParseLine(line) {
  let trimmed = line.trim();
  if (!trimmed || !trimmed.startsWith("{")) return null;
  try {
    let obj2 = JSON.parse(trimmed);
    return typeof obj2 == "object" && obj2 !== null && !Array.isArray(obj2) ? obj2 : null;
  } catch {
    return null;
  }
}
function strField(obj2, key, max3 = 500) {
  let v10 = obj2[key];
  return typeof v10 != "string" || v10.length === 0 ? null : v10.length > max3 ? v10.slice(0, max3) : v10;
}
function isRemoteSession(events2) {
  for (let ev3 of events2.slice(0, 20)) {
    let cwd = strField(ev3, "cwd") ?? strField(ev3, "workingDirectory");
    if (cwd && (cwd.startsWith("//") || cwd.startsWith("wsl")) || ev3.sshHost || ev3.hostname || ev3.remoteHost) return !0;
  }
  return !1;
}
function extractPreview(lines) {
  let snippets = [];
  for (let i = lines.length - 1; i >= 0 && snippets.length < PREVIEW_MAX_ENTRIES; i--) {
    let obj2 = tryParseLine(lines[i]);
    if (!obj2 || (strField(obj2, "role") ?? strField(obj2, "type")) !== "assistant") continue;
    let text9 = strField(obj2, "content", 1e4);
    if (!text9) {
      let arr = obj2.content;
      if (Array.isArray(arr)) {
        for (let block of arr)
          if (typeof block == "object" && block !== null && !Array.isArray(block)) {
            let b = block;
            if (b.type === "text" && typeof b.text == "string") {
              text9 = b.text;
              break;
            }
          }
      }
    }
    !text9 || text9.trim().length === 0 || snippets.unshift(text9.trim().slice(0, PREVIEW_MAX_CHARS));
  }
  return snippets;
}
function extractTimestamp(lines) {
  for (let i = lines.length - 1; i >= 0; i--) {
    let obj2 = tryParseLine(lines[i]);
    if (!obj2) continue;
    let ts2 = strField(obj2, "timestamp") ?? strField(obj2, "ts") ?? strField(obj2, "createdAt");
    if (ts2 && /^\d{4}-\d{2}-\d{2}T/.test(ts2)) return ts2;
  }
  return null;
}
function extractTitle(lines) {
  for (let line of lines.slice(0, 50)) {
    let obj2 = tryParseLine(line);
    if (!obj2) continue;
    if ((obj2.type === "summary" || obj2.type === "sessionTitle") && typeof obj2.title == "string")
      return obj2.title.trim().slice(0, 200) || null;
    let title2 = strField(obj2, "title", 200);
    if (title2) return title2;
  }
  return null;
}
function extractCwd(lines) {
  for (let line of lines.slice(0, 20)) {
    let obj2 = tryParseLine(line);
    if (!obj2) continue;
    let cwd = strField(obj2, "cwd") ?? strField(obj2, "workingDirectory") ?? strField(obj2, "rootDir");
    if (cwd && path83.isAbsolute(cwd)) return cwd;
    if (typeof obj2.context == "object" && obj2.context !== null) {
      let ctx = obj2.context, cwdInCtx = strField(ctx, "cwd") ?? strField(ctx, "workingDirectory");
      if (cwdInCtx && path83.isAbsolute(cwdInCtx)) return cwdInCtx;
    }
  }
  return null;
}
function extractBranch(lines) {
  for (let line of lines) {
    let obj2 = tryParseLine(line);
    if (!obj2) continue;
    let branch = strField(obj2, "gitBranch") ?? strField(obj2, "branch");
    if (branch) return branch;
  }
  return null;
}
function readTailLines(filePath, n) {
  let fd2;
  try {
    fd2 = fs66.openSync(filePath, "r");
  } catch {
    return [];
  }
  try {
    let size2 = fs66.fstatSync(fd2).size;
    if (size2 === 0) return [];
    let buf = Buffer.allocUnsafe(Math.min(32768 * 4, size2)), start = Math.max(0, size2 - buf.length), bytesRead = fs66.readSync(fd2, buf, 0, buf.length, start);
    return buf.slice(0, bytesRead).toString("utf8").split(`
`).filter((l2) => l2.trim().length > 0).slice(-n);
  } finally {
    try {
      fs66.closeSync(fd2);
    } catch {
    }
  }
}
function readHeadLines(filePath, n) {
  try {
    return fs66.readFileSync(filePath, { encoding: "utf8", flag: "r" }).split(`
`).filter((l2) => l2.trim().length > 0).slice(0, n);
  } catch {
    return [];
  }
}
function parseSessionFile(filePath, projectHash) {
  let fileName = path83.basename(filePath);
  if (isBlockedFilename(fileName) || !fileName.endsWith(".jsonl")) return null;
  let sessionId2 = fileName.slice(0, -6);
  if (!/^[a-zA-Z0-9_-]{8,}$/.test(sessionId2)) return null;
  let headLines = readHeadLines(filePath, 50), tailLines = readTailLines(filePath, TAIL_LINES);
  if (headLines.length === 0 && tailLines.length === 0) return null;
  let allHeadObjects = headLines.map(tryParseLine).filter((x2) => x2 !== null);
  if (isRemoteSession(allHeadObjects)) return null;
  let title2 = extractTitle(headLines), cwd = extractCwd(headLines), branch = extractBranch([...headLines, ...tailLines]), preview2 = extractPreview(tailLines), lastActivity = extractTimestamp(tailLines);
  if (!lastActivity)
    try {
      lastActivity = fs66.statSync(filePath).mtime.toISOString();
    } catch {
      lastActivity = null;
    }
  return { sessionId: sessionId2, title: title2, cwd, branch, lastActivity, projectHash, filePath, preview: preview2 };
}
function resolveSessionFile(configDir, projectHash, sessionId2) {
  if (!isValidProjectHash(projectHash))
    throw new WorkbenchError("INVALID_COMMAND", "invalid project hash", { hint: "project_hash_invalid" });
  if (!isValidCliSessionId(sessionId2))
    throw new WorkbenchError("INVALID_COMMAND", "invalid CLI session id", { hint: "cli_session_id_invalid" });
  if (!isLocalAbsolutePath(configDir))
    throw new WorkbenchError("FORBIDDEN", "CLI config dir must be a local folder", { hint: "unc_path" });
  let notFound5 = () => new WorkbenchError("INVALID_COMMAND", "CLI session file not found or not readable", { hint: "cli_session_not_found" }), projectsDir = path83.join(path83.resolve(configDir), "projects"), entries;
  try {
    entries = fs66.readdirSync(projectsDir, { withFileTypes: !0 });
  } catch {
    throw notFound5();
  }
  let projectEntry = entries.find((e10) => e10.name === projectHash);
  if (!projectEntry) throw notFound5();
  if (projectEntry.isSymbolicLink())
    throw new WorkbenchError("WORKSPACE_PATH_OUTSIDE", "CLI project folder is a link", { hint: "link_refused" });
  if (!projectEntry.isDirectory()) throw notFound5();
  let fileName = `${sessionId2}.jsonl`;
  if (isBlockedFilename(fileName)) throw notFound5();
  let filePath = path83.join(projectsDir, projectHash, fileName), st2;
  try {
    st2 = fs66.lstatSync(filePath);
  } catch {
    throw notFound5();
  }
  if (st2.isSymbolicLink())
    throw new WorkbenchError("WORKSPACE_PATH_OUTSIDE", "CLI session file is a link", { hint: "link_refused" });
  if (!st2.isFile()) throw notFound5();
  let realProjects = realLocalPath(projectsDir, "CLI projects folder"), realFile = realLocalPath(filePath, "CLI session file");
  if (!isInside3(realProjects, realFile))
    throw new WorkbenchError("WORKSPACE_PATH_OUTSIDE", "CLI session file is outside the CLI projects folder", { hint: "link_refused" });
  if (!parseSessionFile(realFile, projectHash)) throw notFound5();
  return realFile;
}
let SCAN_SESSION_LIMIT, TAIL_LINES, PREVIEW_MAX_CHARS, PREVIEW_MAX_ENTRIES, BLOCKED_FILENAME_PATTERNS, CliSessionScanner;


    SCAN_SESSION_LIMIT = 500, TAIL_LINES = 100, PREVIEW_MAX_CHARS = 300, PREVIEW_MAX_ENTRIES = 3, BLOCKED_FILENAME_PATTERNS = [
      /credentials/i,
      /token/i,
      /\.key$/i,
      /apikey/i,
      /\.env$/i,
      /secret/i
    ];
    CliSessionScanner = class {
      constructor(configDir) {
        this.configDir = configDir;
      }
      configDir;
      /**
       * Scan the config dir and return matching sessions, ordered by last activity descending.
       * Returns an empty array when the dir does not exist or is unreadable.
       * Never throws.
       */
      scan(opts = {}) {
        let q10 = opts.query?.trim().toLowerCase() ?? "", limit = Math.min(opts.limit ?? SCAN_SESSION_LIMIT, SCAN_SESSION_LIMIT);
        if (!isLocalAbsolutePath(this.configDir)) return [];
        let projectsDir = path83.join(this.configDir, "projects"), projectDirs;
        try {
          projectDirs = fs66.readdirSync(projectsDir, { withFileTypes: !0 });
        } catch {
          return [];
        }
        let sessions = [];
        for (let projectEntry of projectDirs) {
          if (sessions.length >= limit * 2) break;
          if (!projectEntry.isDirectory() || projectEntry.isSymbolicLink()) continue;
          let projectHash = projectEntry.name;
          if (!isValidProjectHash(projectHash)) continue;
          let projectPath = path83.join(projectsDir, projectHash), sessionFiles;
          try {
            sessionFiles = fs66.readdirSync(projectPath, { withFileTypes: !0 });
          } catch {
            continue;
          }
          for (let fileEntry of sessionFiles) {
            if (!fileEntry.isFile() || fileEntry.isSymbolicLink()) continue;
            let fileName = fileEntry.name;
            if (!fileName.endsWith(".jsonl") || isBlockedFilename(fileName)) continue;
            let filePath = path83.join(projectPath, fileName), info2 = parseSessionFile(filePath, projectHash);
            info2 && (q10 && ![
              info2.title ?? "",
              info2.cwd ?? "",
              info2.branch ?? ""
            ].join(`
`).toLowerCase().includes(q10) || sessions.push(info2));
          }
        }
        return sessions.sort((a, b) => !a.lastActivity && !b.lastActivity ? 0 : a.lastActivity ? b.lastActivity ? b.lastActivity.localeCompare(a.lastActivity) : -1 : 1), sessions.slice(0, limit);
      }
    };

export { BLOCKED_FILENAME_PATTERNS, CliSessionScanner, PREVIEW_MAX_CHARS, PREVIEW_MAX_ENTRIES, SCAN_SESSION_LIMIT, TAIL_LINES, extractBranch, extractCwd, extractPreview, extractTimestamp, extractTitle, isBlockedFilename, isRemoteSession, parseSessionFile, readHeadLines, readTailLines, resolveSessionFile, strField, tryParseLine };
