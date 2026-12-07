// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { WorkbenchError } from "../../workbench/errors";

function errorResponse(c10, err) {
  return err instanceof WorkbenchError ? c10.json({ ok: !1, error: err.toBody() }, err.http) : (console.error("[workbench] route failed", err), c10.json({ ok: !1, error: { code: "INTERNAL", message: "internal error", detail: null, retryable: !0, hint: null } }, 500));
}

export { errorResponse };
