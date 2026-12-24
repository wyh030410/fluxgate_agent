// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { STRIP_ENV_PATTERNS, stripEngineEnv } from "../env";
import { WorkbenchError } from "../errors";
import { isProxyVariable } from "../../utils/outbound-proxy";

function invalid2(hint, line) {
  throw new WorkbenchError("INVALID_COMMAND", "Invalid environment input", { hint, detail: line?.toString() });
}
// Proxy variables are the user's to set (local or saved environments), never a settings file's.
function protectedKey(key, source = "settings") {
  return !(source !== "settings" && isProxyVariable(key)) && protectedName(key);
}
function protectedName(key) {
  return /^(TMPDIR|TEMP|TMP|__proto__|constructor|prototype)$/i.test(key) || STRIP_ENV_PATTERNS.some((rule) => rule.test(key));
}
function parseVariables(text9) {
  (typeof text9 != "string" || text9.length > 65536) && invalid2("invalid_variables");
  let result2 = /* @__PURE__ */ Object.create(null), seen = /* @__PURE__ */ new Set();
  for (let [index, line] of text9.split(/\r?\n/).entries()) {
    if (!line.trim()) continue;
    let match2 = /^([A-Za-z_][A-Za-z0-9_]*)=([^\0\r\n]*)$/.exec(line);
    match2 || invalid2("invalid_key", index + 1);
    let [, key, value] = match2;
    protectedKey(key, "local") && invalid2("protected_key", index + 1), seen.has(key.toUpperCase()) && invalid2("duplicate_key", index + 1), seen.add(key.toUpperCase()), result2[key] = value;
  }
  return result2;
}
function resolveVariables(system, local, saved = {}, settings = {}, platform2 = process.platform) {
  let env2 = /* @__PURE__ */ Object.create(null), sources = /* @__PURE__ */ Object.create(null), spellings = /* @__PURE__ */ new Map();
  function add2(source, layer) {
    for (let [key, value] of Object.entries(layer)) {
      if (source !== "system" && (protectedKey(key, source) || !/^[A-Za-z_][A-Za-z0-9_]*$/.test(key) || typeof value != "string" || value.includes("\0"))) continue;
      let folded = platform2 === "win32" ? key.toUpperCase() : key, previous = spellings.get(folded);
      previous && (delete env2[previous], delete sources[previous]), spellings.set(folded, key), env2[key] = value, sources[key] = source;
    }
  }
  return add2("settings", settings), add2("system", stripEngineEnv(system).env), add2("local", local), add2("saved", saved), { env: env2, sources };
}

export { invalid2, parseVariables, protectedKey, resolveVariables };
