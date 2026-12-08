// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { agentErrorResponse, currentAgentLanguage } from "../agents/runners";
import { db } from "../db/index";
import { schema_exports } from "../db/schema";
import { body } from "./assistant";
import { ensureBaselineVersion, targetKey } from "../services/copilot/targets";
import { EpisodeLockedError, isEpisodeLocked } from "../services/episode-lock";
import { markEpisodePlansStale } from "../services/storyboard-plan";
import { episodeContentHash, isScriptStale } from "../services/text-context";
import { badRequest, notFound, now, success } from "../utils/response";
import { status } from "../workbench/computer-use/system";
import { Hono } from "hono";
import { eq } from "drizzle-orm";
import { bodyLimit } from "hono/body-limit";

/* ---- */
var app21 = new Hono(), MAX_SCRIPT_BYTES2 = 1024 * 1024, SCRIPT_EXTENSIONS = /* @__PURE__ */ new Set([".txt", ".md", ".markdown"]), tr9 = (zh2, en) => currentAgentLanguage() === "en" ? en : zh2;
function intParam3(c10) {
  let n = Number(c10.req.param("id"));
  return Number.isInteger(n) && n > 0 ? n : null;
}
function liveEpisode2(id) {
  let ep2 = db.select().from(schema_exports.episodes).where(eq(schema_exports.episodes.id, id)).get();
  return ep2 && !ep2.deletedAt ? ep2 : null;
}
function scriptView(ep2) {
  return {
    episode_id: ep2.id,
    drama_id: ep2.dramaId,
    locked: isEpisodeLocked(ep2),
    has_source: !!ep2.content?.trim(),
    script_content: ep2.scriptContent || "",
    script_source: ep2.scriptSource,
    script_stale: isScriptStale(ep2),
    storyboard_source: ep2.storyboardSource
  };
}
function lockedResponse(c10, ep2) {
  let { status: status2, body: body6 } = agentErrorResponse(new EpisodeLockedError(ep2.id, ep2.episodeNumber));
  return c10.json(body6, status2);
}
function normalizeScript(text9) {
  return text9.replace(/^﻿/, "");
}
function sameScript(ep2, text9) {
  return (ep2.scriptContent || "") === normalizeScript(text9);
}
function saveUserScript(ep2, text9, opts = {}) {
  let content = normalizeScript(text9);
  if (sameScript(ep2, content)) return scriptView(ep2);
  let empty = !content.trim();
  return db.transaction(() => {
    opts.keepVersion && ep2.scriptContent?.trim() && keepScriptVersion(ep2, opts.keepVersion), db.update(schema_exports.episodes).set({
      scriptContent: empty ? "" : content,
      scriptSource: empty ? null : "user",
      scriptBasisHash: empty ? null : episodeContentHash(ep2.content),
      updatedAt: now()
    }).where(eq(schema_exports.episodes.id, ep2.id)).run(), markEpisodePlansStale([ep2.id]);
  }), scriptView(liveEpisode2(ep2.id));
}
function keepScriptVersion(ep2, summary) {
  let ref = { type: "episode_script", id: ep2.id };
  ensureBaselineVersion({
    ref,
    key: targetKey(ref),
    label: `\u7B2C ${ep2.episodeNumber} \u96C6\u5267\u672C`,
    dramaId: ep2.dramaId,
    episodeId: ep2.id,
    content: ep2.scriptContent || ""
  }, { source: "manual_checkpoint", summary });
}
app21.get("/:id/script", (c10) => {
  let id = intParam3(c10);
  if (!id) return badRequest(c10, "\u65E0\u6548\u7684\u5267\u96C6 ID");
  let ep2 = liveEpisode2(id);
  return ep2 ? success(c10, scriptView(ep2)) : notFound(c10, tr9("\u5267\u96C6\u4E0D\u5B58\u5728", "Episode not found"));
});
app21.put("/:id/script", bodyLimit({ maxSize: MAX_SCRIPT_BYTES2 * 2, onError: (c10) => badRequest(c10, tr9("\u5267\u672C\u4E0D\u80FD\u8D85\u8FC7 1 MB", "The script must not exceed 1 MB")) }), async (c10) => {
  let id = intParam3(c10);
  if (!id) return badRequest(c10, "\u65E0\u6548\u7684\u5267\u96C6 ID");
  let body6 = await c10.req.json().catch(() => null);
  if (!body6 || typeof body6.script_content != "string") return badRequest(c10, tr9("script_content \u5FC5\u987B\u662F\u5B57\u7B26\u4E32", "script_content must be a string"));
  if (Buffer.byteLength(body6.script_content, "utf8") > MAX_SCRIPT_BYTES2)
    return c10.json({ code: 400, message: tr9("\u5267\u672C\u4E0D\u80FD\u8D85\u8FC7 1 MB", "The script must not exceed 1 MB"), reason: "script_too_large" }, 400);
  let ep2 = liveEpisode2(id);
  return ep2 ? sameScript(ep2, body6.script_content) ? success(c10, scriptView(ep2)) : isEpisodeLocked(ep2) ? lockedResponse(c10, ep2) : success(c10, saveUserScript(ep2, body6.script_content, { keepVersion: body6.keep_version === !0 ? "\u624B\u52A8\u66FF\u6362\u524D\u7684\u5267\u672C" : void 0 })) : notFound(c10, tr9("\u5267\u96C6\u4E0D\u5B58\u5728", "Episode not found"));
});
app21.post("/:id/script/upload", bodyLimit({ maxSize: MAX_SCRIPT_BYTES2 + 64 * 1024, onError: (c10) => c10.json({ code: 400, message: tr9("\u6587\u4EF6\u4E0D\u80FD\u8D85\u8FC7 1 MB", "The file must not exceed 1 MB"), reason: "file_too_large" }, 400) }), async (c10) => {
  let id = intParam3(c10);
  if (!id) return badRequest(c10, "\u65E0\u6548\u7684\u5267\u96C6 ID");
  if (!liveEpisode2(id)) return notFound(c10, tr9("\u5267\u96C6\u4E0D\u5B58\u5728", "Episode not found"));
  let file4 = (await c10.req.parseBody().catch(() => ({}))).file;
  if (!(file4 instanceof File)) return c10.json({ code: 400, message: tr9("\u8BF7\u9009\u62E9\u6587\u4EF6\uFF08\u5B57\u6BB5 file\uFF09", 'Choose a file (field "file")'), reason: "no_file" }, 400);
  let dot2 = file4.name.lastIndexOf("."), ext = dot2 >= 0 ? file4.name.slice(dot2).toLowerCase() : "";
  if (!SCRIPT_EXTENSIONS.has(ext))
    return c10.json({ code: 400, message: tr9("\u53EA\u652F\u6301 .txt / .md \u6587\u672C\u6587\u4EF6", "Only .txt / .md text files are supported"), reason: "unsupported_file" }, 400);
  let bytes = new Uint8Array(await file4.arrayBuffer());
  if (bytes.byteLength > MAX_SCRIPT_BYTES2)
    return c10.json({ code: 400, message: tr9("\u6587\u4EF6\u4E0D\u80FD\u8D85\u8FC7 1 MB", "The file must not exceed 1 MB"), reason: "file_too_large" }, 400);
  let text9;
  try {
    text9 = new TextDecoder("utf-8", { fatal: !0 }).decode(bytes);
  } catch {
    return c10.json({ code: 400, message: tr9("\u6587\u4EF6\u4E0D\u662F UTF-8 \u7F16\u7801\uFF0C\u8BF7\u53E6\u5B58\u4E3A UTF-8 \u540E\u518D\u4E0A\u4F20", "The file is not UTF-8 encoded; save it as UTF-8 and upload again"), reason: "invalid_encoding" }, 400);
  }
  if (!text9.replace(/^﻿/, "").trim()) return c10.json({ code: 400, message: tr9("\u6587\u4EF6\u5185\u5BB9\u4E3A\u7A7A", "The file is empty"), reason: "empty_file" }, 400);
  let normalized = text9.replace(/\r\n?/g, `
`), current = liveEpisode2(id);
  return current ? sameScript(current, normalized) ? success(c10, scriptView(current)) : isEpisodeLocked(current) ? lockedResponse(c10, current) : success(c10, saveUserScript(current, normalized, { keepVersion: "\u4E0A\u4F20\u6587\u4EF6\u524D\u7684\u5267\u672C" })) : notFound(c10, tr9("\u5267\u96C6\u4E0D\u5B58\u5728", "Episode not found"));
});
var episodeText_default = app21;

export { MAX_SCRIPT_BYTES2, SCRIPT_EXTENSIONS, app21, episodeText_default, intParam3, keepScriptVersion, liveEpisode2, lockedResponse, normalizeScript, sameScript, saveUserScript, scriptView, tr9 };
