// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { levelRank } from "./apps";

function requiredLevel(call) {
  switch (call.tool) {
    case "list_windows":
      return null;
    case "screenshot":
    case "zoom":
    case "open_application":
      return "view";
    case "mouse":
      return mouseLevel(call.action);
    case "keyboard":
      return keyboardLevel(call.action);
  }
}
function mouseLevel(action) {
  return action === "drag" ? "full" : "click";
}
function keyboardLevel(_action) {
  return "full";
}
function levelAllows(level, required2) {
  return required2 === null ? !0 : level === null ? !1 : levelRank(level) >= levelRank(required2);
}
function decideAccess(app36, call, sessionGranted) {
  if (!app36.configurable)
    return { kind: "deny", reason: "app_protected", message: `${app36.displayName} cannot be controlled (protected app).` };
  if (app36.access === "deny")
    return { kind: "deny", reason: "app_denied", message: `${app36.displayName} is in the denied apps list. The user can change this in Settings > Computer use.` };
  let required2 = requiredLevel(call);
  if (!levelAllows(app36.level, required2)) {
    let hint = app36.category === "browser" ? " Use the built-in browser tools for web pages instead." : app36.category === "terminal" ? " Use the Bash / PowerShell tools for shell commands instead." : "";
    return {
      kind: "deny",
      reason: "level_too_low",
      message: `${app36.displayName} allows ${LEVEL_TEXT[app36.level ?? "view"]}; this action needs ${LEVEL_TEXT[required2 ?? "view"]}.${hint}`
    };
  }
  return app36.access === "allow" || sessionGranted ? { kind: "allow" } : { kind: "ask" };
}
function parseKeyChord(raw2) {
  let parts = raw2.split("+").map((p) => p.trim().toLowerCase()).filter(Boolean);
  if (parts.length === 0 || parts.length > 4) return { ok: !1, message: 'keys must be 1-4 keys joined by "+", e.g. "ctrl+s" or "enter".' };
  let keys2 = [];
  for (let part of parts) {
    let k2 = ALIASES[part] ?? part;
    if (SYSTEM_KEYS.has(k2)) return { ok: !1, message: `"${part}" acts on the whole system and is not allowed.` };
    if (!(MODIFIERS.has(k2) || NAMED.has(k2) || /^[a-z0-9]$/.test(k2) || PUNCTUATION.has(k2))) return { ok: !1, message: `unknown key "${part}".` };
    if (keys2.includes(k2)) return { ok: !1, message: `"${part}" appears twice.` };
    keys2.push(k2);
  }
  let main = keys2.filter((k2) => !MODIFIERS.has(k2));
  if (main.length > 1) return { ok: !1, message: "only one non-modifier key per chord." };
  let has3 = (k2) => keys2.includes(k2);
  return has3("alt") && (has3("tab") || has3("escape")) ? { ok: !1, message: "switching apps is not allowed." } : has3("ctrl") && has3("escape") ? { ok: !1, message: "opening the Start menu or Task Manager is not allowed." } : has3("ctrl") && has3("alt") && has3("delete") ? { ok: !1, message: "ctrl+alt+delete is not allowed." } : { ok: !0, keys: [...["ctrl", "shift", "alt"].filter(has3), ...main] };
}
function chordHasEscape(keys2) {
  return keys2.includes("escape");
}
let LEVEL_TEXT, MODIFIERS, NAMED, ALIASES, SYSTEM_KEYS, PUNCTUATION;

    LEVEL_TEXT = { view: "view only (screenshots)", click: "click and scroll only", full: "full access" };
    MODIFIERS = /* @__PURE__ */ new Set(["ctrl", "shift", "alt"]), NAMED = /* @__PURE__ */ new Set([
      "enter",
      "tab",
      "escape",
      "backspace",
      "delete",
      "insert",
      "home",
      "end",
      "pageup",
      "pagedown",
      "up",
      "down",
      "left",
      "right",
      "space",
      "menu",
      ...Array.from({ length: 24 }, (_11, i) => `f${i + 1}`)
    ]), ALIASES = {
      control: "ctrl",
      return: "enter",
      esc: "escape",
      del: "delete",
      pgup: "pageup",
      pgdn: "pagedown",
      arrowup: "up",
      arrowdown: "down",
      arrowleft: "left",
      arrowright: "right",
      option: "alt",
      spacebar: "space"
    }, SYSTEM_KEYS = /* @__PURE__ */ new Set(["win", "windows", "meta", "super", "cmd", "command", "printscreen", "prtsc", "sysrq"]), PUNCTUATION = /* @__PURE__ */ new Set([..."`-=[]\\;',./"]);

export { ALIASES, LEVEL_TEXT, MODIFIERS, NAMED, PUNCTUATION, SYSTEM_KEYS, chordHasEscape, decideAccess, keyboardLevel, levelAllows, mouseLevel, parseKeyChord, requiredLevel };
