// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { WORKBENCH_ERRORS, makeErrorBody } from "./contracts/errors";

function toErrorBody(err) {
  if (err instanceof WorkbenchError) return err.toBody();
  let message = err instanceof Error ? err.message : String(err);
  return makeErrorBody("INTERNAL", "internal error", { detail: redactSecrets(message).slice(0, 500) });
}
function redactSecrets(text9) {
  let out2 = text9;
  for (let re6 of SECRET_PATTERNS)
    out2 = out2.replace(re6, (match2, prefix) => typeof prefix == "string" && match2.startsWith(prefix) ? `${prefix}***` : "***");
  return out2;
}
let WorkbenchError: any, TOKEN_PATTERNS, SECRET_PATTERNS;

    WorkbenchError = class extends Error {
      code;
      detail;
      hint;
      /** C4: field-level validation errors (WorkbenchErrorBody.fields). */
      fields;
      constructor(code, message, extra = {}) {
        super(message, extra.cause === void 0 ? void 0 : { cause: extra.cause }), this.name = "WorkbenchError", this.code = code, this.detail = extra.detail ?? null, this.hint = extra.hint ?? null, this.fields = extra.fields ?? null;
      }
      get http() {
        return WORKBENCH_ERRORS[this.code].http;
      }
      toBody() {
        return makeErrorBody(this.code, this.message, { detail: this.detail, hint: this.hint, fields: this.fields });
      }
    };
    TOKEN_PATTERNS = [
      /wblp_[A-Za-z0-9_-]{20,}/g,
      /sk-ant-[A-Za-z0-9_-]{20,}/g,
      /eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]+/g,
      /gh[pousr]_[A-Za-z0-9]{20,}/g,
      /github_pat_[A-Za-z0-9_]{20,}/g
    ], SECRET_PATTERNS = [
      ...TOKEN_PATTERNS.map((re6) => new RegExp(re6.source, re6.flags)),
      /sk-ant-[A-Za-z0-9_-]{6,}/g,
      /sk-[A-Za-z0-9_-]{16,}/g,
      /(Bearer\s+)[A-Za-z0-9._~+/=-]{8,}/gi,
      /((?:x-api-key|authorization|api[_-]?key|token|secret|password)["']?\s*[:=]\s*["']?)[^\s"',;]{6,}/gi
    ];

export { SECRET_PATTERNS, TOKEN_PATTERNS, WorkbenchError, redactSecrets, toErrorBody };
