// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { db } from "../db/index";
import { schema_exports } from "../db/schema";
import { now } from "../utils/response";

import { createHash, randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
function installationId() {
  if (cachedInstallationId) return cachedInstallationId;
  let key = "copilot_installation_id", row = db.select().from(schema_exports.appSettings).where(eq(schema_exports.appSettings.key, key)).get();
  if (row?.value && /^[0-9a-f]{64}$/.test(row.value))
    return cachedInstallationId = row.value, row.value;
  let value = (randomUUID() + randomUUID()).replace(/-/g, "");
  return db.insert(schema_exports.appSettings).values({ key, value, updatedAt: now() }).onConflictDoUpdate({ target: schema_exports.appSettings.key, set: { value, updatedAt: now() } }).run(), cachedInstallationId = value, value;
}
function platformSessionId(scope) {
  let hex3 = createHash("sha256").update(`${installationId()}|${scope}`).digest("hex");
  return `${hex3.slice(0, 8)}-${hex3.slice(8, 12)}-${hex3.slice(12, 16)}-${hex3.slice(16, 20)}-${hex3.slice(20, 32)}`;
}
function gatewayMetadataUserId(sessionId2) {
  return JSON.stringify({ device_id: installationId(), account_uuid: "", session_id: sessionId2 });
}
function applyPlatformSession(provider2, body6, headers, sessionId2) {
  if (!sessionId2) return;
  let protocol = provider2.toLowerCase();
  if (protocol === "anthropic") {
    if (!Array.isArray(body6?.messages)) return;
    body6.metadata = { ...body6.metadata && typeof body6.metadata == "object" ? body6.metadata : {}, user_id: gatewayMetadataUserId(sessionId2) };
    return;
  }
  if (protocol === "openai") {
    if (!Array.isArray(body6?.messages) && body6?.input === void 0) return;
    for (let name40 of Object.keys(headers))
      name40.toLowerCase() === OPENAI_SESSION_HEADER && delete headers[name40];
    headers[OPENAI_SESSION_HEADER] = sessionId2, body6.prompt_cache_key || (body6.prompt_cache_key = `ts_${sessionId2}`);
  }
}
function countCacheControl(value) {
  return Array.isArray(value) ? value.reduce((n, v10) => n + countCacheControl(v10), 0) : !value || typeof value != "object" ? 0 : Object.entries(value).reduce((n, [k2, v10]) => n + (k2 === "cache_control" ? 1 : countCacheControl(v10)), 0);
}
function applyConversationCacheBreakpoints(body6) {
  if (!Array.isArray(body6?.messages)) return !1;
  let budget = ANTHROPIC_MAX_CACHE_BREAKPOINTS - countCacheControl(body6), changed = !1;
  if (budget > 0) {
    if (typeof body6.system == "string" && body6.system)
      body6.system = [{ type: "text", text: body6.system, cache_control: EPHEMERAL }], budget--, changed = !0;
    else if (Array.isArray(body6.system) && body6.system.length) {
      let last2 = body6.system[body6.system.length - 1];
      last2 && typeof last2 == "object" && !last2.cache_control && (last2.cache_control = EPHEMERAL, budget--, changed = !0);
    }
  }
  let lastMessage = body6.messages[body6.messages.length - 1];
  if (budget > 0 && lastMessage && typeof lastMessage == "object") {
    if (typeof lastMessage.content == "string" && lastMessage.content)
      lastMessage.content = [{ type: "text", text: lastMessage.content, cache_control: EPHEMERAL }], changed = !0;
    else if (Array.isArray(lastMessage.content) && lastMessage.content.length) {
      let block = lastMessage.content[lastMessage.content.length - 1];
      block && typeof block == "object" && CACHEABLE_BLOCK_TYPES.has(block.type) && !(block.type === "text" && !block.text) && !block.cache_control && (block.cache_control = EPHEMERAL, changed = !0);
    }
  }
  return changed;
}
let cachedInstallationId, ONE_OFF_SESSION_SCOPE, quickSessionScope, dramaSessionScope, OPENAI_SESSION_HEADER, ANTHROPIC_MAX_CACHE_BREAKPOINTS, EPHEMERAL, CACHEABLE_BLOCK_TYPES;



    cachedInstallationId = null;
    ONE_OFF_SESSION_SCOPE = "oneoff", quickSessionScope = (sessionId2) => `quick:${sessionId2}`, dramaSessionScope = (dramaId) => `drama:${dramaId}`;
    OPENAI_SESSION_HEADER = "session-id";
    ANTHROPIC_MAX_CACHE_BREAKPOINTS = 4, EPHEMERAL = { type: "ephemeral" }, CACHEABLE_BLOCK_TYPES = /* @__PURE__ */ new Set(["text", "image", "document", "tool_use", "tool_result"]);

export { ANTHROPIC_MAX_CACHE_BREAKPOINTS, CACHEABLE_BLOCK_TYPES, EPHEMERAL, ONE_OFF_SESSION_SCOPE, OPENAI_SESSION_HEADER, applyConversationCacheBreakpoints, applyPlatformSession, cachedInstallationId, countCacheControl, dramaSessionScope, gatewayMetadataUserId, installationId, platformSessionId, quickSessionScope };
