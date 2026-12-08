// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { createCipheriv as createCipheriv3, createDecipheriv as createDecipheriv3, createHmac, randomBytes as randomBytes6, timingSafeEqual as timingSafeEqual3 } from "node:crypto";
function b64url(buf) {
  return buf.toString("base64url");
}
function randomToken(bytes = 32) {
  return b64url(randomBytes6(bytes));
}
function hmac(key, label, ...parts) {
  return b64url(createHmac("sha256", Buffer.from(key, "base64url")).update([label, ...parts].join("|"), "utf8").digest());
}
function macEquals(a, b) {
  let x2 = Buffer.from(String(a), "utf8"), y2 = Buffer.from(String(b), "utf8");
  return x2.length === y2.length && timingSafeEqual3(x2, y2);
}
function derivePairedKey(pairSecret, nonce, cnonce, clientId) {
  return hmac(pairSecret, MAC_LABELS.key, nonce, cnonce, clientId);
}
function deriveSessionKey(key, nonce, cnonce, clientId) {
  return hmac(key, MAC_LABELS.session, nonce, cnonce, clientId);
}
function revocationKey(key) {
  return hmac(key, MAC_LABELS.revoked);
}
function frameIv(dir, seq) {
  let iv2 = Buffer.alloc(12);
  return iv2[0] = dir === "b2e" ? 1 : 2, iv2.writeUInt32BE(Math.floor(seq / 4294967296), 4), iv2.writeUInt32BE(seq >>> 0, 8), iv2;
}
function frameAad(dir, seq) {
  return Buffer.from(`${MAC_LABELS.frame}|${dir}|${seq}`, "utf8");
}
function sealFrame(sessionKey, dir, seq, text9) {
  if (!Number.isSafeInteger(seq) || seq < 1) throw new Error("bad frame sequence");
  let cipher = createCipheriv3("aes-256-gcm", Buffer.from(sessionKey, "base64url"), frameIv(dir, seq), { authTagLength: 16 });
  return cipher.setAAD(frameAad(dir, seq)), b64url(Buffer.concat([cipher.update(text9, "utf8"), cipher.final(), cipher.getAuthTag()]));
}
function openFrame(sessionKey, dir, seq, ct) {
  if (typeof ct != "string" || !Number.isSafeInteger(seq) || seq < 1) return null;
  try {
    let key = Buffer.from(sessionKey, "base64url"), raw2 = Buffer.from(ct, "base64url");
    if (key.length !== 32 || raw2.length < 16) return null;
    let decipher = createDecipheriv3("aes-256-gcm", key, frameIv(dir, seq), { authTagLength: 16 });
    return decipher.setAAD(frameAad(dir, seq)), decipher.setAuthTag(raw2.subarray(raw2.length - 16)), Buffer.concat([decipher.update(raw2.subarray(0, raw2.length - 16)), decipher.final()]).toString("utf8");
  } catch {
    return null;
  }
}
function formatPairingCode(port3, offerId, secret) {
  return `twb1.${port3}.${offerId}.${secret}`;
}
function isB64urlToken(value, minLen = 16, maxLen = 128) {
  return typeof value == "string" && value.length >= minLen && value.length <= maxLen && /^[A-Za-z0-9_-]+$/.test(value);
}
let BRIDGE_PATH, BRIDGE_PORTS, DEV_EXTENSION_ID, KNOWN_EXTENSION_IDS, MAC_LABELS, BRIDGE_ACTIONS;

    BRIDGE_PATH = "/fluxgate-workbench/extension/v1", BRIDGE_PORTS = [47830, 47831, 47832, 47833, 47834, 47835, 47836, 47837], DEV_EXTENSION_ID = "lnceplghbmmlaalmmoakggiahfcaalol", KNOWN_EXTENSION_IDS = [DEV_EXTENSION_ID], MAC_LABELS = {
      auth: "fluxgate-wb-ext/v1/auth",
      pair: "fluxgate-wb-ext/v1/pair",
      key: "fluxgate-wb-ext/v1/key",
      welcome: "fluxgate-wb-ext/v1/welcome",
      session: "fluxgate-wb-ext/v1/session",
      frame: "fluxgate-wb-ext/v1/frame",
      revoked: "fluxgate-wb-ext/v1/revoked",
      denied: "fluxgate-wb-ext/v1/denied"
    }, BRIDGE_ACTIONS = ["list_tabs", "read_page", "navigate", "click", "fill"];

export { BRIDGE_ACTIONS, BRIDGE_PATH, BRIDGE_PORTS, DEV_EXTENSION_ID, KNOWN_EXTENSION_IDS, MAC_LABELS, b64url, derivePairedKey, deriveSessionKey, formatPairingCode, frameAad, frameIv, hmac, isB64urlToken, macEquals, openFrame, randomToken, revocationKey, sealFrame };
