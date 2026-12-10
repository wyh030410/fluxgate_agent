// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { db } from "../db/index";
import { schema_exports } from "../db/schema";
import { now } from "../utils/response";
import { ENABLED_MODULES, isEnabledModule } from "./media-retired";
import { eq, isNull } from "drizzle-orm";

function __export(target, all) {
  for (const name in all) Object.defineProperty(target, name, { enumerable: true, get: all[name] });
}

var app_settings_exports = {};
__export(app_settings_exports, {
  ALL_MODULES: () => ALL_MODULES,
  CONTENT_LANGUAGES: () => CONTENT_LANGUAGES,
  DEFAULT_VISIBLE_MODULES: () => DEFAULT_VISIBLE_MODULES,
  getContentLanguage: () => getContentLanguage,
  getModuleVisibility: () => getModuleVisibility,
  getServerModuleDefaultsForRoute: () => getServerModuleDefaultsForRoute,
  getToursSeen: () => getToursSeen,
  setContentLanguage: () => setContentLanguage,
  setModuleVisibility: () => setModuleVisibility,
  setServerModuleDefaults: () => setServerModuleDefaults,
  setToursSeen: () => setToursSeen
});
function isContentLanguage(v10) {
  return typeof v10 == "string" && CONTENT_LANGUAGES.includes(v10);
}
function getContentLanguage() {
  let row = db.select().from(schema_exports.appSettings).where(eq(schema_exports.appSettings.key, CONTENT_LANGUAGE_KEY)).get();
  return isContentLanguage(row?.value) ? row.value : "zh";
}
function setContentLanguage(lang) {
  if (!isContentLanguage(lang)) throw new Error(`Invalid content language: ${lang}`);
  return db.insert(schema_exports.appSettings).values({ key: CONTENT_LANGUAGE_KEY, value: lang, updatedAt: now() }).onConflictDoUpdate({
    target: schema_exports.appSettings.key,
    set: { value: lang, updatedAt: now() }
  }).run(), lang;
}
function sanitizeTourIds(ids2) {
  return Array.isArray(ids2) ? [...new Set(ids2.filter((v10) => typeof v10 == "string" && v10.length > 0 && v10.length <= 100))].slice(0, MAX_TOURS_SEEN) : [];
}
function getToursSeen() {
  let row = db.select().from(schema_exports.appSettings).where(eq(schema_exports.appSettings.key, TOURS_SEEN_KEY)).get();
  try {
    return sanitizeTourIds(JSON.parse(row?.value || "[]"));
  } catch {
    return [];
  }
}
function setToursSeen(ids2) {
  let clean3 = sanitizeTourIds(ids2), value = JSON.stringify(clean3);
  return db.insert(schema_exports.appSettings).values({ key: TOURS_SEEN_KEY, value, updatedAt: now() }).onConflictDoUpdate({
    target: schema_exports.appSettings.key,
    set: { value, updatedAt: now() }
  }).run(), clean3;
}
function isModuleId(v10) {
  return typeof v10 == "string" && ALL_MODULES.includes(v10);
}
function setServerModuleDefaults(ids2) {
  let clean3 = ids2.filter(isModuleId);
  if (clean3.length === 0) return;
  let value = JSON.stringify(clean3);
  db.insert(schema_exports.appSettings).values({ key: MODULE_DEFAULTS_KEY, value, updatedAt: now() }).onConflictDoUpdate({
    target: schema_exports.appSettings.key,
    set: { value, updatedAt: now() }
  }).run();
}
function getServerModuleDefaultsForRoute() {
  return getServerModuleDefaults();
}
function getServerModuleDefaults() {
  let row = db.select().from(schema_exports.appSettings).where(eq(schema_exports.appSettings.key, MODULE_DEFAULTS_KEY)).get();
  if (!row?.value) return DEFAULT_VISIBLE_MODULES;
  try {
    let v10 = JSON.parse(row.value);
    if (Array.isArray(v10) && v10.length > 0) {
      // Retired media modules (image/video/director/ecom/outfit) are never offered, whatever the server sends.
      let filtered = v10.filter(isModuleId).filter(isEnabledModule);
      if (filtered.length > 0) return filtered;
    }
  } catch {
  }
  return DEFAULT_VISIBLE_MODULES;
}
function detectModulesInUse() {
  let inUse = /* @__PURE__ */ new Set();
  try {
    let kinds = db.select({ kind: schema_exports.quickSessions.kind }).from(schema_exports.quickSessions).where(isNull(schema_exports.quickSessions.deletedAt)).all();
    for (let { kind } of kinds)
      isEnabledModule(kind) && inUse.add(kind);
    // Existing director projects / media sessions no longer turn their (retired) module back on;
    // their records stay listed in the sidebar history.
    db.select({ id: schema_exports.dramas.id }).from(schema_exports.dramas).where(isNull(schema_exports.dramas.deletedAt)).limit(1).get() && inUse.add("drama");
  } catch {
  }
  return inUse;
}
function getModuleVisibility() {
  let row = db.select().from(schema_exports.appSettings).where(eq(schema_exports.appSettings.key, MODULE_VISIBILITY_KEY)).get(), base7;
  if (!row?.value)
    base7 = [...getServerModuleDefaults()];
  else
    try {
      let v10 = JSON.parse(row.value);
      base7 = Array.isArray(v10) && v10.length > 0 ? v10.filter(isModuleId) : [...getServerModuleDefaults()];
    } catch {
      base7 = [...getServerModuleDefaults()];
    }
  let inUse = detectModulesInUse(), visible = (inUse.size === 0 ? base7 : [.../* @__PURE__ */ new Set([...base7, ...inUse])]).filter(isEnabledModule);
  // An old preference that only listed retired modules falls back to the text defaults.
  return visible.length > 0 ? visible : [...DEFAULT_VISIBLE_MODULES];
}
function setModuleVisibility(visible) {
  let clean3 = [...new Set(visible.filter(isModuleId))], value = JSON.stringify(clean3);
  return db.insert(schema_exports.appSettings).values({ key: MODULE_VISIBILITY_KEY, value, updatedAt: now() }).onConflictDoUpdate({
    target: schema_exports.appSettings.key,
    set: { value, updatedAt: now() }
  }).run(), clean3.filter(isEnabledModule);
}
let CONTENT_LANGUAGES, CONTENT_LANGUAGE_KEY, TOURS_SEEN_KEY, MAX_TOURS_SEEN, ALL_MODULES, DEFAULT_VISIBLE_MODULES, MODULE_VISIBILITY_KEY, MODULE_DEFAULTS_KEY;



    CONTENT_LANGUAGES = ["zh", "en"], CONTENT_LANGUAGE_KEY = "content_language";
    TOURS_SEEN_KEY = "tours_seen", MAX_TOURS_SEEN = 64;
    ALL_MODULES = ["chat", "image", "video", "drama", "director", "ecom", "outfit"], DEFAULT_VISIBLE_MODULES = [...ENABLED_MODULES], MODULE_VISIBILITY_KEY = "module_visibility", MODULE_DEFAULTS_KEY = "module_defaults_server";

export { ALL_MODULES, CONTENT_LANGUAGES, CONTENT_LANGUAGE_KEY, DEFAULT_VISIBLE_MODULES, MAX_TOURS_SEEN, MODULE_DEFAULTS_KEY, MODULE_VISIBILITY_KEY, TOURS_SEEN_KEY, app_settings_exports, detectModulesInUse, getContentLanguage, getModuleVisibility, getServerModuleDefaults, getServerModuleDefaultsForRoute, getToursSeen, isContentLanguage, isModuleId, sanitizeTourIds, setContentLanguage, setModuleVisibility, setServerModuleDefaults, setToursSeen };
