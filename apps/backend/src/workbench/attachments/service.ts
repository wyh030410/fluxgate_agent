// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { ATTACHMENT_MAX_BYTES, ATTACHMENT_NAME_MAX } from "../contracts/attachments";
import { isUuid } from "../contracts/common";
import { WorkbenchError } from "../errors";
import { info } from "../ssh/errors";
import { officeMime, officeText } from "./office-text";

import { randomUUID as randomUUID17 } from "node:crypto";
import syncFs, { promises as fs43 } from "node:fs";
import path56 from "node:path";
import * as mammoth_module from "mammoth";
function safeName(input2) {
  let name40 = path56.basename(input2.replace(/\\/g, "/")).replace(/[\0-\x1f]/g, "").trim() || "attachment";
  if (name40.length <= ATTACHMENT_NAME_MAX) return name40;
  let ext = path56.extname(name40).slice(0, 32);
  return `${name40.slice(0, ATTACHMENT_NAME_MAX - ext.length)}${ext}`;
}
/**
 * The bytes of a text file as UTF-8. Excel and Notepad on a Chinese Windows save GB18030 (GBK) or UTF-16 with its mark.
 * null: this is not text.
 */
function asUtf8(data) {
  let utf16 = data[0] === 255 && data[1] === 254 ? "utf-16le" : data[0] === 254 && data[1] === 255 ? "utf-16be" : null, text;
  if (!utf16) {
    if (data.subarray(0, 8192).includes(0)) return null;
    try {
      new TextDecoder("utf-8", { fatal: !0 }).decode(data);
      return data;
    } catch {
    }
    // Mostly good UTF-8 with a broken place (a log that was cut off): as GB18030 it would become other characters.
    let loose = data.toString("utf8");
    if ((loose.match(/[\u0800-\ufffc]/g)?.length ?? 0) > (loose.match(/\ufffd/g)?.length ?? 0)) throw new WorkbenchError("ATTACHMENT_CORRUPT", "text is broken UTF-8");
  }
  try {
    text = new TextDecoder(utf16 ?? "gb18030", { fatal: !0 }).decode(data).replace(/^\uFEFF/, "");
  } catch {
    throw new WorkbenchError("ATTACHMENT_CORRUPT", "text is in no known encoding");
  }
  // Many other bytes can be read as GB18030 too, but not as text a person wrote.
  if (text.includes("\0") || (text.match(/[\x01-\x08\x0b\x0c\x0e-\x1f\x7f-\x9f]/g)?.length ?? 0) > text.length / 100) throw new WorkbenchError("ATTACHMENT_CORRUPT", "text is in no known encoding");
  return Buffer.from(text, "utf8");
}
/** `data` in the answer: what is stored instead of the bytes that came. */
function detect(data, name40) {
  if (data.length === 0) throw new WorkbenchError("ATTACHMENT_CORRUPT", "attachment is empty");
  if (data.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) return { kind: "image", mimeType: "image/png" };
  if (data[0] === 255 && data[1] === 216 && data[2] === 255) return { kind: "image", mimeType: "image/jpeg" };
  if (data.subarray(0, 6).toString("ascii").match(/^GIF8[79]a$/)) return { kind: "image", mimeType: "image/gif" };
  if (data.subarray(0, 4).toString("ascii") === "RIFF" && data.subarray(8, 12).toString("ascii") === "WEBP") return { kind: "image", mimeType: "image/webp" };
  if (data.subarray(0, 5).toString("ascii") === "%PDF-") return { kind: "pdf", mimeType: "application/pdf" };
  if (name40.toLowerCase().endsWith(".docx")) {
    if (data.subarray(0, 2).toString("hex") !== "504b") throw new WorkbenchError("ATTACHMENT_CORRUPT", "document is not a valid DOCX file");
    return { kind: "document", mimeType: DOCX_MIME };
  }
  if (officeMime(name40)) {
    if (data.subarray(0, 4).toString("hex") !== "504b0304") throw new WorkbenchError("ATTACHMENT_CORRUPT", "document is not a valid Office file");
    return { kind: "document", mimeType: officeMime(name40) };
  }
  if (/\.pdf$/i.test(name40) && data.subarray(0, 5).toString("ascii") !== "%PDF-") throw new WorkbenchError("ATTACHMENT_CORRUPT", "PDF signature is invalid");
  if (TEXT_EXT.test(name40)) {
    let text = asUtf8(data);
    if (text) return { kind: "text", mimeType: "text/plain", data: text };
  }
  // Logs, dot files and source files without a known ending: whatever is readable text goes along as text.
  if (!data.includes(0)) {
    try {
      new TextDecoder("utf-8", { fatal: !0 }).decode(data);
      return { kind: "text", mimeType: "text/plain" };
    } catch {
    }
  }
  return { kind: "other", mimeType: "application/octet-stream" };
}
let import_mammoth, WorkbenchAttachmentService, DOCX_MIME, ALLOWED_IMAGE_READ_MIMES, TEXT_EXT;

    import_mammoth = mammoth_module;



    WorkbenchAttachmentService = class {
      records = /* @__PURE__ */ new Map();
      storageDir;
      sessionBelongsToAccount;
      maxBytes;
      constructor(options4) {
        this.storageDir = path56.resolve(options4.storageDir), this.sessionBelongsToAccount = options4.sessionBelongsToAccount, this.maxBytes = Math.min(options4.maxBytes ?? ATTACHMENT_MAX_BYTES, ATTACHMENT_MAX_BYTES);
      }
      async upload(accountId, file4, sessionId2 = null) {
        if (sessionId2 && !this.sessionBelongsToAccount(accountId, sessionId2)) throw new WorkbenchError("SESSION_NOT_FOUND", "session does not belong to this account");
        if (!file4.name.trim()) throw new WorkbenchError("INVALID_COMMAND", "attachment name is required");
        if (file4.data.length > this.maxBytes) throw new WorkbenchError("ATTACHMENT_TOO_LARGE", "attachment exceeds the configured size limit");
        let detected = detect(file4.data, file4.name);
        // Said at once, not after the message was sent: these files cannot go to the model.
        if (detected.kind === "other") throw new WorkbenchError("ATTACHMENT_UNSUPPORTED", "attachment type cannot be sent to the model", { hint: "unsupported_type" });
        let data = detected.data ?? file4.data;
        if (data.length > this.maxBytes) throw new WorkbenchError("ATTACHMENT_TOO_LARGE", "attachment exceeds the configured size limit");
        // Read once now, so that a broken file is refused here and not after the message was sent.
        if (detected.kind === "document" && officeMime(file4.name)) await officeText(data, file4.name);
        let id = randomUUID17(), name40 = safeName(file4.name), info2 = { attachmentId: id, name: name40, mimeType: detected.mimeType, size: data.length, kind: detected.kind };
        await fs43.mkdir(path56.dirname(this.filePath(accountId, id)), { recursive: !0 });
        try {
          await fs43.writeFile(this.filePath(accountId, id), data, { flag: "wx" }), await fs43.writeFile(this.metaPath(accountId, id), JSON.stringify({ sessionId: sessionId2, info: info2 }), { flag: "wx" });
        } catch (err) {
          throw await Promise.all([
            fs43.rm(this.filePath(accountId, id), { force: !0 }),
            fs43.rm(this.metaPath(accountId, id), { force: !0 })
          ]), err;
        }
        return this.records.set(id, { accountId, sessionId: sessionId2, info: info2, data: Buffer.from(data) }), info2;
      }
      /**
       * Keep an image that a tool returned. Synchronous, so that the event that names it comes after the file.
       * `purpose` "page": the picture on the card of a website (preview-servers/page-cards.ts), for the user alone.
       */
      storeToolImage(accountId, sessionId2, data, purpose) {
        if (data.length > this.maxBytes) throw new WorkbenchError("ATTACHMENT_TOO_LARGE", "image exceeds the configured size limit");
        let detected = detect(data, "image");
        if (!ALLOWED_IMAGE_READ_MIMES.has(detected.mimeType)) throw new WorkbenchError("ATTACHMENT_UNSUPPORTED", "only png, jpeg, webp, and gif images can be read");
        let id = randomUUID17(), info2 = { attachmentId: id, name: `image.${detected.mimeType.slice(6).replace("jpeg", "jpg")}`, mimeType: detected.mimeType, size: data.length, kind: "image" }, file4 = this.filePath(accountId, id);
        syncFs.mkdirSync(path56.dirname(file4), { recursive: !0 });
        try {
          syncFs.writeFileSync(file4, data, { flag: "wx" }), syncFs.writeFileSync(this.metaPath(accountId, id), JSON.stringify({ sessionId: sessionId2, ...purpose ? { purpose } : {}, info: info2 }), { flag: "wx" });
        } catch (err) {
          throw syncFs.rmSync(file4, { force: !0 }), syncFs.rmSync(this.metaPath(accountId, id), { force: !0 }), err;
        }
        return { attachmentId: id, name: info2.name, mimeType: info2.mimeType, size: info2.size };
      }
      /** A fork shows the same pictures and keeps them when the first conversation is deleted. The old one if it is gone. */
      copyPicture(accountId, image, sessionId2) {
        if (!image?.attachmentId) return image;
        try {
          let { purpose } = JSON.parse(syncFs.readFileSync(this.metaPath(accountId, image.attachmentId), "utf8"));
          return { ...image, attachmentId: this.storeToolImage(accountId, sessionId2, syncFs.readFileSync(this.filePath(accountId, image.attachmentId)), purpose).attachmentId };
        } catch {
          return image;
        }
      }
      /**
       * These sessions are deleted: their attachments go too, and uploads without a session that they named. `uses` tells
       * which attachments the sessions that are left name (id -> session): those stay, and belong to that session now.
       */
      removeOfSessions(accountId, sessionIds, named, uses) {
        let dir = path56.dirname(this.filePath(accountId, "x")), names = [], used = null;
        try {
          names = syncFs.readdirSync(dir).filter((name40) => name40.endsWith(".json"));
        } catch {
        }
        for (let name40 of names)
          try {
            let id = name40.slice(0, -5), file4 = path56.join(dir, name40), meta3 = JSON.parse(syncFs.readFileSync(file4, "utf8"));
            if (!(meta3.sessionId ? sessionIds.includes(meta3.sessionId) : named.includes(id))) continue;
            let heir = (used ??= uses()).get(id);
            if (heir && !meta3.sessionId) continue;
            this.records.delete(id);
            if (heir) syncFs.writeFileSync(file4, JSON.stringify({ ...meta3, sessionId: heir }));
            else syncFs.rmSync(file4.replace(/\.json$/, ".bin"), { force: !0 }), syncFs.rmSync(file4, { force: !0 });
          } catch {
          }
      }
      /** Session ids that have at least one uploaded attachment for this account. */
      sessionIdsWithAttachments(accountId) {
        let out2 = /* @__PURE__ */ new Set();
        for (let item of this.records.values())
          item.accountId === accountId && item.sessionId && this.ownsBoundSession(accountId, item.sessionId) && out2.add(item.sessionId);
        let dir = path56.join(this.storageDir, Buffer.from(accountId).toString("hex"));
        try {
          for (let name40 of syncFs.readdirSync(dir))
            if (name40.endsWith(".json"))
              try {
                let parsed = JSON.parse(syncFs.readFileSync(path56.join(dir, name40), "utf8"));
                typeof parsed.sessionId == "string" && parsed.sessionId && this.ownsBoundSession(accountId, parsed.sessionId) && out2.add(parsed.sessionId);
              } catch {
              }
        } catch {
        }
        return out2;
      }
      async resolve(accountId, sessionId2, ids2) {
        let refs = [], blocks = [];
        for (let id of ids2) {
          let item = await this.getStored(accountId, id);
          if (!item || ["page", "file"].includes(item.purpose) || item.sessionId && item.sessionId !== sessionId2 || !this.ownsBoundSession(accountId, item.sessionId))
            throw new WorkbenchError("ATTACHMENT_NOT_FOUND", "attachment was not found for this account");
          let { info: info2, data } = item;
          if (refs.push(info2), info2.kind === "image") blocks.push({ type: "image", mediaType: info2.mimeType, dataBase64: data.toString("base64") });
          else if (info2.kind === "pdf") blocks.push({ type: "document", mediaType: "application/pdf", dataBase64: data.toString("base64"), name: info2.name });
          else if (info2.kind === "text") blocks.push({ type: "text", text: `
--- ${info2.name} ---
${data.toString("utf8")}` });
          else if (info2.kind === "document" && info2.mimeType === DOCX_MIME)
            try {
              let result2 = await import_mammoth.default.extractRawText({ buffer: data });
              blocks.push({ type: "text", text: `
--- ${info2.name} ---
${result2.value}` });
            } catch (err) {
              throw new WorkbenchError("ATTACHMENT_CORRUPT", "document could not be converted", { detail: err instanceof Error ? err.message : String(err) });
            }
          else if (info2.kind === "document" && officeMime(info2.name))
            blocks.push({ type: "text", text: `
--- ${info2.name} ---
${await officeText(data, info2.name)}` });
          else if (info2.kind === "other")
            throw new WorkbenchError("ATTACHMENT_UNSUPPORTED", "attachment type cannot be sent to the model", { hint: "unsupported_type" });
        }
        return { refs, blocks };
      }
      /** An unbound upload (no session yet) is the account's own; a bound one needs its session to be this account's. */
      ownsBoundSession(accountId, sessionId2) {
        if (sessionId2 == null || sessionId2 === "") return !0;
        if (typeof sessionId2 != "string") return !1;
        try {
          return !!this.sessionBelongsToAccount(accountId, sessionId2);
        } catch {
          return !1;
        }
      }
      /** Drop the cached records of an account whose files are moving to another owner (login-adoption). */
      forgetAccount(accountId) {
        for (let [id, item] of this.records) item.accountId === accountId && this.records.delete(id);
      }
      async remove(accountId, id) {
        if (!await this.getStored(accountId, id)) throw new WorkbenchError("ATTACHMENT_NOT_FOUND", "attachment was not found for this account");
        this.records.delete(id), await fs43.rm(this.filePath(accountId, id), { force: !0 }), await fs43.rm(this.metaPath(accountId, id), { force: !0 });
      }
      /**
       * OB-A7: read-only image retrieval for sent-message thumbnails and lightbox preview.
       * Accepts only strict UUIDs registered by this service, owned by `accountId`, within `maxBytes`,
       * and matching the png / jpeg / webp / gif allowlist (SVG and non-images are rejected).
       */
      async readImage(accountId, rawId) {
        if (!isUuid(rawId)) throw new WorkbenchError("INVALID_COMMAND", "invalid attachment id");
        let id = rawId, binPath = this.filePath(accountId, id), metaPath = this.metaPath(accountId, id), accountDir = path56.dirname(binPath), rel = path56.relative(accountDir, binPath);
        if (!rel || rel.startsWith("..") || path56.isAbsolute(rel))
          throw new WorkbenchError("INVALID_COMMAND", "invalid attachment path");
        let rawMeta, data;
        try {
          [rawMeta, data] = await Promise.all([fs43.readFile(metaPath, "utf8"), fs43.readFile(binPath)]);
        } catch (err) {
          throw err.code === "ENOENT" ? (this.records.delete(id), new WorkbenchError("ATTACHMENT_NOT_FOUND", "attachment was not found for this account")) : new WorkbenchError("ATTACHMENT_CORRUPT", "stored attachment could not be read");
        }
        let parsed;
        try {
          parsed = JSON.parse(rawMeta);
        } catch {
          throw new WorkbenchError("ATTACHMENT_CORRUPT", "stored attachment metadata is invalid");
        }
        if (!parsed?.info || typeof parsed.info.name != "string")
          throw new WorkbenchError("ATTACHMENT_CORRUPT", "stored attachment metadata is invalid");
        // Security follow-up item 9: the file being in this account's folder is not enough. An
        // attachment bound to a session is readable only while that session belongs to this account
        // (a copy left behind after the session moved to another account, or a guessed id, is not).
        if (!this.ownsBoundSession(accountId, parsed.sessionId)) {
          this.records.delete(id);
          throw new WorkbenchError("ATTACHMENT_NOT_FOUND", "attachment was not found for this account");
        }
        if (data.length === 0) throw new WorkbenchError("ATTACHMENT_CORRUPT", "attachment is empty");
        if (data.length > this.maxBytes) throw new WorkbenchError("ATTACHMENT_TOO_LARGE", "attachment exceeds the configured size limit");
        if (parsed.info.kind !== "image" || !ALLOWED_IMAGE_READ_MIMES.has(parsed.info.mimeType))
          throw new WorkbenchError("ATTACHMENT_UNSUPPORTED", "only png, jpeg, webp, and gif images can be read");
        let detected = detect(data, parsed.info.name);
        if (detected.kind !== "image" || !ALLOWED_IMAGE_READ_MIMES.has(detected.mimeType))
          throw new WorkbenchError("ATTACHMENT_UNSUPPORTED", "only png, jpeg, webp, and gif images can be read");
        return { data, mimeType: detected.mimeType, name: parsed.info.name };
      }
      async getStored(accountId, id) {
        let cached3 = this.records.get(id);
        if (cached3?.accountId === accountId) return cached3;
        try {
          let [raw2, data] = await Promise.all([fs43.readFile(this.metaPath(accountId, id), "utf8"), fs43.readFile(this.filePath(accountId, id))]), parsed = JSON.parse(raw2), stored = { accountId, sessionId: parsed.sessionId, purpose: parsed.purpose, info: parsed.info, data };
          return this.records.set(id, stored), stored;
        } catch (err) {
          if (err.code === "ENOENT") return null;
          throw new WorkbenchError("ATTACHMENT_CORRUPT", "stored attachment metadata is invalid");
        }
      }
      filePath(accountId, id) {
        let accountKey = Buffer.from(accountId).toString("hex");
        return path56.join(this.storageDir, accountKey, `${id}.bin`);
      }
      metaPath(accountId, id) {
        return this.filePath(accountId, id).replace(/\.bin$/, ".json");
      }
    }, DOCX_MIME = "application/vnd.openxmlformats-officedocument.wordprocessingml.document", ALLOWED_IMAGE_READ_MIMES = /* @__PURE__ */ new Set(["image/png", "image/jpeg", "image/webp", "image/gif"]), TEXT_EXT = /\.(txt|md|markdown|csv|json|ya?ml|xml|html?|css|js|jsx|ts|tsx|py|rs|go|java|c|cc|cpp|h|hpp|sh|ps1|sql|toml|ini)$/i;

export { ALLOWED_IMAGE_READ_MIMES, DOCX_MIME, TEXT_EXT, WorkbenchAttachmentService, detect, import_mammoth, safeName };
