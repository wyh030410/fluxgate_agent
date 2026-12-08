// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { hostSecret } from "../../host-secrets";

import { createCipheriv as createCipheriv2, createDecipheriv as createDecipheriv2, hkdfSync, randomBytes as randomBytes5 } from "node:crypto";
function envSecretKeyProvider(env2 = process.env) {
  return () => {
    let hex3 = hostSecret("FLUXGATE_STUDIO_SECRET_KEY", env2)?.trim();
    return !hex3 || !/^[0-9a-fA-F]{64}$/.test(hex3) ? null : Buffer.from(hex3, "hex");
  };
}
function derivePurposeKey(master, purpose) {
  return Buffer.from(hkdfSync("sha256", master, Buffer.from(HKDF_SALT), Buffer.from(purpose), 32));
}
function sealSecret(plaintext, key, aad) {
  let iv2 = randomBytes5(12), cipher = createCipheriv2("aes-256-gcm", key, iv2);
  cipher.setAAD(Buffer.from(aad, "utf8"));
  let enc = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  return [SEAL_VERSION, iv2.toString("base64"), cipher.getAuthTag().toString("base64"), enc.toString("base64")].join(":");
}
function openSecret(sealed, key, aad) {
  try {
    let parts = sealed.split(":");
    if (parts.length !== 4 || parts[0] !== SEAL_VERSION) return null;
    let iv2 = Buffer.from(parts[1], "base64"), tag = Buffer.from(parts[2], "base64");
    if (iv2.length !== 12 || tag.length !== 16) return null;
    let decipher = createDecipheriv2("aes-256-gcm", key, iv2, { authTagLength: 16 });
    return decipher.setAAD(Buffer.from(aad, "utf8")), decipher.setAuthTag(tag), Buffer.concat([decipher.update(Buffer.from(parts[3], "base64")), decipher.final()]).toString("utf8");
  } catch {
    return null;
  }
}
let SEAL_VERSION, HKDF_SALT;

    SEAL_VERSION = "wb1", HKDF_SALT = "fluxgate-workbench-credentials";

export { HKDF_SALT, SEAL_VERSION, derivePurposeKey, envSecretKeyProvider, openSecret, sealSecret };
