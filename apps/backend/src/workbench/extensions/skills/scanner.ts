// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import fs60 from "node:fs";
import path77 from "node:path";
import crypto9 from "node:crypto";
function isSensitiveValue(v10) {
  return typeof v10 != "string" ? !1 : SENSITIVE_PATTERNS2.some((re6) => re6.test(v10));
}
function hookRisk(command) {
  let low = /^(echo|printf|logger|notify-send|osascript|powershell.*Write-Host)/i;
  return /curl|wget|fetch|http|https|rm|del|rmdir|rd\s|format|mkfs|dd\s|shutdown|reboot|sudo|runas|chmod|chown|reg\s|registry/i.test(command) ? "high" : low.test(command) ? "low" : "medium";
}
function hookId(event, command) {
  return crypto9.createHash("sha256").update(`${event}\0${command}`).digest("hex");
}
function isValidItemName(name40) {
  return ITEM_NAME_RE.test(name40) && !WIN_RESERVED_RE.test(name40) && !/[. ]$/.test(name40);
}
function lstatOrNull(p) {
  try {
    return fs60.lstatSync(p);
  } catch {
    return null;
  }
}
function readFileSafe(p) {
  try {
    let lst = fs60.lstatSync(p);
    if (lst.isSymbolicLink() || !lst.isFile() || lst.size > MAX_FILE_BYTES2) return null;
    let fd2 = fs60.openSync(p, "r");
    try {
      let st2 = fs60.fstatSync(fd2);
      return !st2.isFile() || st2.ino !== lst.ino || st2.dev !== lst.dev || st2.size > MAX_FILE_BYTES2 ? null : fs60.readFileSync(fd2, "utf8");
    } finally {
      fs60.closeSync(fd2);
    }
  } catch {
    return null;
  }
}
function makePreview(content) {
  let text9 = content;
  if (text9.startsWith("---")) {
    let end = text9.indexOf(`
---`, 3);
    end !== -1 && (text9 = text9.slice(end + 4));
  }
  return text9.trim().slice(0, MAX_PREVIEW_CHARS);
}
function collectMarkdownFiles(dir, kind, prefix, counter, total2, warnings) {
  let items = [], dirStat = lstatOrNull(dir);
  if (!dirStat) return items;
  if (dirStat.isSymbolicLink())
    return warnings.add("links_skipped"), items;
  if (!dirStat.isDirectory()) return items;
  let entries;
  try {
    entries = fs60.readdirSync(dir).sort();
  } catch {
    return items;
  }
  for (let f of entries) {
    if (counter.n >= MAX_ITEMS || total2.bytes >= MAX_SCAN_BYTES) break;
    if (!f.endsWith(".md")) continue;
    let fullPath = path77.join(dir, f), stat3 = lstatOrNull(fullPath);
    if (!stat3) continue;
    if (stat3.isSymbolicLink()) {
      warnings.add("links_skipped");
      continue;
    }
    if (!stat3.isFile() || stat3.size > MAX_FILE_BYTES2) continue;
    if (!isValidItemName(f.slice(0, -3))) {
      warnings.add("invalid_names_skipped");
      continue;
    }
    let content = readFileSafe(fullPath);
    content !== null && (total2.bytes += content.length, counter.n++, items.push({
      kind,
      name: f.slice(0, -3),
      relPath: `${prefix}/${f}`,
      contentPreview: makePreview(content),
      size: stat3.size
    }));
  }
  return items;
}
function parseSettings(settingsPath) {
  let result2 = {
    permissions: null,
    hooks: [],
    warnings: []
  }, raw2 = readFileSafe(settingsPath);
  if (raw2 === null) return result2;
  let parsed;
  try {
    parsed = JSON.parse(raw2);
  } catch {
    return result2;
  }
  if (typeof parsed != "object" || parsed === null) return result2;
  let obj2 = parsed, present = Object.keys(obj2).filter((k2) => BLOCKED_SETTINGS_FIELDS.has(k2));
  (present.includes("env") || present.includes("mcpServers") || present.includes("apiKey") || present.includes("anthropicApiKey")) && result2.warnings.push("env_vars_stripped"), present.some((k2) => ["anthropicBaseUrl", "baseUrl", "baseURL", "proxyUrl", "gatewayUrl"].includes(k2)) && result2.warnings.push("addresses_stripped");
  let allowed = [], blocked = [];
  if (Array.isArray(obj2.allowedTools))
    for (let t2 of obj2.allowedTools)
      typeof t2 == "string" && !isSensitiveValue(t2) && t2.length <= 200 && allowed.push(t2);
  if (Array.isArray(obj2.blockedTools))
    for (let t2 of obj2.blockedTools)
      typeof t2 == "string" && !isSensitiveValue(t2) && t2.length <= 200 && blocked.push(t2);
  (allowed.length > 0 || blocked.length > 0) && (result2.permissions = { allowedTools: allowed, blockedTools: blocked });
  let hooksField = obj2.hooks;
  if (hooksField && typeof hooksField == "object") {
    let entries = [];
    if (Array.isArray(hooksField))
      for (let h of hooksField) {
        if (typeof h != "object" || h === null) continue;
        let ho2 = h, event = typeof ho2.event == "string" ? ho2.event : "", command = typeof ho2.command == "string" ? ho2.command : "";
        event && command && entries.push({ event, command });
      }
    else {
      let map3 = hooksField;
      for (let [event, arr] of Object.entries(map3))
        if (Array.isArray(arr))
          for (let item of arr) {
            if (typeof item != "object" || item === null) continue;
            let ho2 = item, command = typeof ho2.command == "string" ? ho2.command : Array.isArray(ho2.hooks) && typeof ho2.hooks[0] == "object" ? ho2.hooks[0].command ?? "" : "";
            command && entries.push({ event, command });
          }
    }
    for (let { event, command } of entries)
      if (!(event.length > 100 || command.length > 500)) {
        if (isSensitiveValue(command)) {
          result2.warnings.push("hook_command_sensitive");
          continue;
        }
        result2.hooks.push({ id: hookId(event, command), event, command, riskLevel: hookRisk(command) });
      }
  }
  return result2;
}
function scanClaudeConfigDir(sourceDir) {
  let warnings = [], linkWarnings = /* @__PURE__ */ new Set(), counter = { n: 0 }, total2 = { bytes: 0 }, skills2 = collectMarkdownFiles(path77.join(sourceDir, "skills"), "skill", "skills", counter, total2, linkWarnings), agents = collectMarkdownFiles(path77.join(sourceDir, "agents"), "agent", "agents", counter, total2, linkWarnings), memory = null, memPath = path77.join(sourceDir, "CLAUDE.md"), memStat = lstatOrNull(memPath);
  if (memStat?.isSymbolicLink() && linkWarnings.add("links_skipped"), memStat) {
    let content = readFileSafe(memPath);
    if (content !== null) {
      let stat3 = memStat;
      memory = {
        kind: "memory",
        name: "CLAUDE",
        relPath: "CLAUDE.md",
        contentPreview: makePreview(content),
        size: stat3?.size ?? content.length
      };
    }
  }
  let settingsPath = path77.join(sourceDir, "settings.json");
  lstatOrNull(settingsPath)?.isSymbolicLink() && linkWarnings.add("links_skipped");
  let { permissions, hooks: hooks2, warnings: sw2 } = parseSettings(settingsPath);
  return warnings.push(...sw2, ...linkWarnings), { skills: skills2, agents, memory, permissions, hooks: hooks2, warnings };
}
function readSkillFile(sourceDir, relPath) {
  let full = path77.resolve(sourceDir, relPath);
  if (!full.startsWith(path77.resolve(sourceDir) + path77.sep) && full !== path77.resolve(sourceDir))
    throw new Error(`path escape: ${relPath}`);
  if (relPath.includes("..") || path77.isAbsolute(relPath))
    throw new Error(`invalid relPath: ${relPath}`);
  let cur = path77.resolve(sourceDir);
  for (let seg of path77.relative(cur, full).split(path77.sep)) {
    cur = path77.join(cur, seg);
    let st2 = lstatOrNull(cur);
    if (!st2 || st2.isSymbolicLink()) throw new Error(`cannot read ${relPath}`);
  }
  let content = readFileSafe(full);
  if (content === null) throw new Error(`cannot read ${relPath}`);
  return content;
}
let MAX_SCAN_BYTES, MAX_FILE_BYTES2, MAX_PREVIEW_CHARS, MAX_ITEMS, SENSITIVE_PATTERNS2, BLOCKED_SETTINGS_FIELDS, ITEM_NAME_RE, WIN_RESERVED_RE;

    MAX_SCAN_BYTES = 2 * 1024 * 1024, MAX_FILE_BYTES2 = 128 * 1024, MAX_PREVIEW_CHARS = 300, MAX_ITEMS = 200, SENSITIVE_PATTERNS2 = [
      /https?:\/\//i,
      /anthropic/i,
      /api[._-]?key/i,
      /auth[._-]?token/i,
      /sk-ant-/i,
      /sk-[A-Za-z0-9]{16,}/,
      /bearer\s/i,
      /fluxgate\.com/i,
      /localhost/i,
      /127\.0\.0\.1/i,
      /::1/
    ], BLOCKED_SETTINGS_FIELDS = /* @__PURE__ */ new Set([
      "apiKeyHelper",
      "apiKey",
      "anthropicApiKey",
      "anthropicBaseUrl",
      "anthropicBetaFeatures",
      "env",
      "mcpServers",
      "oauthToken",
      "accessToken",
      "refreshToken",
      "baseURL",
      "baseUrl",
      "proxyUrl",
      "gatewayUrl",
      "configDir",
      "claudeConfigDir"
    ]);
    ITEM_NAME_RE = /^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/, WIN_RESERVED_RE = /^(con|prn|aux|nul|com[0-9]|lpt[0-9])(\..*)?$/i;

export { BLOCKED_SETTINGS_FIELDS, ITEM_NAME_RE, MAX_FILE_BYTES2, MAX_ITEMS, MAX_PREVIEW_CHARS, MAX_SCAN_BYTES, SENSITIVE_PATTERNS2, WIN_RESERVED_RE, collectMarkdownFiles, hookId, hookRisk, isSensitiveValue, isValidItemName, lstatOrNull, makePreview, parseSettings, readFileSafe, readSkillFile, scanClaudeConfigDir };
