// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { sign as cryptoSign, verify as cryptoVerify } from "node:crypto";
import { z as external_exports } from "zod";
function parseCatalogVersion(v10) {
  if (typeof v10 != "string") return null;
  let m = VERSION_RE.exec(v10);
  if (!m) return null;
  let year = Number(m[1]), month = Number(m[2]), day = Number(m[3]), patch = m[4] === void 0 ? 0 : Number(m[4]);
  return month < 1 || month > 12 || day < 1 || day > 31 ? null : [year, month, day, patch];
}
function isValidCatalogVersion(v10) {
  return parseCatalogVersion(v10) !== null;
}
function compareVersions(a, b) {
  let pa2 = parseCatalogVersion(a), pb2 = parseCatalogVersion(b);
  if (!pa2 || !pb2) throw new Error(`\u65E0\u6548\u7684\u76EE\u5F55\u7248\u672C\u53F7\uFF1A${pa2 ? b : a}`);
  for (let i = 0; i < pa2.length; i++)
    if (pa2[i] !== pb2[i]) return pa2[i] > pb2[i] ? 1 : -1;
  return 0;
}
function parseCatalogObject(input2) {
  let result2 = CatalogSchema.safeParse(input2);
  return result2.success ? { catalog: result2.data, error: null } : { catalog: null, error: result2.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ") };
}
function canonicalJson(value) {
  if (value === null) return "null";
  if (typeof value == "number") {
    if (!Number.isFinite(value)) throw new Error("\u89C4\u8303\u5316 JSON \u4E0D\u652F\u6301 NaN / Infinity");
    return JSON.stringify(value);
  }
  if (typeof value == "string" || typeof value == "boolean") return JSON.stringify(value);
  if (Array.isArray(value))
    return `[${value.map((v10) => v10 === void 0 || typeof v10 == "function" ? "null" : canonicalJson(v10)).join(",")}]`;
  if (typeof value == "object") {
    let obj2 = value, parts = [];
    for (let key of Object.keys(obj2).sort()) {
      let v10 = obj2[key];
      v10 === void 0 || typeof v10 == "function" || parts.push(`${JSON.stringify(key)}:${canonicalJson(v10)}`);
    }
    return `{${parts.join(",")}}`;
  }
  throw new Error(`\u89C4\u8303\u5316 JSON \u4E0D\u652F\u6301\u7684\u7C7B\u578B\uFF1A${typeof value}`);
}
function catalogSigningPayload(catalog) {
  return canonicalJson({ schema: catalog.schema, version: catalog.version, styles: catalog.styles });
}
function signCatalog(input2, privateKeyBase64) {
  let { catalog, error: error48 } = parseCatalogObject(input2);
  if (!catalog) throw new Error(`\u76EE\u5F55\u7ED3\u6784\u6821\u9A8C\u5931\u8D25\uFF1A${error48}`);
  let key = Buffer.from(privateKeyBase64, "base64");
  return cryptoSign(null, Buffer.from(catalogSigningPayload(catalog), "utf8"), { key, format: "der", type: "pkcs8" }).toString("base64");
}
function verifyCatalogSignature(input2, pubkeyBase64) {
  let { catalog, error: error48 } = parseCatalogObject(input2);
  if (!catalog) return { ok: !1, reason: `\u76EE\u5F55\u7ED3\u6784\u6821\u9A8C\u5931\u8D25\uFF1A${error48}` };
  if (!catalog.signature) return { ok: !1, reason: "\u76EE\u5F55\u672A\u5305\u542B signature \u5B57\u6BB5" };
  let sigBuf = Buffer.from(catalog.signature, "base64"), keyBuf = Buffer.from(pubkeyBase64, "base64");
  if (sigBuf.length !== 64) return { ok: !1, reason: "\u7B7E\u540D\u957F\u5EA6\u4E0D\u5BF9\uFF08\u5E94\u4E3A 64 \u5B57\u8282\u7684 Ed25519 \u7B7E\u540D\uFF09" };
  try {
    let payload = Buffer.from(catalogSigningPayload(catalog), "utf8");
    return cryptoVerify(null, payload, { key: keyBuf, format: "der", type: "spki" }, sigBuf) ? { ok: !0 } : { ok: !1, reason: "\u7B7E\u540D\u9A8C\u8BC1\u5931\u8D25" };
  } catch (e10) {
    return { ok: !1, reason: `\u7B7E\u540D\u6821\u9A8C\u5F02\u5E38\uFF1A${e10?.message}` };
  }
}
let VERSION_RE, HeatSchema, StyleEntrySchema, CatalogSchema;

    VERSION_RE = /^(\d{4})\.(\d{1,2})\.(\d{1,2})(?:\.(\d{1,4}))?$/;
    HeatSchema = external_exports.object({
      score: external_exports.number().int().min(0).max(100),
      level: external_exports.enum(["hot", "rising", "steady", "niche"]),
      note: external_exports.string().optional(),
      source: external_exports.string().default("editorial"),
      updated_at: external_exports.string().optional()
    }), StyleEntrySchema = external_exports.object({
      value: external_exports.string().min(1),
      name: external_exports.string().min(1),
      prompt: external_exports.string().min(1),
      description: external_exports.string().optional(),
      sort_order: external_exports.number().int().optional().default(0),
      tags: external_exports.array(external_exports.string()).optional().default([]),
      heat: HeatSchema.optional(),
      /** 目录作者可用 active:false 表示该风格在下次同步后应被隐藏（相当于从目录移除） */
      active: external_exports.boolean().optional()
    }), CatalogSchema = external_exports.object({
      schema: external_exports.literal(1),
      version: external_exports.string().refine(isValidCatalogVersion, { message: "\u7248\u672C\u53F7\u683C\u5F0F\u5E94\u4E3A YYYY.M.D \u6216 YYYY.M.D.N" }),
      updated_at: external_exports.string().optional(),
      styles: external_exports.array(StyleEntrySchema),
      /** Ed25519 签名：Base64，签名内容见文件头说明 */
      signature: external_exports.string().optional()
    });

export { CatalogSchema, HeatSchema, StyleEntrySchema, VERSION_RE, canonicalJson, catalogSigningPayload, compareVersions, isValidCatalogVersion, parseCatalogObject, parseCatalogVersion, signCatalog, verifyCatalogSignature };
