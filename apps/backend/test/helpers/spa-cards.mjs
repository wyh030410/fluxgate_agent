// Renders what the shipped SPA shows for a workbench auth problem, using the strings, error registry
// and Settings allow-list inside the prebuilt bundle itself (first occurrence of each table = zh-CN):
// - chat error card (WorkbenchErrorCard): errors[code].title, errorHints[hint] || errors[code].reason,
//   errors[code].next, and one button labelled recovery[registry[code].action];
// - Settings provider line: providerStatus[reason] when the reason is in the allow-list, else "signedOut".
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";

export const SPA_BUNDLE = path.resolve("../frontend/prebuilt/_nuxt/qfC2JFMx.js");

/** The JSON object `"key":{firstEntry...}` in the SPA bundle (first occurrence = zh-CN locale). */
function objectAt(src, key, firstEntry) {
  const at = src.indexOf(`"${key}":{${firstEntry}`);
  assert.ok(at >= 0, `"${key}" table not found in SPA bundle`);
  const start = at + key.length + 3;
  let depth = 0, inStr = false;
  for (let i = start; i < src.length; i++) {
    const ch = src[i];
    if (inStr) { if (ch === "\\") i++; else if (ch === '"') inStr = false; continue; }
    if (ch === '"') inStr = true;
    else if (ch === "{") depth++;
    else if (ch === "}" && --depth === 0) return JSON.parse(src.slice(start, i + 1));
  }
  throw new Error(`unbalanced "${key}" table`);
}

export async function loadSpaCards() {
  const src = await readFile(SPA_BUNDLE, "utf8");
  const statusList = src.match(/s=(\["not_signed_in"[^\]]*\])/);
  const providerStatus = src.match(/providerStatus:\{(signedOut:"[^"]*"(?:,[A-Za-z_]+:"[^"]*")*)\}/);
  const spa = {
    errors: objectAt(src, "errors", '"AUTH_REQUIRED":{"title"'),
    hints: objectAt(src, "errorHints", '"managed_settings_override"'),
    labels: objectAt(src, "recovery", '"none":""'),
    actionOf(code) {
      const m = src.match(new RegExp(`[{,]${code}:\\{http:\\d+,retryable:!?[01],action:"([a-z_]+)"`));
      assert.ok(m, `SPA error registry has no entry for ${code}`);
      return m[1];
    },
    settingsReasons: JSON.parse(statusList[1]),
    providerStatus: Object.fromEntries(providerStatus[1].split(/,(?=[A-Za-z_]+:")/).map((kv) => { const i = kv.indexOf(":"); return [kv.slice(0, i), JSON.parse(kv.slice(i + 1))]; }))
  };
  /** What WorkbenchErrorCard renders (zh-CN) for an error item. */
  function chatCard({ code, hint }) {
    const e = spa.errors[code];
    const action = spa.actionOf(code);
    return { title: e?.title ?? code, reason: (hint && spa.hints[hint]) || e?.reason, next: e?.next ?? "", button: action === "none" ? null : spa.labels[action], action };
  }
  /** What the Settings provider card shows (zh-CN) for the fluxgate status. */
  function settingsLine(status) {
    if (status.ready) return spa.providerStatus.connected;
    const key = status.reason && spa.settingsReasons.includes(status.reason) ? status.reason : "signedOut";
    return spa.providerStatus[key];
  }
  return { spa, chatCard, settingsLine };
}
