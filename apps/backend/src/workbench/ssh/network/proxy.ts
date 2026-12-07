// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import fs84 from "node:fs";
async function validateCaFile(filePath) {
  let stat3;
  try {
    stat3 = await fs84.promises.stat(filePath);
  } catch {
    return { ok: !1, reason: "not_found" };
  }
  if (stat3.size > CA_MAX_BYTES) return { ok: !1, reason: "too_large" };
  let header5;
  try {
    let fh2 = await fs84.promises.open(filePath, "r");
    try {
      header5 = Buffer.alloc(32), await fh2.read(header5, 0, 32, 0);
    } finally {
      await fh2.close();
    }
  } catch {
    return { ok: !1, reason: "read_error" };
  }
  return header5.toString("ascii", 0, 11) === "-----BEGIN " ? { ok: !0 } : header5[0] === 48 && (header5[1] === 130 || header5[1] === 129) ? { ok: !0 } : { ok: !1, reason: "not_pem_or_der" };
}
function validateProxyUrl(url2) {
  if (!url2) return { ok: !1, reason: "empty" };
  let parsed;
  try {
    parsed = new URL(url2);
  } catch {
    return { ok: !1, reason: "invalid_url" };
  }
  return parsed.protocol !== "http:" && parsed.protocol !== "https:" ? { ok: !1, reason: "unsupported_scheme" } : parsed.hostname ? { ok: !0 } : { ok: !1, reason: "missing_host" };
}
let CA_MAX_BYTES;

    CA_MAX_BYTES = 1 * 1024 * 1024;

export { CA_MAX_BYTES, validateCaFile, validateProxyUrl };
