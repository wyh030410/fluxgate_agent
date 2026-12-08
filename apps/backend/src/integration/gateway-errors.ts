// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
function isStudioServiceError(err) {
  return err instanceof StudioServiceError || !!err && typeof err == "object" && err.name === "StudioServiceError" && typeof err.status == "number" && typeof err.reason == "string";
}
function parseRetryAfterHeader(headers) {
  if (!headers) return;
  let raw2;
  if (typeof headers.get == "function")
    raw2 = headers.get("retry-after") ?? void 0;
  else {
    let rec = headers, val = rec["retry-after"] ?? rec["Retry-After"];
    raw2 = Array.isArray(val) ? val[0] : val;
  }
  if (!raw2) return;
  let sec = Number.parseInt(String(raw2).trim(), 10);
  return Number.isFinite(sec) && sec > 0 ? sec : void 0;
}
function tryParseJson(rawBody) {
  if (!rawBody) return null;
  if (typeof rawBody == "object") return rawBody;
  if (typeof rawBody != "string") return null;
  let trimmed = rawBody.trim();
  if (!trimmed) return null;
  try {
    let parsed = JSON.parse(trimmed);
    return parsed && typeof parsed == "object" ? parsed : null;
  } catch {
    let braceIdx = trimmed.indexOf("{");
    if (braceIdx >= 0)
      try {
        let sub = JSON.parse(trimmed.slice(braceIdx));
        return sub && typeof sub == "object" ? sub : null;
      } catch {
        return null;
      }
    return null;
  }
}
function parseGatewayError(httpStatus, rawBody, headers, context2 = "text") {
  let retryAfter = parseRetryAfterHeader(headers), parsed = tryParseJson(rawBody), rawText = typeof rawBody == "string" ? rawBody : parsed ? JSON.stringify(parsed) : "", candidates = [
    parsed?.reason,
    typeof parsed?.code == "string" ? parsed.code : void 0,
    parsed?.error?.code,
    parsed?.error?.type,
    parsed?.type !== "error" ? parsed?.type : void 0
  ].filter((v10) => typeof v10 == "string" && v10.trim().length > 0).map((v10) => v10.trim()), upperCodes = new Set(candidates.map((c10) => c10.toUpperCase())), rawCode = candidates[0], rawMessage = String(
    parsed?.message || parsed?.error?.message || (typeof parsed?.error == "string" ? parsed.error : "") || rawText || `\u7F51\u5173\u8BF7\u6C42\u5931\u8D25 (${httpStatus})`
  ).trim();
  if (upperCodes.has("STUDIO_PAID_USER_REQUIRED") || /STUDIO_PAID_USER_REQUIRED/i.test(rawText))
    return new StudioServiceError({
      status: 403,
      reason: "STUDIO_PAID_USER_REQUIRED",
      message: "\u5E73\u53F0\u6587\u672C\u6A21\u578B\u4EC5\u5411\u5145\u503C\u4ED8\u8D39\u7528\u6237\u5F00\u653E\uFF0C\u5145\u503C\u540E\u6309\u5B9E\u9645\u7528\u91CF\u4ECE\u4F59\u989D\u6263\u9664\u3002",
      rawCode: rawCode || "STUDIO_PAID_USER_REQUIRED"
    });
  if (httpStatus === 402 || upperCodes.has("INSUFFICIENT_BALANCE") || upperCodes.has("BILLING_ERROR") || upperCodes.has("API_KEY_QUOTA_EXHAUSTED") || /insufficient[_\s-]*balance|"billing_error"/i.test(rawText))
    return new StudioServiceError({
      status: 402,
      reason: "INSUFFICIENT_BALANCE",
      message: "\u5F53\u524D\u8D26\u6237\u53EF\u7528\u4F59\u989D\u4E0D\u8DB3\uFF0C\u8BF7\u5145\u503C\u540E\u518D\u8BD5\u3002",
      rawCode: rawCode || "INSUFFICIENT_BALANCE"
    });
  if (upperCodes.has("STUDIO_KEY_CONCURRENCY_EXCEEDED") || /STUDIO_KEY_CONCURRENCY_EXCEEDED/i.test(rawText))
    return new StudioServiceError({
      status: 429,
      reason: "STUDIO_CONCURRENCY_LIMITED",
      // 图片 / 视频请求被拒时不能说成「文本任务」
      message: context2 === "media" ? "\u5F53\u524D\u540C\u65F6\u8FDB\u884C\u7684\u751F\u6210\u4EFB\u52A1\u5DF2\u8FBE\u4E0A\u9650\uFF0C\u8BF7\u7B49\u5F85\u90E8\u5206\u4EFB\u52A1\u5B8C\u6210\u540E\u518D\u8BD5\u3002" : "\u5F53\u524D\u540C\u65F6\u8FDB\u884C\u7684\u6587\u672C\u4EFB\u52A1\u5DF2\u8FBE\u4E0A\u9650\uFF086 \u4E2A\uFF09\uFF0C\u8BF7\u7B49\u5F85\u90E8\u5206\u4EFB\u52A1\u5B8C\u6210\u540E\u518D\u8BD5\u3002",
      retryAfter,
      rawCode: rawCode || "STUDIO_KEY_CONCURRENCY_EXCEEDED"
    });
  if (upperCodes.has("STUDIO_KEY_RPM_EXCEEDED") || /STUDIO_KEY_RPM_EXCEEDED/i.test(rawText)) {
    let waitSec = retryAfter ?? 5;
    return new StudioServiceError({
      status: 429,
      reason: "STUDIO_RPM_LIMITED",
      message: `\u8BF7\u6C42\u8FC7\u4E8E\u9891\u7E41\uFF0C\u8BF7\u7B49\u5F85 ${waitSec} \u79D2\u540E\u518D\u8BD5\u3002`,
      retryAfter: waitSec,
      rawCode: rawCode || "STUDIO_KEY_RPM_EXCEEDED"
    });
  }
  return upperCodes.has("STUDIO_KEY_DAILY_LIMIT_EXCEEDED") || /STUDIO_KEY_DAILY_LIMIT_EXCEEDED/i.test(rawText) ? new StudioServiceError({
    status: 429,
    reason: "STUDIO_DAILY_LIMIT_EXCEEDED",
    message: "\u4ECA\u65E5\u5E73\u53F0\u6587\u672C\u6D88\u8D39\u5DF2\u8FBE\u5B89\u5168\u4E0A\u9650\uFF0C\u8BF7\u660E\u65E5\u518D\u8BD5\u6216\u8054\u7CFB\u5BA2\u670D\u652F\u6301\u8C03\u6574\u9650\u989D\u3002",
    rawCode: rawCode || "STUDIO_KEY_DAILY_LIMIT_EXCEEDED"
  }) : upperCodes.has("STUDIO_MODEL_NOT_ALLOWED") || upperCodes.has("STUDIO_ENDPOINT_NOT_ALLOWED") || upperCodes.has("MODEL_NOT_FOUND") || /STUDIO_MODEL_NOT_ALLOWED|model_not_found/i.test(rawText) ? new StudioServiceError({
    status: 403,
    reason: "STUDIO_MODEL_NOT_ALLOWED",
    message: "\u6240\u9009\u6A21\u578B\u5DF2\u8C03\u6574\uFF0C\u6A21\u578B\u5217\u8868\u5DF2\u81EA\u52A8\u66F4\u65B0\uFF0C\u8BF7\u91CD\u65B0\u53D1\u8D77\u3002",
    rawCode: rawCode || "STUDIO_MODEL_NOT_ALLOWED"
  }) : upperCodes.has("STUDIO_CLIENT_REQUIRED") || /STUDIO_CLIENT_REQUIRED/i.test(rawText) ? new StudioServiceError({
    status: 403,
    reason: "STUDIO_CLIENT_UPDATE_REQUIRED",
    message: "\u5F53\u524D\u5BA2\u6237\u7AEF\u7248\u672C\u8FC7\u65E7\uFF0C\u65E0\u6CD5\u4F7F\u7528\u5E73\u53F0\u6587\u672C\u670D\u52A1\uFF0C\u8BF7\u5728\u300C\u8BBE\u7F6E \u2192 \u5173\u4E8E\u300D\u4E2D\u68C0\u67E5\u66F4\u65B0\u3002",
    rawCode: rawCode || "STUDIO_CLIENT_REQUIRED"
  }) : upperCodes.has("STUDIO_TEXT_DISABLED") || upperCodes.has("STUDIO_DISABLED") || /STUDIO_TEXT_DISABLED|studio_disabled/i.test(rawText) ? new StudioServiceError({
    status: 503,
    reason: "STUDIO_SERVICE_DISABLED",
    message: "\u5E73\u53F0\u670D\u52A1\u6682\u672A\u5F00\u653E\u6216\u6B63\u5728\u7EF4\u62A4\uFF0C\u8BF7\u7A0D\u540E\u518D\u8BD5\u3002",
    rawCode: rawCode || "STUDIO_TEXT_DISABLED"
  }) : upperCodes.has("USER_INACTIVE") || upperCodes.has("DESKTOP_SESSION_REVOKED") ? new StudioServiceError({
    status: 401,
    reason: "SESSION_EXPIRED",
    message: "\u767B\u5F55\u72B6\u6001\u5DF2\u8FC7\u671F\uFF0C\u8BF7\u91CD\u65B0\u767B\u5F55 Fluxgate Agent\u3002",
    rawCode
  }) : upperCodes.has("API_KEY_DISABLED") || upperCodes.has("API_KEY_EXPIRED") || upperCodes.has("DESKTOP_KEY_UNAVAILABLE") || upperCodes.has("GROUP_NOT_ALLOWED") || upperCodes.has("GROUP_DISABLED") || upperCodes.has("GROUP_DELETED") ? new StudioServiceError({
    status: 403,
    reason: "KEY_UNAVAILABLE",
    message: "\u5F53\u524D\u8D26\u53F7\u4E13\u7528\u5BC6\u94A5\u4E0D\u53EF\u7528\uFF0C\u8BF7\u8054\u7CFB\u5BA2\u670D\u652F\u6301\u3002",
    rawCode
  }) : httpStatus === 401 || upperCodes.has("INVALID_API_KEY") ? new StudioServiceError({
    status: 401,
    reason: "INVALID_API_KEY",
    message: "\u5E73\u53F0\u5BC6\u94A5\u5DF2\u5931\u6548\uFF0C\u8BF7\u91CD\u8BD5\u6216\u91CD\u65B0\u767B\u5F55 Fluxgate Agent\u3002",
    rawCode: rawCode || "INVALID_API_KEY"
  }) : new StudioServiceError({
    status: httpStatus || 502,
    reason: "UPSTREAM_ERROR",
    message: rawMessage || `\u5E73\u53F0\u8BF7\u6C42\u5931\u8D25 (${httpStatus})`,
    retryAfter,
    rawCode
  });
}
function extractStudioServiceError(err) {
  if (!err) return null;
  if (isStudioServiceError(err)) return err;
  let anyErr = err;
  if (isStudioServiceError(anyErr?.cause)) return anyErr.cause;
  let statusCode = typeof anyErr?.statusCode == "number" ? anyErr.statusCode : 0, body6 = anyErr?.responseBody ?? anyErr?.data ?? anyErr?.message ?? "", msg = `${typeof body6 == "string" ? body6 : JSON.stringify(body6)} ${String(anyErr?.message || "")}`, hasGatewayCode = /STUDIO_PAID_USER_REQUIRED|INSUFFICIENT_BALANCE|STUDIO_KEY_|STUDIO_MODEL_NOT_ALLOWED|STUDIO_CLIENT_REQUIRED|STUDIO_TEXT_DISABLED|INVALID_API_KEY|API_KEY_DISABLED|DESKTOP_SESSION_REVOKED|USER_INACTIVE|"billing_error"/i.test(msg);
  return statusCode >= 400 && hasGatewayCode ? parseGatewayError(statusCode, body6, anyErr?.responseHeaders) : hasGatewayCode ? parseGatewayError(statusCode || (typeof anyErr?.status == "number" ? anyErr.status : 403), msg, anyErr?.responseHeaders) : null;
}
let StudioServiceError;

    StudioServiceError = class extends Error {
      status;
      reason;
      retryAfter;
      rawCode;
      constructor(payload) {
        super(payload.message), this.name = "StudioServiceError", this.status = payload.status, this.reason = payload.reason, payload.retryAfter !== void 0 && (this.retryAfter = payload.retryAfter), payload.rawCode !== void 0 && (this.rawCode = payload.rawCode);
      }
      toJSON() {
        return {
          code: this.status,
          status: this.status,
          reason: this.reason,
          message: this.message,
          ...this.retryAfter !== void 0 ? { retry_after: this.retryAfter } : {}
        };
      }
    };

export { StudioServiceError, extractStudioServiceError, isStudioServiceError, parseGatewayError, parseRetryAfterHeader, tryParseJson };
