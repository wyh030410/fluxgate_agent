// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { hookSpecId, parseHookSpec } from "../plugins/extras";
import { sentWith } from "../../runners/http-hook";
import { frontmatter, frontmatterHas } from "../../folder-setup/frontmatter";
import { listItems } from "./items";

import fs60 from "node:fs";
import path77 from "node:path";
import crypto9 from "node:crypto";
function isSensitiveValue(v10) {
  return typeof v10 != "string" ? !1 : SENSITIVE_PATTERNS2.some((re6) => re6.test(v10));
}
/** An http, prompt or agent hook may hold an address or speak of keys; what it must not hold is a key itself. */
const specHoldsSecret = (spec) => [/sk-ant-/i, /sk-[A-Za-z0-9]{16,}/, /bearer\s+[^$\s"]/i, /ANTHROPIC_(API_KEY|AUTH_TOKEN)/i].some((re6) => re6.test(JSON.stringify(spec)));
function hookRisk(command) {
  let low = /^(echo|printf|logger|notify-send|osascript|powershell.*Write-Host)/i;
  return /curl|wget|fetch|http|https|rm|del|rmdir|rd\s|format|mkfs|dd\s|shutdown|reboot|sudo|runas|chmod|chown|reg\s|registry/i.test(command) ? "high" : low.test(command) ? "low" : "medium";
}
/** What the user approves: the command with its matcher and time limit. Without both, the id is the old one. */
function hookId(event, command, matcher2 = null, timeoutSec = null) {
  return crypto9.createHash("sha256").update(matcher2 || timeoutSec ? `${event}\0${matcher2 ?? ""}\0${command}\0${timeoutSec ?? ""}` : `${event}\0${command}`).digest("hex");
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
  return frontmatter(content).body.trim().slice(0, MAX_PREVIEW_CHARS);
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
/** Why a hook of a settings file cannot be run here: its type, or a form of a command that we do not start. */
function hookProblem(h) {
  if (h.type && h.type !== "command") return String(h.type).slice(0, 40);
  return Array.isArray(h.args) ? "args" : h.shell === "powershell" ? "powershell" : typeof h.if == "string" ? "if" : "command";
}
function parseSettings(settingsPath) {
  let result2 = {
    permissions: null,
    hooks: [],
    skippedHooks: [],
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
  let rules = obj2.permissions && typeof obj2.permissions == "object" ? obj2.permissions : {}, ruleList = (value, more = []) => {
    let list = [...Array.isArray(value) ? value : [], ...more].filter((r) => typeof r == "string" && r.trim()).map((r) => r.trim()), kept = list.filter((r) => r.length <= 500 && !SECRET_PATTERNS.some((re6) => re6.test(r)));
    return kept.length < list.length && result2.warnings.push("rules_skipped"), [...new Set(kept)].slice(0, 500);
  }, allow = ruleList(rules.allow, allowed), deny = ruleList(rules.deny, blocked), ask = ruleList(rules.ask);
  allow.length + deny.length + ask.length > 0 && (result2.permissions = { allow, deny, ask });
  let hooksField = obj2.hooks;
  if (hooksField && typeof hooksField == "object") {
    let entries = [];
    if (Array.isArray(hooksField))
      for (let h of hooksField) {
        if (typeof h != "object" || h === null) continue;
        let ho2 = h, event = typeof ho2.event == "string" ? ho2.event : "", command = typeof ho2.command == "string" ? ho2.command : "";
        event && command && entries.push({ event, command, matcher: null, timeoutSec: null });
      }
    else {
      let map3 = hooksField;
      for (let [event, arr] of Object.entries(map3))
        if (Array.isArray(arr))
          for (let item of arr) {
            if (typeof item != "object" || item === null) continue;
            let matcher2 = typeof item.matcher == "string" && item.matcher ? item.matcher : null;
            for (let h of Array.isArray(item.hooks) ? item.hooks : [item]) {
              if (!h || typeof h != "object") continue;
              let own = parseHookSpec(event, h);
              if (own && !own.problem) {
                entries.push({ event, command: own.text, matcher: matcher2, timeoutSec: typeof h.timeout == "number" && h.timeout > 0 ? Math.min(600, Math.max(1, Math.round(h.timeout))) : null, spec: own.spec });
                continue;
              }
              if (typeof h.command != "string" || !h.command || h.type && h.type !== "command" || Array.isArray(h.args) || h.shell === "powershell" || typeof h.if == "string") {
                result2.warnings.push("hook_type_skipped");
                let kind = own?.problem ?? hookProblem(h), text9 = [h.command, h.url, h.prompt, h.tool].find((x) => typeof x == "string") ?? "";
                result2.skippedHooks.length < 200 && result2.skippedHooks.push({ event: event.slice(0, 100), matcher: matcher2?.slice(0, 500) ?? null, kind, command: isSensitiveValue(text9) ? "" : text9.slice(0, 500) });
                continue;
              }
              entries.push({ event, command: h.command, matcher: matcher2, timeoutSec: typeof h.timeout == "number" && h.timeout > 0 ? Math.min(600, Math.max(1, Math.round(h.timeout))) : null });
            }
          }
    }
    for (let { event, command, matcher: matcher2, timeoutSec, spec } of entries)
      if (!(event.length > 100 || command.length > (spec ? 8e3 : 4e3) || (matcher2?.length ?? 0) > 500)) {
        if (spec ? specHoldsSecret(spec) : isSensitiveValue(command)) {
          result2.warnings.push("hook_command_sensitive");
          continue;
        }
        let id = spec ? hookSpecId(event, matcher2, { ...spec, timeoutSec }) : hookId(event, command, matcher2, timeoutSec);
        result2.hooks.some((h) => h.id === id) || result2.hooks.push({ id, event, command, matcher: matcher2, timeoutSec, riskLevel: spec ? "medium" : hookRisk(command), ...spec ? { spec, ...sentWith(spec.headers, spec.allowedEnvVars) } : {} });
      }
  }
  return result2.warnings = [...new Set(result2.warnings)], result2;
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
  let { permissions, hooks: hooks2, skippedHooks, warnings: sw2 } = parseSettings(settingsPath);
  let preview = (item) => {
    let content = readFileSafe(item.main.full) ?? "";
    return { kind: item.kind, name: item.name, relPath: item.relPath, contentPreview: makePreview(content), size: item.files.reduce((n, f) => n + f.size, 0), files: item.files.length, ...frontmatterHas(content, ["hooks", "mcpServers"]) ? { problem: "frontmatter_hooks" } : {} };
  }, items = listItems(sourceDir, (key) => linkWarnings.add(key)).slice(0, 2 * MAX_ITEMS).map(preview), of = (kind) => items.filter((i) => i.kind === kind), folders = of("skill");
  // A skill folder wins over a loose file of the same name.
  return skills2 = [...folders, ...skills2.filter((s) => !folders.some((f) => f.name === s.name))], warnings.push(...sw2, ...linkWarnings), { skills: skills2, commands: of("command"), agents, outputStyles: of("style"), rules: of("rule"), memory, permissions, hooks: hooks2, skippedHooks, warnings };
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
let SECRET_PATTERNS, MAX_SCAN_BYTES, MAX_FILE_BYTES2, MAX_PREVIEW_CHARS, MAX_ITEMS, SENSITIVE_PATTERNS2, BLOCKED_SETTINGS_FIELDS, ITEM_NAME_RE, WIN_RESERVED_RE;

    SECRET_PATTERNS = [/sk-ant-/i, /sk-[A-Za-z0-9]{16,}/, /bearer\s/i, /ANTHROPIC_(API_KEY|AUTH_TOKEN)/i];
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
