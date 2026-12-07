// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { randomBytes, createCipheriv, createDecipheriv } from "node:crypto";
function encryptAes256Gcm(plaintext, key) {
  let iv2 = randomBytes(12), cipher = createCipheriv("aes-256-gcm", key, iv2), enc = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  return `${iv2.toString("base64")}:${cipher.getAuthTag().toString("base64")}:${enc.toString("base64")}`;
}
function decryptAes256Gcm(ciphertext, key) {
  try {
    let parts = ciphertext.split(":");
    if (parts.length !== 3) return null;
    let iv2 = Buffer.from(parts[0], "base64"), tag = Buffer.from(parts[1], "base64");
    if (iv2.length !== 12 || tag.length !== 16) return null;
    let decipher = createDecipheriv("aes-256-gcm", key, iv2, { authTagLength: 16 });
    return decipher.setAuthTag(tag), Buffer.concat([decipher.update(Buffer.from(parts[2], "base64")), decipher.final()]).toString("utf8");
  } catch {
    return null;
  }
}

export { decryptAes256Gcm, encryptAes256Gcm };
