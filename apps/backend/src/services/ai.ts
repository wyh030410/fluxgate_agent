// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { db } from "../db/index";
import { schema_exports } from "../db/schema";
import { isLoggedIn, isPlatformTextEnabled } from "../integration/fluxgate";
import { StudioServiceError } from "../integration/gateway-errors";
import { joinProviderUrl } from "./adapters/url";
import { isPlatformConfigSettings, isProviderLocked, parsePlatformClientKind } from "../utils/provider-lock";
import { now } from "../utils/response";
import { logTaskProgress, logTaskWarn } from "../utils/task-logger";
import { eq } from "drizzle-orm";


function __export(target, all) {
  for (const name in all) Object.defineProperty(target, name, { enumerable: true, get: all[name] });
}
var ai_exports = {};
__export(ai_exports, {
  DEFAULT_MODEL_KEY_PREFIX: () => DEFAULT_MODEL_KEY_PREFIX,
  getActiveConfig: () => getActiveConfig,
  getActiveConfigId: () => getActiveConfigId,
  getConfigById: () => getConfigById,
  getDefaultModelSetting: () => getDefaultModelSetting,
  getTextConfig: () => getTextConfig,
  getTextProviderBaseUrl: () => getTextProviderBaseUrl,
  isAllowedConfigRow: () => isAllowedConfigRow,
  isOfficialProvider: () => isOfficialProvider,
  lockedPlatformProviders: () => lockedPlatformProviders,
  officialProviders: () => officialProviders,
  parseConfigTemperature: () => parseConfigTemperature,
  setDefaultModelSetting: () => setDefaultModelSetting
});
function parseConfigTemperature(settingsRaw) {
  if (!settingsRaw) return null;
  try {
    let t2 = JSON.parse(settingsRaw)?.temperature;
    return typeof t2 == "number" && Number.isFinite(t2) ? t2 : null;
  } catch {
    return null;
  }
}
function getDefaultModelSetting(serviceType) {
  let row = db.select().from(schema_exports.appSettings).where(eq(schema_exports.appSettings.key, `${DEFAULT_MODEL_KEY_PREFIX}${serviceType}`)).get();
  if (!row?.value) return null;
  try {
    let v10 = JSON.parse(row.value);
    if (typeof v10?.config_id == "number" && typeof v10?.model == "string" && v10.model)
      return { configId: v10.config_id, model: v10.model };
  } catch {
  }
  return null;
}
function setDefaultModelSetting(serviceType, configId, model) {
  let key = `${DEFAULT_MODEL_KEY_PREFIX}${serviceType}`;
  if (configId === null || model === null) {
    db.delete(schema_exports.appSettings).where(eq(schema_exports.appSettings.key, key)).run();
    return;
  }
  let value = JSON.stringify({ config_id: configId, model });
  db.insert(schema_exports.appSettings).values({ key, value, updatedAt: now() }).onConflictDoUpdate({ target: schema_exports.appSettings.key, set: { value, updatedAt: now() } }).run();
}
function isOfficialProvider(serviceType, provider2) {
  let providers = officialProviders[serviceType];
  return !!providers && providers.includes((provider2 || "").toLowerCase());
}
function isAllowedConfigRow(serviceType, row) {
  let p = (row.provider || "").toLowerCase();
  return isProviderLocked() ? isPlatformConfigSettings(row.settings) ? lockedPlatformProviders[serviceType].includes(p) && parsePlatformClientKind(row.settings, serviceType, p) !== null : !1 : isOfficialProvider(serviceType, p);
}
function getTextProviderBaseUrl(config2) {
  let provider2 = config2.provider.toLowerCase();
  return provider2 === "openai" ? joinProviderUrl(config2.baseUrl, "/v1", "") : provider2 === "gemini" ? joinProviderUrl(config2.baseUrl, "/v1beta", "") : provider2 === "volcengine" ? joinProviderUrl(config2.baseUrl, "/api/v3", "") : provider2 === "anthropic" ? joinProviderUrl(config2.baseUrl, "/v1", "") : config2.baseUrl;
}
async function getActiveConfig(serviceType) {
  if (isProviderLocked()) {
    if (!isLoggedIn())
      throw new StudioServiceError({
        status: 401,
        reason: "AUTH_REQUIRED",
        message: "\u8BF7\u5148\u767B\u5F55 Fluxgate Agent \u8D26\u53F7\u540E\u518D\u4F7F\u7528\u5BF9\u8BDD\u3001\u56FE\u7247\u4E0E\u89C6\u9891\u751F\u6210\u529F\u80FD\u3002"
      });
    if (serviceType === "text" && !isPlatformTextEnabled())
      throw new StudioServiceError({
        status: 503,
        reason: "STUDIO_SERVICE_DISABLED",
        message: "\u5E73\u53F0\u6587\u672C\u6A21\u578B\u6682\u672A\u5F00\u653E\uFF0C\u8BF7\u7A0D\u540E\u518D\u8BD5\u3002"
      });
  }
  let defaultSetting = getDefaultModelSetting(serviceType);
  if (defaultSetting) {
    let [row] = await db.select().from(schema_exports.aiServiceConfigs).where(eq(schema_exports.aiServiceConfigs.id, defaultSetting.configId));
    if (row && row.isActive && isAllowedConfigRow(serviceType, row)) {
      let models2 = row.model ? JSON.parse(row.model) : [];
      if (models2.includes(defaultSetting.model)) {
        let logKey2 = `${row.id}:${defaultSetting.model}:default`;
        return lastLoggedActiveConfigKey.get(serviceType) !== logKey2 && (lastLoggedActiveConfigKey.set(serviceType, logKey2), logTaskProgress("AIConfig", "active-config-default-model", {
          serviceType,
          configId: row.id,
          provider: row.provider,
          model: defaultSetting.model
        })), {
          id: row.id,
          provider: row.provider || "",
          baseUrl: row.baseUrl,
          apiKey: row.apiKey,
          model: defaultSetting.model,
          models: models2,
          temperature: parseConfigTemperature(row.settings),
          settings: row.settings
        };
      }
    }
  }
  let active = (await db.select().from(schema_exports.aiServiceConfigs).where(eq(schema_exports.aiServiceConfigs.serviceType, serviceType))).filter((r) => r.isActive && isAllowedConfigRow(serviceType, r)).sort((a, b) => (b.priority || 0) - (a.priority || 0))[0];
  if (!active)
    return logTaskWarn("AIConfig", "active-config-missing", { serviceType }), null;
  let models = active.model ? JSON.parse(active.model) : [], logKey = `${active.id}:${models[0] || ""}`;
  return lastLoggedActiveConfigKey.get(serviceType) !== logKey && (lastLoggedActiveConfigKey.set(serviceType, logKey), logTaskProgress("AIConfig", "active-config-selected", {
    serviceType,
    configId: active.id,
    provider: active.provider,
    model: models[0] || "",
    priority: active.priority
  })), {
    id: active.id,
    provider: active.provider || "",
    baseUrl: active.baseUrl,
    apiKey: active.apiKey,
    model: models[0] || "",
    models,
    temperature: parseConfigTemperature(active.settings),
    settings: active.settings
  };
}
async function getTextConfig() {
  let config2 = await getActiveConfig("text");
  if (!config2)
    throw isProviderLocked() ? new StudioServiceError({
      status: 503,
      reason: "STUDIO_SERVICE_DISABLED",
      message: "\u5F53\u524D\u6682\u65E0\u53EF\u7528\u7684\u5E73\u53F0\u6587\u672C\u6A21\u578B\uFF0C\u8BF7\u7A0D\u540E\u518D\u8BD5\u3002"
    }) : new Error("\u672A\u914D\u7F6E\u6587\u672C\u6A21\u578B\uFF0C\u8BF7\u5148\u5230\u300C\u8BBE\u7F6E\u300D\u9875\u6DFB\u52A0\u5E76\u542F\u7528 AI \u670D\u52A1");
  return config2;
}
async function getActiveConfigId(serviceType) {
  return isProviderLocked() && !isLoggedIn() ? null : (await db.select().from(schema_exports.aiServiceConfigs).where(eq(schema_exports.aiServiceConfigs.serviceType, serviceType))).filter((r) => r.isActive && isAllowedConfigRow(serviceType, r)).sort((a, b) => (b.priority || 0) - (a.priority || 0))[0]?.id ?? null;
}
async function getConfigById(id, serviceType) {
  if (isProviderLocked() && !isLoggedIn())
    throw new StudioServiceError({
      status: 401,
      reason: "AUTH_REQUIRED",
      message: "\u8BF7\u5148\u767B\u5F55 Fluxgate Agent \u8D26\u53F7\u540E\u518D\u4F7F\u7528\u5BF9\u8BDD\u3001\u56FE\u7247\u4E0E\u89C6\u9891\u751F\u6210\u529F\u80FD\u3002"
    });
  let [row] = await db.select().from(schema_exports.aiServiceConfigs).where(eq(schema_exports.aiServiceConfigs.id, id));
  if (!row || !row.isActive || serviceType && row.serviceType !== serviceType)
    return logTaskWarn("AIConfig", "config-by-id-missing", { configId: id }), null;
  if (!isAllowedConfigRow(row.serviceType, row))
    return logTaskWarn("AIConfig", "config-by-id-unsupported-provider", {
      configId: id,
      serviceType: row.serviceType,
      provider: row.provider
    }), null;
  let models = row.model ? JSON.parse(row.model) : [], logKey = `${row.provider}:${models[0] || ""}:${row.serviceType}`;
  return lastLoggedConfigByIdKey.get(id) !== logKey && (lastLoggedConfigByIdKey.set(id, logKey), logTaskProgress("AIConfig", "config-by-id-selected", {
    configId: id,
    provider: row.provider,
    model: models[0] || "",
    serviceType: row.serviceType
  })), {
    id: row.id,
    provider: row.provider || "",
    baseUrl: row.baseUrl,
    apiKey: row.apiKey,
    model: models[0] || "",
    models,
    temperature: parseConfigTemperature(row.settings),
    settings: row.settings
  };
}
let DEFAULT_MODEL_KEY_PREFIX, officialProviders, lockedPlatformProviders, lastLoggedActiveConfigKey, lastLoggedConfigByIdKey;








    DEFAULT_MODEL_KEY_PREFIX = "default_model:";
    officialProviders = {
      text: ["openai", "gemini", "volcengine", "anthropic"],
      image: ["openai", "gemini", "volcengine", "muse", "fluxgate"],
      video: ["volcengine", "minimax", "aliyun", "muse", "fluxgate"]
    }, lockedPlatformProviders = {
      // Claude-only: platform rows exist only for Anthropic text (client_kind studio_claude).
      text: ["anthropic"],
      image: [],
      video: []
    };
    lastLoggedActiveConfigKey = /* @__PURE__ */ new Map(), lastLoggedConfigByIdKey = /* @__PURE__ */ new Map();

export { DEFAULT_MODEL_KEY_PREFIX, ai_exports, getActiveConfig, getActiveConfigId, getConfigById, getDefaultModelSetting, getTextConfig, getTextProviderBaseUrl, isAllowedConfigRow, isOfficialProvider, lastLoggedActiveConfigKey, lastLoggedConfigByIdKey, lockedPlatformProviders, officialProviders, parseConfigTemperature, setDefaultModelSetting };
